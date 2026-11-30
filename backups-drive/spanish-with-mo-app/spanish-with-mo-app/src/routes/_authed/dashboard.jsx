import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Bell, CalendarClock, ExternalLink, Mic, Video } from "lucide-react";
import { base44 } from "@/api/base44Client";
import NoAccess from "@/components/NoAccess";
import MistakeList from "@/components/MistakeList";
import SessionCover from "@/components/SessionCover";
import useStudentAccess from "@/hooks/useStudentAccess";
import { LESSON, SECTIONS } from "@/content/session03";

export const Route = createFileRoute("/_authed/dashboard")({
  ssr: false,
  head: () => ({ meta: [{ title: "Mi panel · Spanish with Mo" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user, granted, loading, isAdmin, record } = useStudentAccess();
  const [state, setState] = useState({ progress: null, notifications: [], submissions: [], config: null });

  useEffect(() => {
    if (!user) return;
    let alive = true;

    Promise.all([
      base44.entities.Progress.filter({ session_slug: LESSON.slug }),
      base44.entities.Notification.filter({ user_email: user.email }),
      base44.entities.Submission.filter({ session_slug: LESSON.slug }),
      base44.entities.LessonConfig.filter({ session_slug: LESSON.slug }),
    ])
      .then(([progress, notifications, submissions, config]) => {
        if (!alive) return;
        const progressRows = Array.isArray(progress) ? progress : progress.items ?? [];
        const notificationRows = Array.isArray(notifications) ? notifications : notifications.items ?? [];
        const submissionRows = Array.isArray(submissions) ? submissions : submissions.items ?? [];
        const configRows = Array.isArray(config) ? config : config.items ?? [];
        setState({
          progress: progressRows.find((row) => row.created_by_id === user.id) ?? null,
          notifications: notificationRows
            .sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)))
            .slice(0, 6),
          submissions: submissionRows
            .sort((a, b) => String(b.updated_date).localeCompare(String(a.updated_date)))
            .slice(0, 5),
          config: configRows[0] ?? null,
        });
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-amber/25 border-t-brand-amber" />
      </div>
    );
  }

  if (!granted) return <NoAccess email={user?.email} />;

  const completed = state.progress?.completed_sections ?? [];
  const percent = Math.round((completed.length / SECTIONS.length) * 100);
  const nextSection = SECTIONS.find((section) => !completed.includes(section.key)) ?? SECTIONS[0];
  const unread = state.notifications.filter((n) => !n.is_read);
  const feedback = state.submissions.filter((s) => s.feedback);

  const markRead = async (id) => {
    await base44.entities.Notification.update(id, { is_read: true });
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
    }));
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-brand-muted">
            {isAdmin ? "Panel del profesor" : `${record?.level ?? "B1.1"} · Student Book`}
          </p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-brand-cream sm:text-4xl">
            Hola, {(user?.full_name || user?.email || "").split(" ")[0] || "estudiante"}.
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
            {isAdmin
              ? "Tu clase de hoy está lista. Abre el panel del profesor para seguir la sesión."
              : "Tu clase de hoy está lista. Sigue el libro donde lo dejaste."}
          </p>
        </div>
        <Link
          to="/session/$slug/$section"
          params={{ slug: LESSON.slug, section: nextSection.key }}
          className="inline-flex items-center gap-2 rounded-full bg-brand-amber px-5 py-3 text-sm font-medium text-brand-ink"
        >
          Continuar clase <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <SessionCover
              number={LESSON.number}
              title=""
              grammar=""
              compact
              className="w-24 shrink-0 rounded-xl sm:w-28"
            />
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted">Sesión en curso</p>
              <p className="mt-1 font-display text-lg leading-snug text-brand-cream">{LESSON.title}</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="h-1 w-full max-w-[8rem] overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-brand-amber" style={{ width: `${percent}%` }} />
                </div>
                <span className="text-xs text-brand-muted">{completed.length}/9 secciones</span>
              </div>
              {completed.length === 0 && <p className="mt-3 text-xs text-brand-muted">Todavía no tienes actividad. Empieza con la primera sección.</p>}
              <p className="mt-3 text-xs text-brand-muted">
                Siguiente: <span className="text-brand-cream">{nextSection.label}</span>
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <Link
              to="/sessions"
              className="flex items-center gap-2 rounded-xl border border-brand-line px-3.5 py-3 text-sm text-brand-cream hover:border-brand-amber/40"
            >
              <Video className="h-4 w-4 text-brand-amber" /> Todas las sesiones
            </Link>
            <Link
              to="/calendar"
              className="flex items-center gap-2 rounded-xl border border-brand-line px-3.5 py-3 text-sm text-brand-cream hover:border-brand-amber/40"
            >
              <CalendarClock className="h-4 w-4 text-brand-amber" /> Calendario
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-line bg-brand-amber/10 p-5 sm:p-6">
          <p className="text-[10px] uppercase tracking-[0.24em] text-brand-amber">Clase en vivo</p>
          <p className="mt-2 font-display text-xl leading-snug text-brand-cream">
            {state.config?.class_date || "Fecha por confirmar"}
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-brand-cream/65">
            {state.config?.share_note ||
              "Comparte el Student Book en Zoom y sigue las secciones en orden."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {state.config?.zoom_url ? (
              <a
                href={state.config.zoom_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-amber px-4 py-2 text-xs font-medium text-brand-ink"
              >
                Abrir Zoom <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span className="rounded-full border border-brand-line px-4 py-2 text-xs text-brand-muted">
                Enlace de Zoom pendiente
              </span>
            )}
            <Link
              to="/session/$slug/$section"
              params={{ slug: LESSON.slug, section: SECTIONS[0].key }}
              className="rounded-full border border-brand-line px-4 py-2 text-xs text-brand-cream"
            >
              Student Book
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-medium text-brand-cream">
              <Bell className="h-4 w-4 text-brand-amber" /> Avisos
              {unread.length > 0 && (
                <span className="rounded-full bg-brand-amber px-1.5 py-0.5 text-[10px] font-semibold text-brand-ink">
                  {unread.length}
                </span>
              )}
            </p>
          </div>

          {state.notifications.length === 0 ? (
            <p className="mt-4 text-sm text-brand-muted">
              No hay avisos todavía. Cuando Mo publique una tarea, aparecerá aquí.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-brand-line">
              {state.notifications.map((notification) => (
                <li key={notification.id} className="py-3">
                  <button
                    type="button"
                    onClick={() => !notification.is_read && markRead(notification.id)}
                    className="w-full text-left"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p
                        className={`text-sm ${
                          notification.is_read ? "text-brand-cream/55" : "font-medium text-brand-cream"
                        }`}
                      >
                        {notification.title}
                      </p>
                      {!notification.is_read && (
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-amber" />
                      )}
                    </div>
                    {notification.body && (
                      <p className="mt-1 text-xs leading-relaxed text-brand-muted">{notification.body}</p>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
          <p className="flex items-center gap-2 text-sm font-medium text-brand-cream">
            <Mic className="h-4 w-4 text-brand-teal" /> Tus envíos y feedback
          </p>

          {state.submissions.length === 0 ? (
            <p className="mt-4 text-sm text-brand-muted">
              Aún no has enviado respuestas. Empieza por la sección 01.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {state.submissions.map((submission) => (
                <li key={submission.id} className="rounded-xl border border-brand-line bg-brand-ink/40 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs uppercase tracking-[0.14em] text-brand-muted">
                      {submission.kind === "audio" ? "Audio" : submission.kind === "text" ? "Escrito" : "Test"}
                      {submission.max_score ? ` · ${submission.score ?? 0}/${submission.max_score}` : ""}
                    </p>
                    {submission.reviewed && (
                      <span className="rounded-full bg-brand-teal/15 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-brand-teal">
                        Revisado
                      </span>
                    )}
                  </div>
                  <p className="font-reading mt-1 line-clamp-2 text-[14px] leading-relaxed text-brand-cream/80">
                    {submission.response || submission.prompt || "Grabación enviada"}
                  </p>
                  {submission.feedback && (
                    <p className="mt-2 rounded-lg border border-brand-teal/20 bg-brand-teal/10 px-3 py-2 text-xs leading-relaxed text-brand-cream/85">
                      Feedback de Mo: {submission.feedback}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <MistakeList />

      {feedback.length > 0 && (
        <div className="rounded-2xl border border-brand-teal/30 bg-brand-teal/10 p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-brand-teal">Comentarios recientes</p>
          <p className="mt-2 font-display text-lg text-brand-cream">
            Tienes {feedback.length} respuesta{feedback.length > 1 ? "s" : ""} con comentarios del profesor.
          </p>
        </div>
      )}
    </div>
  );
}
