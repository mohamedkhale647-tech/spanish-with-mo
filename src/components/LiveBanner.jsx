import { useState } from "react";
import { Radio } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

// A question Mo sends during the live class. It appears here for the students of that level box only.
export default function LiveBanner({ data }) {
  const { user, profile } = useAuth();
  const [text, setText] = useState({});
  const [busy, setBusy] = useState("");
  if (!user || user.role === "admin") return null;
  const mine = (data.live || []).filter((q) => (!q.level || q.level === profile?.level) && !data.submissions.some((s) => s.activity_id === "live_" + q.id));
  if (!mine.length) return <p data-testid="no-live-q" className="mb-5 rounded-2xl border border-brand-line bg-white px-4 py-3 text-sm text-brand-muted">No hay pregunta en vivo ahora.</p>;
  const send = async (q) => {
    const response = (text[q.id] || "").trim();
    if (!response) return;
    setBusy(q.id);
    try {
      await base44.entities.Submission.create({ session_slug: q.session_slug || "live", section_key: "live", activity_id: "live_" + q.id, kind: "text", skill: q.skill || "conversation", prompt: q.prompt.slice(0, 600), response: response.slice(0, 4000), student_email: user.email, student_name: user.full_name || user.email, reviewed: false });
      data.reload();
    } catch { /* shown by the unchanged banner */ }
    setBusy("");
  };
  return (
    <div className="mb-5 space-y-3">
      {mine.map((q) => (
        <div key={q.id} className="rounded-3xl border border-[#C9A227] bg-[#FFF3CD] p-5">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6D12]"><Radio className="h-3.5 w-3.5" /> Pregunta de Mo en vivo</p>
          <p className="mt-2 font-display text-xl text-[#0F2A44]">{q.prompt}</p>
          <textarea value={text[q.id] || ""} onChange={(e) => setText({ ...text, [q.id]: e.target.value })} rows={3} placeholder="Escribe tu respuesta" className="mt-3 w-full rounded-2xl border border-[#E6E1D6] bg-white p-3 text-sm text-[#0F2A44]" />
          <button type="button" disabled={busy === q.id || !(text[q.id] || "").trim()} onClick={() => send(q)} className="mt-3 rounded-full bg-[#0F2A44] px-5 py-2 text-sm font-medium text-white disabled:opacity-50">Enviar respuesta</button>
        </div>
      ))}
    </div>
  );
}
