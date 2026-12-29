/* Spanish with Mo · session header shell (visible batch 2026-12-28)
   Sesión 6 already ships Presentar/Panel/بالعربي/Libro; the other
   B1.1 sessions only had reloj + Empezar la clase. This adds the same
   header actions there, with real behavior, and keyboard support for
   the step pills everywhere. No auth, no data, no content changes. */
(function () {
  if (!/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname)) return;

  function build() {
    if (!document.body || document.body.dataset.swmShell) return;
    var actions = document.querySelector('.top-actions,.derecha');
    if (!actions) return;
    document.body.dataset.swmShell = '1';

    /* Skip link to the lesson body */
    var main = document.querySelector('main');
    if (main && !document.querySelector('.swm-skip')) {
      if (!main.id) main.id = 'contenido-sesion';
      var skip = document.createElement('a');
      skip.className = 'swm-skip';
      skip.href = '#' + main.id;
      skip.textContent = 'Saltar a la sesión';
      document.body.insertBefore(skip, document.body.firstChild);
    }

    var status = document.createElement('span');
    status.className = 'swm-shell-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
    document.body.appendChild(status);

    /* Only inject where the session does not already ship the actions
       (Sesión 6 keeps its own Presentar/Panel/بالعربي handlers). */
    if (!document.getElementById('botonPresentar')) {
      var frag = document.createDocumentFragment();

      var presentar = document.createElement('button');
      presentar.type = 'button';
      presentar.id = 'shellPresentar';
      presentar.textContent = 'Presentar';
      presentar.setAttribute('aria-pressed', 'false');
      presentar.title = 'Pantalla completa para presentar la sesión';

      var panel = document.createElement('a');
      panel.id = 'shellPanel';
      panel.href = '/panel/';
      panel.textContent = 'Panel';

      var arabe = document.createElement('button');
      arabe.type = 'button';
      arabe.id = 'shellArabe';
      arabe.lang = 'ar';
      arabe.setAttribute('aria-pressed', 'false');
      arabe.title = 'Mostrar u ocultar el apoyo en árabe';
      arabe.innerHTML = '<span class="punto" aria-hidden="true"></span>بالعربي';

      frag.appendChild(presentar);
      frag.appendChild(panel);
      frag.appendChild(arabe);
      actions.insertBefore(frag, actions.firstChild);

      /* Presentar: fullscreen + focused reading; Esc / button exits.
         If fullscreen is unavailable the focused mode still applies. */
      var wasFullscreen = false;
      function setPresenting(on) {
        document.body.classList.toggle('swm-presentando', on);
        presentar.setAttribute('aria-pressed', on ? 'true' : 'false');
        status.textContent = on ? 'Modo Presentar activado' : 'Modo Presentar desactivado';
      }
      presentar.addEventListener('click', function () {
        var on = !document.body.classList.contains('swm-presentando');
        setPresenting(on);
        if (on) {
          window.scrollTo(0, 0);
          if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen()
              .then(function () { wasFullscreen = true; })
              .catch(function () { wasFullscreen = false; });
          }
        } else if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        }
      });
      document.addEventListener('fullscreenchange', function () {
        if (!document.fullscreenElement && wasFullscreen) {
          wasFullscreen = false;
          setPresenting(false);
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && document.body.classList.contains('swm-presentando') && !document.fullscreenElement) {
          setPresenting(false);
        }
      });

      /* بالعربي: open/close every Arabic support block at once.
         Blocks the student opened by hand stay as they were when
         turning off only if they were already open before. */
      var openedByShell = [];
      arabe.addEventListener('click', function () {
        var on = arabe.getAttribute('aria-pressed') !== 'true';
        arabe.setAttribute('aria-pressed', on ? 'true' : 'false');
        document.body.classList.toggle('con-arabe', on);
        if (on) {
          openedByShell = [];
          document.querySelectorAll('details.ar-det').forEach(function (d) {
            if (!d.open) { d.open = true; openedByShell.push(d); }
          });
          status.textContent = 'Apoyo en árabe visible';
        } else {
          openedByShell.forEach(function (d) { d.open = false; });
          openedByShell = [];
          status.textContent = 'Apoyo en árabe oculto';
        }
      });
    } else {
      /* Sesión 6: wire Panel to its board for assistive tech. */
      var tablero = document.getElementById('botonTablero');
      if (tablero && document.getElementById('panelTablero')) {
        tablero.setAttribute('aria-controls', 'panelTablero');
      }
    }

    /* Step pills: arrow-key navigation + keep the active pill in view
       inside the horizontal strip (mobile). RTL arrows follow the
       visual direction. */
    var pills = [].slice.call(document.querySelectorAll('.stepbar .step-link,.menu-pasos .paso')).slice(0, 7);
    pills.forEach(function (pill, i) {
      pill.addEventListener('keydown', function (e) {
        var rtl = document.documentElement.dir === 'rtl' || document.body.dir === 'rtl';
        var next = null;
        if (e.key === 'ArrowRight') next = pills[i + (rtl ? -1 : 1)];
        else if (e.key === 'ArrowLeft') next = pills[i + (rtl ? 1 : -1)];
        else if (e.key === 'Home') next = pills[0];
        else if (e.key === 'End') next = pills[pills.length - 1];
        if (next) { e.preventDefault(); next.focus(); }
      });
    });
    function revealActive() {
      var active = pills.filter(function (p) {
        return p.getAttribute('aria-current') === 'step' || p.classList.contains('act') || p.classList.contains('activo') || p.classList.contains('on');
      })[0];
      if (!active) return;
      var strip = active.parentElement;
      if (strip && strip.scrollWidth > strip.clientWidth) {
        active.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    }
    revealActive();
    window.addEventListener('hashchange', function () { setTimeout(revealActive, 60); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
  /* swm-theme.js injects Libro/night/lang after load; run once more
     so order/hierarchy settle with the final header. */
  window.addEventListener('load', function () { setTimeout(build, 300); });
})();
