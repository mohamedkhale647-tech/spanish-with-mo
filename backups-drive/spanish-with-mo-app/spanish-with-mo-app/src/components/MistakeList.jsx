import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { SESSIONS } from "@/content/sessions";

const fmt = (iso) => { try { return new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }); } catch { return ""; } };

export default function MistakeList({ email, title = "Feedback: lo que fallaste" }) {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    let alive = true;
    base44.entities.Mistake.filter(email ? { student_email: email } : {}).then((r) => alive && setRows(r)).catch(() => alive && setRows([]));
    return () => { alive = false; };
  }, [email]);
  if (!rows) return null;
  const groups = {};
  rows.sort((a, b) => String(b.date).localeCompare(String(a.date))).forEach((m) => { (groups[m.session_slug] ||= []).push(m); });
  return (
    <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
      <p className="text-sm font-medium text-brand-cream">{title}</p>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-brand-muted">Todavía no hay errores registrados. Cuando falles un ejercicio por primera vez, aparecerá aquí con la fecha.</p>
      ) : (
        Object.entries(groups).map(([slug, items]) => {
          const s = SESSIONS.find((x) => x.slug === slug);
          return (
            <div key={slug} className="mt-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-brand-amber">{s ? `Sesión ${String(s.number).padStart(2, "0")} · ${s.title}` : slug}</p>
              <ul className="mt-2 space-y-2.5">
                {items.map((m) => (
                  <li key={m.id} className="rounded-xl border border-brand-line bg-brand-ink/40 p-3">
                    <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.14em] text-brand-muted">
                      <span>{m.section_key}</span><span>{fmt(m.date)}</span>
                    </div>
                    {m.prompt && <p className="mt-1.5 text-[12px] text-brand-muted">{m.prompt}</p>}
                    {m.response && <p className="mt-1.5 font-reading text-[14px] text-brand-cream"><span className="text-brand-amber">{m.kind === "speech" ? "Te entendí: " : "Tu respuesta: "}</span>{m.response}</p>}
                    {m.correct_text && <p className="mt-1 font-reading text-[14px] text-brand-cream"><span className="text-brand-teal">Correcto: </span>{m.correct_text}</p>}
                    {m.explanation && <p className="mt-1 font-reading text-[13px] leading-relaxed text-brand-cream/75">{m.explanation}</p>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
    </div>
  );
}
