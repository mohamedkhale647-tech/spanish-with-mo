/* Spanish with Mo · presentación en vivo dentro de sesiones B1.1.
   Profesor: botón cuadrado, compartir sesión, zoom y pizarra.
   Alumno B1 activo: solo ve lo que el profesor activa. Sin controles. */
(function () {
  var m = location.pathname.match(/\/es\/clase\/(b11-s0[1-8]-[a-z0-9-]+)\//);
  if (!m) return;
  var SLUG = m[1];
  var CFG = {"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": "spanish-with-mo.firebaseapp.com", "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
  var lang = "es";
  try { lang = localStorage.getItem("swm_lang") || "es"; } catch (e) {}
  if (["es","en","ar"].indexOf(lang) < 0) lang = "es";
  var L = {
    es:{share:"Compartir sesión",stop:"Dejar de compartir",board:"Pizarra",showBoard:"Mostrar pizarra",hideBoard:"Ocultar pizarra",save:"Guardar pizarra",zoom:"Zoom",live:"Mo está compartiendo esta sesión",go:"Ir a la sesión compartida",ph:"Escribe en la pizarra para tus alumnos…",only:"Solo alumnos B1 ven esto",err:"No se pudo guardar; revisa tu conexión"},
    en:{share:"Share session",stop:"Stop sharing",board:"Whiteboard",showBoard:"Show whiteboard",hideBoard:"Hide whiteboard",save:"Save whiteboard",zoom:"Zoom",live:"Mo is sharing this session",go:"Go to shared session",ph:"Write on the whiteboard for your students…",only:"Only B1 students see this",err:"Could not save; check your connection"},
    ar:{share:"مشاركة الجلسة",stop:"إيقاف المشاركة",board:"السبورة",showBoard:"إظهار السبورة",hideBoard:"إخفاء السبورة",save:"حفظ السبورة",zoom:"تكبير",live:"محمد بيشارك الجلسة دي",go:"روح للجلسة المشتركة",ph:"اكتب على السبورة لطلابك…",only:"طلاب B1 بس يشوفوا ده",err:"ما اتحفظش؛ راجع الاتصال"}
  }[lang];
  var user = null, role = null, state = {active:false,zoom:1,board_visible:false,board_text:"",section:"01"};
  var btn, panel, banner, boardBox, statusEl, boardTextEl, shareBtn, boardBtn;

  function section() {
    var h = location.hash.match(/#\/0([1-7])-/);
    return h ? "0" + h[1] : (state.section || "01");
  }
  function applyZoom(z) {
    var main = document.querySelector("main,.main,.content,#app") || document.body;
    try { main.style.zoom = String(z); } catch (e) {}
    main.style.fontSize = z === 1 ? "" : Math.round(z * 100) + "%";
  }
  function token() { return user ? user.getIdToken() : Promise.reject(new Error("no user")); }
  function api(method, body) {
    return token().then(function (t) {
      return fetch("/api/present", {method: method,
        headers: {Authorization: "Bearer " + t, "content-type": "application/json"},
        body: body ? JSON.stringify(body) : undefined});
    }).then(function (r) { return r.json().then(function (j) {
      if (!r.ok || !j.ok) throw new Error(j.error || "error"); return j; }); });
  }
  function save() {
    state.session_slug = SLUG; state.section = section();
    if (boardTextEl) state.board_text = boardTextEl.value;
    statusEl.textContent = "…";
    api("POST", state).then(function (j) {
      statusEl.textContent = j.message || "✓"; renderTeacher();
    }).catch(function () { statusEl.textContent = L.err; });
  }
  function css() {
    if (document.getElementById("swm-present-css")) return;
    var st = document.createElement("style"); st.id = "swm-present-css";
    st.textContent =
    ".swm-present-btn{position:fixed;right:14px;bottom:14px;z-index:9998;width:48px;height:48px;border-radius:12px;border:2px solid #0e3a6e;background:#0e3a6e;color:#fff;font-size:22px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25)}" +
    ".swm-present-btn.on{background:#c9a227;border-color:#8a6a1f;color:#10233c}" +
    ".swm-present-panel{position:fixed;right:14px;bottom:72px;z-index:9998;width:min(340px,calc(100vw - 28px));background:#fff;color:#10233c;border:1px solid #d7e0ec;border-radius:16px;padding:14px;box-shadow:0 12px 36px rgba(0,0,0,.22);font-family:Archivo,system-ui,sans-serif}" +
    ".swm-present-panel h3{margin:0 0 4px;font-size:17px}.swm-present-panel p{margin:0 0 10px;font-size:13px;opacity:.75}" +
    ".swm-present-row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}" +
    ".swm-present-panel button{min-height:44px;border-radius:10px;border:1px solid #0e3a6e;background:#fff;color:#0e3a6e;padding:8px 12px;font-weight:700;cursor:pointer}" +
    ".swm-present-panel button.primary{background:#0e3a6e;color:#fff;flex:1}" +
    ".swm-present-panel textarea{width:100%;box-sizing:border-box;min-height:96px;border:1px solid #cbd6e4;border-radius:10px;padding:10px;font:inherit}" +
    ".swm-present-status{font-size:13px;min-height:18px;margin-top:6px}" +
    ".swm-live-banner{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:9997;background:#0e3a6e;color:#fff;border-radius:999px;padding:10px 16px;font-family:Archivo,system-ui,sans-serif;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.25);display:flex;gap:10px;align-items:center;max-width:calc(100vw - 28px)}" +
    ".swm-live-banner a{color:#fff;font-weight:800}" +
    ".swm-board-box{position:fixed;left:14px;right:14px;bottom:64px;z-index:9996;max-width:720px;margin:auto;background:#fff;color:#10233c;border:2px solid #c9a227;border-radius:16px;padding:16px;box-shadow:0 12px 36px rgba(0,0,0,.22);font-family:Archivo,system-ui,sans-serif;white-space:pre-wrap;max-height:45vh;overflow:auto}" +
    ".swm-board-box h3{margin:0 0 8px;color:#0e3a6e}" +
    "html[data-swm-theme='dark'] .swm-present-panel,html[data-swm-theme='dark'] .swm-board-box{background:#0b1220;color:#fff;border-color:#334155}" +
    "html[data-swm-theme='dark'] .swm-present-panel button{background:#0b1220;color:#fff;border-color:#7aa7d9}" +
    "html[data-swm-theme='dark'] .swm-present-panel button.primary{background:#1a5fa0}" +
    "html[data-swm-theme='dark'] .swm-present-panel textarea{background:#020617;color:#fff;border-color:#334155}" +
    "@media(max-width:480px){.swm-present-panel{right:10px;bottom:68px}.swm-present-btn{right:10px;bottom:10px}}";
    document.head.appendChild(st);
  }
  function renderTeacher() {
    if (!btn) return;
    btn.classList.toggle("on", !!state.active);
    btn.setAttribute("aria-pressed", state.active ? "true" : "false");
    if (shareBtn) shareBtn.textContent = state.active ? L.stop : L.share;
    if (boardBtn) boardBtn.textContent = state.board_visible ? L.hideBoard : L.showBoard;
    var z = document.getElementById("swm-present-zoom");
    if (z) z.textContent = L.zoom + " " + Math.round((state.zoom || 1) * 100) + "%";
    applyZoom(state.active ? (state.zoom || 1) : 1);
  }
  function buildTeacher() {
    css();
    btn = document.createElement("button");
    btn.type = "button"; btn.className = "swm-present-btn";
    btn.textContent = "▣"; btn.title = L.share; btn.setAttribute("aria-label", L.share);
    document.body.appendChild(btn);
    panel = document.createElement("div");
    panel.className = "swm-present-panel"; panel.hidden = true;
    if (lang === "ar") panel.dir = "rtl";
    panel.innerHTML = "<h3>" + L.share + "</h3><p>" + L.only + "</p>" +
      "<div class='swm-present-row'><button type='button' class='primary' id='swm-present-share'></button></div>" +
      "<div class='swm-present-row'><button type='button' id='swm-present-zout' aria-label='-'>−</button>" +
      "<button type='button' id='swm-present-zoom' disabled></button>" +
      "<button type='button' id='swm-present-zin' aria-label='+'>+</button></div>" +
      "<div class='swm-present-row'><button type='button' id='swm-present-board'></button></div>" +
      "<label>" + L.board + "<textarea id='swm-present-text' placeholder='" + L.ph + "'></textarea></label>" +
      "<div class='swm-present-row'><button type='button' class='primary' id='swm-present-save'>" + L.save + "</button></div>" +
      "<div class='swm-present-status' role='status'></div>";
    document.body.appendChild(panel);
    shareBtn = panel.querySelector("#swm-present-share");
    boardBtn = panel.querySelector("#swm-present-board");
    boardTextEl = panel.querySelector("#swm-present-text");
    statusEl = panel.querySelector(".swm-present-status");
    boardTextEl.value = state.board_text || "";
    btn.onclick = function () { panel.hidden = !panel.hidden; };
    shareBtn.onclick = function () { state.active = !state.active; save(); };
    boardBtn.onclick = function () {
      state.board_visible = !state.board_visible;
      if (state.board_visible) state.active = true;
      save();
    };
    panel.querySelector("#swm-present-save").onclick = function () {
      state.board_visible = true; state.active = true; save();
    };
    panel.querySelector("#swm-present-zin").onclick = function () {
      state.zoom = Math.min(1.6, Math.round(((state.zoom || 1) + 0.1) * 10) / 10);
      applyZoom(state.zoom); if (state.active) save(); else renderTeacher();
    };
    panel.querySelector("#swm-present-zout").onclick = function () {
      state.zoom = Math.max(0.8, Math.round(((state.zoom || 1) - 0.1) * 10) / 10);
      applyZoom(state.zoom); if (state.active) save(); else renderTeacher();
    };
    window.addEventListener("hashchange", function () {
      if (state.active) save();
    });
    renderTeacher();
  }
  function renderStudent() {
    css();
    if (!state.active) {
      if (banner) banner.remove(), banner = null;
      if (boardBox) boardBox.remove(), boardBox = null;
      applyZoom(1); return;
    }
    if (state.session_slug && state.session_slug !== SLUG) {
      if (!banner) {
        banner = document.createElement("div"); banner.className = "swm-live-banner";
        document.body.appendChild(banner);
      }
      banner.innerHTML = "<span>" + L.live + "</span><a href='/es/clase/" +
        state.session_slug + "/#/0" + String(state.section || "01").slice(1) +
        "-escucha'>" + L.go + "</a>";
      return;
    }
    if (banner) banner.remove(), banner = null;
    var want = "#/0" + String(state.section || "01").slice(1) + "-";
    if (location.hash.indexOf(want) !== 0 && state.section) {
      var names = {"01":"escucha","02":"gramatica","03":"video","04":"vocabulario","05":"conversacion","06":"practica","07":"cierre"};
      location.hash = "#/" + state.section + "-" + (names[state.section] || "escucha");
    }
    applyZoom(state.zoom || 1);
    if (state.board_visible && state.board_text) {
      if (!boardBox) {
        boardBox = document.createElement("div"); boardBox.className = "swm-board-box";
        document.body.appendChild(boardBox);
      }
      boardBox.innerHTML = "<h3>" + L.board + "</h3>";
      boardBox.appendChild(document.createTextNode(state.board_text));
    } else if (boardBox) { boardBox.remove(); boardBox = null; }
  }
  function poll() {
    if (!user) return;
    api("GET").then(function (j) {
      role = j.role; state = Object.assign(state, j.state || {});
      if (role === "owner" || role === "teacher" || role === "assistant") { document.body.classList.add("swm-es-profesor"); if (!btn) buildTeacher(); else renderTeacher(); }
      else renderStudent();
    }).catch(function () { /* sin acceso B1: nada se muestra */ });
  }
  Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js")
  ]).then(function (mods) {
    var app;
    try { app = mods[0].initializeApp(CFG, "swm-present"); }
    catch (e) { app = mods[0].getApp("swm-present"); }
    mods[1].onAuthStateChanged(mods[1].getAuth(app), function (u) {
      user = u; if (u) { poll(); setInterval(poll, 2500); }
    });
  }).catch(function () {});
})();
