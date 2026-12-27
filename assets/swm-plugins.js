/* Spanish with Mo · plugins internos seguros (sin servicios de pago ni claves).
   Registro único reutilizable en el test de nivel y en cada sesión:
   timer · recorder · adaptive · dashboard · i18n/design.
   Todo corre en el navegador del alumno; el audio y el resultado se
   guardan solo vía los endpoints propios del Worker (D1). */
(function (root) {
  "use strict";
  var registry = {};
  function register(name, api) { registry[name] = api; return api; }
  function get(name) { return registry[name] || null; }
  function list() { return Object.keys(registry); }

  /* 1) Temporizador por tarea: cuenta atrás visible, pausa y fin único. */
  register("timer", {
    create: function (opts) {
      var left = opts.seconds, id = null, done = false;
      function render() { if (opts.onTick) opts.onTick(Math.max(0, left)); }
      function stop() { if (id) clearInterval(id); id = null; }
      function finish() {
        if (done) return; done = true; stop();
        if (opts.onDone) opts.onDone();
      }
      return {
        start: function () {
          render();
          id = setInterval(function () {
            left--; render();
            if (left <= 0) finish();
          }, 1000);
        },
        stop: stop,
        finish: finish,
        remaining: function () { return Math.max(0, left); }
      };
    },
    format: function (s) {
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }
  });

  /* 2) Grabación de voz + estimación de fluidez (la transcripción y el
        juicio final siguen siendo de Mo / Workers AI en el servidor). */
  register("recorder", {
    supported: function () {
      return !!(root.navigator && navigator.mediaDevices &&
        navigator.mediaDevices.getUserMedia && root.MediaRecorder);
    },
    mime: function () {
      if (!root.MediaRecorder) return "";
      var found = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4",
        "audio/ogg"].filter(function (m) {
          return MediaRecorder.isTypeSupported(m);
        })[0] || "";
      return found;
    },
    create: function (opts) {
      var rec = null, chunks = [], stream = null, started = 0, tick = null;
      return {
        recording: function () { return !!rec && rec.state === "recording"; },
        start: function () {
          var self = this;
          if (!this.supported()) {
            return Promise.reject(new Error("unsupported"));
          }
          return navigator.mediaDevices.getUserMedia({ audio: true })
            .then(function (s) {
              stream = s; chunks = [];
              var mime = registry.recorder.mime();
              rec = new MediaRecorder(s, mime ?
                { mimeType: mime, audioBitsPerSecond: 24000 } : undefined);
              rec.ondataavailable = function (e) {
                if (e.data.size) chunks.push(e.data);
              };
              rec.onstop = function () {
                stream.getTracks().forEach(function (t) { t.stop(); });
                if (tick) clearInterval(tick);
                var duration = Math.max(1,
                  Math.round((Date.now() - started) / 1000));
                var type = (mime || "audio/webm").split(";")[0];
                if (opts.onStop) opts.onStop({
                  blob: new Blob(chunks, { type: type }),
                  mime: type, duration: duration
                });
              };
              started = Date.now(); rec.start();
              tick = setInterval(function () {
                var s = Math.floor((Date.now() - started) / 1000);
                if (opts.onTick) opts.onTick(s);
                if (s >= (opts.maxSeconds || 60) && self.recording()) {
                  self.stop();
                }
              }, 250);
              if (opts.onStart) opts.onStart();
            });
        },
        stop: function () { if (this.recording()) rec.stop(); }
      };
    },
    fluency: function (words, seconds) {
      if (!words || !seconds) return null;
      var wpm = Math.round(words / seconds * 60);
      var label = wpm < 60 ? "pausada" : wpm < 110 ? "natural" : "rápida";
      return { wpm: wpm, words: words, seconds: seconds, label: label };
    },
    wordMatch: function (want, got) {
      function norm(s) {
        return String(s || "").toLowerCase().normalize("NFD")
          .replace(/[̀-ͯ]/g, "").replace(/[^a-zñ ]/g, " ")
          .split(/\s+/).filter(Boolean);
      }
      var w = norm(want), g = norm(got);
      if (!w.length) return 0;
      var hit = w.filter(function (x) { return g.indexOf(x) >= 0; }).length;
      return hit / w.length;
    }
  });

  /* 3) Preguntas adaptativas: sube con 2 aciertos seguidos; baja con
        2 fallos seguidos o 5 fallos acumulados (regla del test). */
  register("adaptive", {
    create: function (bands, startIndex) {
      var band = Math.min(bands.length - 1, Math.max(0, startIndex || 0));
      var up = 0, down = 0, wrong = 0;
      return {
        band: function () { return band; },
        bandName: function () { return bands[band]; },
        answer: function (correct) {
          if (correct) {
            up++; down = 0;
            if (up >= 2 && band < bands.length - 1) { band++; up = 0; }
          } else {
            wrong++; down++; up = 0;
            if ((down >= 2 || wrong >= 5) && band > 0) {
              band--; down = 0; if (wrong >= 5) wrong = 0;
            }
          }
          return band;
        },
        pick: function (pool, skill, used) {
          var name = bands[band];
          var cands = pool.filter(function (q, k) {
            return q.skill === skill && q.band === name && !used[k];
          });
          if (!cands.length) cands = pool.filter(function (q, k) {
            return q.skill === skill && !used[k];
          });
          var q = cands[Math.floor(Math.random() * cands.length)];
          if (q) used[pool.indexOf(q)] = 1;
          return q;
        }
      };
    },
    result: function (answers, bands, skills) {
      var byBand = {}, bySkill = {}, score = 0;
      answers.forEach(function (a) {
        byBand[a.band] = byBand[a.band] || [0, 0];
        bySkill[a.skill] = bySkill[a.skill] || [0, 0];
        byBand[a.band][1]++; bySkill[a.skill][1]++;
        if (a.correct) {
          score++; byBand[a.band][0]++; bySkill[a.skill][0]++;
        }
      });
      var level = bands[0];
      bands.forEach(function (b) {
        var v = byBand[b];
        if (v && v[1] >= 2 && v[0] / v[1] >= 0.5) level = b;
      });
      var v = byBand[level] || [0, 1];
      var pct = v[1] ? v[0] / v[1] : 0;
      var sub = level + "." + (pct < 0.4 ? "1" : pct < 0.8 ? "2" : "3");
      var weak = skills.filter(function (k) {
        return bySkill[k] && bySkill[k][0] / bySkill[k][1] < 0.6;
      });
      return {
        level: level, sublevel: sub, score: score, bySkill: bySkill,
        weak: weak,
        position: sub.endsWith(".1") ? "al principio del nivel" :
          sub.endsWith(".2") ? "en la mitad del nivel" :
          "al final del nivel",
        detail: skills.filter(function (k) { return bySkill[k]; })
          .map(function (k) {
            return k + ": " + bySkill[k][0] + "/" + bySkill[k][1];
          }).join(" · ")
      };
    }
  });

  /* 4) Resultado en dashboard: barras por habilidad, sin HTML inyectado
        (todo con textContent, seguro frente a texto del alumno). */
  register("dashboard", {
    skillBars: function (container, skills, bySkill, doc) {
      doc = doc || root.document;
      container.textContent = "";
      skills.forEach(function (k) {
        var v = bySkill[k]; if (!v) return;
        var pct = Math.round(v[0] / v[1] * 100);
        var row = doc.createElement("div"); row.className = "skillrow";
        var lab = doc.createElement("span");
        lab.textContent = k + " " + v[0] + "/" + v[1];
        var bar = doc.createElement("div");
        bar.className = "bar skillbar";
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-valuenow", String(pct));
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", "100");
        bar.setAttribute("aria-label", k);
        var fill = doc.createElement("i"); fill.style.width = pct + "%";
        bar.appendChild(fill);
        var pc = doc.createElement("b"); pc.textContent = pct + "%";
        row.appendChild(lab); row.appendChild(bar); row.appendChild(pc);
        container.appendChild(row);
      });
    }
  });

  /* 5) Traducción/diseño: etiquetas del plugin en ES/EN/AR y dirección
        RTL/LTR; la traducción completa del sitio sigue en swm-i18n.js y
        la identidad (blanco/marine/Base44, noche negra) en swm-theme.css. */
  register("i18n", {
    labels: {
      es: { timer: "Tiempo", fluency: "Fluidez al hablar",
        weak: "A reforzar primero", result: "Resultado" },
      en: { timer: "Time", fluency: "Speaking fluency",
        weak: "Reinforce first", result: "Result" },
      ar: { timer: "الوقت", fluency: "طلاقة الكلام",
        weak: "نقوّي الأول", result: "النتيجة" }
    },
    dir: function (lang) { return lang === "ar" ? "rtl" : "ltr"; },
    label: function (lang, key) {
      var d = this.labels[lang] || this.labels.es;
      return d[key] || this.labels.es[key] || key;
    }
  });

  var api = { register: register, get: get, list: list, plugins: registry };
  root.SWMPlugins = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
