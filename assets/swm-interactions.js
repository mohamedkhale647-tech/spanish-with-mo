/* Spanish with Mo — Premium interactions engine (D79, 2027-01-01).
   ONE authoritative vanilla implementation for the 10 interactions in
   .agents/skills/swm-premium-ui-interactions/SKILL.md. No dependency, no
   framework, no data collection. Styles/tokens live in the single design
   owner assets/swm-design-system.css (imported via swm-theme.css).
   UI confirmation (hold) is NOT authentication/authorization: server-side
   role gates remain mandatory and unchanged. */
(function () {
  'use strict';
  if (window.SWMInteractions) return; // idempotent: never double-register
  var VERSION = '20270101-d79r1';
  var registry = new WeakMap(); // el -> Map(type -> destroy)
  var liveRegion = null;

  function reducedMotion() {
    return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function finePointer() {
    return !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  }
  function announce(msg) {
    if (!document.body) return;
    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.className = 'swm-ix-sr-only';
      liveRegion.setAttribute('role', 'status');
      liveRegion.setAttribute('aria-live', 'polite');
      document.body.appendChild(liveRegion);
    }
    liveRegion.textContent = '';
    setTimeout(function () { liveRegion.textContent = msg; }, 30);
  }
  function register(el, type, destroy) {
    var m = registry.get(el);
    if (!m) { m = new Map(); registry.set(el, m); }
    if (m.has(type)) return false; // already initialized: no duplicate listeners
    m.set(type, destroy);
    el.setAttribute('data-swm-ix-' + type, '1');
    return true;
  }
  function on(el, ev, fn, opts, bag) {
    el.addEventListener(ev, fn, opts);
    bag.push(function () { el.removeEventListener(ev, fn, opts); });
  }
  function cleanup(el, type, bag, extra) {
    return function () {
      bag.forEach(function (f) { f(); });
      if (extra) extra();
      el.removeAttribute('data-swm-ix-' + type);
      var m = registry.get(el); if (m) m.delete(type);
    };
  }

  /* 01 — Toggle Squash: press compression + smooth release. Behavior of the
     underlying control (theme/settings/switch) is never changed. */
  function toggleSquash(el) {
    if (!el || registry.get(el)?.has('squash')) return null;
    var bag = [];
    el.classList.add('swm-ix-squash');
    function sync() {
      var onState = el.getAttribute('aria-pressed') === 'true' ||
        el.getAttribute('aria-checked') === 'true' ||
        el.getAttribute('aria-expanded') === 'true';
      el.classList.toggle('is-on', onState);
    }
    sync();
    on(el, 'pointerdown', function () { el.classList.add('is-pressed'); }, null, bag);
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(function (ev) {
      on(el, ev, function () { el.classList.remove('is-pressed'); }, null, bag);
    });
    on(el, 'keydown', function (e) {
      if (e.key === ' ' || e.key === 'Enter') el.classList.add('is-pressed');
    }, null, bag);
    on(el, 'keyup', function () { el.classList.remove('is-pressed'); setTimeout(sync, 0); }, null, bag);
    on(el, 'click', function () { setTimeout(sync, 0); }, null, bag);
    // State can change without a click (theme init, programmatic toggle):
    var mo = new MutationObserver(sync);
    mo.observe(el, { attributes: true,
      attributeFilter: ['aria-pressed', 'aria-checked', 'aria-expanded'] });
    var destroy = cleanup(el, 'squash', bag, function () { mo.disconnect();
      el.classList.remove('swm-ix-squash', 'is-pressed', 'is-on');
    });
    register(el, 'squash', destroy);
    return destroy;
  }

  /* 02 — Hold to Confirm: UI guard only for genuinely sensitive admin
     actions. Cancels on early release / pointer-leave / Escape. The real
     action (and its server authorization) runs only after a full hold. */
  function holdToConfirm(el, opts) {
    opts = opts || {};
    if (!el || registry.get(el)?.has('hold')) return null;
    var duration = Math.max(400, +(opts.duration || el.getAttribute('data-swm-hold') || 1200));
    var bag = [], raf = 0, start = 0, holding = false, armed = false, executing = false;
    el.classList.add('swm-ix-hold');
    if (!el.title) el.title = 'Mantén pulsado para confirmar';
    var bar = document.createElement('span');
    bar.className = 'swm-ix-hold-bar'; bar.setAttribute('aria-hidden', 'true');
    el.appendChild(bar);
    if (!el.getAttribute('aria-describedby')) {
      var hintId = 'swm-ix-hold-hint';
      if (!document.getElementById(hintId)) {
        var hint = document.createElement('span');
        hint.id = hintId; hint.className = 'swm-ix-sr-only';
        hint.textContent = 'Mantén pulsado para confirmar.';
        document.body.appendChild(hint);
      }
      el.setAttribute('aria-describedby', hintId);
    }
    function setProgress(p) { bar.style.transform = 'scaleX(' + p + ')'; }
    function cancel(announceIt) {
      if (!holding) return;
      holding = false; cancelAnimationFrame(raf); setProgress(0);
      el.classList.remove('is-holding');
      if (announceIt) announce('Confirmación cancelada.');
    }
    function complete() {
      holding = false; setProgress(0); el.classList.remove('is-holding');
      if (executing) return; // double-execution guard
      executing = true;
      announce('Confirmado.');
      try {
        if (typeof opts.onConfirm === 'function') opts.onConfirm(el);
        else { armed = true; el.click(); armed = false; }
      } finally { setTimeout(function () { executing = false; }, 600); }
    }
    function tick(now) {
      if (!holding) return;
      var p = Math.min(1, (now - start) / duration);
      setProgress(p);
      if (p >= 1) complete(); else raf = requestAnimationFrame(tick);
    }
    function begin(e) {
      if (executing || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      if (e && e.type === 'pointerdown' && e.button !== 0) return;
      holding = true; start = performance.now();
      el.classList.add('is-holding');
      announce('Mantén pulsado para confirmar…');
      raf = requestAnimationFrame(tick);
    }
    on(el, 'pointerdown', begin, null, bag);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
      on(el, ev, function () { cancel(true); }, null, bag);
    });
    on(el, 'keydown', function (e) {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); begin(e); }
      if (e.key === 'Escape') cancel(true);
    }, null, bag);
    on(el, 'keyup', function (e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); cancel(true); }
    }, null, bag);
    // A plain click (no completed hold) never reaches the real handler.
    on(el, 'click', function (e) {
      if (!armed) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true, bag);
    var destroy = cleanup(el, 'hold', bag, function () {
      cancel(false); bar.remove(); el.classList.remove('swm-ix-hold', 'is-holding');
    });
    register(el, 'hold', destroy);
    return destroy;
  }

  /* 03 — Magnetic Button: subtle desktop-only attraction, smooth return.
     Transform only; click coordinates and keyboard use are untouched. */
  function magnetic(el, opts) {
    opts = opts || {};
    if (!el || registry.get(el)?.has('magnetic')) return null;
    var max = Math.min(10, Math.max(0, +(opts.max || el.getAttribute('data-swm-magnetic') || 5)));
    var bag = [];
    el.classList.add('swm-ix-magnetic');
    on(el, 'pointermove', function (e) {
      if (!finePointer() || reducedMotion() || e.pointerType !== 'mouse') return;
      var r = el.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      el.style.setProperty('--ix-mx', (dx * max).toFixed(1) + 'px');
      el.style.setProperty('--ix-my', (dy * max * 0.6).toFixed(1) + 'px');
    }, null, bag);
    on(el, 'pointerleave', function () {
      el.style.setProperty('--ix-mx', '0px'); el.style.setProperty('--ix-my', '0px');
    }, null, bag);
    var destroy = cleanup(el, 'magnetic', bag, function () {
      el.classList.remove('swm-ix-magnetic');
      el.style.removeProperty('--ix-mx'); el.style.removeProperty('--ix-my');
    });
    register(el, 'magnetic', destroy);
    return destroy;
  }

  /* 04 — Tab Pill Glide: animated indicator over EXISTING tab groups.
     Real navigation/active state stay owned by the page; keyboard arrows
     move focus (and activate button-tabs), RTL-aware via offset geometry. */
  var tabStates = new WeakMap();
  function tabPill(container) {
    if (!container) return null;
    var existing = tabStates.get(container);
    if (existing) { existing.repair(); return existing.api; }
    var tabs = Array.prototype.slice.call(
      container.querySelectorAll('[role="tab"],button,a'));
    tabs = tabs.filter(function (t) { return !t.classList.contains('swm-ix-pill'); });
    if (tabs.length < 2) return null;
    var bag = [];
    container.classList.add('swm-ix-tabs');
    var pill = document.createElement('span');
    pill.className = 'swm-ix-pill'; pill.setAttribute('aria-hidden', 'true');
    container.prepend(pill);
    function activeTab() {
      return tabs.find(function (t) {
        return t.getAttribute('aria-selected') === 'true' ||
          t.classList.contains('on') || t.classList.contains('active') ||
          t.getAttribute('aria-current') === 'page';
      }) || tabs[0];
    }
    function place() {
      var t = activeTab(); if (!t) return;
      pill.style.width = t.offsetWidth + 'px';
      pill.style.height = t.offsetHeight + 'px';
      pill.style.transform = 'translate(' + t.offsetLeft + 'px,' + t.offsetTop + 'px)';
      pill.style.opacity = '1';
    }
    var bound = new WeakSet();
    function bindTabs() {
      tabs = Array.prototype.slice.call(
        container.querySelectorAll('[role="tab"],button,a'))
        .filter(function (t) { return !t.classList.contains('swm-ix-pill'); });
      tabs.forEach(function (t) { if (!bound.has(t)) { bound.add(t); bindTab(t); } });
    }
    function bindTab(t) {
      on(t, 'click', function () { setTimeout(place, 0); }, null, bag);
      on(t, 'keydown', function (e) {
        var i = tabs.indexOf(t);
        var rtl = getComputedStyle(container).direction === 'rtl';
        var next = null;
        if (e.key === 'ArrowRight') next = rtl ? i - 1 : i + 1;
        if (e.key === 'ArrowLeft') next = rtl ? i + 1 : i - 1;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        var target = tabs[(next + tabs.length) % tabs.length];
        target.focus();
        if (target.getAttribute('role') === 'tab' && target.tagName === 'BUTTON') target.click();
      }, null, bag);
    }
    bindTabs();
    var mo = new MutationObserver(function () { place(); });
    mo.observe(container, { attributes: true, subtree: true,
      attributeFilter: ['aria-selected', 'class', 'aria-current'] });
    // Pages re-render tab lists via innerHTML (alumnos/tareas), which wipes
    // the pill and replaces tab buttons: repair instead of dying silently.
    function repair() {
      if (!container.contains(pill)) container.prepend(pill);
      bindTabs(); place();
    }
    var childMo = new MutationObserver(function () {
      if (!container.contains(pill)) repair();
    });
    childMo.observe(container, { childList: true });
    var ro = ('ResizeObserver' in window) ? new ResizeObserver(place) : null;
    if (ro) ro.observe(container);
    on(window, 'resize', place, null, bag);
    requestAnimationFrame(place);
    var destroy = cleanup(container, 'tabs', bag, function () {
      mo.disconnect(); childMo.disconnect(); if (ro) ro.disconnect();
      pill.remove(); container.classList.remove('swm-ix-tabs');
      tabStates.delete(container);
    });
    register(container, 'tabs', destroy);
    var api = { destroy: destroy, refresh: place };
    tabStates.set(container, { repair: repair, api: api });
    return api;
  }

  /* 05 — Skeleton Handoff: content-shaped placeholders with honest
     error/retry/empty states. Never fabricates data or fake success. */
  function skeleton(container, opts) {
    opts = opts || {};
    if (!container) return null;
    var rows = Math.min(8, Math.max(1, +(opts.rows || container.getAttribute('data-swm-skeleton') || 3)));
    function show() {
      container.setAttribute('aria-busy', 'true');
      var wrap = document.createElement('div');
      wrap.className = 'swm-ix-skeleton'; wrap.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < rows; i++) {
        var r = document.createElement('div');
        r.className = 'swm-ix-skeleton-row';
        r.innerHTML = '<span class="swm-ix-sk-line w60"></span><span class="swm-ix-sk-line w90"></span><span class="swm-ix-sk-line w40"></span>';
        wrap.appendChild(r);
      }
      container.replaceChildren(wrap);
      announce(opts.loadingText || 'Cargando…');
    }
    function done(content) {
      container.removeAttribute('aria-busy');
      if (content != null) {
        if (typeof content === 'string') container.innerHTML = content;
        else container.replaceChildren(content);
      }
      container.classList.add('swm-ix-handoff');
      setTimeout(function () { container.classList.remove('swm-ix-handoff'); }, 400);
    }
    function empty(text) {
      done();
      var p = document.createElement('p');
      p.className = 'swm-ix-empty'; p.textContent = text || 'Sin resultados.';
      container.replaceChildren(p);
    }
    function error(text, onRetry) {
      done();
      var box = document.createElement('div');
      box.className = 'swm-ix-error'; box.setAttribute('role', 'alert');
      var p = document.createElement('p');
      p.textContent = text || 'No se pudo cargar. Revisa tu conexión.';
      box.appendChild(p);
      if (typeof onRetry === 'function') {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'btn ghost'; b.textContent = 'Reintentar';
        b.addEventListener('click', function () { show(); onRetry(); });
        box.appendChild(b);
      }
      container.replaceChildren(box);
    }
    return { show: show, done: done, empty: empty, error: error };
  }
  /* Auto skeleton: only for containers explicitly marked AND still empty at
     init; hands off as soon as the page renders real content into them. */
  function autoSkeleton(container) {
    if (!container || registry.get(container)?.has('skeleton')) return null;
    if (container.children.length || container.textContent.trim()) return null;
    var sk = skeleton(container);
    sk.show();
    var mo = new MutationObserver(function () {
      var real = Array.prototype.some.call(container.children, function (c) {
        return !c.classList.contains('swm-ix-skeleton');
      });
      if (real) { mo.disconnect(); clearTimeout(timer); container.removeAttribute('aria-busy');
        container.classList.add('swm-ix-handoff');
        setTimeout(function () { container.classList.remove('swm-ix-handoff'); }, 400); }
    });
    mo.observe(container, { childList: true });
    // Never spin forever: if the page never renders (auth/API failure),
    // hand off to an honest error + retry instead of fake loading.
    var timer = setTimeout(function () {
      if (container.querySelector('.swm-ix-skeleton')) {
        mo.disconnect();
        sk.error('No se pudo cargar este contenido. Puede que necesites iniciar sesión o revisar tu conexión.',
          function () { location.reload(); });
      }
    }, 8000);
    var destroy = cleanup(container, 'skeleton', [], function () {
      mo.disconnect(); clearTimeout(timer);
    });
    register(container, 'skeleton', destroy);
    return destroy;
  }

  /* 06 — Button to Progress: idle/loading/success/error reflecting the
     REAL async result. Never marks open answers validated. */
  function buttonProgress(el) {
    if (!el) return null;
    var original = el.innerHTML;
    function setState(state, text) {
      el.setAttribute('data-swm-ix-state', state);
      el.classList.toggle('swm-ix-btn-loading', state === 'loading');
      el.classList.toggle('swm-ix-btn-success', state === 'success');
      el.classList.toggle('swm-ix-btn-error', state === 'error');
      if (state === 'loading') { el.setAttribute('aria-busy', 'true'); el.disabled = true; }
      else { el.removeAttribute('aria-busy'); el.disabled = false; }
      if (text) el.textContent = text;
      if (state === 'idle') el.innerHTML = original;
    }
    function run(fn, labels) {
      labels = labels || {};
      if (el.getAttribute('data-swm-ix-state') === 'loading') return Promise.reject(new Error('busy'));
      setState('loading', labels.loading || 'Guardando…');
      return Promise.resolve().then(fn).then(function (v) {
        setState('success', labels.success || 'Guardado ✓');
        announce(labels.success || 'Guardado.');
        setTimeout(function () {
          if (el.getAttribute('data-swm-ix-state') === 'success') setState('idle');
        }, 1800);
        return v;
      }, function (err) {
        setState('error', labels.error || 'No se guardó. Reintenta');
        announce(labels.error || 'No se pudo guardar.');
        setTimeout(function () {
          if (el.getAttribute('data-swm-ix-state') === 'error') setState('idle');
        }, 2600);
        throw err;
      });
    }
    return { run: run, setState: setState };
  }
  /* Auto: reflect existing aria-busy save/submit flows with a spinner.
     Success/error text remains owned by the page (no invented success). */
  function autoButtonProgress(el) {
    if (!el || registry.get(el)?.has('progress')) return null;
    el.classList.add('swm-ix-progress-btn');
    var mo = new MutationObserver(function () {
      el.classList.toggle('swm-ix-btn-loading', el.getAttribute('aria-busy') === 'true');
    });
    mo.observe(el, { attributes: true, attributeFilter: ['aria-busy'] });
    var destroy = cleanup(el, 'progress', [], function () {
      mo.disconnect(); el.classList.remove('swm-ix-progress-btn', 'swm-ix-btn-loading');
    });
    register(el, 'progress', destroy);
    return destroy;
  }

  /* 07 — Origin-aware Menu: enhances EXISTING menus (page owns toggling
     and permissions). Origin animation, viewport flip, Escape/outside
     dismissal, arrow-key navigation, focus return. */
  function menu(trigger, panel) {
    if (!trigger) return null;
    panel = panel || (trigger.getAttribute('aria-controls') &&
      document.getElementById(trigger.getAttribute('aria-controls')));
    if (!panel || registry.get(trigger)?.has('menu')) return null;
    var bag = [];
    panel.classList.add('swm-ix-menu');
    function isOpen() {
      return trigger.getAttribute('aria-expanded') === 'true' &&
        !panel.hidden && getComputedStyle(panel).display !== 'none';
    }
    function place() {
      var r = trigger.getBoundingClientRect();
      var rtl = getComputedStyle(trigger).direction === 'rtl';
      panel.style.transformOrigin =
        (rtl ? 'calc(100% - ' + (r.width / 2) + 'px)' : (r.width / 2) + 'px') + ' top';
      var spaceBelow = innerHeight - r.bottom;
      panel.classList.toggle('swm-ix-menu-above', spaceBelow < 260 && r.top > spaceBelow);
    }
    function items() {
      return Array.prototype.slice.call(panel.querySelectorAll(
        'a[href],button:not([disabled]),[role="menuitem"],[role="option"]'));
    }
    var wasOpen = false;
    var mo = new MutationObserver(function () {
      var open = isOpen();
      if (open === wasOpen) return; // place() mutates style/class: no ping-pong
      wasOpen = open;
      if (open) { place(); panel.classList.add('is-open'); }
      else panel.classList.remove('is-open');
    });
    mo.observe(trigger, { attributes: true, attributeFilter: ['aria-expanded'] });
    mo.observe(panel, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
    // Capture phase + stopPropagation: pages may have their own menu key
    // handlers; without single ownership ArrowDown moved focus twice
    // (verified on homepage niveles menu, D79 audit probe).
    on(document, 'keydown', function (e) {
      if (!isOpen()) return;
      // Only own keys when focus is on the trigger or inside the panel:
      // Escape/arrows in a search input must reach the input (audit fix).
      if (!panel.contains(document.activeElement) &&
          document.activeElement !== trigger) return;
      if (e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation();
        trigger.click(); trigger.focus(); return;
      }
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(e.key) < 0) return;
      var list = items(); if (!list.length) return;
      e.preventDefault(); e.stopPropagation();
      var i = list.indexOf(document.activeElement);
      var n = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1
        : e.key === 'ArrowDown' ? i + 1 : i - 1;
      list[(n + list.length) % list.length].focus();
    }, true, bag);
    on(document, 'pointerdown', function (e) {
      if (isOpen() && !panel.contains(e.target) && !trigger.contains(e.target)) {
        trigger.click();
      }
    }, null, bag);
    var destroy = cleanup(trigger, 'menu', bag, function () {
      mo.disconnect(); panel.classList.remove('swm-ix-menu', 'is-open', 'swm-ix-menu-above');
    });
    register(trigger, 'menu', destroy);
    return destroy;
  }

  /* 08 — Search Expand: enhances the EXISTING global/local search inputs.
     Expansion from trigger, focus, Escape, clear button, RTL-safe. The
     search logic itself is untouched (no second search implementation). */
  function searchExpand(input) {
    if (!input || registry.get(input)?.has('search')) return null;
    var wrap = input.closest('.swm-gsearch,.search,.search-wrap') || input.parentElement;
    if (!wrap) return null;
    var bag = [];
    wrap.classList.add('swm-ix-search');
    // Never duplicate a clear control the page already owns (alumnos
    // #clearSearch): enhance expansion/Escape only in that case.
    var pageClear = wrap.querySelector(
      '#clearSearch,button[aria-label="Limpiar búsqueda"],button[aria-label="Borrar búsqueda"]');
    var clear = pageClear || document.createElement('button');
    if (!pageClear) {
      clear.type = 'button'; clear.className = 'swm-ix-search-clear';
      clear.setAttribute('aria-label', 'Borrar búsqueda');
      clear.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    }
    if (!pageClear) { clear.hidden = !input.value; wrap.appendChild(clear); }
    function syncClear() { if (!pageClear) clear.hidden = !input.value; }
    on(input, 'focus', function () { wrap.classList.add('is-expanded'); }, null, bag);
    on(input, 'blur', function () {
      setTimeout(function () { if (!wrap.contains(document.activeElement)) wrap.classList.remove('is-expanded'); }, 120);
    }, null, bag);
    on(input, 'input', syncClear, null, bag);
    on(input, 'keydown', function (e) {
      if (e.key === 'Escape' && input.value) {
        input.value = ''; syncClear();
        input.dispatchEvent(new Event('input', { bubbles: true }));
      } else if (e.key === 'Escape') { input.blur(); }
    }, null, bag);
    if (!pageClear) on(clear, 'click', function () {
      input.value = ''; syncClear();
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    }, null, bag);
    var destroy = cleanup(input, 'search', bag, function () {
      if (!pageClear) clear.remove();
      wrap.classList.remove('swm-ix-search', 'is-expanded');
    });
    register(input, 'search', destroy);
    return destroy;
  }

  /* 09 — Velocity Tilt: decorative previews ONLY (catalogue/course cards).
     Desktop fine-pointer, velocity-smoothed, hard rotation cap. */
  function tilt(el, opts) {
    opts = opts || {};
    if (!el || registry.get(el)?.has('tilt')) return null;
    var max = Math.min(6, Math.max(0, +(opts.max || el.getAttribute('data-swm-tilt') || 4)));
    var bag = [], raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, lastX = null, lastT = 0;
    el.classList.add('swm-ix-tilt');
    function loop() {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      el.style.transform = 'perspective(900px) rotateX(' + cy.toFixed(2) +
        'deg) rotateY(' + cx.toFixed(2) + 'deg)';
      if (Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01) raf = requestAnimationFrame(loop);
      else if (!tx && !ty) el.style.transform = '';
    }
    on(el, 'pointermove', function (e) {
      if (!finePointer() || reducedMotion() || e.pointerType !== 'mouse') return;
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      var now = performance.now();
      var velocity = lastX === null ? 0 : Math.abs(e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX; lastT = now;
      var damp = Math.max(0.35, 1 - Math.min(0.65, velocity * 0.25)); // fast move = less tilt
      tx = px * max * 2 * damp; ty = -py * max * 2 * damp;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    }, null, bag);
    on(el, 'pointerleave', function () {
      tx = 0; ty = 0; lastX = null;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    }, null, bag);
    var destroy = cleanup(el, 'tilt', bag, function () {
      cancelAnimationFrame(raf); el.style.transform = ''; el.classList.remove('swm-ix-tilt');
    });
    register(el, 'tilt', destroy);
    return destroy;
  }

  /* 10 — Liquid Heart: fluid fill favorite/reaction control. Engine+API
     only until a real favorite control exists; creates NO social system,
     table, endpoint or data collection. State is the caller's callback. */
  function liquidHeart(el, opts) {
    opts = opts || {};
    if (!el || registry.get(el)?.has('heart')) return null;
    var bag = [];
    el.classList.add('swm-ix-heart');
    if (!el.querySelector('.swm-ix-heart-svg')) {
      // Prepend the SVG; never wipe an existing label/content.
      el.insertAdjacentHTML('afterbegin', '<svg class="swm-ix-heart-svg" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' +
        '<defs><clipPath id="swm-ix-heart-clip-' + Math.random().toString(36).slice(2, 8) + '">' +
        '<path d="M12 21s-7.5-4.7-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.4 5 18.3 5c3.4 0 5.3 3.6 3.7 6.7C19.5 16.3 12 21 12 21Z" transform="scale(.92) translate(1,0)"/></clipPath></defs>' +
        '<path class="swm-ix-heart-outline" d="M12 20.5s-7-4.4-9.3-8.7C1.2 8.9 3 5.5 6.1 5.5c1.9 0 3.2 1 4 2.2l1.9 2.6 1.9-2.6c.8-1.2 2.1-2.2 4-2.2 3.1 0 4.9 3.4 3.4 6.3C19 16.1 12 20.5 12 20.5Z" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
        '<rect class="swm-ix-heart-fill" x="0" y="24" width="24" height="24"/></svg>');
      var clip = el.querySelector('clipPath');
      el.querySelector('.swm-ix-heart-fill')
        .setAttribute('clip-path', 'url(#' + clip.id + ')');
    }
    function sync() {
      var onState = el.getAttribute('aria-pressed') === 'true';
      el.classList.toggle('is-on', onState);
    }
    if (!el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', 'false');
    sync();
    on(el, 'click', function () {
      var next = el.getAttribute('aria-pressed') !== 'true';
      el.setAttribute('aria-pressed', String(next));
      el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop');
      sync();
      if (typeof opts.onToggle === 'function') opts.onToggle(next, el);
    }, null, bag);
    var destroy = cleanup(el, 'heart', bag, function () {
      el.classList.remove('swm-ix-heart', 'is-on', 'is-pop');
    });
    register(el, 'heart', destroy);
    return destroy;
  }

  /* Auto-init over existing surfaces. Explicit data attributes always win;
     known existing controls are enhanced in place, never duplicated. */
  function init(root) {
    root = root || document;
    var q = function (sel) {
      var found = Array.prototype.slice.call(root.querySelectorAll(sel));
      if (root.nodeType === 1 && root.matches && root.matches(sel)) found.unshift(root);
      return found;
    };
    q('[data-swm-toggle],#swm-theme-btn,.swm-theme-btn,[role="switch"]').forEach(toggleSquash);
    q('[data-swm-hold]').forEach(function (el) { holdToConfirm(el); });
    q('[data-swm-magnetic]').forEach(function (el) { magnetic(el); });
    q('[data-swm-tabs],[role="tablist"],.tabs').forEach(function (el) { tabPill(el); });
    q('[data-swm-skeleton]').forEach(autoSkeleton);
    q('[data-swm-progress],button[aria-busy]').forEach(autoButtonProgress);
    q('[aria-haspopup][aria-controls]').forEach(function (el) { menu(el); });
    q('[data-global-search],input#q[type="search"],input#q[inputmode="search"]').forEach(searchExpand);
    q('[data-swm-tilt]').forEach(function (el) { tilt(el); });
    q('[data-swm-heart]').forEach(function (el) { liquidHeart(el); });
    return api;
  }
  function destroyAll(root) {
    root = root || document;
    root.querySelectorAll('[data-swm-ix-squash],[data-swm-ix-hold],[data-swm-ix-magnetic],' +
      '[data-swm-ix-tabs],[data-swm-ix-skeleton],[data-swm-ix-progress],[data-swm-ix-menu],' +
      '[data-swm-ix-search],[data-swm-ix-tilt],[data-swm-ix-heart]').forEach(function (el) {
      var m = registry.get(el);
      if (m) Array.prototype.slice.call(m.values()).forEach(function (d) { d(); });
    });
  }

  var api = {
    version: VERSION, init: init, destroyAll: destroyAll, announce: announce,
    reducedMotion: reducedMotion,
    toggleSquash: toggleSquash, holdToConfirm: holdToConfirm, magnetic: magnetic,
    tabPill: tabPill, skeleton: skeleton, buttonProgress: buttonProgress,
    menu: menu, searchExpand: searchExpand, tilt: tilt, liquidHeart: liquidHeart
  };
  window.SWMInteractions = api;

  function boot() {
    init(document);
    // Late-rendered existing controls (teacher/student shells, lists):
    // enhance once, idempotently; never fight the page's own rendering.
    var pending = false;
    var SELECTOR = '[data-swm-toggle],[data-swm-hold],[data-swm-magnetic],' +
      '[data-swm-tabs],[role="tablist"],[role="tab"],.tabs,[data-swm-skeleton],[data-swm-progress],' +
      '[aria-haspopup][aria-controls],[data-global-search],input#q,' +
      '[data-swm-tilt],[data-swm-heart],[role="switch"],#swm-theme-btn';
    var mo = new MutationObserver(function (records) {
      if (pending) return;
      // Only react to genuinely new enhanceable controls. Our own injected
      // nodes (pill/clear/bar/heart svg/skeleton) must never retrigger init:
      // observer ping-pong with page shells can starve the main thread.
      var relevant = records.some(function (r) {
        return Array.prototype.some.call(r.addedNodes, function (n) {
          if (n.nodeType !== 1) return false;
          if (n.className && String(n.className).indexOf('swm-ix-') === 0) return false;
          return (n.matches && n.matches(SELECTOR)) ||
            (n.querySelector && !!n.querySelector(SELECTOR));
        });
      });
      if (!relevant) return;
      pending = true;
      // Microtask, not a throttle delay: a dynamically rendered hold button
      // (Revocar/Eliminar) must be guarded before the user can click it.
      // A 400ms window let a plain click execute unguarded (audit probe).
      queueMicrotask(function () {
        mo.disconnect();
        try { init(document); } finally {
          pending = false;
          if (document.body) mo.observe(document.body, { childList: true, subtree: true });
        }
      });
    });
    if (document.body) mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
