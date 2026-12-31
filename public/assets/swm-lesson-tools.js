/* D54: single owner for extracted-lesson Presentar/Panel/بالعربي behaviour.
   Both workers emit the same markup and load this file; no duplicated inline
   state machine. Panel stays in-session (original S06 panelTablero meaning),
   Arabic preserves details the student opened manually, and Presentar has a
   clean-screen fallback when fullscreen is rejected or unavailable. */
(function () {
  "use strict";
  var present = document.getElementById("lsPresentar");
  var arabic = document.getElementById("lsArabe");
  var panel = document.getElementById("lsPanel");
  var status = document.getElementById("lsToolsEstado");
  if (!present || !arabic || !status) return;

  var savedScrollY = 0;
  var savedFocus = null;
  var openedByTools = [];
  var generation = 0;
  var ownFullscreen = false;

  function setStatus(text) { status.textContent = text; }

  /* D60 student-lesson repair (extracted /sesiones/.../0N/ routes).
     Root causes: the workers strip swm-theme.js/swm-session-shell.js, so
     (a) body.swm-libro-final was never added and the whole
     swm-session-shell.css layer was dead, (b) the shell prefs script
     ignored swm_theme="system" and flipped the Spanish lesson to
     lang=ar/dir=rtl when the site language was Arabic, and (c) choice
     feedback was colour-only. This file is the one lesson owner the
     workers still load, so the fixes live here, not in a new layer. */
  function all(selector) {
    if (typeof document.querySelectorAll !== "function") return [];
    try { return Array.prototype.slice.call(document.querySelectorAll(selector)); }
    catch (error) { return []; }
  }
  function one(selector) {
    if (typeof document.querySelector !== "function") return null;
    try { return document.querySelector(selector); } catch (error) { return null; }
  }
  if (document.body && document.body.classList &&
      typeof document.body.classList.add === "function") {
    document.body.classList.add("swm-libro-final");
    document.body.classList.add("ls-d60");
  }
  /* Spanish lesson stays Spanish/LTR; Arabic lives behind بالعربي and
     only the Arabic blocks themselves are lang=ar/dir=rtl. */
  if (document.documentElement) {
    document.documentElement.lang = "es";
    document.documentElement.dir = "ltr";
  }
  all("details.ar-det,details.arabe-video,.arabe,.apoyo-arabe,.modo-arabe").forEach(function (el) {
    if (el && typeof el.setAttribute === "function") {
      el.setAttribute("lang", "ar");
      el.setAttribute("dir", "rtl");
    }
  });
  /* Theme: Día/Noche/Sistema, same swm_theme key as swm-theme.js.
     Sistema resolves prefers-color-scheme and follows OS changes;
     the shell button cycles the three instead of overwriting Sistema
     with a hard light/dark on first tap. */
  var THEME_LABEL = { light: "Día", dark: "Noche", system: "Sistema" };
  function themePref() {
    try {
      var v = localStorage.getItem("swm_theme");
      return v === "dark" || v === "light" || v === "system" ? v : "system";
    } catch (error) { return "system"; }
  }
  function themeResolved(pref) {
    if (pref !== "system") return pref;
    return typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  var themeBtn = document.getElementById("lsTheme");
  function applyTheme(pref) {
    var root = document.documentElement;
    if (root && typeof root.setAttribute === "function") {
      root.setAttribute("data-swm-theme", themeResolved(pref));
      root.setAttribute("data-swm-theme-pref", pref);
    }
    if (themeBtn) {
      themeBtn.textContent = "◐ " + THEME_LABEL[pref];
      if (typeof themeBtn.setAttribute === "function") {
        themeBtn.setAttribute("aria-label", "Tema: " + THEME_LABEL[pref] + ". Cambiar tema");
        themeBtn.setAttribute("title", "Tema: " + THEME_LABEL[pref]);
      }
    }
  }
  if (themeBtn && typeof themeBtn.cloneNode === "function" &&
      themeBtn.parentNode && typeof themeBtn.parentNode.replaceChild === "function") {
    /* Clone drops the shell inline toggle that ignored Sistema. */
    var freshThemeBtn = themeBtn.cloneNode(false);
    themeBtn.parentNode.replaceChild(freshThemeBtn, themeBtn);
    themeBtn = freshThemeBtn;
  }
  applyTheme(themePref());
  if (themeBtn && typeof themeBtn.addEventListener === "function") {
    themeBtn.addEventListener("click", function () {
      var order = ["light", "dark", "system"];
      var next = order[(order.indexOf(themePref()) + 1) % order.length];
      try { localStorage.setItem("swm_theme", next); } catch (error) {}
      applyTheme(next);
      setStatus("Tema: " + THEME_LABEL[next] + ".");
    });
  }
  if (typeof window.matchMedia === "function") {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onMq = function () { if (themePref() === "system") applyTheme("system"); };
    if (mq && typeof mq.addEventListener === "function") mq.addEventListener("change", onMq);
    else if (mq && typeof mq.addListener === "function") mq.addListener(onMq);
  }
  /* Title duplication: shell h1 + steps + goal + the section's own
     .paso-head repeated the same "0N · Sección". Keep the shell h1,
     move the existing minutes onto it, hide only the duplicate head. */
  var pasoHead = one(".ls-wrap .paso-head");
  var shellH1 = one(".ls-wrap > h1");
  if (pasoHead && shellH1 && typeof pasoHead.querySelector === "function") {
    var min = pasoHead.querySelector(".paso-min");
    if (min && min.textContent && typeof document.createElement === "function" &&
        typeof shellH1.appendChild === "function" && !one(".ls-wrap > h1 .ls-minutes")) {
      var span = document.createElement("span");
      span.className = "ls-minutes";
      span.textContent = " · " + min.textContent.trim();
      shellH1.appendChild(span);
    }
    pasoHead.hidden = true;
    if (typeof pasoHead.setAttribute === "function") pasoHead.setAttribute("aria-hidden", "true");
  }
  /* Choice feedback for screen readers + pressed state. Inline section
     scripts still own bien/mal/retro; this only announces the result
     they already painted. S08 assessment: keys are stripped server-side,
     so never announce correctness there, only that it is marked. */
  all(".retro").forEach(function (el) {
    if (el && typeof el.setAttribute === "function") {
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
    }
  });
  document.addEventListener("click", function (event) {
    var target = event && event.target;
    var opcion = target && typeof target.closest === "function" ? target.closest(".opcion") : null;
    if (!opcion || typeof opcion.setAttribute !== "function") return;
    var group = typeof opcion.closest === "function" ? opcion.closest(".opciones") : null;
    if (group && typeof group.querySelectorAll === "function") {
      Array.prototype.slice.call(group.querySelectorAll(".opcion")).forEach(function (x) {
        if (x && typeof x.setAttribute === "function") x.setAttribute("aria-pressed", x === opcion ? "true" : "false");
      });
    } else {
      opcion.setAttribute("aria-pressed", "true");
    }
    var path = (typeof location !== "undefined" && location.pathname) || "";
    if (/\/sesiones\/b1\/b1-1\/08\//.test(path)) {
      /* Keys stripped: inline scorer would mark every choice mal/0.
         Capture-phase stop keeps assessment honest: marked only. */
      if (event && typeof event.stopPropagation === "function") event.stopPropagation();
      if (group && typeof group.querySelectorAll === "function") {
        Array.prototype.slice.call(group.querySelectorAll(".opcion")).forEach(function (x) {
          if (x && x.classList && typeof x.classList.remove === "function") { x.classList.remove("bien"); x.classList.remove("mal"); if (x === opcion) x.classList.add("elegida"); else x.classList.remove("elegida"); }
        });
      } else if (opcion.classList && typeof opcion.classList.remove === "function") { opcion.classList.remove("bien"); opcion.classList.remove("mal"); opcion.classList.add("elegida"); }
      setStatus("Respuesta marcada."); return;
    }
    var announce = function () {
      var retro = null;
      var scope = typeof opcion.closest === "function"
        ? (opcion.closest("details") || opcion.closest(".paso-clase") || opcion.closest(".card") || opcion.closest(".carta"))
        : null;
      if (scope && typeof scope.querySelector === "function") retro = scope.querySelector(".retro");
      var retroText = retro && retro.textContent ? retro.textContent.trim().replace(/\s+/g, " ") : "";
      var classes = opcion.classList;
      if (classes && classes.contains("bien")) setStatus("✓ Correcto." + (retroText ? " " + retroText : ""));
      else if (classes && classes.contains("mal")) setStatus("✗ No es esa." + (retroText ? " " + retroText : " Prueba otra vez."));
      else if (classes && classes.contains("elegida")) setStatus(retroText || "Respuesta marcada.");
    };
    if (typeof setTimeout === "function") setTimeout(announce, 0); else announce();
  }, true);

  function setPresenting(on, restore) {
    document.body.classList.toggle("presentando", on);
    present.setAttribute("aria-pressed", on ? "true" : "false");
    present.textContent = on ? "Salir de Presentar" : "Presentar";
    if (!on && restore) {
      if (typeof window.scrollTo === "function") window.scrollTo(0, savedScrollY);
      var target = savedFocus && savedFocus !== document.body && savedFocus.isConnected !== false && typeof savedFocus.focus === "function" ? savedFocus : present;
      try { target.focus({ preventScroll: true }); } catch (error) { target.focus(); }
    }
  }

  function enterPresent() {
    savedScrollY = typeof window.scrollY === "number" ? window.scrollY : 0;
    savedFocus = document.activeElement || present;
    generation += 1;
    var gen = generation;
    setPresenting(true, false);
    if (typeof window.scrollTo === "function") window.scrollTo(0, 0);
    var root = document.documentElement;
    if (!root || typeof root.requestFullscreen !== "function") {
      setStatus("Modo Presentar: pantalla limpia para la clase. Pantalla completa no disponible en este navegador.");
      return;
    }
    try {
      var result = root.requestFullscreen();
      if (result && typeof result.then === "function") {
        result.then(function () {
          ownFullscreen = document.fullscreenElement === root;
          if (gen !== generation || !document.body.classList.contains("presentando")) {
            if (document.fullscreenElement && typeof document.exitFullscreen === "function") {
              var late = document.exitFullscreen();
              if (late && typeof late.catch === "function") late.catch(function () {});
            }
            ownFullscreen = false;
            return;
          }
          setStatus("Modo Presentar: pantalla limpia para la clase.");
        }, function () {
          if (gen !== generation || !document.body.classList.contains("presentando")) return;
          /* Rejection is not failure of the lesson: keep clean screen. */
          setStatus("Modo Presentar: pantalla limpia para la clase. Pantalla completa no disponible en este navegador.");
        });
      } else {
        setStatus("Modo Presentar: pantalla limpia para la clase.");
      }
    } catch (error) {
      setStatus("Modo Presentar: pantalla limpia para la clase. Pantalla completa no disponible en este navegador.");
    }
  }

  function exitPresent() {
    generation += 1;
    var wasPresenting = document.body.classList.contains("presentando") || present.getAttribute("aria-pressed") === "true";
    setPresenting(false, true);
    ownFullscreen = false;
    setStatus("Saliste de Presentar.");
    if (wasPresenting && document.fullscreenElement && typeof document.exitFullscreen === "function") {
      try {
        var result = document.exitFullscreen();
        if (result && typeof result.catch === "function") result.catch(function () {});
      } catch (error) { /* already exited clean-screen mode */ }
    }
  }

  present.addEventListener("click", function () {
    if (document.body.classList.contains("presentando")) exitPresent();
    else enterPresent();
  });

  document.addEventListener("fullscreenchange", function () {
    if (!document.fullscreenElement && ownFullscreen && (document.body.classList.contains("presentando") || present.getAttribute("aria-pressed") === "true")) {
      generation += 1;
      ownFullscreen = false;
      setPresenting(false, true);
      setStatus("Saliste de Presentar.");
    }
  });

  document.addEventListener("keydown", function (event) {
    var tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (event.target && event.target.isContentEditable)) return;
    if (event.key === "Escape" && (document.body.classList.contains("presentando") || present.getAttribute("aria-pressed") === "true") && !document.fullscreenElement) {
      exitPresent();
    }
  });

  if (panel) {
    var summary = panel.querySelector("summary");
    if (summary) summary.setAttribute("aria-expanded", panel.open ? "true" : "false");
    panel.addEventListener("toggle", function () {
      var summary = panel.querySelector("summary");
      if (summary) summary.setAttribute("aria-expanded", panel.open ? "true" : "false");
      setStatus(panel.open ? "Panel de la sesión abierto." : "Panel de la sesión cerrado.");
    });
  }

  arabic.addEventListener("click", function () {
    var details = Array.prototype.slice.call(
      document.querySelectorAll("details.arabe-video,details.ar-det")
    );
    var on = !document.body.classList.contains("ls-arabe-on");
    if (on) {
      openedByTools = details.filter(function (detail) { return !detail.open; });
      openedByTools.forEach(function (detail) { detail.open = true; });
    } else {
      openedByTools.forEach(function (detail) { detail.open = false; });
      openedByTools = [];
    }
    document.body.classList.toggle("ls-arabe-on", on);
    /* Original S06 contract: body.con-arabe reveals .arabe/.modo-arabe/.ar. */
    document.body.classList.toggle("con-arabe", on);
    arabic.setAttribute("aria-pressed", on ? "true" : "false");
    setStatus(on ? "Ayuda en árabe abierta." : "Ayuda en árabe cerrada.");
  });
})();
