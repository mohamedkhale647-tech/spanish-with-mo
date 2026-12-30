/* swm-activity-visible-20261229 · swm-activity-shape-visible-20261229 · Spanish with Mo · actividad de sesiones B1.1 en vivo.
   Se monta desde swm-theme.js sin tocar el contenido de las sesiones.
   Captura: abrir paso, responder (acierto/fallo), escribir (solo longitud),
   grabar/hablar y completar. Nunca manda el texto escrito ni la respuesta
   correcta. Sin sesión iniciada, todo queda local y la clase no se rompe. */
(function () {
  var m = location.pathname.match(/\/es\/clase\/(b11-s0([1-8])-[a-z0-9-]+)\//);
  var m2 = location.pathname.match(/\/sesiones\/b1\/b1-1\/0([1-8])\/(0[1-7])-[a-z-]+\//);
  if (!m && !m2) return;
  var SLUGS=["b11-s01-anecdotas","b11-s02-antes-y-ahora","b11-s03-metas-y-suenos","b11-s04-harias-tu","b11-s05-oportunidad","b11-s06-quiero-que","b11-s07-te-recomiendo-que","b11-s08-evaluacion"];
  var SLUG = m ? m[1] : SLUGS[Number(m2[1])-1], NUM = Number(m ? m[2] : m2[1]);
  var URL_SECTION = m2 ? m2[2] : ""; /* d31: canonical section URLs record activity */
  var CFG = {"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": "spanish-with-mo.firebaseapp.com", "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
  var queue = [], user = null, timer = null, flushing = false, answered = {};
  /* swm-activity-shape-visible-20261229: la cola guardada se valida antes
     de enviarla. Un evento roto (tipo/sesión/sección/correct/detail con
     objetos) no se manda ni se cuenta; los duplicados por event_id se
     quedan una sola vez; y un evento marcado con otro alumno (teléfono
     compartido) nunca se envía bajo la cuenta de otro. */
  var ACT_TYPES = ["answer","writing","recording","section_open",
    "section_complete","session_complete","reveal","speaking"];
  function cleanEvent(ev) {
    if (!ev || typeof ev !== "object" || Array.isArray(ev)) return null;
    if (typeof ev.event_id !== "string" || !/^[A-Za-z0-9_-]{6,64}$/.test(ev.event_id)) return null;
    if (typeof ev.session_slug !== "string" || ev.session_slug.length > 60 ||
        !/^b11-s0[1-8]-[a-z0-9-]+$/.test(ev.session_slug)) return null;
    if (ACT_TYPES.indexOf(ev.activity_type) < 0) return null;
    var out = { event_id: ev.event_id, session_slug: ev.session_slug,
      section: /^0[1-7]$/.test(String(ev.section || "")) ? String(ev.section) : "",
      activity_type: ev.activity_type };
    if (ev.activity_type === "answer") {
      if (ev.correct === 1 || ev.correct === true) out.correct = 1;
      else if (ev.correct === 0 || ev.correct === false) out.correct = 0;
      else return null;
      if (typeof ev.item_key === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(ev.item_key))
        out.item_key = ev.item_key;
    }
    if (ev.activity_type === "writing" && typeof ev.detail === "string") {
      var dm = ev.detail.match(/^longitud:(\d{1,6})$/);
      if (dm) out.detail = "longitud:" + Math.min(Number(dm[1]), 100000);
    }
    if (typeof ev.owner === "string" && /^[a-z0-9]{4,16}$/.test(ev.owner))
      out.owner = ev.owner;
    return out;
  }
  function cleanQueue(list) {
    var seen = {}, out = [];
    (Array.isArray(list) ? list : []).forEach(function (ev) {
      var c = cleanEvent(ev);
      if (c && !seen[c.event_id]) { seen[c.event_id] = 1; out.push(c); }
    });
    return out.slice(-200);
  }
  try { queue = JSON.parse(localStorage.getItem("swm_act_queue") || "[]"); } catch (e) { queue = []; }
  queue = cleanQueue(queue);
  function saveQueue() {
    try { localStorage.setItem("swm_act_queue", JSON.stringify(queue)); } catch (e) {}
  }
  saveQueue();
  function ownerKey(uid) { return uid ? hash("u|" + uid) : ""; }
  function dropForeign() {
    if (!user) return;
    var mine = ownerKey(user.uid), before = queue.length;
    queue = queue.filter(function (ev) { return !ev.owner || ev.owner === mine; });
    if (queue.length !== before) saveQueue();
  }

  function section() {
    if (URL_SECTION) return URL_SECTION;
    var h = location.hash.match(/#\/0([1-7])-/);
    if (h) return "0" + h[1];
    var hs = location.hash.match(/^#s([1-7])\b/);
    if (hs) return "0" + hs[1];
    var el = document.querySelector("[data-paso].activo,[data-section].activo,.paso.activo");
    var n = el && (el.getAttribute("data-paso") || el.getAttribute("data-section"));
    return /^[1-7]$/.test(String(n || "")) ? "0" + n : "";
  }
  function hash(s) {
    var x = 0; for (var i = 0; i < s.length; i++) x = ((x << 5) - x + s.charCodeAt(i)) | 0;
    return "q" + Math.abs(x).toString(36);
  }
  function itemKey(el) {
    var card = el.closest(".card,.bloque,details,section,li") || el;
    var q = card.querySelector(".preg,.pregunta,h3,h4,p");
    return hash(SLUG + "|" + section() + "|" + (q ? q.textContent.trim().slice(0, 120) : el.textContent.trim().slice(0, 60)));
  }
  function push(type, extra) {
    var ev = { event_id: Date.now().toString(36) + Math.random().toString(36).slice(2, 10),
      session_slug: SLUG, section: section(), activity_type: type };
    if (extra) for (var k in extra) ev[k] = extra[k];
    if (user && user.uid) ev.owner = ownerKey(user.uid);
    ev = cleanEvent(ev);
    if (!ev) return;
    queue.push(ev); if (queue.length > 200) queue = queue.slice(-200);
    saveQueue();
    schedule();
  }
  function schedule() { if (!timer) timer = setTimeout(flush, 2500); }
  function flush() {
    timer = null;
    if (!user || !queue.length || flushing) return;
    dropForeign();
    if (!queue.length) return;
    flushing = true;
    var batch = queue.slice(0, 20);
    /* swm-gate-timeout-visible-20261229: sin timeout, un envío colgado
       dejaba flushing=true y la cola no reintentaba en esta página. */
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : null;
    Promise.race([user.getIdToken(), new Promise(function (_, rej) {
      setTimeout(function () { rej(new Error("timeout")); }, 15000); })]).then(function (t) {
      return fetch("/api/activity", { method: "POST", signal: ctl ? ctl.signal : undefined,
        headers: { Authorization: "Bearer " + t, "content-type": "application/json" },
        body: JSON.stringify({ events: batch }) });
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      flushing = false;
      if (r.ok) {
        queue = queue.slice(batch.length);
        saveQueue();
        if (queue.length) schedule();
      } else if (r.status !== 401 && r.status !== 403) schedule();
    }).catch(function () { if (timer) clearTimeout(timer); flushing = false; schedule(); /* sin red: reintenta */ });
  }
  window.addEventListener("pagehide", function () {
    if (!user || !queue.length) return;
    dropForeign();
    if (!queue.length) return;
    user.getIdToken().then(function (t) {
      fetch("/api/activity", { method: "POST", keepalive: true,
        headers: { Authorization: "Bearer " + t, "content-type": "application/json" },
        body: JSON.stringify({ events: queue.slice(0, 20) }) });
    }).catch(function () {});
  });

  /* Auth Firebase (mismo proyecto que el resto del sitio), sin bloquear. */
  Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js")
  ]).then(function (mods) {
    var app;
    try { app = mods[0].initializeApp(CFG, "swm-activity"); }
    catch (e) { app = mods[0].getApp("swm-activity"); }
    mods[1].onAuthStateChanged(mods[1].getAuth(app), function (u) {
      user = u; if (u) { dropForeign(); flush(); }
    });
  }).catch(function () { /* sin auth: actividad solo local */ });

  /* Abrir paso: al cargar y al cambiar de ruta #/01-… #/07-… */
  var lastSection = null;
  function sectionOpen() {
    var s = section();
    if (s && s !== lastSection) { lastSection = s; push("section_open"); }
  }
  window.addEventListener("hashchange", sectionOpen);
  setTimeout(sectionOpen, 800);
  if (!section()) push("section_open", { section: "01" });

  /* Responder: botones de opciones con data-ok (1 correcto) o data-opcion
     (0 = la correcta en el formato antiguo). Solo acierto/fallo. */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button.opcion,[data-ok],[data-opcion]");
    if (b && (b.disabled || b.getAttribute("aria-disabled") === "true")) return;
    if (b) {
      var correct = null;
      /* Solo valores exactos cuentan: data-ok="false"/"" o data-opcion
         no numérico no es un fallo del alumno, es un dato roto. */
      if (b.hasAttribute("data-ok")) {
        var okv = b.getAttribute("data-ok");
        if (okv === "1") correct = 1; else if (okv === "0") correct = 0; else return;
      } else if (b.hasAttribute("data-opcion")) {
        var opv = b.getAttribute("data-opcion");
        if (!/^\d{1,2}$/.test(String(opv || ""))) return;
        correct = opv === "0" ? 1 : 0;
      } else return;
      var key = itemKey(b), mark = key + ":" + correct;
      if (answered[mark]) return;
      answered[mark] = 1;
      push("answer", { item_key: key, correct: correct });
      return;
    }
    var t = (e.target.closest && e.target.closest("button,a,summary") || e.target);
    var label = (t.textContent || "").trim().toLowerCase();
    if (/grabar|grabación|record/.test(label)) push("recording");
    else if (/habla un minuto|ahora habla|empieza así/.test(label)) push("speaking");
    else if (/ver respuesta esperada|ver opciones/.test(label)) push("reveal");
    else if (/siguiente|completar|terminar|finalizar/.test(label) && section() === "07")
      push("session_complete");
    else if (/siguiente/.test(label) && section()) push("section_complete");
  }, true);

  /* Escribir: al salir del campo, solo la longitud (nunca el texto). */
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (!el || !/TEXTAREA|INPUT/.test(el.tagName)) return;
    if (el.tagName === "INPUT" && !/^(text|)$/.test(el.type || "")) return;
    var len = String(el.value || "").trim().length;
    if (len >= 3) push("writing", { detail: "longitud:" + Math.min(len, 100000) });
  }, true);
})();
