import { useState } from "react";
import { Hand, HelpCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function LiveSignals() {
  const { user, profile } = useAuth();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  if (!user || user.role === "admin") return null;
  const send = async (kind, text) => {
    try {
      await base44.entities.Signal.create({ kind, text: text || "", level: profile?.level || "B1.1", student_email: user.email, student_name: user.full_name || user.email, open: true });
      setMsg(kind === "hand" ? "Mo vio tu mano levantada ✋" : "Pregunta enviada a Mo ❓"); setQ(""); setOpen(false);
    } catch { setMsg("No se pudo enviar."); }
  };
  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => send("hand")} className="inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-white px-4 py-2 text-xs font-medium text-brand-cream"><Hand className="h-3.5 w-3.5" /> Levantar la mano</button>
      <button type="button" onClick={() => setOpen(!open)} className="inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-white px-4 py-2 text-xs font-medium text-brand-cream"><HelpCircle className="h-3.5 w-3.5" /> Hacer una pregunta</button>
      {open && <span className="flex gap-2"><input value={q} onChange={(e) => setQ(e.target.value)} maxLength={200} placeholder="Tu pregunta" className="rounded-xl border border-brand-line px-3 py-2 text-xs" /><button type="button" disabled={!q.trim()} onClick={() => send("question", q.trim())} className="rounded-full bg-[#0F2A44] px-4 py-2 text-xs text-white disabled:opacity-50">Enviar</button></span>}
      {msg && <span className="text-xs text-[#2F8F7F]">{msg}</span>}
    </div>
  );
}
