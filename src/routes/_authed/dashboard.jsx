import { stripUrls } from "@/lib/clean";
import { useAuth } from "@/lib/AuthContext";
import { groupZoom } from "@/lib/zoom";
import { sessionForDate, todayIso } from "@/lib/schedule";
import TodayClass from "@/components/TodayClass";
import Journey from "@/components/Journey";
import PlanCard from "@/components/PlanCard";
import LiveSignals from "@/components/LiveSignals";
import LiveBanner from "@/components/LiveBanner";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Bell, ExternalLink, Mic, PenLine, Sparkles } from "lucide-react";
import ProgressRing from "@/components/ProgressRing";
import { useStudentData } from "@/lib/studentData";
import { base44 } from "@/api/base44Client";
import NoAccess from "@/components/NoAccess";
import MistakeList from "@/components/MistakeList";
import MySessions from "@/components/MySessions";
import useStudentAccess from "@/hooks/useStudentAccess";
import { LESSON, SECTIONS } from "@/content/session03";

export const Route = createFileRoute("/_authed/dashboard")({
  ssr: false,
  head: () => ({ meta: [{ title: "Mi panel · Spanish with Mo" }] }),
  component: Dashboard,
});

function greeting() { const h = new Date().getHours(); return h < 12 ? "Buenos días" : h < 20 ? "Buenas tardes" : "Buenas noches"; }
const card = "rounded-3xl border border-brand-line bg-white p-5 sm:p-6";

function OwnerLinks() {
  const [slots, setSlots] = useState([]);
  useEffect(() => { const load = () => base44.entities.ClassSlot.list().then((r) => setSlots(Array.isArray(r) ? r : r?.items ?? [])).catch(() => {}); load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []);
  const d = new Date(); const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const cur = slots.filter((x) => x.date === today && x.active !== false).sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0))[0];
  const ok = (x) => /^https:\/\//i.test(x || "");
  const l1 = ok(cur?.zoom_url1) ? cur.zoom_url1 : ok(cur?.zoom_url) ? cur.zoom_url : ""; const l2 = ok(cur?.zoom_url2) ? cur.zoom_url2 : "";
  if (!l1) return <span data-testid="owner-link-status" className="inline-flex items-center gap-2 rounded-full bg-gray-300 px-5 py-2.5 text-sm font-medium text-[#0F2A44]">Link pendiente</span>;
  return <div data-testid="owner-link-status" className="flex flex-wrap gap-2"><a href={l1} target="_blank" rel="noreferrer" className="rounded-full bg-[#2D8CFF] px-5 py-2.5 text-sm font-semibold text-white">Entrar a Zoom - Parte 1</a>{l2 && <a href={l2} target="_blank" rel="noreferrer" className="rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white">Entrar a Zoom - Parte 2</a>}</div>;
}

