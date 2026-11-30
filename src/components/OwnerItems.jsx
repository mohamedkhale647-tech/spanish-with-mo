import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const L = { material: "Material", task: "Tarea de Mo", feedback: "Feedback de Mo" };
export default function OwnerItems({ submissions = [], onChange }) {
  const { user, profile } = useAuth();
  const [items, setItems] = useState(null);
  const load = () => base44.entities.TeacherItem.list().then((r) => setItems(r.filter((i) => i.audience === String(user?.email || "").toLowerCase() || i.audience === "level:" + profile?.level).sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))))).catch(() => setItems([]));
  useEffect(() => { if (user) load(); }, [user?.email]);
  if (!items || items.length === 0) return null;
  const done = new Set(submissions.map((s) => s.activity_id));
  const mark = async (i) => {
    await base44.entities.Submission.create({ session_slug: "owner", section_key: "owner-task", activity_id: "ti_" + i.id, kind: "text", skill: "none", prompt: i.title, response: "hecho", student_email: user.email, student_name: user.full_name || user.email, reviewed: false });
    onChange && onChange();
  };
  return (
    <div className="space-y-3">
      <p className="text-[11px] uppercase tracking-[0.24em] text-brand-muted">De Mo para ti</p>
      {items.map((i) => (
        <div key={i.id} className="rounded-3xl border border-brand-line bg-white p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A6D12]">{L[i.kind] || i.kind}</p>
          <p className="mt-1 font-medium text-brand-cream">{i.title}</p>
          {i.body && <p className="mt-1 whitespace-pre-wrap text-sm text-brand-muted">{i.body}</p>}
          {i.url && /^https?:\/\//i.test(i.url) && <a href={i.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-[#0F2A44] underline">Abrir material</a>}
          {i.kind === "task" && (done.has("ti_" + i.id) ? <p className="mt-2 text-xs text-[#2F8F7F]">Hecha</p> : <button type="button" onClick={() => mark(i)} className="mt-3 rounded-full bg-[#0F2A44] px-4 py-1.5 text-xs font-medium text-white">Marcar como hecha</button>)}
        </div>
      ))}
    </div>
  );
}
