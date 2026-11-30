import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Lock } from "lucide-react";
import NoAccess from "@/components/NoAccess";
import SessionCover from "@/components/SessionCover";
import useStudentAccess from "@/hooks/useStudentAccess";
import { useAuth } from "@/lib/AuthContext";
import { BOXES, SESSIONS_PER_BOX } from "@/lib/skills";
import { SESSIONS } from "@/content/sessions";
import { LESSON } from "@/content/session03";

export const Route = createFileRoute("/_authed/sessions")({
  ssr: false,
  head: () => ({ meta: [{ title: "Sesiones · Spanish with Mo" }] }),
  component: SessionsPage,
});

function SessionsPage() {
  const { user, granted, loading, isAdmin } = useStudentAccess();
  const { profile } = useAuth();
  const myLevel = profile?.level && profile.level.includes(".") ? profile.level : "B1.1";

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
          Cada nivel (caja) tiene nueve sesiones. Solo ves tu caja; las demás aparecen bloqueadas. Las sesiones publicadas se abren con su libro
          interactivo; el resto se desbloquea cuando Mo las publica.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {BOXES.map((code) => {
          const mine = isAdmin ? code === LESSON.level : code === myLevel;
          const open = isAdmin || mine;
          return (
            <div key={code} className={`rounded-2xl border p-4 ${mine ? "border-brand-amber/60 bg-brand-amber/10" : "border-brand-line bg-brand-surface/50"} ${open ? "" : "opacity-60"}`}>
              <div className="flex items-center justify-between">
                <span className={`font-display text-2xl ${mine ? "text-[#8A6D12]" : "text-brand-cream/50"}`}>{code}</span>
                {!open && <Lock className="h-3.5 w-3.5 text-brand-muted" />}
              </div>
              <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-brand-muted">{SESSIONS_PER_BOX} sesiones</p>
              <p className="mt-1 text-xs text-brand-muted">{mine ? "Tu nivel" : open ? "Abierto" : "Bloqueado"}</p>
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

        {(() => {
          const all = SESSIONS.slice(0, SESSIONS_PER_BOX);
          const pageOf = (x) => x.level === "B1.1" && (x.number === 3 || x.number === 4);
          // Rule (team's, not the owner's): the current session = the newest one that has material (today 4). Earlier numbers are "past", the rest are "upcoming".
          const cur = Math.max(...all.filter(pageOf).map((x) => x.number), 1);
          const link = (x) => (pageOf(x) ? { to: "/sesion/$sub/$n", params: { sub: x.level, n: String(x.number) } } : { to: "/session/$slug/$section", params: { slug: x.slug, section: "empieza-aqui" } });
          const avail = (x) => x.slug === LESSON.slug || pageOf(x);
          const past = all.filter((x) => x.number < cur), up = all.filter((x) => x.number >= cur);
          return (<>
            <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand-muted" data-testid="past-title">Sesiones pasadas</h3>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6" data-testid="past-squares">
              {past.map((x) => { const inner = (<><span className="font-display text-3xl text-[#8A6D12]">{x.number}</span><span className="mt-1 line-clamp-3 text-[11px] leading-tight text-brand-cream">{x.title}</span>{!avail(x) && <span className="mt-1 text-[9px] uppercase tracking-wider text-brand-muted">Sin material</span>}</>); const cls = "flex aspect-square flex-col items-center justify-center rounded-2xl border border-brand-line bg-white p-2 text-center " + (avail(x) ? "hover:-translate-y-0.5 hover:shadow-md" : "opacity-50"); return avail(x) ? <Link key={x.slug} {...link(x)} className={cls} data-testid="past-square">{inner}</Link> : <div key={x.slug} className={cls} data-testid="past-square">{inner}</div>; })}
            </div>
            <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-brand-muted" data-testid="up-title">Próximas sesiones</h3>
            <ul className="mt-3 divide-y divide-brand-line rounded-2xl border border-brand-line bg-white" data-testid="up-list">
              {up.map((x) => (
                <li key={x.slug} className="flex items-center gap-3 px-4 py-3">
                  <span className="w-8 shrink-0 font-display text-xl text-[#8A6D12]">{x.number}</span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-brand-cream">{x.title}</span><span className="block text-[10px] uppercase tracking-[0.16em] text-brand-muted">{x.number === cur ? "Sesión actual" : "Sesión " + String(x.number).padStart(2, "0")}</span></span>
                  {avail(x) ? <Link {...link(x)} className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#8A6D12] hover:underline">Abrir <ArrowRight className="h-3.5 w-3.5" /></Link> : <span className="inline-flex shrink-0 items-center gap-1 text-xs text-brand-muted"><Lock className="h-3 w-3" /> En preparación</span>}
                </li>
              ))}
            </ul>
          </>);
        })()}
      </div>
    </div>
  );
}