function Dashboard() {
  const { user, granted, loading, isAdmin, record } = useStudentAccess();
  const d = useStudentData();
  const { profile } = useAuth();
  const first = (user?.full_name || user?.email || "").split(/[\s@]/)[0] || "estudiante";

  if (loading) return (<div className="flex min-h-[40vh] items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-amber/25 border-t-brand-amber" /></div>);
  if (!granted) return <NoAccess email={user?.email} />;

  const markRead = async (id) => { await base44.entities.Notification.update(id, { is_read: true }); d.reload(); };
  const nextS = sessionForDate(todayIso());
  const feedback = d.submissions.filter((s) => s.feedback);

  return (
    <div className="space-y-6">{!isAdmin && <Journey name={first} level={profile?.level} />}{!isAdmin && profile?.group && <TodayClass group={profile.group} level={profile.level} />}<LiveBanner data={d} /><LiveSignals />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-brand-muted">{isAdmin ? "Panel del profesor" : `${record?.level ?? "B1.1"}${record?.group ? " · Grupo " + record.group : ""} · Student Book`}</p>
          <h1 className="mt-2 flex items-center gap-2 font-display text-3xl text-brand-cream sm:text-4xl">¡{greeting()}, {first}! <Sparkles className="h-6 w-6 text-[#8A6D12]" /></h1>
        </div>
        {isAdmin ? (
<OwnerLinks />
) : null}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className="rounded-3xl bg-[#0F2A44] p-6 text-white sm:p-8">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] uppercase tracking-[0.2em]">Próxima sesión</span>
            <span className="text-xs text-white/60">{LESSON.level ?? "B1.1"} · Sesión {nextS ? String(nextS.n).padStart(2, "0") : "—"}</span>
          </div>
          <h2 className="mt-6 font-display text-3xl leading-tight sm:text-4xl" data-testid="next-title">{nextS ? nextS.title : "Sesión por confirmar"}</h2>
          <div className="mt-6 border-t border-white/15 pt-5 text-sm">
            <p className="text-white/90">{nextS ? `${nextS.date.slice(8)}/${nextS.date.slice(5, 7)}/${nextS.date.slice(0, 4)}${nextS.time ? " · " + nextS.time : ""}` : "Fecha y hora por confirmar"}</p>
            <p className="mt-1 text-white/60">La hora y el enlace de Zoom salen en la tarjeta "Clase de hoy".</p>
          </div>
          {nextS?.n === 4 ? <Link to="/sesion/$sub/$n" params={{ sub: "B1.1", n: "4" }} className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C9A227] px-5 py-3.5 text-sm font-semibold text-[#0F2A44]">Abrir Sesión 04 <ArrowRight className="h-4 w-4" /></Link> : null}
        </section>

        <div className="min-w-0 space-y-5">
          {!isAdmin && <PlanCard />}
          {!isAdmin && <section className={card}>
            <div className="flex items-center justify-between"><h3 className="font-display text-lg text-brand-cream">Progreso del curso</h3><span className="text-xs text-brand-muted">{d.completed.length} / {d.total}</span></div>
            <div className="mt-4 flex justify-center"><ProgressRing percent={d.percent} /></div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#E7F1EC]"><div className="h-full bg-[#2F8F7F]" style={{ width: d.percent + "%" }} /></div>
            <p className="mt-2 text-xs text-brand-muted">{d.completed.length === 0 ? "Todavía no tienes actividad. Empieza con la primera sección." : `${d.completed.length} de ${d.total} secciones completadas en ${LESSON.title}.`}</p>
          </section>}

          {!isAdmin && <section className={card}>
            <div className="flex items-center justify-between"><h3 className="font-display text-lg text-brand-cream">Tareas pendientes</h3>{d.pendingTasks.length > 0 && <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#C9A227] px-2 text-xs font-semibold text-[#0F2A44]">{d.pendingTasks.length}</span>}</div>
            {d.pendingTasks.length === 0 ? <p className="mt-3 text-sm text-brand-muted">No tienes tareas pendientes.</p> : (
              <ul className="mt-3 space-y-2">
                {d.pendingTasks.slice(0, 3).map((t) => (
                  <li key={t.id}><Link to="/session/$slug/$section" params={{ slug: LESSON.slug, section: t.section }} className="flex items-center gap-3 rounded-2xl border border-brand-line p-3 hover:bg-black/5">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${t.kind === "audio" ? "bg-[#E7F1EC] text-[#2F8F7F]" : "bg-[#FFF3CD] text-[#8A6D12]"}`}>{t.kind === "audio" ? <Mic className="h-4 w-4" /> : <PenLine className="h-4 w-4" />}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-brand-cream">{t.kind === "audio" ? "Grabar" : "Escribir"}: {t.prompt}</span><span className="text-[11px] text-brand-muted">{t.sectionLabel} · Pendiente</span></span>
                    <ArrowRight className="h-4 w-4 text-brand-muted" />
                  </Link></li>
                ))}
              </ul>
            )}
            <Link to="/tasks" className="mt-3 inline-block text-xs font-medium text-[#0F2A44] underline">Ver todas las tareas</Link>
          </section>}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section id="avisos" className={card}>
          <p className="flex items-center gap-2 font-display text-lg text-brand-cream"><Bell className="h-4 w-4 text-[#8A6D12]" /> Avisos{d.unread > 0 && <span className="rounded-full bg-brand-amber px-1.5 py-0.5 text-[10px] font-semibold text-[#0F2A44]">{d.unread}</span>}</p>
          {d.notifications.length === 0 ? <p className="mt-4 text-sm text-brand-muted">No hay avisos todavía. Cuando Mo publique una tarea, aparecerá aquí.</p> : (
            <ul className="mt-3 divide-y divide-brand-line">
              {d.notifications.slice(0, 6).map((n) => (
                <li key={n.id} className="py-3"><button type="button" onClick={() => !n.is_read && markRead(n.id)} className="w-full text-start">
                  <div className="flex items-start justify-between gap-3"><p className={`text-sm ${n.is_read ? "text-brand-cream/55" : "font-medium text-brand-cream"}`}>{stripUrls(n.title)}</p>{!n.is_read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-amber" />}</div>
                  {stripUrls(n.body) && <p className="mt-1 text-xs leading-relaxed text-brand-muted">{stripUrls(n.body)}</p>}
                </button></li>
              ))}
            </ul>)}
        </section>
        <section className={card}>
          <p className="flex items-center gap-2 font-display text-lg text-brand-cream"><Mic className="h-4 w-4 text-brand-teal" /> Tus envíos y feedback</p>
          {d.submissions.length === 0 ? <p className="mt-4 text-sm text-brand-muted">Aún no has enviado respuestas. Empieza por la sección 01.</p> : (
            <ul className="mt-3 space-y-3">
              {d.submissions.slice(0, 5).map((s) => (
                <li key={s.id} className="rounded-2xl border border-brand-line bg-brand-ink p-3">
                  <div className="flex items-center justify-between gap-2"><p className="text-xs uppercase tracking-[0.14em] text-brand-muted">{s.kind === "audio" ? "Audio" : s.kind === "text" ? "Escrito" : "Test"}{s.max_score ? ` · ${s.score ?? 0}/${s.max_score}` : ""}</p>{s.reviewed && <span className="rounded-full bg-[#E7F1EC] px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#2F8F7F]">Revisado</span>}</div>
                  <p className="mt-1 line-clamp-2 text-[14px] leading-relaxed text-brand-cream/80">{s.response || s.prompt || "Grabación enviada"}</p>
                  {s.feedback && <p className="mt-2 rounded-xl bg-[#E7F1EC] px-3 py-2 text-xs leading-relaxed text-brand-cream">Feedback de Mo: {s.feedback}</p>}
                </li>
              ))}
            </ul>)}
        </section>
      </div>

      <MistakeList />
      {feedback.length > 0 && <div className="rounded-3xl bg-[#E7F1EC] p-5"><p className="font-display text-lg text-brand-cream">Tienes {feedback.length} respuesta{feedback.length > 1 ? "s" : ""} con comentarios del profesor.</p></div>}
    </div>
  );
}
