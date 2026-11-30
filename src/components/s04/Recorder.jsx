import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

// Voice recording kept in Firestore (voice_clips), no Firebase Storage and no billing. 24 kbps keeps 90 s under the document limit.
export default function Recorder({ maxSec = 90, minSec = 60, sent, onSend }) {
  const [st, setSt] = useState("idle");
  const [sec, setSec] = useState(0);
  const [blob, setBlob] = useState(null);
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");
  const mr = useRef(null), chunks = useRef([]), timer = useRef(null), secRef = useRef(0), stream = useRef(null);
  useEffect(() => () => { clearInterval(timer.current); stream.current?.getTracks().forEach((t) => t.stop()); }, []);
  const stop = () => { clearInterval(timer.current); if (mr.current?.state === "recording") mr.current.stop(); };
  const start = async () => {
    setErr("");
    if (!window.MediaRecorder) { setErr("Tu navegador no puede grabar audio. Prueba con Chrome o Safari actualizado."); return; }
    try { stream.current = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { setErr("Necesitamos permiso del micrófono."); return; }
    chunks.current = [];
    const r = new MediaRecorder(stream.current, { audioBitsPerSecond: 24000 });
    r.ondataavailable = (e) => e.data.size > 0 && chunks.current.push(e.data);
    r.onstop = () => { const b = new Blob(chunks.current, { type: r.mimeType || "audio/webm" }); setBlob(b); setUrl(URL.createObjectURL(b)); setSt("ready"); stream.current?.getTracks().forEach((t) => t.stop()); };
    r.start(); mr.current = r; secRef.current = 0; setSec(0); setSt("rec");
    timer.current = setInterval(() => { secRef.current += 1; setSec(secRef.current); if (secRef.current >= maxSec) stop(); }, 1000);
  };
  const send = async () => {
    setSt("sending"); setErr("");
    try {
      const up = await base44.integrations.Core.UploadPrivateFile({ file: new File([blob], "clip.webm", { type: blob.type }), seconds: secRef.current });
      await onSend(up.file_uri, secRef.current);
      setSt("sent");
    } catch (e) { setSt("ready"); setErr(String(e?.message).includes("clip-too-large") ? "La grabación es demasiado larga. Grábala de nuevo." : "No se pudo enviar. Inténtalo otra vez."); }
  };
  const okLen = sec >= minSec && sec <= maxSec;
  const mm = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  if (sent || st === "sent") return <p className="rounded-xl bg-[#E7F1EC] px-4 py-3 text-sm font-semibold text-[#172B42]">Grabación enviada ✓. Mo la escuchará.</p>;
  return (
    <div className="rounded-2xl border border-[#E3DED2] bg-white p-4" data-testid="recorder">
      <p className="text-sm text-[#718096]">Graba entre {minSec} y {maxSec} segundos. Puedes escucharla antes de enviarla. Se detiene sola a los {maxSec} s.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {(st === "idle" || st === "ready") && <button type="button" onClick={start} className="rounded-full bg-[#173B63] px-5 py-2.5 text-sm font-semibold text-white">{st === "ready" ? "Grabar otra vez" : "Grabar"}</button>}
        {st === "rec" && <button type="button" onClick={stop} className="rounded-full bg-[#E8A04A] px-5 py-2.5 text-sm font-semibold text-[#172B42]">Parar</button>}
        {st === "rec" && <span className="text-sm text-[#172B42]">● {mm(sec)} / {mm(maxSec)}</span>}
      </div>
      {url && st !== "rec" && <audio controls src={url} className="mt-3 w-full" data-testid="preview-audio" />}
      {st === "ready" && sec < minSec && <p data-testid="rec-msg" className="mt-2 text-sm font-medium text-[#b3261e]">Graba entre {minSec} y {maxSec} segundos. Te faltan {minSec - sec} segundos.</p>}
      {st === "ready" && sec > maxSec && <p data-testid="rec-msg" className="mt-2 text-sm font-medium text-[#b3261e]">Muy largo, graba otra vez.</p>}
      {st === "ready" && okLen && <p data-testid="rec-msg" className="mt-2 text-sm font-semibold text-[#1f7a3d]">Listo para enviar</p>}
      {(st === "ready" || st === "sending") && <button type="button" data-testid="rec-send" disabled={st === "sending" || !okLen} onClick={send} className="mt-3 rounded-full bg-[#C9A227] px-5 py-2.5 text-sm font-semibold text-[#0F2A44] disabled:cursor-not-allowed disabled:opacity-40">{st === "sending" ? "Enviando…" : "Enviar"}</button>}
      {err && <p role="alert" className="mt-2 text-sm text-[#b3261e]">{err}</p>}
    </div>
  );
}
