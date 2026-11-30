import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { X } from "lucide-react";
import { Mic, MicOff, Video, VideoOff, Minus, Maximize2, GripHorizontal } from "lucide-react";

// Real: shows the owner's own camera on his device. NOT streamed to students (that needs Zoom or a video service).
export default function OwnerVideoBox({ zoomUrl }) {
  const ref = useRef(null);
  const stream = useRef(null);
  const [cam, setCam] = useState(false);
  const [mic, setMic] = useState(true);
  const [open, setOpen] = useState(false); const min = !open; const setMin = (v) => setOpen(!v);
  const [err, setErr] = useState("");
  const SIZES = { S: 160, M: 220, L: 320 };
  const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const [size, setSize] = useState(() => (SIZES[rd("swm_zoombox_size", "M")] ? rd("swm_zoombox_size", "M") : "M"));
  const W = SIZES[size];
  const clamp = (pt, w, h) => ({ x: Math.min(Math.max(0, pt.x), Math.max(0, window.innerWidth - w)), y: Math.min(Math.max(0, pt.y), Math.max(0, window.innerHeight - h)) });
  const [pos, setPos] = useState(() => { const s0 = rd("swm_zoombox_pos", null); return s0 && typeof s0.x === "number" ? s0 : { x: window.innerWidth - 64, y: Math.max(8, window.innerHeight - 150) }; });
  const [slots, setSlots] = useState([]);
  useEffect(() => { const load = () => base44.entities.ClassSlot.list().then((r) => setSlots(Array.isArray(r) ? r : r?.items ?? [])).catch(() => {}); load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []);
  const dd = new Date(); const today = `${dd.getFullYear()}-${String(dd.getMonth() + 1).padStart(2, "0")}-${String(dd.getDate()).padStart(2, "0")}`;
  const cur = slots.filter((x) => x.date === today && x.active !== false).sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0))[0];
  const okU = (x) => /^https:\/\//i.test(x || "");
  const l1 = okU(cur?.zoom_url1) ? cur.zoom_url1 : okU(cur?.zoom_url) ? cur.zoom_url : okU(zoomUrl) ? zoomUrl : "";
  const l2 = okU(cur?.zoom_url2) ? cur.zoom_url2 : "";
  const box = useRef(null); const drag = useRef(null);
  const place = (pt) => { const r = box.current?.getBoundingClientRect(); return clamp(pt, r?.width || 120, r?.height || 40); };
  useEffect(() => { setPos((q) => place(q)); const f = () => setPos((q) => place(q)); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, [size, min]);
  const down = (e) => { if (e.button > 0) return; drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { const d = drag.current; if (!d) return; d.moved = true; setPos(place({ x: e.clientX - d.dx, y: e.clientY - d.dy })); };
  const up = () => { if (drag.current?.moved) localStorage.setItem("swm_zoombox_pos", JSON.stringify(pos)); drag.current = null; };
  const pick = (k) => { setSize(k); localStorage.setItem("swm_zoombox_size", JSON.stringify(k)); };
  const sty = { left: pos.x, top: pos.y };
  const stop = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setCam(false); };
  const start = async () => {
    setErr("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      s.getAudioTracks().forEach((t) => (t.enabled = mic));
      stream.current = s; setCam(true);
    } catch { setErr("No se pudo abrir la cámara (permiso o dispositivo)."); }
  };
  useEffect(() => { if (cam && ref.current) ref.current.srcObject = stream.current; }, [cam, min]);
  useEffect(() => stop, []);
  const toggleMic = () => { const n = !mic; setMic(n); stream.current?.getAudioTracks().forEach((t) => (t.enabled = n)); };
  const idown = (e) => { drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y, moved: false, sx: e.clientX, sy: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); };
  const imove = (e) => { const d = drag.current; if (!d) return; if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return; d.moved = true; setPos(place({ x: e.clientX - d.dx, y: e.clientY - d.dy })); };
  const iup = () => { const d = drag.current; drag.current = null; if (!d) return; if (d.moved) localStorage.setItem("swm_zoombox_pos", JSON.stringify(pos)); else setOpen(true); };
  useEffect(() => { if (!open) return; const f = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); }; document.addEventListener("pointerdown", f); return () => document.removeEventListener("pointerdown", f); }, [open]);
  if (min) return <button ref={box} type="button" data-testid="zoombox-icon" aria-label="Zoom" title="Zoom (toca para abrir, arrastra para mover)" onPointerDown={idown} onPointerMove={imove} onPointerUp={iup} onPointerCancel={() => { drag.current = null; }} style={sty} className="no-print fixed z-50 flex h-12 w-12 touch-none select-none items-center justify-center rounded-full bg-[#2D8CFF] text-white shadow-lg ring-2 ring-white"><Video className="h-6 w-6" />{cam && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-red-600" />}</button>;
  return (
    <div ref={box} data-testid="zoombox" style={{ ...sty, width: W }} className="no-print fixed z-50 max-w-[calc(100vw-8px)] overflow-hidden rounded-2xl border border-brand-line bg-[#0F2A44] shadow-xl">
      <div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} data-testid="zoombox-grip" className="relative flex cursor-grab touch-none select-none items-center justify-center bg-white/10 py-1.5 text-white/70"><GripHorizontal className="h-4 w-4" /><span className="ml-1 text-[10px]">Arrastra para mover</span><button type="button" data-testid="zoombox-close" title="Cerrar" onPointerDown={(e) => e.stopPropagation()} onClick={() => setOpen(false)} className="absolute right-1 top-0.5 rounded-full p-1 text-white/80"><X className="h-4 w-4" /></button></div>
      <div className="relative aspect-video bg-black">
        {cam ? <video ref={ref} autoPlay muted playsInline className="h-full w-full -scale-x-100 object-cover" /> : <div className="flex h-full items-center justify-center px-3 text-center text-[11px] text-white/70">{err || "Cámara apagada"}</div>}
        {cam && <span className="absolute left-2 top-2 rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white">LIVE</span>}
        <span className="absolute bottom-1.5 left-2 text-[10px] font-medium text-white/90">Mo · Propietario</span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5 p-2">
        <button type="button" onClick={toggleMic} title="Micrófono" className="rounded-full bg-white/15 p-2 text-white">{mic ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}</button>
        <button type="button" onClick={cam ? stop : start} title="Cámara" className="rounded-full bg-white/15 p-2 text-white">{cam ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}</button>
        <span className="flex gap-0.5">{Object.keys(SIZES).map((k) => <button key={k} type="button" data-testid={"zoombox-size-" + k} onClick={() => pick(k)} className={"h-7 w-7 rounded-full text-[10px] font-bold " + (k === size ? "bg-white text-[#0F2A44]" : "bg-white/15 text-white")}>{k}</button>)}</span>
        <button type="button" onClick={() => setMin(true)} title="Minimizar / cerrar" data-testid="zoombox-min" className="rounded-full bg-white/15 p-2 text-white"><Minus className="h-4 w-4" /></button>
      </div>
      <div className="mx-2 mb-2 flex flex-col gap-1.5">
        {l1 ? <a data-testid="zoombox-p1" href={l1} target="_blank" rel="noreferrer" className="block rounded-full bg-[#2D8CFF] py-1.5 text-center text-xs font-semibold text-white">Zoom - Parte 1</a> : <p data-testid="zoombox-p1" className="rounded-full border border-white/20 py-1.5 text-center text-[11px] text-white/60">Parte 1: sin enlace</p>}
        {l2 ? <a data-testid="zoombox-p2" href={l2} target="_blank" rel="noreferrer" className="block rounded-full bg-[#16A34A] py-1.5 text-center text-xs font-semibold text-white">Zoom - Parte 2</a> : <p data-testid="zoombox-p2" className="rounded-full border border-white/20 py-1.5 text-center text-[11px] text-white/60">Parte 2: sin enlace</p>}
      </div>
      <p className="px-2 pb-2 text-[9px] leading-tight text-white/55">Vista local. Los estudiantes te ven por Zoom.</p>
    </div>
  );
}
