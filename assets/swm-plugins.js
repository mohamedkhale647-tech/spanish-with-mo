/* swm-plugins-visible-20261229 + swm-plugins-timer-visible-20261229 +
   swm-plugins-recorder-visible-20261229 +
   swm-plugins-shape-visible-20261229:
   timer de reloj real (endsAt), recorder/dashboard sin duplicados y
   ninguna forma rota se cuenta como acierto, nivel o nota.
   Spanish with Mo · plugins internos seguros (sin servicios de pago ni claves).
   Registro único reutilizable en el test de nivel y en cada sesión:
   timer · recorder · adaptive · dashboard · i18n/design.
   Todo corre en el navegador del alumno; el audio y el resultado se
   guardan solo vía los endpoints propios del Worker (D1). */
(function (root) {
  "use strict";
  var registry = {};

  /* swm-plugins-shape-visible-20261229: los valores llegan de la página,
     de respuestas guardadas o de callbacks; una forma rota no es un dato. */
  function plain(v) {
    return !!v && typeof v === "object" && !Array.isArray(v);
  }
  function optsOf(v) { return plain(v) ? v : {}; }
  function fn(v) { return typeof v === "function" ? v : null; }
  function call(f, arg) {
    if (!f) return;
    try { f(arg); } catch (e) { /* un callback roto no tumba el control */ }
  }
  function finiteNum(v) {
    if (typeof v === "boolean" || v === null || v === undefined ||
        (typeof v === "string" && !v.trim())) return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }
  function secondsOf(v, fallback, max) {
    var n = finiteNum(v);
    if (n === null || n <= 0) return fallback;
    return Math.min(max, Math.max(1, Math.floor(n)));
  }
  function textOf(v, max) {
    if (typeof v !== "string") return "";
    return v.trim().slice(0, max || 80);
  }
  function namesOf(v) {
    if (!Array.isArray(v)) return [];
    var seen = {}, out = [];
    v.forEach(function (x) {
      var name = textOf(x, 60);
      if (name && !seen[name]) { seen[name] = 1; out.push(name); }
    });
    return out.slice(0, 24);
  }
  function isCorrect(v) { return v === true || v === 1; }

  function register(name, api) {
    name = textOf(name, 40);
    if (!name || !plain(api)) return null;
    registry[name] = api;
    return api;
  }
  function get(name) {
    name = textOf(name, 40);
    return name && Object.prototype.hasOwnProperty.call(registry, name)
      ? registry[name] : null;
  }
  function list() { return Object.keys(registry); }

  /* 1) Temporizador por tarea: cuenta atrás visible, pausa y fin único. */
  register("timer", {
    create: function (opts) {
      opts = optsOf(opts);
      var onTick = fn(opts.onTick), onDone = fn(opts.onDone);
      /* Reloj real: una pestaña oculta frena setInterval, así que contar
         ticks estiraba la tarea más allá de los segundos elegidos. */
      var leftMs = secondsOf(opts.seconds, 0, 7200) * 1000;
      var endsAt = 0, id = null, done = false;
      function remainingMs() {
        return id ? Math.max(0, endsAt - Date.now()) : leftMs;
      }
      function render() {
        call(onTick, Math.ceil(remainingMs() / 1000));
      }
      function unbind() {
        if (root.document && root.document.removeEventListener) {
          root.document.removeEventListener("visibilitychange", tick);
        }
      }
      function stop() {
        leftMs = remainingMs();
        if (id) clearInterval(id);
        id = null; unbind();
      }
      function finish() {
        if (done) return; done = true; leftMs = 0; stop();
        call(onDone);
      }
      function tick() {
        render();
        if (remainingMs() <= 0) finish();
      }
      function start() {
        if (done || id) return false;
        endsAt = Date.now() + leftMs;
        render();
        if (leftMs <= 0) { finish(); return true; }
        id = setInterval(tick, 250);
        if (root.document && root.document.addEventListener) {
          root.document.addEventListener("visibilitychange", tick);
        }
        return true;
      }
      return {
        start: start,
        pause: stop,
        resume: start,
        stop: stop,
        finish: finish,
        running: function () { return !!id; },
        remaining: function () { return Math.ceil(remainingMs() / 1000); }
      };
    },
    format: function (s) {
      var n = finiteNum(s);
      s = n === null ? 0 : Math.min(7200, Math.max(0, Math.floor(n)));
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }
  });

  /* 2) Grabación de voz + estimación de fluidez (la transcripción y el
        juicio final siguen siendo de Mo / Workers AI en el servidor). */
  var recorderBusy = false;
  register("recorder", {
    supported: function () {
      try {
        return !!(root.navigator && navigator.mediaDevices &&
          typeof navigator.mediaDevices.getUserMedia === "function" &&
          root.MediaRecorder);
      } catch (e) { return false; }
    },
    mime: function () {
      if (!root.MediaRecorder ||
          typeof MediaRecorder.isTypeSupported !== "function") return "";
      var found = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4",
        "audio/ogg"].filter(function (m) {
          try { return MediaRecorder.isTypeSupported(m); }
          catch (e) { return false; }
        })[0] || "";
      return found;
    },
    create: function (opts) {
      opts = optsOf(opts);
      var onStart = fn(opts.onStart), onTick = fn(opts.onTick);
      var onStop = fn(opts.onStop), onError = fn(opts.onError);
      var maxSeconds = secondsOf(opts.maxSeconds, 60, 300);
      var rec = null, chunks = [], stream = null, started = 0, tick = null;
      var settled = false; /* error y stop pueden llegar los dos: gana el primero */
      function cleanup() {
        if (tick) clearInterval(tick);
        tick = null;
        if (stream && typeof stream.getTracks === "function") {
          try {
            stream.getTracks().forEach(function (t) {
              if (t && typeof t.stop === "function") t.stop();
            });
          } catch (e) {}
        }
        stream = null;
        recorderBusy = false;
      }
      return {
        recording: function () { return !!rec && rec.state === "recording"; },
        start: function () {
          var self = this;
          if (!registry.recorder.supported()) {
            return Promise.reject(new Error("unsupported"));
          }
          if (recorderBusy || this.recording()) {
            return Promise.reject(new Error("busy"));
          }
          recorderBusy = true;
          return navigator.mediaDevices.getUserMedia({ audio: true })
            .then(function (s) {
              stream = s; chunks = [];
              var mime = registry.recorder.mime();
              rec = new MediaRecorder(s, mime ?
                { mimeType: mime, audioBitsPerSecond: 24000 } : undefined);
              rec.onerror = function () {
                if (settled) return; settled = true;
                cleanup();
                call(onError, new Error("recorder-error"));
              };
              rec.ondataavailable = function (e) {
                if (e && e.data && typeof e.data.size === "number" &&
                    e.data.size > 0) chunks.push(e.data);
              };
              rec.onstop = function () {
                if (settled) return; settled = true;
                cleanup();
                var type = (mime || "audio/webm").split(";")[0];
                var blob = new Blob(chunks, { type: type });
                /* Una toma vacía no es una grabación: va a onError para que
                   la toma anterior siga aquí y nada se dé por grabado. */
                if (!blob.size) {
                  call(onError, new Error("empty-recording"));
                  return;
                }
                /* Segundos reales completos, sin redondear hacia arriba. */
                var duration = Math.min(maxSeconds,
                  Math.max(0, Math.floor((Date.now() - started) / 1000)));
                call(onStop, {
                  blob: blob, mime: type, duration: duration
                });
              };
              started = Date.now(); rec.start();
              tick = setInterval(function () {
                var s = Math.max(0,
                  Math.floor((Date.now() - started) / 1000));
                call(onTick, Math.min(maxSeconds, s));
                if (s >= maxSeconds && self.recording()) {
                  self.stop();
                }
              }, 250);
              call(onStart);
            }).catch(function (err) {
              cleanup();
              throw err;
            });
        },
        stop: function () {
          if (!this.recording()) return false;
          try { rec.stop(); } catch (e) { return false; }
          return true;
        }
      };
    },
    fluency: function (words, seconds) {
      words = finiteNum(words); seconds = finiteNum(seconds);
      if (words === null || seconds === null ||
          words <= 0 || seconds <= 0 || seconds > 3600) return null;
      words = Math.floor(words);
      if (!words || words > 10000) return null;
      var wpm = Math.round(words / seconds * 60);
      if (!isFinite(wpm) || wpm <= 0 || wpm > 400) return null;
      var label = wpm < 60 ? "pausada" : wpm < 110 ? "natural" : "rápida";
      return { wpm: wpm, words: words, seconds: seconds, label: label,
        validated: false, basis: "palabras por minuto; Mo confirma al escuchar" };
    },
    wordMatch: function (want, got) {
      function norm(s) {
        if (typeof s !== "string") return [];
        return s.slice(0, 2000).toLowerCase().replace(/ñ/g, "\uE000")
          .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
          .replace(/\uE000/g, "ñ").replace(/[^a-zñ ]/g, " ")
          .split(/\s+/).filter(Boolean);
      }
      var w = norm(want), g = norm(got), pool = {}, hit = 0;
      if (!w.length) return 0;
      g.forEach(function (x) { pool[x] = (pool[x] || 0) + 1; });
      w.forEach(function (x) { if (pool[x]) { pool[x]--; hit++; } });
      return hit / w.length;
    }
  });

  /* 3) Preguntas adaptativas: sube con 2 aciertos seguidos; baja con
        2 fallos seguidos o 5 fallos acumulados (regla del test). */
  register("adaptive", {
    create: function (bands, startIndex) {
      bands = namesOf(bands);
      var start = finiteNum(startIndex);
      var band = bands.length
        ? Math.min(bands.length - 1,
            Math.max(0, start === null ? 0 : Math.floor(start)))
        : -1;
      var up = 0, down = 0, wrong = 0;
      return {
        band: function () { return band; },
        bandName: function () { return band >= 0 ? bands[band] : ""; },
        answer: function (correct) {
          if (band < 0) return band;
          if (isCorrect(correct)) {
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
          if (!Array.isArray(pool)) return undefined;
          skill = textOf(skill, 60);
          if (!skill) return undefined;
          if (!plain(used) && !Array.isArray(used)) used = {};
          var name = band >= 0 ? bands[band] : "";
          var seenObject = [], seenQuestion = {};
          function questionKey(q) {
            return [textOf(q.skill, 60), textOf(q.band, 60),
              textOf(q.stim, 500), textOf(q.q, 500)].join("\u0001");
          }
          pool.forEach(function (q, k) {
            if (plain(q) && used[k]) {
              seenObject.push(q);
              seenQuestion[questionKey(q)] = 1;
            }
          });
          function candidates(onlyBand) {
            var out = [];
            pool.forEach(function (q, k) {
              if (!plain(q) || used[k]) return;
              if (textOf(q.skill, 60) !== skill) return;
              if (onlyBand && textOf(q.band, 60) !== name) return;
              if (seenObject.indexOf(q) >= 0) return;
              var key = questionKey(q);
              if (seenQuestion[key]) return;
              seenObject.push(q); seenQuestion[key] = 1;
              out.push({ q: q, k: k });
            });
            return out;
          }
          var usedObject = seenObject.slice();
          var usedQuestion = Object.assign({}, seenQuestion);
          var cands = candidates(true);
          if (!cands.length) {
            seenObject = usedObject; seenQuestion = usedQuestion;
            cands = candidates(false);
          }
          if (!cands.length) return undefined;
          var chosen = cands[Math.floor(Math.random() * cands.length)];
          used[chosen.k] = 1;
          return chosen.q;
        }
      };
    },
    result: function (answers, bands, skills) {
      bands = namesOf(bands);
      skills = namesOf(skills);
      var bandSet = {}, skillSet = {};
      bands.forEach(function (b) { bandSet[b] = 1; });
      skills.forEach(function (k) { skillSet[k] = 1; });
      var byBand = {}, bySkill = {}, score = 0, valid = 0, seen = [];
      if (Array.isArray(answers)) {
        answers.forEach(function (a) {
          if (!plain(a) || seen.indexOf(a) >= 0) return;
          var band = textOf(a.band, 60), skill = textOf(a.skill, 60);
          if (!bandSet[band] || !skillSet[skill]) return;
          seen.push(a); valid++;
          byBand[band] = byBand[band] || [0, 0];
          bySkill[skill] = bySkill[skill] || [0, 0];
          byBand[band][1]++; bySkill[skill][1]++;
          if (isCorrect(a.correct)) {
            score++; byBand[band][0]++; bySkill[skill][0]++;
          }
        });
      }
      if (!bands.length || !valid) {
        return {
          level: "", sublevel: "", score: 0, bySkill: bySkill,
          weak: [], position: "", detail: ""
        };
      }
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
      doc = plain(doc) || (doc && typeof doc.createElement === "function")
        ? doc : root.document;
      if (!container || typeof container.appendChild !== "function" ||
          !doc || typeof doc.createElement !== "function") return;
      container.textContent = "";
      if (!plain(bySkill)) return;
      namesOf(skills).forEach(function (k, index) {
        var v = bySkill[k];
        if (!Array.isArray(v) || v.length < 2) return;
        var correct = finiteNum(v[0]), total = finiteNum(v[1]);
        if (correct === null || total === null ||
            Math.floor(correct) !== correct ||
            Math.floor(total) !== total ||
            total <= 0 || total > 10000 ||
            correct < 0 || correct > total) return;
        var pct = Math.round(correct / total * 100);
        var row = doc.createElement("div"); row.className = "skillrow";
        var lab = doc.createElement("span");
        lab.id = "swm-skill-" + index;
        lab.textContent = k + " " + correct + "/" + total;
        var bar = doc.createElement("div");
        bar.className = "bar skillbar";
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-valuenow", String(pct));
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", "100");
        bar.setAttribute("aria-valuetext",
          correct + " de " + total + ", " + pct + "%");
        bar.setAttribute("aria-labelledby", lab.id);
        var fill = doc.createElement("i"); fill.style.width = pct + "%";
        fill.setAttribute("aria-hidden", "true");
        bar.appendChild(fill);
        var pc = doc.createElement("b"); pc.textContent = pct + "%";
        pc.setAttribute("aria-hidden", "true");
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
      lang = textOf(lang, 12); key = textOf(key, 60);
      var d = plain(this.labels[lang]) ? this.labels[lang] : this.labels.es;
      var value = key ? d[key] : "";
      if (typeof value !== "string" || !value) {
        value = key ? this.labels.es[key] : "";
      }
      return typeof value === "string" && value ? value : key;
    }
  });

  var api = { register: register, get: get, list: list, plugins: registry };
  root.SWMPlugins = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
