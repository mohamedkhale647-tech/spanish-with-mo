import { useCallback, useEffect, useRef, useState } from "react";
import { Eraser, Pen, Undo2, Trash2, Download, Maximize2, Minimize2, Hand, ArrowDownToLine } from "lucide-react";
import { COLORS, PALETTE, WIDTHS, ERASER_W, MAX_PTS, BOARD_BG, FLUSH_MS, MAX_H, addStroke, subscribeStrokes, deleteStrokes, clearStrokes, newId } from "@/lib/liveRoom";

const W = 1000, MIN_H = 700;
const paintOn = (x, K, s) => {
  const p = s.pts; if (!p || p.length < 2) return;
  x.save(); x.lineCap = "round"; x.lineJoin = "round"; x.lineWidth = s.w * K;
  if (s.tool === "er") x.globalCompositeOperation = "destination-out"; else x.strokeStyle = COLORS[s.color] || "#fff";
  x.beginPath(); x.moveTo(p[0] * K, p[1] * K);
  if (p.length === 2) x.lineTo(p[0] * K + 0.1, p[1] * K); else for (let i = 2; i < p.length; i += 2) x.lineTo(p[i] * K, p[i + 1] * K);
  x.stroke(); x.restore();
};
const maxYOf = (d) => d.reduce((m, s) => { const p = s.pts || []; for (let i = 1; i < p.length; i += 2) if (p[i] > m) m = p[i]; return m; }, 0);
const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const toBlob = (c, type, q) => new Promise((r) => c.toBlob(r, type, q));
// Minimal PDF: A4 pages, each page = one JPEG slice of the board.
async function pdfOf(canvas) {
  const pw = 595, ph = 842, sliceH = Math.round(canvas.width * ph / pw), n = Math.max(1, Math.ceil(canvas.height / sliceH));
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const put = (b) => { const u = typeof b === "string" ? enc.encode(b) : b; parts.push(u); len += u.length; };
  const obj = (id, body) => { offs[id] = len; put(id + " 0 obj\n" + body + "\nendobj\n"); };
  put("%PDF-1.4\n"); const kids = [];
  const jpgs = [];
  for (let i = 0; i < n; i++) { const o = document.createElement("canvas"); o.width = canvas.width; o.height = sliceH; const x = o.getContext("2d"); x.fillStyle = BOARD_BG; x.fillRect(0, 0, o.width, o.height); x.drawImage(canvas, 0, i * sliceH, canvas.width, sliceH, 0, 0, canvas.width, sliceH); jpgs.push(new Uint8Array(await (await toBlob(o, "image/jpeg", 0.88)).arrayBuffer())); }
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  for (let i = 0; i < n; i++) kids.push((3 + i * 3) + " 0 R");
  obj(2, "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + n + " >>");
  for (let i = 0; i < n; i++) {
    const pid = 3 + i * 3, cid = pid + 1, iid = pid + 2, cs = "q " + pw + " 0 0 " + ph + " 0 0 cm /Im0 Do Q";
    obj(pid, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pw + " " + ph + "] /Resources << /XObject << /Im0 " + iid + " 0 R >> >> /Contents " + cid + " 0 R >>");
    obj(cid, "<< /Length " + cs.length + " >>\nstream\n" + cs + "\nendstream");
    offs[iid] = len; put(iid + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + canvas.width + " /Height " + sliceH + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpgs[i].length + " >>\nstream\n"); put(jpgs[i]); put("\nendstream\nendobj\n");
  }
  const total = 3 + n * 3, xr = len; let x = "xref\n0 " + total + "\n0000000000 65535 f \n";
  for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, "0") + " 00000 n \n";
  put(x + "trailer\n<< /Size " + total + " /Root 1 0 R >>\nstartxref\n" + xr + "\n%%EOF");
  return new Blob(parts, { type: "application/pdf" });
}

