import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Lock } from "lucide-react";
import NoAccess from "@/components/NoAccess";
import SessionCover from "@/components/SessionCover";
import useStudentAccess from "@/hooks/useStudentAccess";
import { LEVELS, SESSIONS } from "@/content/sessions";
import { LESSON } from "@/content/session03";

export const Route = createFileRoute("/_authed/sessions")({
  ssr: false,
  head: () => ({ meta: [{ title: "Sesiones · Spanish with Mo" }] }),
  component: SessionsPage,
});

function SessionsPage() {
  const { user, granted, loading, isAdmin } = useStudentAccess();

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-amber/25 border-t-brand-amber" />
      </div>
    );
  }

  if (!granted) return <NoAccess email={user?.email} />;

  return (
    <div className="space-y-10">
      <div>
        <p className="text-[10px] uppercase tracking-[0.26em] text-brand-muted">Tu recorrido</p>
        <h1 className="mt-2 font-display text-3xl leading-tight text-brand-cream sm:text-4xl">
          Niveles y sesiones
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-brand-muted">
          Cada nivel tiene doce sesiones de dos horas. Las sesiones publicadas se abren con su libro
          interactivo; el resto se desbloquea cuando Mo las publica.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {LEVELS.map((level) => {
          const active = level.code === LESSON.level;
          return (
            <div
              key={level.code}
              className={`rounded-2xl border p-5 ${
                active ? "border-brand-amber/40 bg-brand-amber/10" : "border-brand-line bg-brand-surface/50"
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span className={`font-display text-3xl ${active ? "text-brand-amber" : "text-brand-cream/40"}`}>
                  {level.code}
                </span>
                <span className="text-[10px] uppercase tracking-[0.16em] text-brand-muted">
                  {level.sessions} sesiones
                </span>
              </div>
              <p className="mt-3 text-sm font-medium text-brand-cream">{level.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-brand-muted">{level.blurb}</p>
            </div>
          );
        })}
      </div>

      <div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-brand-teal">B1.1 · Intermedio</p>
            <h2 className="mt-2 font-display text-2xl text-brand-cream">Sesiones del curso</h2>
          </div>
          {isAdmin && (
            <Link
              to="/teacher"
              className="text-xs uppercase tracking-[0.16em] text-brand-plum hover:underline"
            >
              Panel del profesor
            </Link>
          )}
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SESSIONS.map((session) => {
            const available = session.slug === LESSON.slug;
            return (
              <div key={session.slug}>
                {available ? (
                  <Link to="/session/$slug/$section" params={{ slug: session.slug, section: "empieza-aqui" }}>
                    <SessionCover
                      number={session.number}
                      title={session.title}
                      grammar={session.grammar}
                      compact
                      className="transition-transform hover:-translate-y-1"
                    />
                  </Link>
                ) : (
                  <SessionCover
                    number={session.number}
                    title={session.title}
                    grammar={session.grammar}
                    compact
                    className="opacity-40"
                  />
                )}

                <div className="mt-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium leading-snug text-brand-cream">{session.title}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-brand-muted">
                      Sesión {String(session.number).padStart(2, "0")}
                    </p>
                  </div>
                  {session.status === "new" && (
                    <span className="shrink-0 rounded-full bg-brand-amber px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-brand-ink">
                      Nueva
                    </span>
                  )}
                </div>

                {available ? (
                  <Link
                    to="/session/$slug/$section"
                    params={{ slug: session.slug, section: "empieza-aqui" }}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-brand-amber hover:underline"
                  >
                    Abrir sesión <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs text-brand-muted">
                    <Lock className="h-3 w-3" /> En preparación
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
