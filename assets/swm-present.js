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
    es:{share:"Compartir sesión",stop:"Dejar de compartir",board:"Pizarra",showBoard:"Mostrar pizarra",hideBoard:"Ocultar pizarra",save:"Guardar pizarra",zoom:"Zoom",live:"Mo está compartiendo esta sesión",go:"Ir a la sesión compartida",ph:"Escribe en la pizarra para tus alumnos…",only:"Solo alumnos B1 ven esto",err:"No se pudo guardar; el cambio no se aplicó. Revisa tu conexión",saving:"Guardando…",saved:"Guardado ✓",emptyBoard:"La pizarra está vacía todavía.",zoomIn:"Aumentar zoom",zoomOut:"Reducir zoom",stale:"Sin conexión con la presentación: el estado puede no estar actualizado."},
    en:{share:"Share session",stop:"Stop sharing",board:"Whiteboard",showBoard:"Show whiteboard",hideBoard:"Hide whiteboard",save:"Save whiteboard",zoom:"Zoom",live:"Mo is sharing this session",go:"Go to shared session",ph:"Write on the whiteboard for your students…",only:"Only B1 students see this",err:"Could not save; the change was not applied. Check your connection",saving:"Saving…",saved:"Saved ✓",emptyBoard:"The whiteboard is still empty.",zoomIn:"Zoom in",zoomOut:"Zoom out",stale:"No connection to the presentation: the state may be out of date."},
    ar:{share:"مشاركة الجلسة",stop:"إيقاف المشاركة",board:"السبورة",showBoard:"إظهار السبورة",hideBoard:"إخفاء السبورة",save:"حفظ السبورة",zoom:"تكبير",live:"محمد بيشارك الجلسة دي",go:"روح للجلسة المشتركة",ph:"اكتب على السبورة لطلابك…",only:"طلاب B1 بس يشوفوا ده",err:"ما اتحفظش والتغيير ما اتطبقش؛ راجع الاتصال",saving:"بيتحفظ…",saved:"اتحفظ ✓",emptyBoard:"السبورة لسه فاضية.",zoomIn:"كبّر",zoomOut:"صغّر",stale:"مفيش اتصال بالعرض: الحالة ممكن ما تكونش محدثة."}
  }[lang];
  var user = null, role = null, state = {active:false,zoom:1,board_visible:false,board_text:"",section:"01"};
  var btn, panel, banner, boardBox, statusEl, boardTextEl, shareBtn, boardBtn, saveBtn, zinBtn, zoutBtn;
  var saving = false, pollTimer = null, pollFails = 0, staleShown = false;
  var SECTION_NAMES = {"01":"escucha","02":"gramatica","03":"video","04":"vocabulario","05":"conversacion","06":"practica","07":"cierre"};

  /* swm-present-shape-visible-20261229: el estado llega de la red y se
     valida antes de pintarlo. active/board_visible="false" (texto) no
     encienden nada, zoom queda entre 80% y 160%, la pizarra es texto
     (nunca [object Object]) y la sección es 01-07. Un rol desconocido
     no ve controles ni pizarra. */
  function boolP(v) { return v === true || v === 1 || v === "true"; }
  function zoomP(v) {
    var n = (typeof v === "number" || typeof v === "string") ? Number(v) : NaN;
    if (!isFinite(n) || n <= 0) return 1;
    return Math.min(1.6, Math.max(0.8, Math.round(n * 10) / 10));
  }
  function stateP(raw) {
    var o = (raw && typeof raw === "object" && !Array.isArray(raw)) ? raw : {};
    return {
      active: boolP(o.active),
      session_slug: (typeof o.session_slug === "string" &&
        /^b11-s0[1-8]-[a-z0-9-]+$/.test(o.session_slug)) ? o.session_slug : "",
      section: SECTION_NAMES[o.section] ? o.section : "01",
      zoom: zoomP(o.zoom),
      board_visible: boolP(o.board_visible),
      board_text: (typeof o.board_text === "string") ? o.board_text.slice(0, 4000) : ""
    };
  }
  function roleP(v) {
    return (v === "owner" || v === "teacher" || v === "assistant" ||
      v === "student") ? v : null;
  }
  function section() {
    var h = location.hash.match(/#\/0([1-7])-/);
    return h ? "0" + h[1] : (SECTION_NAMES[state.section] ? state.section : "01");
  }
  function applyZoom(z) {
    var main = document.querySelector("main,.main,.content,#app") || document.body;
    try { main.style.zoom = String(z); } catch (e) {}
    main.style.fontSize = z === 1 ? "" : Math.round(z * 100) + "%";
  }
  function token() { return user ? user.getIdToken() : Promise.reject(new Error("no user")); }
  /* swm-gate-timeout-visible-20261229: sin timeout, guardar podía
     dejar los controles desactivados para siempre. */
  function api(method, body) {
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : null;
    var done = function () { if (timer) clearTimeout(timer); };
    return Promise.race([token(), new Promise(function (_, rej) {
      setTimeout(function () { rej(new Error("timeout")); }, 15000); })]).then(function (t) {
      return fetch("/api/present", {method: method, signal: ctl ? ctl.signal : undefined,
        headers: {Authorization: "Bearer " + t, "content-type": "application/json"},
        body: body ? JSON.stringify(body) : undefined});
    }).then(function (r) { return r.json().then(function (j) {
      if (!r.ok || !j || typeof j !== "object" || Array.isArray(j) || j.ok !== true)
        throw new Error("error"); return j; }); })
      .then(function (j) { done(); return j; }, function (e) { done(); throw e; });
  }
  /* swm-present-save-visible-20261229: no optimistic fake state. A failed
     save rolls the controls back to the last confirmed state and says so. */
  function setBusy(on) {
    [shareBtn, boardBtn, saveBtn, zinBtn, zoutBtn].forEach(function (b) {
      if (!b) return;
      b.disabled = !!on;
      if (on) b.setAttribute("aria-busy", "true"); else b.removeAttribute("aria-busy");
    });
    if (panel) panel.setAttribute("aria-busy", on ? "true" : "false");
  }
  function save(previous) {
    if (saving) return false;
    saving = true; setBusy(true);
    state.session_slug = SLUG; state.section = section();
    if (boardTextEl) state.board_text = String(boardTextEl.value || "").slice(0, 4000);
    state = stateP(state); state.session_slug = SLUG;
    if (statusEl) statusEl.textContent = L.saving;
    api("POST", {active: state.active, session_slug: SLUG, section: state.section, zoom: state.zoom, board_visible: state.board_visible, board_text: state.board_text}).then(function (j) {
      if (statusEl) statusEl.textContent = L.saved; /* swm-server-message-visible-20261229 */
    }).catch(function () {
      if (previous) state = previous;
      if (statusEl) statusEl.textContent = L.err;
    }).then(function () {
      saving = false; setBusy(false); renderTeacher();
    });
    return true;
  }
  function mutate(change) {
    if (saving) return;
    var previous = Object.assign({}, state);
    change();
    renderTeacher();
    save(previous);
  }
  function css() {
    if (document.getElementById("swm-present-css")) return;
    var st = document.createElement("style"); st.id = "swm-present-css";
    st.textContent =
    /* swm-present-canonical-20261229 */
    ".swm-present-btn{position:fixed;inset-inline-end:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9998;width:52px;height:52px;border-radius:14px;border:2px solid #C99A2E;background:#0F2744;color:#fff;font-size:22px;cursor:pointer;box-shadow:0 8px 24px rgba(15,39,68,.28)}" +
    ".swm-present-btn.on{background:#C99A2E;border-color:#8A6A1F;color:#0F2744}" +
    ".swm-present-btn:focus-visible,.swm-present-panel button:focus-visible,.swm-present-panel textarea:focus-visible,.swm-live-banner a:focus-visible{outline:3px solid #C99A2E;outline-offset:2px}" +
    ".swm-present-panel{position:fixed;inset-inline-end:14px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:9998;width:min(360px,calc(100vw - 28px));max-height:calc(100dvh - 100px);overflow:auto;background:#fff;color:#0F2744;border:1px solid #E3E7EC;border-top:4px solid #C99A2E;border-radius:18px;padding:16px;box-shadow:0 16px 40px rgba(15,39,68,.24);font-family:Archivo,system-ui,sans-serif}" +
    ".swm-present-panel h3{margin:0 0 4px;font-size:19px;color:#0F2744}.swm-present-panel p{margin:0 0 10px;font-size:14px;line-height:1.5;color:#33404F}" +
    ".swm-present-row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}" +
    ".swm-present-panel button{min-height:48px;border-radius:12px;border:1.5px solid #0F2744;background:#fff;color:#0F2744;padding:10px 14px;font:inherit;font-weight:700;cursor:pointer}" +
    ".swm-present-panel button:hover{border-color:#C99A2E;background:#FAF8F3}.swm-present-panel button.primary{background:#C99A2E;border-color:#C99A2E;color:#0F2744;flex:1}.swm-present-panel button.primary:hover{background:#0F2744;color:#fff}" +
    ".swm-present-panel button:disabled{cursor:default;opacity:.85;background:#FAF8F3}" +
    ".swm-present-panel label{display:block;font-weight:700;margin-top:10px}.swm-present-panel textarea{width:100%;box-sizing:border-box;min-height:104px;margin-top:6px;border:1.5px solid #CBD6E4;border-radius:12px;padding:12px;font:inherit;font-size:16px;line-height:1.55;background:#FAF8F3;color:#0F2744}" +
    ".swm-present-status{font-size:14px;line-height:1.45;min-height:20px;margin-top:8px;color:#33404F}" +
    ".swm-live-banner{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:9997;background:#0F2744;color:#fff;border:1px solid #C99A2E;border-radius:999px;padding:8px 10px 8px 18px;font-family:Archivo,system-ui,sans-serif;font-size:14px;box-shadow:0 10px 28px rgba(15,39,68,.28);display:flex;gap:10px;align-items:center;max-width:calc(100vw - 28px)}" +
    ".swm-live-banner a{display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border-radius:999px;background:#C99A2E;color:#0F2744;font-weight:800;text-decoration:none}" +
    ".swm-board-box{position:fixed;inset-inline:14px;bottom:calc(70px + env(safe-area-inset-bottom));z-index:9996;max-width:720px;margin:auto;background:#fff;color:#0F2744;border:1px solid #E3E7EC;border-top:4px solid #C99A2E;border-radius:18px;padding:18px;box-shadow:0 16px 40px rgba(15,39,68,.24);font-family:Archivo,system-ui,sans-serif;font-size:17px;line-height:1.65;white-space:pre-wrap;max-height:45dvh;overflow:auto}" +
    ".swm-board-box h3{margin:0 0 8px;color:#0F2744}" +
    "html[data-swm-theme='dark'] .swm-present-panel,html[data-swm-theme='dark'] .swm-board-box{background:#000;color:#fff;border-color:#C99A2E}" +
    "html[data-swm-theme='dark'] .swm-present-panel h3,html[data-swm-theme='dark'] .swm-board-box h3{color:#fff}html[data-swm-theme='dark'] .swm-present-panel p,html[data-swm-theme='dark'] .swm-present-status{color:#EAF1F8}" +
    "html[data-swm-theme='dark'] .swm-present-panel button{background:#000;color:#fff;border-color:#C99A2E}html[data-swm-theme='dark'] .swm-present-panel button.primary{background:#C99A2E;color:#0F2744}" +
    "html[data-swm-theme='dark'] .swm-present-panel textarea{background:#000;color:#fff;border-color:#C99A2E}" +
    "@media(max-width:480px){.swm-present-panel{inset-inline:10px;width:auto;bottom:calc(72px + env(safe-area-inset-bottom))}.swm-present-btn{inset-inline-end:10px}.swm-live-banner{border-radius:18px;flex-wrap:wrap;justify-content:center;text-align:center;padding:10px}.swm-board-box{inset-inline:10px}}" +
    "@media(prefers-reduced-motion:reduce){.swm-present-btn,.swm-present-panel,.swm-live-banner,.swm-board-box{transition:none!important;animation:none!important}}" +
    "@media print{.swm-present-btn,.swm-present-panel,.swm-live-banner,.swm-board-box{display:none!important}}";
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
    applyZoom(state.zoom || 1); /* zoom del profesor en su pantalla, comparta o no */
  }
  function buildTeacher() {
    css();
    btn = document.createElement("button");
    btn.type = "button"; btn.className = "swm-present-btn";
    btn.textContent = "▣"; btn.title = L.share; btn.setAttribute("aria-label", L.share); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "swm-present-panel");
    document.body.appendChild(btn);
    panel = document.createElement("div");
    panel.className = "swm-present-panel"; panel.id = "swm-present-panel"; panel.hidden = true; panel.setAttribute("role", "region"); panel.setAttribute("aria-label", L.share);
    if (lang === "ar") panel.dir = "rtl";
    panel.innerHTML = "<h3>" + L.share + "</h3><p>" + L.only + "</p>" +
      "<div class='swm-present-row'><button type='button' class='primary' id='swm-present-share'></button></div>" +
       "<div class='swm-present-row'><button type='button' id='swm-present-zout' aria-label='" + L.zoomOut + "'>−</button>" +
      "<button type='button' id='swm-present-zoom' disabled role='status' aria-live='polite'></button>" +
      "<button type='button' id='swm-present-zin' aria-label='" + L.zoomIn + "'>+</button></div>" +
      "<div class='swm-present-row'><button type='button' id='swm-present-board'></button></div>" +
      "<label for='swm-present-text'>" + L.board + "<textarea id='swm-present-text' maxlength='4000' placeholder='" + L.ph + "'></textarea></label>" +
      "<div class='swm-present-row'><button type='button' class='primary' id='swm-present-save'>" + L.save + "</button></div>" +
      "<div class='swm-present-status' role='status' aria-live='polite'></div>";
    document.body.appendChild(panel);
    shareBtn = panel.querySelector("#swm-present-share");
    boardBtn = panel.querySelector("#swm-present-board");
    boardTextEl = panel.querySelector("#swm-present-text");
    saveBtn = panel.querySelector("#swm-present-save");
    zinBtn = panel.querySelector("#swm-present-zin");
    zoutBtn = panel.querySelector("#swm-present-zout");
    statusEl = panel.querySelector(".swm-present-status");
    boardTextEl.value = state.board_text || "";
    btn.onclick = function () { panel.hidden = !panel.hidden; btn.setAttribute("aria-expanded", panel.hidden ? "false" : "true"); if (!panel.hidden) shareBtn.focus(); };
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus(); } });
    shareBtn.onclick = function () { mutate(function () { state.active = !state.active; }); };
    boardBtn.onclick = function () {
      mutate(function () {
        state.board_visible = !state.board_visible;
        if (state.board_visible) state.active = true;
      });
    };
    saveBtn.onclick = function () {
      mutate(function () { state.board_visible = true; state.active = true; });
    };
    zinBtn.onclick = function () {
      if (saving) return;
      var next = Math.min(1.6, Math.round(((state.zoom || 1) + 0.1) * 10) / 10);
      if (state.active) mutate(function () { state.zoom = next; });
      else { state.zoom = next; applyZoom(next); renderTeacher(); }
    };
    zoutBtn.onclick = function () {
      if (saving) return;
      var next = Math.max(0.8, Math.round(((state.zoom || 1) - 0.1) * 10) / 10);
      if (state.active) mutate(function () { state.zoom = next; });
      else { state.zoom = next; applyZoom(next); renderTeacher(); }
    };
    window.addEventListener("hashchange", function () {
      if (state.active && !saving) save(Object.assign({}, state));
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
    if (state.session_slug && state.session_slug !== SLUG &&
        /^b11-s0[1-8]-[a-z0-9-]+$/.test(state.session_slug)) {
      var sec = SECTION_NAMES[state.section] ? state.section : "01";
      var href = "/es/clase/" + state.session_slug + "/#/" + sec + "-" + SECTION_NAMES[sec];
      if (!banner) {
        banner = document.createElement("div"); banner.className = "swm-live-banner";
        banner.setAttribute("role", "status");
        document.body.appendChild(banner);
      }
      if (banner.dataset.href !== href) {
        banner.dataset.href = href;
        banner.innerHTML = "<span></span><a></a>";
        banner.querySelector("span").textContent = L.live;
        var go = banner.querySelector("a"); go.href = href; go.textContent = L.go;
      }
      if (boardBox) boardBox.remove(), boardBox = null;
      applyZoom(1);
      return;
    }
    if (banner) banner.remove(), banner = null;
    var want = "#/0" + String(state.section || "01").slice(1) + "-";
    if (location.hash.indexOf(want) !== 0 && state.section) {
      if (SECTION_NAMES[state.section]) location.hash = "#/" + state.section + "-" + SECTION_NAMES[state.section];
    }
    applyZoom(state.zoom || 1);
    if (state.board_visible) {
      var text = state.board_text ? state.board_text : L.emptyBoard;
      if (!boardBox) {
        boardBox = document.createElement("div"); boardBox.className = "swm-board-box";
        boardBox.setAttribute("role", "region");
        boardBox.setAttribute("aria-label", L.board);
        boardBox.setAttribute("aria-live", "polite");
        document.body.appendChild(boardBox);
      }
      if (boardBox.dataset.text !== text) {
        boardBox.dataset.text = text;
        boardBox.innerHTML = "<h3></h3>";
        boardBox.querySelector("h3").textContent = L.board;
        boardBox.appendChild(document.createTextNode(text));
      }
    } else if (boardBox) { boardBox.remove(); boardBox = null; }
  }
  function hideStudent() {
    if (banner) banner.remove(), banner = null;
    if (boardBox) boardBox.remove(), boardBox = null;
    applyZoom(1);
  }
  function poll() {
    if (!user || saving) return;
    api("GET").then(function (j) {
      pollFails = 0;
      if (staleShown && statusEl) { statusEl.textContent = ""; staleShown = false; }
      role = roleP(j.role);
      var localText = (btn && boardTextEl &&
        document.activeElement === boardTextEl) ? boardTextEl.value : null;
      state = stateP(j.state);
      if (localText !== null) state.board_text = localText.slice(0, 4000);
      if (role === "owner" || role === "teacher" || role === "assistant") { document.body.classList.add("swm-es-profesor"); if (!btn) buildTeacher(); else renderTeacher(); }
      else if (role === "student") renderStudent();
      else hideStudent();
    }).catch(function () {
      /* Sin acceso B1 o sin red: tras 3 fallos seguidos no se afirma que
         la sesión sigue en vivo con un banner/pizarra viejos. */
      pollFails++;
      if (pollFails >= 3) {
        if (!btn) hideStudent();
        else if (statusEl && !saving) { statusEl.textContent = L.stale; staleShown = true; }
      }
    });
  }
  Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js")
  ]).then(function (mods) {
    var app;
    try { app = mods[0].initializeApp(CFG, "swm-present"); }
    catch (e) { app = mods[0].getApp("swm-present"); }
    mods[1].onAuthStateChanged(mods[1].getAuth(app), function (u) {
      user = u;
      if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
      if (u) { poll(); pollTimer = setInterval(poll, 2500); }
      else {
        [btn, panel, banner, boardBox].forEach(function (el) { if (el) el.remove(); });
        btn = panel = banner = boardBox = null; pollFails = 0; staleShown = false; role = null; state = stateP(null);
        document.body.classList.remove("swm-es-profesor");
        applyZoom(1);
      }
    });
  }).catch(function () {});
})();
