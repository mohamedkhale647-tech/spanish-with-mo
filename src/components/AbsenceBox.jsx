import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { sendAbsence, REASON_MAX, REASON_MIN } from "@/lib/absence";

// Spanish only (student UI). Opens as a box over the page.
export default function AbsenceBox({ open, onClose, session, onSent }) {
  const [reason, setReason] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => { if (open) { setReason(""); setErr(""); } }, [open]);
  if (!open) return null;
  const send = async () => {
    setErr("");
    if (reason.trim().length < REASON_MIN) { setErr("Escribe el motivo (mínimo 3 letras)."); return; }
    setBusy(true);
    try { const row = await sendAbsence({ reason, session }); toast.success("Aviso enviado"); onSent?.(row); onClose(); }
    catch (e) { setErr(e?.message === "exists" || e?.code === "permission-denied" ? "Ya enviaste tu aviso de hoy, o no tienes permiso para enviarlo ahora." : "No se pudo enviar. Inténtalo otra vez."); }
    finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="abs-title" data-testid="absence-box" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-md rounded-3xl bg-white p-5 text-[#172B42] shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2 id="abs-title" className="font-display text-xl text-[#0F2A44]">No asistiré a la clase de hoy</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E6E1D6]"><X className="h-4 w-4" /></button>
        </div>
        <label htmlFor="abs-reason" className="mt-4 block text-sm font-medium">Motivo de tu ausencia</label>
        <textarea id="abs-reason" data-testid="absence-reason" value={reason} onChange={(e) => setReason(e.target.value.slice(0, REASON_MAX))} rows={4} placeholder="Escribe aquí por qué no puedes asistir" className="mt-2 w-full rounded-2xl border border-[#E6E1D6] p-3 text-base outline-none focus:border-[#0F2A44]" />
        <div className="mt-1 flex justify-between text-xs text-[#718096]"><span role="alert" className="text-[#B42318]">{err}</span><span>{reason.length}/{REASON_MAX}</span></div>
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={onClose} className="min-h-12 flex-1 rounded-2xl border border-[#E6E1D6] px-4 text-sm font-semibold">Cancelar</button>
          <button type="button" onClick={send} disabled={busy} data-testid="absence-send" className="min-h-12 flex-1 rounded-2xl bg-[#0F2A44] px-4 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Enviando…" : "Enviar aviso"}</button>
        </div>
        <p className="mt-3 text-xs text-[#718096]">Tu profesor verá tu nombre, tu grupo y este motivo. Solo puedes enviar un aviso por día.</p>
      </div>
    </div>
  );
}
