import { createFileRoute, Link } from "@tanstack/react-router";
import NoAccess from "@/components/NoAccess";
import ProgressRing from "@/components/ProgressRing";
import useStudentAccess from "@/hooks/useStudentAccess";
import { useStudentData } from "@/lib/studentData";
import { LESSON, SECTIONS } from "@/content/session03";
import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export const Route = createFileRoute("/_authed/progress")({
  ssr: false,
  head: () => ({ meta: [{ title: "Progreso · Spanish with Mo" }] }),
  component: Progress,
});

function Progress() {
  const { user, granted, loading } = useStudentAccess();
  const d = useStudentData();
  const [s04, setS04] = useState(undefined);
  useEffect(() => { let off = false; (async () => { try { const r = await base44.entities.Submission.filter({ session_slug: "B1.1-S04" }); const rows = Array.isArray(r) ? r : r?.items ?? []; const mine = rows.find((x) => x.created_by_id === user?.id && x.activity_id === "s04_tasks"); if (!off) setS04(mine ? JSON.parse(mine.response || "{}") : null); } catch { if (!off) setS04(null); } })(); return () => { off = true; }; }, [user?.id]);
  if (loading) return null;
  if (!granted) return <NoAccess email={user?.email} />;
  const graded = d.submissions.filter((s) => s.max_score);
  const score = graded.reduce((a, s) => a + (s.score || 0), 0), max = graded.reduce((a, s) => a + s.max_score, 0);
  if (d.loading || s04 === undefined) return <p className="p-6 text-brand-muted">Cargando…</p>;
  const hasAny = d.submissions.length > 0 || d.completed.length > 0 || !!s04;
  if (!hasAny) return (
    <div className="space-y-6" data-testid="progress-empty">
      <h1 className="font-display text-3xl text-brand-cream">Mi progreso</h1>
      <div className="rounded-3xl border border-brand-line bg-white p-8 text-center"><p className="text-lg text-brand-cream">Todavía no hay progreso.</p><p className="mt-2 text-sm text-brand-muted">Cuando termines tareas y sesiones, aparecerán aquí.</p><Link to="/sessions" className="mt-4 inline-block rounded-full bg-[#C9A227] px-5 py-2.5 text-sm font-semibold text-[#0F2A44]">Ir a Sesiones</Link></div>
    </div>);
  return (
    <div className="space-y-6">
      {s04 && <section className="rounded-3xl border border-brand-line bg-white p-5" data-testid="progress-s04"><h2 className="font-display text-lg text-brand-cream">Sesión 04 · respuestas guardadas</h2><p className="mt-2 text-sm text-brand-muted">Guardado: {s04.fecha || "—"}</p></section>}
      <div><p className="text-[11px] uppercase tracking-[0.24em] text-brand-muted">{LESSON.title}</p><h1 className="mt-2 font-display text-3xl text-brand-cream">Mi progreso</h1></div>
      <div className="grid gap-5 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center rounded-3xl border border-brand-line bg-white p-6"><ProgressRing percent={d.percent} size={170} /><p className="mt-3 text-sm text-brand-muted">{d.completed.length} de {d.total} secciones</p></div>
        <div className="grid grid-cols-2 gap-4 content-start">
          {[["Tareas enviadas", d.tasks.length - d.pendingTasks.length + " / " + d.tasks.length], ["Respuestas del test", max ? `${score} / ${max}` : "Sin datos"], ["Envíos", String(d.submissions.length)], ["Con feedback", String(d.submissions.filter((s) => s.feedback).length)]].map(([k, v]) => (
            <div key={k} className="rounded-3xl border border-brand-line bg-white p-5"><p className="text-xs text-brand-muted">{k}</p><p className="mt-2 font-display text-2xl text-brand-cream">{v}</p></div>
          ))}
        </div>
      </div>
      <section className="rounded-3xl border border-brand-line bg-white p-5"><h2 className="font-display text-lg text-brand-cream">Progreso por habilidad</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">{d.skills.map((k) => (<div key={k.key}><div className="flex justify-between text-sm"><span className="text-brand-cream">{k.label}</span><span className="flex items-center gap-1 text-brand-muted">{k.value}%{k.trend === "up" && <span className="text-[#2F8F7F]">▲</span>}{k.trend === "down" && <span className="text-[#b3261e]">▼</span>}</span></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-[#E7F1EC]"><div className={`h-full rounded-full transition-all ${k.trend === "down" ? "bg-[#C9A227]" : "bg-[#2F8F7F]"}`} style={{ width: k.value + "%" }} /></div></div>))}</div>
        <p className="mt-4 text-xs text-brand-muted">Respuesta correcta: +8%. Respuesta incorrecta: −10% y se guarda el error en tu feedback. Grabaciones y textos enviados: +8%. Se calcula con tus respuestas actuales; si repites y aciertas, sube.</p></section>
      <section className="rounded-3xl border border-brand-line bg-white p-5"><h2 className="font-display text-lg text-brand-cream">Secciones</h2>
        <ul className="mt-3 divide-y divide-brand-line">{SECTIONS.map((s, i) => { const ok = d.completed.includes(s.key); return (
          <li key={s.key}><Link to="/session/$slug/$section" params={{ slug: LESSON.slug, section: s.key }} className="flex items-center gap-3 py-3 text-sm"><span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${ok ? "bg-[#2F8F7F] text-white" : "bg-[#F6F3EC] text-brand-muted"}`}>{ok ? "✓" : i + 1}</span><span className="flex-1 text-brand-cream">{s.label}</span><span className="text-xs text-brand-muted">{s.minutes} min</span></Link></li>); })}</ul>
      </section>
      <p className="text-xs text-brand-muted">Asistencia todavía no se registra (próxima etapa).</p>
    </div>
  );
}
