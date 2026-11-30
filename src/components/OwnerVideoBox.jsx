import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Video, VideoOff, Minus, Maximize2 } from "lucide-react";

// Real: shows the owner's own camera on his device. NOT streamed to students (that needs Zoom or a video service).
export default function OwnerVideoBox({ zoomUrl }) {
  const ref = useRef(null);
  const stream = useRef(null);
  const [cam, setCam] = useState(false);
  const [mic, setMic] = useState(true);
  const [min, setMin] = useState(() => typeof window !== "undefined" && window.innerWidth < 1280);
  const [err, setErr] = useState("");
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
  if (min) return <button type="button" onClick={() => setMin(false)} className="no-print fixed bottom-24 left-4 z-50 lg:bottom-4 flex items-center gap-2 rounded-full bg-[#0E3A6E] px-4 py-2 text-xs font-medium text-white shadow-lg"><Maximize2 className="h-3.5 w-3.5" /> Mo {cam && <span className="rounded bg-red-600 px-1.5 text-[9px] font-bold">LIVE</span>}</button>;
  return (
    <div className="no-print fixed bottom-24 left-4 z-50 lg:bottom-4 w-[220px] overflow-hidden rounded-2xl border border-brand-line bg-[#0F2A44] shadow-xl">
      <div className="relative aspect-video bg-black">
        {cam ? <video ref={ref} autoPlay muted playsInline className="h-full w-full -scale-x-100 object-cover" /> : <div className="flex h-full items-center justify-center px-3 text-center text-[11px] text-white/70">{err || "Cámara apagada"}</div>}
        {cam && <span className="absolute left-2 top-2 rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white">LIVE</span>}
        <span className="absolute bottom-1.5 left-2 text-[10px] font-medium text-white/90">Mo · Propietario</span>
      </div>
      <div className="flex items-center justify-between gap-1 p-2">
        <button type="button" onClick={toggleMic} title="Micrófono" className="rounded-full bg-white/15 p-2 text-white">{mic ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}</button>
        <button type="button" onClick={cam ? stop : start} title="Cámara" className="rounded-full bg-white/15 p-2 text-white">{cam ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}</button>
        <button type="button" onClick={() => setMin(true)} title="Minimizar" className="rounded-full bg-white/15 p-2 text-white"><Minus className="h-4 w-4" /></button>
      </div>
      {zoomUrl ? <a href={zoomUrl} target="_blank" rel="noreferrer" className="mx-2 mb-2 block rounded-full bg-[#2D8CFF] py-1.5 text-center text-xs font-semibold text-white">Abrir Zoom</a> : <p className="mx-2 mb-2 rounded-full border border-white/20 py-1.5 text-center text-[11px] text-white/60">Zoom: sin enlace</p>}
      <p className="px-2 pb-2 text-[9px] leading-tight text-white/55">Vista local. Los estudiantes te ven por Zoom.</p>
    </div>
  );
}
