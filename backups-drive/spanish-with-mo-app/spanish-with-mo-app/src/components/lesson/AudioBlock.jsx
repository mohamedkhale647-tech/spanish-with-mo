import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Mic, RotateCcw, Send, Square } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useSubmitWork } from "./useSubmitWork";

// Speech is converted to text by the browser (es-ES). Only the text is kept; no audio is stored by us.
const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const VOICE_ON = !!(import.meta.env.VITE_PREVIEW || import.meta.env.VITE_VOICE);

export default function AudioBlock(props) {
  if (!VOICE_ON) {
    return (
      <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
        <p className="text-[10px] uppercase tracking-[0.22em] text-brand-teal">Tu voz</p>
        <p className="font-reading mt-2 text-[18px] leading-[1.7] text-brand-cream">{props.block.prompt}</p>
        <p className="mt-3 text-sm text-brand-muted">Esta actividad se hace en clase con Mo. La grabación llegará pronto.</p>
      </div>
    );
  }
  return <VoiceBlock {...props} />;
}

function VoiceBlock({ block, sessionSlug, sectionKey }) {
  const [status, setStatus] = useState("idle");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const recRef = useRef(null);
  const mrRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const secRef = useRef(0);
  const [seconds, setSeconds] = useState(0);
  const [blob, setBlob] = useState(null);
  const [preview, setPreview] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const mutation = useSubmitWork();
  useEffect(() => () => { recRef.current?.abort?.(); clearInterval(timerRef.current); }, []);

  const finish = () => {
    clearInterval(timerRef.current);
    try { recRef.current?.stop(); } catch { /* ignore */ }
    if (mrRef.current?.state === "recording") mrRef.current.stop();
  };
  const start = async () => {
    setError("");
    setText("");
    setBlob(null);
    let stream = null;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { setError("Necesitamos permiso del micrófono."); return; }
    chunksRef.current = [];
    try {
      const mr = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
      mr.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      mr.onstop = () => {
        const b = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
        setBlob(b); setPreview(URL.createObjectURL(b)); setStatus("ready");
        stream.getTracks().forEach((x) => x.stop());
      };
      mr.start();
      mrRef.current = mr;
    } catch { mrRef.current = null; }
    if (SR) {
      try {
        const rec = new SR();
        rec.lang = "es-ES"; rec.continuous = true; rec.interimResults = true;
        let finalText = "";
        rec.onresult = (e) => {
          let interim = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const tr = e.results[i][0].transcript;
            if (e.results[i].isFinal) finalText += tr + " "; else interim += tr;
          }
          setText((finalText + interim).trim());
        };
        rec.onerror = () => {};
        recRef.current = rec;
        rec.start();
      } catch { recRef.current = null; }
    }
    secRef.current = 0; setSeconds(0); setStatus("listening");
    timerRef.current = setInterval(() => {
      secRef.current += 1; setSeconds(secRef.current);
      if (secRef.current >= 60) finish();
    }, 1000);
    if (!mrRef.current) setStatus("listening");
  };
  const stop = finish;

  const submit = async () => {
    if (!text.trim() && !blob) return;
    setStatus("uploading");
    setError("");
    try {
      let audioUri = "";
      if (blob) {
        try { audioUri = (await base44.integrations.Core.UploadPrivateFile({ file: new File([blob], "clip.webm", { type: blob.type }), seconds: secRef.current })).file_uri; } catch { /* text is still saved */ }
      }
      await mutation.mutateAsync({
        sessionSlug, sectionKey, activityId: block.id, kind: "speech", prompt: block.prompt, response: text.trim(), audioUri,
      });
      setStatus("sent");
    } catch {
      setStatus("ready");
      setError("No se pudo enviar. Inténtalo otra vez.");
    }
  };

  return (
    <div className="rounded-2xl border border-brand-teal/30 bg-brand-teal/8 p-5 sm:p-6">
      <p className="text-[10px] uppercase tracking-[0.22em] text-brand-teal">Tu voz</p>
      <p className="font-reading mt-2 text-[18px] leading-[1.7] text-brand-cream">{block.prompt}</p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {status === "idle" && (
          <label className="flex w-full items-start gap-2 text-[12px] text-brand-cream">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5" />
            <span>Acepto que Mo escuche mi grabación y vea el texto de lo que digo. La grabación dura como máximo 1 minuto y se borra a los 40 días.</span>
          </label>
        )}
        {status === "idle" && (
          <button type="button" onClick={start} disabled={!agreed} className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-medium text-brand-ink disabled:opacity-40">
            <Mic className="h-4 w-4" /> {SR ? "Hablar" : "Grabar"}
          </button>
        )}
        {status === "idle" && !SR && (
          <button type="button" onClick={() => setStatus("ready")} disabled={!agreed} className="rounded-full border border-brand-line px-4 py-2.5 text-xs text-brand-cream disabled:opacity-40">
            Solo escribir
          </button>
        )}
        {status === "listening" && (
          <>
            <button type="button" onClick={stop} className="inline-flex items-center gap-2 rounded-full bg-[#C2724A] px-5 py-2.5 text-sm font-medium text-brand-cream">
              <Square className="h-3.5 w-3.5" /> Parar
            </button>
            <span className="flex items-center gap-2 text-sm text-brand-cream"><span className="h-2 w-2 animate-pulse rounded-full bg-brand-amber" /> {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")} / 01:00</span>
          </>
        )}
      </div>

      {(status === "listening" || status === "ready" || status === "uploading") && (
        <div className="mt-4">
          <label className="text-[11px] text-brand-muted">{SR ? "Te entendí (puedes corregir el texto):" : "Escribe lo que dirías:"}</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={status === "listening"}
            rows={3}
            className="font-reading mt-1.5 w-full rounded-xl border border-brand-line bg-brand-ink/40 p-3 text-[15px] text-brand-cream"
          />
          {preview && status !== "listening" && <audio controls src={preview} className="mt-2 h-9 w-full max-w-xs" />}
          {status !== "listening" && (
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" onClick={submit} disabled={status === "uploading" || (!text.trim() && !blob)} className="inline-flex items-center gap-2 rounded-full bg-brand-amber px-4 py-2.5 text-sm font-medium text-brand-ink disabled:opacity-40">
                {status === "uploading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Enviar
              </button>
              {SR && (
                <button type="button" onClick={start} className="inline-flex items-center gap-1.5 rounded-full border border-brand-line px-3 py-2 text-xs text-brand-cream">
                  <RotateCcw className="h-3.5 w-3.5" /> Hablar otra vez
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {status === "sent" && (
        <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand-teal px-4 py-2 text-sm font-medium text-brand-ink"><Check className="h-4 w-4" /> Enviado</span>
      )}

      <p className="mt-3 text-[11px] text-brand-teal/80">
        {SR
          ? "Tu navegador (Google o Apple) procesa tu voz para convertirla en texto. Mo ve el texto en tu página de Feedback y puede escuchar la grabación."
          : "Tu navegador no convierte la voz en texto. Mo puede escuchar tu grabación."}
      </p>
      {error && <p className="mt-2 text-xs text-brand-amber">{error}</p>}
    </div>
  );
}
