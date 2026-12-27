/* Spanish with Mo · actividad de sesiones B1.1 en vivo.
   Se monta desde swm-theme.js sin tocar el contenido de las sesiones.
   Captura: abrir paso, responder (acierto/fallo), escribir (solo longitud),
   grabar/hablar y completar. Nunca manda el texto escrito ni la respuesta
   correcta. Sin sesión iniciada, todo queda local y la clase no se rompe. */
(function () {
  var m = location.pathname.match(/\/es\/clase\/(b11-s0([1-8])-[a-z0-9-]+)\//);
  if (!m) return;
  var SLUG = m[1], NUM = Number(m[2]);
  var CFG = {"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": "spanish-with-mo.firebaseapp.com", "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
  var queue = [], user = null, timer = null, sent = {};
  try { queue = JSON.parse(localStorage.getItem("swm_act_queue") || "[]"); } catch (e) { queue = []; }

  function section() {
    var h = location.hash.match(/#\/0([1-7])-/);
    if (h) return "0" + h[1];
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
    queue.push(ev); if (queue.length > 200) queue = queue.slice(-200);
    try { localStorage.setItem("swm_act_queue", JSON.stringify(queue)); } catch (e) {}
    schedule();
  }
  function schedule() { if (!timer) timer = setTimeout(flush, 2500); }
  function flush() {
    timer = null;
    if (!user || !queue.length) return;
    var batch = queue.slice(0, 20);
    user.getIdToken().then(function (t) {
      return fetch("/api/activity", { method: "POST",
        headers: { Authorization: "Bearer " + t, "content-type": "application/json" },
        body: JSON.stringify({ events: batch }) });
    }).then(function (r) {
      if (r.ok) {
        queue = queue.slice(batch.length);
        try { localStorage.setItem("swm_act_queue", JSON.stringify(queue)); } catch (e) {}
        if (queue.length) schedule();
      }
    }).catch(function () { /* sin red: queda en cola local */ });
  }
  window.addEventListener("pagehide", function () {
    if (!user || !queue.length) return;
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
      user = u; if (u) flush();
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
    if (b) {
      var correct = null;
      if (b.hasAttribute("data-ok")) correct = b.getAttribute("data-ok") === "1" ? 1 : 0;
      else if (b.hasAttribute("data-opcion")) correct = b.getAttribute("data-opcion") === "0" ? 1 : 0;
      push("answer", { item_key: itemKey(b), correct: correct });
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
    if (/checkbox|radio|search|hidden/.test(el.type || "")) return;
    var len = String(el.value || "").trim().length;
    if (len >= 3) push("writing", { detail: "longitud:" + len });
  }, true);
})();
