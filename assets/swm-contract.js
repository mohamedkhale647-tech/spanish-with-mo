/* Spanish with Mo contrato UX: badge de version + dialog accesible patron
   Radix Primitives (radix-ui/primitives) con <dialog> nativo.
   Iconos: Lucide (lucide-icons/lucide) SVG inline. Sin librerias.
   swm-contract-dialog-visible-20261229
   swm-contract-badge-scope-visible-20261229: la marca interna de version
   es solo para Mohamed en las paginas del profesor; nunca se pinta en la
   portada, el acceso, Sesiones ni el panel del alumno. */
(function () {
  'use strict';
  if (window.__swmContractDialog20261229) return;
  window.__swmContractDialog20261229 = true;

  var lastOutsideFocus = null;

  function isFocusable(el) {
    return !!el && el !== document.body && el.isConnected &&
      typeof el.focus === 'function' && !el.disabled &&
      el.getAttribute('aria-hidden') !== 'true';
  }

  function rememberFocus(el) {
    if (!isFocusable(el)) return;
    if (el.closest && el.closest('dialog')) return;
    lastOutsideFocus = el;
  }

  var TEACHER_BADGE_PATH =
    /^\/app\/(?:profesor|alumnos|calendario|tareas|rendimiento|herramientas|acceso)(?:\/|$)/;

  function ensureBadge() {
    if (!document.body) return;
    var existing = document.querySelector('.swm-build-badge');
    if (!TEACHER_BADGE_PATH.test(window.location.pathname || '')) {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;
    var badge = document.createElement('div');
    badge.className = 'swm-build-badge';
    badge.textContent = 'Contrato UX · 29 dic · v5';
    badge.setAttribute('aria-hidden', 'true');
    document.body.appendChild(badge);
  }

  function returnTarget(dialog) {
    var named = dialog.dataset.returnFocus &&
      document.getElementById(dialog.dataset.returnFocus);
    if (isFocusable(named) && !dialog.contains(named)) return named;
    if (isFocusable(lastOutsideFocus) && !dialog.contains(lastOutsideFocus)) {
      return lastOutsideFocus;
    }
    return document.querySelector(
      'main [href], main button:not([disabled]), [role="main"] [href], ' +
      '[role="main"] button:not([disabled]), h1[tabindex="-1"]'
    );
  }

  function wireDialog(dialog) {
    if (!dialog || dialog.dataset.swmContractDialog === '1') return;
    dialog.dataset.swmContractDialog = '1';

    dialog.addEventListener('click', function (event) {
      if (event.target !== dialog) return;
      var rect = dialog.getBoundingClientRect();
      var outside = event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom;
      if (outside) dialog.close();
    });

    dialog.addEventListener('close', function () {
      var target = returnTarget(dialog);
      if (!target) return;
      window.setTimeout(function () {
        if (isFocusable(target) && !dialog.contains(target)) {
          target.focus({ preventScroll: true });
        }
      }, 0);
    });
  }

  function wireDialogs(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.matches && root.matches('dialog')) wireDialog(root);
    root.querySelectorAll('dialog').forEach(wireDialog);
  }

  function init() {
    ensureBadge();
    wireDialogs(document);

    document.addEventListener('focusin', function (event) {
      rememberFocus(event.target);
    }, true);
    document.addEventListener('pointerdown', function (event) {
      var control = event.target.closest &&
        event.target.closest('button,a[href],input,select,textarea,summary,[tabindex]');
      rememberFocus(control || event.target);
    }, true);

    if (window.MutationObserver && document.body) {
      new window.MutationObserver(function (records) {
        records.forEach(function (record) {
          record.addedNodes.forEach(function (node) {
            if (node.nodeType === 1) wireDialogs(node);
          });
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