// Infinite vertical board. Strokes are batched (about 1 per second while drawing) so a refresh keeps the board and the free plan is respected.
export default function Whiteboard({ room, me, isTeacher, canWrite, full, onFull, onError }) {
  const cvRef = useRef(null), scRef = useRef(null);
  const docs = useRef([]), drawn = useRef(new Set()), mine = useRef([]);
  const [tool, setTool] = useState("pen"), [color, setColor] = useState("white"), [thick, setThick] = useState("medium");
  const [penOn, setPenOn] = useState(false), [busy, setBusy] = useState(false), [H, setH] = useState(MIN_H);
  const [away, setAway] = useState(false), [menu, setMenu] = useState(false), [saved, setSaved] = useState(""), [dl, setDl] = useState("");
  const st = useRef({}); st.current = { tool, color, thick, room, me, H };
  const active = canWrite && (isTeacher || penOn) && tool !== "move";
  const pendingJump = useRef(false), follow = useRef(true), liveY = useRef(0), cur = useRef(null), timer = useRef(null), lastScroll = useRef(0);

  const K = () => (cvRef.current ? cvRef.current.clientWidth / W : 1);
  const redraw = useCallback(() => {
    const c = cvRef.current; if (!c) return; const x = c.getContext("2d"), k = c.width / W; x.clearRect(0, 0, c.width, c.height);
    docs.current.forEach((s) => paintOn(x, k, s)); if (cur.current && cur.current.pts && cur.current.pts.length) paintOn(x, k, cur.current);
  }, []);
  const fit = useCallback(() => {
    const c = cvRef.current, sc = scRef.current; if (!c || !sc) return;
    const cssW = sc.clientWidth, cssH = Math.round(cssW * st.current.H / W); let d = Math.min(window.devicePixelRatio || 1, 1.5); if (cssH * d > 15000) d = 15000 / cssH;
    c.style.width = cssW + "px"; c.style.height = cssH + "px"; c.width = Math.round(cssW * d); c.height = Math.round(cssH * d); redraw();
  }, [redraw]);
  const sync = useCallback(() => { const sc = scRef.current; if (!sc) return; const y = liveY.current * K(); const vis = y >= sc.scrollTop - 20 && y <= sc.scrollTop + sc.clientHeight + 20 || liveY.current === 0; follow.current = vis; setAway(!vis); }, []);
  useEffect(() => { fit(); const ro = new ResizeObserver(() => { fit(); sync(); }); ro.observe(scRef.current); return () => ro.disconnect(); }, [fit, full, H]);
  useEffect(() => { if (pendingJump.current) setTimeout(() => { toLive(false); sync(); }, 60); }, [H]);
  const grow = (y) => setH((h) => { const need = Math.min(MAX_H, Math.max(MIN_H, Math.ceil((y + 1200) / 350) * 350)); return need > h ? need : h; });
  const toLive = (smooth = true) => { const sc = scRef.current; if (!sc) return; sc.scrollTo({ top: Math.max(0, liveY.current * K() - sc.clientHeight * 0.6), behavior: smooth ? "smooth" : "auto" }); };
  useEffect(() => subscribeStrokes(room, ({ docs: d, added, reset }) => {
    docs.current = d; const my = maxYOf(d); grow(my);
    const fromOthers = added.some((s) => s.uid !== st.current.me.uid);
    if (added.length) { const l = added[added.length - 1]; liveY.current = l.pts[l.pts.length - 1]; }
    if (reset) { pendingJump.current = true; setTimeout(() => { pendingJump.current = false; }, 1200); drawn.current = new Set(d.map((x) => x.id)); if (d.length && !liveY.current) liveY.current = d[d.length - 1].pts.slice(-1)[0]; requestAnimationFrame(() => { redraw(); setTimeout(() => { toLive(false); sync(); }, 250); }); }
    else added.forEach((s) => { if (!drawn.current.has(s.id)) { drawn.current.add(s.id); const c = cvRef.current; if (c) paintOn(c.getContext("2d"), c.width / W, s); } });
    if (!reset && fromOthers && follow.current) requestAnimationFrame(() => { toLive(true); });
  }, (e) => onError && onError(e)), [room, redraw]);

  const pos = (e) => { const r = cvRef.current.getBoundingClientRect(); return [Math.max(0, Math.min(W, Math.round((e.clientX - r.left) / r.width * W))), Math.max(0, Math.min(st.current.H, Math.round((e.clientY - r.top) / r.width * W)))]; };
  const flush = async (final) => {
    const c = cur.current; if (!c) return;
    if (c.pts.length >= 2 && (c.pts.length > 2 || c.sent === 0)) {
      const s = { id: newId(), g: c.g, uid: st.current.me.uid, name: st.current.me.name, tool: c.tool, color: c.color, w: c.w, pts: c.pts.slice(), t: Date.now() };
      drawn.current.add(s.id); docs.current = [...docs.current, s]; c.sent++; liveY.current = s.pts[s.pts.length - 1];
      const gi = mine.current.find((m) => m.g === c.g) || (mine.current.push({ g: c.g, ids: [] }), mine.current[mine.current.length - 1]); gi.ids.push(s.id);
      c.pts = c.pts.slice(-2);
      try { await addStroke(st.current.room, s); setSaved(new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", second: "2-digit" })); } catch (e) { setSaved(""); onError && onError(e); }
    }
  };
  const down = (e) => {
    if (!active) return; e.preventDefault(); cvRef.current.setPointerCapture(e.pointerId);
    const T = st.current, er = T.tool === "er" && isTeacher;
    if (T.tool === "er" && !isTeacher) { cur.current = { erase: true }; eraseAt(pos(e)); return; }
    cur.current = { g: newId(), tool: er ? "er" : "pen", color: T.color, w: er ? ERASER_W : WIDTHS[T.thick], pts: [...pos(e)], sent: 0 };
    const c = cvRef.current; paintOn(c.getContext("2d"), c.width / W, cur.current);
    timer.current = setInterval(() => flush(false), FLUSH_MS);
  };
  // Student eraser: removes only HIS OWN strokes (whole chunks) that the pointer touches. The teacher eraser is a normal pixel eraser over everything.
  const pend = useRef(new Set()), etimer = useRef(null);
  const eraseAt = ([px, py]) => {
    const hit = docs.current.filter((s) => s.uid === st.current.me.uid && s.tool === "pen" && !pend.current.has(s.id) && s.pts.some((_, i) => i % 2 === 0 && Math.hypot(s.pts[i] - px, s.pts[i + 1] - py) < 28));
    if (!hit.length) return; hit.forEach((s) => pend.current.add(s.id));
    docs.current = docs.current.filter((s) => !pend.current.has(s.id)); redraw();
    clearTimeout(etimer.current); etimer.current = setTimeout(async () => { const ids = [...pend.current]; pend.current.clear(); mine.current = mine.current.map((m) => ({ ...m, ids: m.ids.filter((i) => !ids.includes(i)) })).filter((m) => m.ids.length); try { await deleteStrokes(st.current.room, ids); } catch (e) { onError && onError(e); } }, 250);
  };
  const move = (e) => {
    const c = cur.current; if (!c) return;
    if (c.erase) { eraseAt(pos(e)); return; }
    const evs = e.nativeEvent.getCoalescedEvents ? e.nativeEvent.getCoalescedEvents() : [e.nativeEvent];
    const cv = cvRef.current, x = cv.getContext("2d"), k = cv.width / W;
    for (const ev of (evs.length ? evs : [e.nativeEvent])) {
      const p = pos(ev), n = c.pts.length, lx = c.pts[n - 2], ly = c.pts[n - 1];
      if (Math.abs(p[0] - lx) + Math.abs(p[1] - ly) < 2) continue;
      paintOn(x, k, { tool: c.tool, color: c.color, w: c.w, pts: [lx, ly, p[0], p[1]] }); c.pts.push(p[0], p[1]); liveY.current = p[1];
      if (c.pts.length >= MAX_PTS) flush(false);
    }
    const y = pos(e)[1]; if (y > st.current.H - 1500) grow(y);
    const sc = scRef.current, r = sc.getBoundingClientRect(), now = Date.now();
    if (e.clientY > r.bottom - r.height * 0.2 && now - lastScroll.current > 500) { lastScroll.current = now; sc.scrollTo({ top: sc.scrollTop + r.height * 0.4, behavior: "smooth" }); }
  };
  const up = async () => { clearInterval(timer.current); if (cur.current && cur.current.erase) { cur.current = null; return; } await flush(true); cur.current = null; sync(); };

  const undo = async () => { const m = mine.current.pop(); if (!m) return; setBusy(true); try { await deleteStrokes(room, m.ids); } catch (e) { onError && onError(e); } setBusy(false); };
  const clear = async () => { if (!window.confirm("¿Borrar toda la pizarra?")) return; setBusy(true); try { await clearStrokes(room); mine.current = []; liveY.current = 0; setH(MIN_H); } catch (e) { onError && onError(e); } setBusy(false); };
  const render = (onlyMine) => {
    let d = docs.current; if (onlyMine) d = d.filter((s) => s.uid === me.uid && s.tool === "pen");
    const mh = Math.max(MIN_H, maxYOf(d) + 80), W2 = 1500, k = W2 / W, o = document.createElement("canvas"); o.width = W2; o.height = Math.round(mh * k);
    const x = o.getContext("2d"), layer = document.createElement("canvas"); layer.width = o.width; layer.height = o.height; const lx = layer.getContext("2d");
    x.fillStyle = BOARD_BG; x.fillRect(0, 0, o.width, o.height); d.forEach((s) => paintOn(lx, k, s)); x.drawImage(layer, 0, 0); return o;
  };
  const download = async (kind) => {
    setMenu(false); setDl("Preparando…");
    try {
      const day = new Date().toLocaleDateString("en-CA");
      if (kind === "pdf") save(await pdfOf(render(false)), "pizarra-completa-" + day + ".pdf");
      else save(await toBlob(render(kind === "mine"), "image/png"), (kind === "mine" ? "pizarra-mis-notas-" : "pizarra-completa-") + day + ".png");
      setDl("Descargado");
    } catch { setDl("No se pudo descargar"); }
    setTimeout(() => setDl(""), 2500);
  };
  const btn = "flex h-9 min-w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 px-2 text-white disabled:opacity-40";
  const on = "!bg-[#C9A227] !text-[#0F1A2E]";
  return (
    <div className={`flex flex-col bg-[#14223B] ${full ? "fixed inset-0 z-[60]" : "relative h-full rounded-2xl border border-brand-line"}`} data-testid="whiteboard">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 p-2">
        <span className="me-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">Pizarra</span>
        {canWrite && !isTeacher && <button type="button" onClick={() => { setPenOn((v) => !v); setTool("pen"); }} className={`rounded-lg px-3 py-2 text-xs font-semibold ${penOn ? "bg-[#2F8F7F] text-white" : "bg-[#C9A227] text-[#0F1A2E]"}`} data-testid="wb-escribir">{penOn ? "Escribiendo (tocar para parar)" : "Escribir"}</button>}
        {active || (canWrite && tool === "move") ? <>
          <button type="button" aria-label="Lápiz" onClick={() => setTool("pen")} className={`${btn} ${tool === "pen" ? on : ""}`}><Pen className="h-4 w-4" /></button>
          <button type="button" aria-label="Mover / desplazar" onClick={() => setTool("move")} className={`${btn} ${tool === "move" ? on : ""}`}><Hand className="h-4 w-4" /></button>
          <button type="button" aria-label="Borrador" onClick={() => setTool("er")} className={`${btn} ${tool === "er" ? on : ""}`}><Eraser className="h-4 w-4" /></button>
          {PALETTE.map((n) => <button key={n} type="button" aria-label={"Color " + n} onClick={() => { setColor(n); setTool("pen"); }} className={`h-7 w-7 rounded-full border-2 ${color === n && tool === "pen" ? "border-white ring-2 ring-white/40" : "border-transparent"}`} style={{ background: COLORS[n] }} />)}
          {Object.keys(WIDTHS).map((n) => <button key={n} type="button" aria-label={"Grosor " + n} onClick={() => setThick(n)} className={`${btn} ${thick === n ? on : ""}`}><span className="block rounded-full bg-current" style={{ width: 4 + WIDTHS[n], height: 4 + WIDTHS[n] }} /></button>)}
        </> : null}
        {canWrite && <button type="button" aria-label="Deshacer" disabled={busy} onClick={undo} className={btn}><Undo2 className="h-4 w-4" /></button>}{isTeacher && <button type="button" aria-label="Borrar todo" disabled={busy} onClick={clear} className={btn}><Trash2 className="h-4 w-4" /></button>}
        <div className="relative">
          <button type="button" onClick={() => setMenu((v) => !v)} className={`${btn} gap-1.5 text-xs font-semibold`} data-testid="wb-download"><Download className="h-4 w-4" /> Descargar</button>
          {menu && <div className="absolute end-0 top-11 z-10 w-56 rounded-xl border border-white/20 bg-[#0F1A2E] p-1.5 text-sm text-white shadow-xl" data-testid="wb-menu">
            <button type="button" onClick={() => download("png")} className="block min-h-11 w-full rounded-lg px-3 text-start hover:bg-white/10" data-testid="dl-png">PNG pizarra completa</button>
            <button type="button" onClick={() => download("pdf")} className="block min-h-11 w-full rounded-lg px-3 text-start hover:bg-white/10" data-testid="dl-pdf">PDF pizarra completa</button>
            <button type="button" onClick={() => download("mine")} className="block min-h-11 w-full rounded-lg px-3 text-start hover:bg-white/10" data-testid="dl-mine">PNG solo mis notas</button></div>}
        </div>
        <button type="button" aria-label={full ? "Reducir" : "Pantalla completa"} onClick={onFull} className={`${btn} ms-auto`} data-testid="wb-full">{full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
        <p className="w-full text-[10px] text-white/50" data-testid="wb-status">{dl || (saved ? "Guardado " + saved : "Se guarda solo mientras escribes")}</p>
      </div>
      <div ref={scRef} onScroll={sync} className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden" style={{ background: BOARD_BG, scrollbarColor: "#C9A227 #0F1A2E" }} data-testid="wb-scroll">
        <canvas ref={cvRef} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="block" style={{ touchAction: active ? "none" : "pan-y", cursor: active ? "crosshair" : "default" }} data-testid="wb-canvas" />
      </div>
      {away && <button type="button" onClick={() => { toLive(true); follow.current = true; setAway(false); }} className="absolute bottom-4 end-4 flex items-center gap-1.5 rounded-full bg-[#C9A227] px-4 py-2.5 text-xs font-semibold text-[#0F1A2E] shadow-lg" data-testid="wb-jump"><ArrowDownToLine className="h-4 w-4" /> Ir al punto actual</button>}
    </div>
  );
}
