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
