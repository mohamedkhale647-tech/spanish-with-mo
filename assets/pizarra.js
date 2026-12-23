/* Pizarra · lienzo infinito (estilo Ziteboard) para las páginas de sesión.
   Sin dependencias, sin build, sin servidor: todo vive en el navegador.
   Se monta sola en cualquier panel con data-pizarra="1" (tablero dentro de la página)
   o en el panel #board de las sesiones que abren la pizarra a pantalla completa. */
(function () {
  'use strict';

  var FONT = 'Inter,system-ui,-apple-system,"Segoe UI",sans-serif';
  var TEXT_SIZE = 26;   // unidades de mundo
  var GRID = 40;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function mount(panel, opts) {
    opts = opts || {};
    var cv = panel.querySelector('canvas');
    if (!cv) return null;
    var host = cv.parentNode;
    var ctx = cv.getContext('2d');
    var DPR = Math.min(window.devicePixelRatio || 1, 2.5);
    var W = 0, H = 0;
    var overlay = !!opts.overlay;

    var S = {
      tool: 'pen', color: '#0E3A6E', width: 3.4,
      objs: [], hist: [[]], hi: 0,
      view: { s: 1, tx: 0, ty: 0 },
      sel: null, draft: null, mode: null
    };

    function rect() { return cv.getBoundingClientRect(); }
    function toWorld(ev) {
      var r = rect();
      return { x: (ev.clientX - r.left - S.view.tx) / S.view.s, y: (ev.clientY - r.top - S.view.ty) / S.view.s };
    }
    function toScreen(p) { return { x: p.x * S.view.s + S.view.tx, y: p.y * S.view.s + S.view.ty }; }

    /* ---------- historial ---------- */
    function push() {
      S.hist = S.hist.slice(0, S.hi + 1);
      S.hist.push(clone(S.objs));
      if (S.hist.length > 90) S.hist.shift();
      S.hi = S.hist.length - 1;
      syncButtons();
    }
    function undo() {
      if (S.hi <= 0) return;
      S.hi--; S.objs = clone(S.hist[S.hi]); S.sel = null; S.draft = null; render(); syncButtons();
    }
    function redo() {
      if (S.hi >= S.hist.length - 1) return;
      S.hi++; S.objs = clone(S.hist[S.hi]); S.sel = null; S.draft = null; render(); syncButtons();
    }
    function clearAll() {
      if (!S.objs.length) return;
      S.objs = []; S.sel = null; S.draft = null; push(); render(); toast('Pizarra borrada');
    }

    /* ---------- dibujo ---------- */
    function strokePath(c, pts) {
      if (pts.length === 1) {
        c.beginPath();
        c.arc(pts[0].x, pts[0].y, Math.max(0.6, (c.lineWidth || 2) / 2), 0, Math.PI * 2);
        c.fillStyle = c.strokeStyle;
        c.fill();
        return;
      }
      c.beginPath();
      c.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 2) {
        c.lineTo(pts[1].x, pts[1].y);
      } else {
        for (var i = 1; i < pts.length - 1; i++) {
          var mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
          c.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        var last = pts[pts.length - 1];
        c.lineTo(last.x, last.y);
      }
      c.stroke();
    }

    function drawObj(c, o, s) {
      s = s || 1;
      if (o.type === 'stroke') {
        c.save();
        c.lineJoin = 'round';
        c.lineCap = o.kind === 'marker' ? 'butt' : 'round';
        c.lineWidth = o.w * s;
        c.strokeStyle = o.color;
        if (o.kind === 'marker') { c.globalAlpha = 0.34; c.globalCompositeOperation = 'multiply'; }
        strokePath(c, o.pts);
        c.restore();
        return;
      }
      if (o.type === 'shape') {
        c.save();
        c.strokeStyle = o.color; c.lineWidth = o.w * s;
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath();
        if (o.kind === 'line') { c.moveTo(o.x1, o.y1); c.lineTo(o.x2, o.y2); }
        else if (o.kind === 'rect') { c.rect(Math.min(o.x1, o.x2), Math.min(o.y1, o.y2), Math.abs(o.x2 - o.x1), Math.abs(o.y2 - o.y1)); }
        else if (o.kind === 'ellipse') { c.ellipse((o.x1 + o.x2) / 2, (o.y1 + o.y2) / 2, Math.abs(o.x2 - o.x1) / 2, Math.abs(o.y2 - o.y1) / 2, 0, 0, Math.PI * 2); }
        c.stroke();
        c.restore();
        return;
      }
      if (o.type === 'text') {
        c.save();
        c.fillStyle = o.color;
        c.textBaseline = 'top';
        c.font = o.size * s + 'px ' + FONT;
        var lines = o.text.split('\n');
        var lh = o.size * s * 1.28;
        for (var i = 0; i < lines.length; i++) c.fillText(lines[i], o.x, o.y + i * lh);
        c.restore();
      }
    }

    function drawGrid() {
      var step = GRID * S.view.s;
      if (step < 16 || step > 190) return;
      var ox = ((S.view.tx % step) + step) % step;
      var oy = ((S.view.ty % step) + step) % step;
      ctx.save();
      ctx.fillStyle = 'rgba(14,58,110,.13)';
      for (var x = ox; x < W; x += step) {
        for (var y = oy; y < H; y += step) ctx.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
      }
      ctx.restore();
    }

    function boundsOf(o) {
      if (o.type === 'stroke') {
        var x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        for (var i = 0; i < o.pts.length; i++) {
          var p = o.pts[i];
          if (p.x < x1) x1 = p.x; if (p.x > x2) x2 = p.x;
          if (p.y < y1) y1 = p.y; if (p.y > y2) y2 = p.y;
        }
        var hw = o.w / 2;
        return { x: x1 - hw, y: y1 - hw, w: (x2 - x1) + o.w, h: (y2 - y1) + o.w };
      }
      if (o.type === 'shape') {
        return { x: Math.min(o.x1, o.x2) - o.w / 2, y: Math.min(o.y1, o.y2) - o.w / 2, w: Math.abs(o.x2 - o.x1) + o.w, h: Math.abs(o.y2 - o.y1) + o.w };
      }
      if (o.type === 'text') {
        ctx.save();
        ctx.font = o.size + 'px ' + FONT;
        var lines = o.text.split('\n'), wmax = 0;
        for (var k = 0; k < lines.length; k++) wmax = Math.max(wmax, ctx.measureText(lines[k]).width);
        ctx.restore();
        return { x: o.x, y: o.y, w: Math.max(8, wmax), h: lines.length * o.size * 1.28 };
      }
      return { x: 0, y: 0, w: 0, h: 0 };
    }

    function boundsAll() {
      if (!S.objs.length) return null;
      var b = null;
      S.objs.forEach(function (o) {
        var r = boundsOf(o);
        if (!b) { b = { x: r.x, y: r.y, x2: r.x + r.w, y2: r.y + r.h }; return; }
        b.x = Math.min(b.x, r.x); b.y = Math.min(b.y, r.y);
        b.x2 = Math.max(b.x2, r.x + r.w); b.y2 = Math.max(b.y2, r.y + r.h);
      });
      return { x: b.x, y: b.y, w: b.x2 - b.x, h: b.y2 - b.y };
    }

    function drawSelection() {
      var b = boundsOf(S.sel);
      var pad = 8 / S.view.s;
      ctx.save();
      ctx.strokeStyle = '#0E3A6E';
      ctx.lineWidth = 1.4 / S.view.s;
      ctx.setLineDash([6 / S.view.s, 4 / S.view.s]);
      ctx.strokeRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
      ctx.restore();
    }

    function render() {
      if (!W || !H) return;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, W, H);
      drawGrid();
      ctx.save();
      ctx.translate(S.view.tx, S.view.ty);
      ctx.scale(S.view.s, S.view.s);
      for (var i = 0; i < S.objs.length; i++) drawObj(ctx, S.objs[i]);
      if (S.draft) drawObj(ctx, { type: 'stroke', kind: S.draft.kind, color: S.draft.color, w: S.draft.w, pts: S.draft.pts });
      if (S.sel) drawSelection();
      ctx.restore();
    }

    /* ---------- reconocimiento de formas ---------- */
    function pathLen(pts) {
      var L = 0;
      for (var i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]);
      return L;
    }
    function maxDeviation(pts) {
      var a = pts[0], b = pts[pts.length - 1];
      var dx = b.x - a.x, dy = b.y - a.y;
      var n = Math.hypot(dx, dy) || 1;
      var m = 0;
      for (var i = 1; i < pts.length - 1; i++) {
        var d = Math.abs((pts[i].x - a.x) * dy - (pts[i].y - a.y) * dx) / n;
        if (d > m) m = d;
      }
      return m;
    }
    function bbox(pts) {
      var x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      pts.forEach(function (p) {
        if (p.x < x1) x1 = p.x; if (p.x > x2) x2 = p.x;
        if (p.y < y1) y1 = p.y; if (p.y > y2) y2 = p.y;
      });
      return { x: x1, y: y1, x2: x2, y2: y2, w: x2 - x1, h: y2 - y1 };
    }
    function pointSegDist(p, a, b) {
      var dx = b.x - a.x, dy = b.y - a.y;
      var L2 = dx * dx + dy * dy;
      if (!L2) return dist(p, a);
      var t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / L2, 0, 1);
      return dist(p, { x: a.x + t * dx, y: a.y + t * dy });
    }

    function recognise(pts) {
      if (!pts || pts.length < 6) return null;
      var bb = bbox(pts);
      if (Math.max(bb.w, bb.h) < 26) return null;
      var len = pathLen(pts);
      var chord = dist(pts[0], pts[pts.length - 1]);

      // línea recta
      var dev = maxDeviation(pts);
      if (chord > 34 && dev < Math.max(3.5, chord * 0.045) && len < chord * 1.35) {
        return { type: 'shape', kind: 'line', x1: pts[0].x, y1: pts[0].y, x2: pts[pts.length - 1].x, y2: pts[pts.length - 1].y };
      }
      // ¿cerrado?
      if (chord > Math.max(34, len * 0.22)) return null;

      // rectángulo: los puntos van pegados al borde de su caja, con las cuatro esquinas
      if (bb.w > 18 && bb.h > 18) {
        var mn = Math.min(bb.w, bb.h);
        var corners = [{ x: bb.x, y: bb.y }, { x: bb.x2, y: bb.y }, { x: bb.x2, y: bb.y2 }, { x: bb.x, y: bb.y2 }];
        var sum = 0, sideCount = [0, 0, 0, 0], cornerHit = [false, false, false, false];
        for (var i = 0; i < pts.length; i++) {
          var best = Infinity, bi = 0;
          for (var e = 0; e < 4; e++) {
            var d = pointSegDist(pts[i], corners[e], corners[(e + 1) % 4]);
            if (d < best) { best = d; bi = e; }
          }
          sum += best; sideCount[bi]++;
          for (var c2 = 0; c2 < 4; c2++) if (dist(pts[i], corners[c2]) < mn * 0.14) cornerHit[c2] = true;
        }
        var meanD = sum / pts.length;
        var minSide = pts.length * 0.06;
        if (meanD / mn < 0.055 && cornerHit[0] && cornerHit[1] && cornerHit[2] && cornerHit[3]
            && sideCount[0] > minSide && sideCount[1] > minSide && sideCount[2] > minSide && sideCount[3] > minSide) {
          return { type: 'shape', kind: 'rect', x1: bb.x, y1: bb.y, x2: bb.x2, y2: bb.y2 };
        }
      }

      // círculo / elipse: todos los puntos a la misma distancia del borde de su caja
      if (bb.w > 16 && bb.h > 16) {
        var cx = (bb.x + bb.x2) / 2, cy = (bb.y + bb.y2) / 2;
        var rx = bb.w / 2, ry = bb.h / 2, ok = 0;
        for (var j = 0; j < pts.length; j++) {
          var u = (pts[j].x - cx) / rx, v = (pts[j].y - cy) / ry;
          if (Math.abs(Math.sqrt(u * u + v * v) - 1) < 0.26) ok++;
        }
        if (ok / pts.length > 0.92) {
          return { type: 'shape', kind: 'ellipse', x1: bb.x, y1: bb.y, x2: bb.x2, y2: bb.y2 };
        }
      }
      return null;
    }

    /* ---------- golpes / borrado ---------- */
    function hits(o, p, tol) {
      if (o.type === 'stroke') {
        var r = o.w / 2 + tol;
        for (var k = 1; k < o.pts.length; k++) if (pointSegDist(p, o.pts[k - 1], o.pts[k]) <= r) return true;
        return o.pts.length === 1 && dist(p, o.pts[0]) <= r;
      }
      if (o.type === 'shape') {
        var w = o.w / 2 + tol;
        if (o.kind === 'line') return pointSegDist(p, { x: o.x1, y: o.y1 }, { x: o.x2, y: o.y2 }) <= w;
        if (o.kind === 'rect') {
          var c = [{ x: o.x1, y: o.y1 }, { x: o.x2, y: o.y1 }, { x: o.x2, y: o.y2 }, { x: o.x1, y: o.y2 }];
          for (var e = 0; e < 4; e++) if (pointSegDist(p, c[e], c[(e + 1) % 4]) <= w) return true;
          return false;
        }
        if (o.kind === 'ellipse') {
          var cx = (o.x1 + o.x2) / 2, cy = (o.y1 + o.y2) / 2;
          var rx = Math.abs(o.x2 - o.x1) / 2, ry = Math.abs(o.y2 - o.y1) / 2;
          if (rx <= 0 || ry <= 0) return false;
          var k2 = Math.pow((p.x - cx) / rx, 2) + Math.pow((p.y - cy) / ry, 2);
          var band = 1 + (w * 2) / Math.min(rx, ry);
          return k2 <= band && k2 >= Math.max(0, 1 - band);
        }
        return false;
      }
      if (o.type === 'text') {
        var b = boundsOf(o);
        return p.x >= b.x - tol && p.x <= b.x + b.w + tol && p.y >= b.y - tol && p.y <= b.y + b.h + tol;
      }
      return false;
    }

    function hitTest(p, tol) {
      tol = tol || 6 / S.view.s;
      for (var i = S.objs.length - 1; i >= 0; i--) if (hits(S.objs[i], p, tol)) return S.objs[i];
      return null;
    }

    function eraseAt(p) {
      var r = 13 / S.view.s;
      var changed = false;
      for (var i = S.objs.length - 1; i >= 0; i--) {
        var o = S.objs[i];
        if (o.type !== 'stroke') {
          if (hits(o, p, r)) { S.objs.splice(i, 1); changed = true; }
          continue;
        }
        var hitAny = false;
        for (var k = 0; k < o.pts.length; k++) if (dist(o.pts[k], p) <= r + o.w / 2) { hitAny = true; break; }
        if (!hitAny) continue;
        var pieces = [], run = [];
        for (var j = 0; j < o.pts.length; j++) {
          if (dist(o.pts[j], p) <= r + o.w / 2) { if (run.length > 1) pieces.push(run); run = []; }
          else run.push(o.pts[j]);
        }
        if (run.length > 1) pieces.push(run);
        var repl = pieces.map(function (pts) { return { type: 'stroke', kind: o.kind, color: o.color, w: o.w, pts: pts }; });
        S.objs.splice.apply(S.objs, [i, 1].concat(repl));
        changed = true;
      }
      if (changed) render();
    }

    /* ---------- texto ---------- */
    function openEditor(wp, existing) {
      var ta = document.createElement('textarea');
      ta.className = 'bd-textedit';
      ta.value = existing ? existing.text : '';
      ta.setAttribute('aria-label', 'Texto de la pizarra');
      var fs = Math.max(16, (existing ? existing.size : TEXT_SIZE) * S.view.s);
      var scr = toScreen(wp);
      ta.style.left = Math.round(scr.x - 4) + 'px';
      ta.style.top = Math.round(scr.y - 4) + 'px';
      ta.style.fontSize = fs + 'px';
      ta.style.color = existing ? existing.color : S.color;
      ta.style.width = Math.max(120, Math.min(360, W - scr.x - 16)) + 'px';
      ta.style.height = Math.round(fs * 1.4) + 'px';
      host.appendChild(ta);
      function grow() { ta.style.height = 'auto'; ta.style.height = Math.max(Math.round(fs * 1.4), ta.scrollHeight) + 'px'; }
      ta.addEventListener('input', grow);
      grow();
      setTimeout(function () { ta.focus(); }, 0);

      var done = false;
      function commit(cancel) {
        if (done) return;
        done = true;
        var txt = ta.value.replace(/\s+$/, '');
        ta.remove();
        if (cancel) { render(); return; }
        if (!txt.trim()) {
          if (existing) { var idx = S.objs.indexOf(existing); if (idx >= 0) { S.objs.splice(idx, 1); push(); } }
          render(); return;
        }
        if (existing) { existing.text = txt; push(); }
        else { S.objs.push({ type: 'text', x: wp.x, y: wp.y, text: txt, color: S.color, size: TEXT_SIZE }); push(); }
        render();
      }
      ta.addEventListener('blur', function () { commit(false); });
      ta.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.key === 'Escape') { e.preventDefault(); commit(false); }
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); commit(false); }
      });
    }

    /* ---------- vista ---------- */
    function setZoom(s, cx, cy) {
      s = clamp(s, 0.2, 8);
      var k = s / S.view.s;
      S.view.tx = cx - (cx - S.view.tx) * k;
      S.view.ty = cy - (cy - S.view.ty) * k;
      S.view.s = s;
      syncZoom(); render();
    }
    function zoomAt(cx, cy, f) { setZoom(S.view.s * f, cx, cy); }
    function zoomCentre(f) { setZoom(S.view.s * f, W / 2, H / 2); }
    function resetView() { S.view = { s: 1, tx: 0, ty: 0 }; syncZoom(); render(); }
    function fitView() {
      var b = boundsAll();
      if (!b) { resetView(); return; }
      var pad = 40;
      var s = clamp(Math.min((W - pad * 2) / Math.max(1, b.w), (H - pad * 2) / Math.max(1, b.h)), 0.2, 3);
      S.view.s = s;
      S.view.tx = (W - b.w * s) / 2 - b.x * s;
      S.view.ty = (H - b.h * s) / 2 - b.y * s;
      syncZoom(); render();
    }

    /* ---------- guardar imagen ---------- */
    function fileName() {
      var seg = (location.pathname || '').replace(/\/+$/, '').split('/').pop() || 'pizarra';
      return 'pizarra-' + seg + '.png';
    }
    function saveImage() {
      var b = boundsAll();
      var pad = 40;
      if (!b) b = { x: -S.view.tx / S.view.s, y: -S.view.ty / S.view.s, w: W / S.view.s, h: H / S.view.s };
      var bw = Math.max(80, b.w + pad * 2), bh = Math.max(80, b.h + pad * 2);
      var scale = clamp(2200 / bw, 0.5, 3);
      var c = document.createElement('canvas');
      c.width = Math.round(bw * scale); c.height = Math.round(bh * scale);
      var g = c.getContext('2d');
      g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, c.width, c.height);
      g.save();
      g.scale(scale, scale);
      g.translate(-b.x + pad, -b.y + pad);
      S.objs.forEach(function (o) { drawObj(g, o); });
      g.restore();
      function done(blob) {
        if (!blob) { toast('No se pudo guardar la imagen'); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = fileName(); a.rel = 'noopener';
        if (/iPad|iPhone|iPod/.test(navigator.userAgent)) a.target = '_blank';
        document.body.appendChild(a); a.click(); a.remove();
        toast('Imagen guardada');
        setTimeout(function () { URL.revokeObjectURL(url); }, 8000);
      }
      if (c.toBlob) c.toBlob(done, 'image/png');
      else { done(null); }
    }

    /* ---------- aviso ---------- */
    var toastEl = null, toastT = null;
    function toast(msg) {
      if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'bd-toast'; toastEl.setAttribute('role', 'status'); host.appendChild(toastEl); }
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 1700);
    }

    /* ---------- punteros ---------- */
    var pointers = new Map();
    var gesture = null, panLast = null, dragSel = null, spaceDown = false;

    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1) return;
      cv.focus({ preventScroll: true });
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}

      if (pointers.size === 2) {
        S.draft = null; dragSel = null; panLast = null;
        var ps = Array.from(pointers.values());
        gesture = { d: dist(ps[0], ps[1]), mid: { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 } };
        S.mode = 'gesture'; cv.classList.add('panning');
        render();
        return;
      }
      if (pointers.size > 2) return;

      var p = toWorld(e);
      if (e.button === 1 || S.tool === 'pan' || spaceDown) {
        S.mode = 'pan'; panLast = { x: e.clientX, y: e.clientY }; cv.classList.add('panning');
        return;
      }
      if (S.tool === 'select') {
        var hit = hitTest(p);
        S.sel = hit || null;
        if (hit) { dragSel = { o: hit, start: p, orig: clone(hit) }; S.mode = 'select'; }
        render(); syncButtons();
        return;
      }
      if (S.tool === 'text') { openEditor(p, null); return; }
      if (S.tool === 'eraser') { S.mode = 'erase'; eraseAt(p); return; }
      S.mode = 'draw';
      S.draft = { kind: S.tool, color: S.color, w: S.width, pts: [p] };
      render();
    });

    cv.addEventListener('pointermove', function (e) {
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (S.mode === 'gesture' && pointers.size >= 2 && gesture) {
        var ps = Array.from(pointers.values());
        var d = dist(ps[0], ps[1]);
        var mid = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
        var r = rect();
        if (gesture.d > 4) zoomAt(mid.x - r.left, mid.y - r.top, d / gesture.d);
        S.view.tx += mid.x - gesture.mid.x;
        S.view.ty += mid.y - gesture.mid.y;
        gesture = { d: d, mid: mid };
        syncZoom(); render();
        return;
      }
      if (S.mode === 'pan' && panLast) {
        S.view.tx += e.clientX - panLast.x;
        S.view.ty += e.clientY - panLast.y;
        panLast = { x: e.clientX, y: e.clientY };
        render();
        return;
      }
      if (S.mode === 'select' && dragSel) {
        var wp = toWorld(e);
        var dx = wp.x - dragSel.start.x, dy = wp.y - dragSel.start.y;
        var o = dragSel.o, orig = dragSel.orig;
        if (o.type === 'stroke') { for (var i = 0; i < orig.pts.length; i++) { o.pts[i].x = orig.pts[i].x + dx; o.pts[i].y = orig.pts[i].y + dy; } }
        else if (o.type === 'shape') { o.x1 = orig.x1 + dx; o.y1 = orig.y1 + dy; o.x2 = orig.x2 + dx; o.y2 = orig.y2 + dy; }
        else if (o.type === 'text') { o.x = orig.x + dx; o.y = orig.y + dy; }
        render();
        return;
      }
      if (S.mode === 'erase') { eraseAt(toWorld(e)); return; }
      if (S.mode === 'draw' && S.draft) {
        var q = toWorld(e);
        var lastP = S.draft.pts[S.draft.pts.length - 1];
        if (dist(q, lastP) >= 1.2 / S.view.s) { S.draft.pts.push(q); render(); }
      }
    });

    function endPointer(e) {
      if (e && e.pointerId !== undefined) pointers.delete(e.pointerId);
      if (S.mode === 'gesture') {
        if (pointers.size === 1) {
          var ps = Array.from(pointers.values());
          panLast = { x: ps[0].x, y: ps[0].y };
          S.mode = 'pan';
          return;
        }
        gesture = null; S.mode = null; cv.classList.remove('panning'); return;
      }
      if (S.mode === 'pan') { panLast = null; cv.classList.remove('panning'); S.mode = null; return; }
      if (S.mode === 'select') {
        if (dragSel) {
          var moved = JSON.stringify(dragSel.o) !== JSON.stringify(dragSel.orig);
          dragSel = null;
          if (moved) push();
        }
        S.mode = null; return;
      }
      if (S.mode === 'erase') { push(); S.mode = null; return; }
      if (S.mode === 'draw' && S.draft) {
        var d = S.draft;
        S.draft = null;
        if (d.kind === 'pen') {
          var shape = recognise(d.pts);
          if (shape) {
            shape.color = d.color; shape.w = d.w;
            S.objs.push(shape); push(); render(); S.mode = null;
            return;
          }
        }
        S.objs.push({ type: 'stroke', kind: d.kind, color: d.color, w: d.w, pts: d.pts });
        push(); render(); S.mode = null; return;
      }
      S.mode = null;
    }
    cv.addEventListener('pointerup', endPointer);
    cv.addEventListener('pointercancel', endPointer);
    cv.addEventListener('lostpointercapture', function (e) { if (pointers.has(e.pointerId)) endPointer(e); });

    cv.addEventListener('dblclick', function (e) {
      var p = toWorld(e);
      var hit = hitTest(p);
      if (hit && hit.type === 'text') { e.preventDefault(); openEditor({ x: hit.x, y: hit.y }, hit); }
    });

    cv.addEventListener('wheel', function (e) {
      if (!(e.ctrlKey || e.metaKey)) return;   // sin Ctrl, la página hace su scroll normal
      e.preventDefault();
      var r = rect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.01));
    }, { passive: false });

    cv.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === ' ') { spaceDown = true; e.preventDefault(); e.stopPropagation(); return; }
      if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'Z')) { e.preventDefault(); e.stopPropagation(); e.shiftKey ? redo() : undo(); return; }
      if ((e.ctrlKey || e.metaKey) && (k === 'y' || k === 'Y')) { e.preventDefault(); e.stopPropagation(); redo(); return; }
      if (k === 'Delete' || k === 'Backspace') {
        if (S.sel) {
          e.preventDefault(); e.stopPropagation();
          var i = S.objs.indexOf(S.sel);
          if (i >= 0) { S.objs.splice(i, 1); S.sel = null; push(); render(); }
        }
        return;
      }
      if (k === '+' || k === '=') { e.preventDefault(); e.stopPropagation(); zoomCentre(1.2); return; }
      if (k === '-') { e.preventDefault(); e.stopPropagation(); zoomCentre(1 / 1.2); return; }
      if (k === 'Escape') { S.sel = null; render(); return; }
      var map = { p: 'pen', m: 'marker', e: 'eraser', t: 'text', v: 'select', h: 'pan' };
      if (map[(k || '').toLowerCase()]) { pickTool(map[k.toLowerCase()]); }
    });
    cv.addEventListener('keyup', function (e) { if (e.key === ' ') spaceDown = false; });

    /* ---------- barra ---------- */
    function pickTool(t) {
      S.tool = t;
      panel.querySelectorAll('.bd-btn[data-tool]').forEach(function (b) {
        var on = b.getAttribute('data-tool') === t;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      cv.className = 'mode-' + t;
      if (t !== 'select') { S.sel = null; render(); }
      syncButtons();
    }
    function syncButtons() {
      var u = panel.querySelector('[data-act="undo"]'), r = panel.querySelector('[data-act="redo"]');
      if (u) { u.disabled = S.hi <= 0; u.style.opacity = u.disabled ? .45 : 1; }
      if (r) { r.disabled = S.hi >= S.hist.length - 1; r.style.opacity = r.disabled ? .45 : 1; }
    }
    function syncZoom() {
      var z = panel.querySelector('[data-act="zoomreset"]');
      if (z) z.textContent = Math.round(S.view.s * 100) + ' %';
    }

    panel.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b || !panel.contains(b)) return;
      var t = b.getAttribute('data-tool'), a = b.getAttribute('data-act');
      if (t) { pickTool(t); return; }
      if (a === 'undo') { undo(); return; }
      if (a === 'redo') { redo(); return; }
      if (a === 'clear') { clearAll(); return; }
      if (a === 'zoomin') { zoomCentre(1.25); return; }
      if (a === 'zoomout') { zoomCentre(1 / 1.25); return; }
      if (a === 'zoomreset') { resetView(); return; }
      if (a === 'fit') { fitView(); return; }
      if (a === 'save') { saveImage(); return; }
    });
    panel.querySelectorAll('.bd-sw').forEach(function (sw) {
      sw.addEventListener('click', function () {
        S.color = sw.getAttribute('data-color');
        panel.querySelectorAll('.bd-sw').forEach(function (x) { x.classList.toggle('on', x === sw); });
        if (S.tool === 'eraser') pickTool('pen');
      });
    });
    var custom = panel.querySelector('.bd-colorwrap input');
    if (custom) {
      custom.addEventListener('input', function () {
        S.color = custom.value;
        panel.querySelectorAll('.bd-sw').forEach(function (x) { x.classList.remove('on'); });
        if (S.tool === 'eraser') pickTool('pen');
      });
    }
    panel.querySelectorAll('.bd-width').forEach(function (wb) {
      wb.addEventListener('click', function () {
        S.width = parseFloat(wb.getAttribute('data-width')) || 3;
        panel.querySelectorAll('.bd-width').forEach(function (x) { x.classList.toggle('on', x === wb); });
      });
    });

    /* ---------- tamaño ---------- */
    function resize() {
      var r = host.getBoundingClientRect();
      var w = Math.round(r.width), h = Math.round(r.height);
      if (w < 40 || h < 40) return;           // panel oculto
      if (w === W && h === H) return;
      W = w; H = h;
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
      render();
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(host);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 250); });

    /* ---------- abrir / cerrar (pantalla completa) ---------- */
    if (overlay) {
      var fab = document.querySelector('.bfab');
      var closeBtn = panel.querySelector('.bd-close');
      var open = function () {
        panel.style.display = 'flex';
        panel.classList.add('open');
        panel.setAttribute('aria-hidden', 'false');
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        requestAnimationFrame(function () { resize(); requestAnimationFrame(resize); });
      };
      var close = function () {
        panel.style.display = 'none';
        panel.classList.remove('open');
        panel.setAttribute('aria-hidden', 'true');
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
      };
      if (fab) fab.addEventListener('click', open);
      if (closeBtn) closeBtn.addEventListener('click', close);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && panel.classList.contains('open') && !document.querySelector('.bd-textedit')) close();
      });
    }

    if (overlay && panel.classList && panel.classList.contains('bd') && !panel.classList.contains('open')) {
      panel.style.display = 'none';
      panel.setAttribute('aria-hidden', 'true');
    }

    cv.className = 'mode-pen';
    cv.tabIndex = 0;
    resize(); syncZoom(); syncButtons(); pickTool('pen');

    var api = {
      state: S,
      objects: function () { return S.objs; },
      view: function () { return S.view; },
      zoom: setZoom, fit: fitView, reset: resetView,
      undo: undo, redo: redo, save: saveImage, recognise: recognise,
      resize: resize, open: overlay ? function () { panel.style.display = 'flex'; panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); document.documentElement.style.overflow = 'hidden'; document.body.style.overflow = 'hidden'; resize(); } : null
    };
    panel.__pizarra = api;
    return api;
  }

  function boot() {
    var boards = [];
    document.querySelectorAll('[data-pizarra]').forEach(function (p) {
      var api = mount(p, { overlay: p.classList.contains('bd') });
      if (api) boards.push(api);
    });
    var bd = document.getElementById('board');
    if (bd && !bd.__pizarra) {
      var api2 = mount(bd, { overlay: true });
      if (api2) boards.push(api2);
    }
    /* La barra dentro de la lección queda oculta: se abre como capa con el botón. */
    document.querySelectorAll('.pizarra .bdwrap').forEach(function (w) {
      var fab = document.querySelector('.bfab');
      if (!fab) return;
      w.style.display = 'none';
      if (w.parentNode.querySelector('.pz-open')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pz-open';
      btn.textContent = 'Abrir la pizarra';
      btn.addEventListener('click', function () { fab.click(); });
      w.parentNode.insertBefore(btn, w);
    });
    window.__pizarra = boards[0] || null;
    window.__pizarras = boards;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
