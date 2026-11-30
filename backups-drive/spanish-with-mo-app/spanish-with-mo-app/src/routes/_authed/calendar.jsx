import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, ExternalLink, Video } from "lucide-react";
import { base44 } from "@/api/base44Client";
import NoAccess from "@/components/NoAccess";
import useStudentAccess from "@/hooks/useStudentAccess";
import { LESSON } from "@/content/session03";

export const Route = createFileRoute("/_authed/calendar")({
  ssr: false,
  head: () => ({ meta: [{ title: "Calendario · Spanish with Mo" }] }),
  component: CalendarPage,
});

const CLASSES = [
  { date: "2026-11-11", label: "Sesión 01", slug: "b11-01", title: "Presente y hábitos" },
  { date: "2026-11-18", label: "Sesión 02", slug: "b11-02", title: "Planes y futuro" },
  { date: "2026-11-25", label: "Sesión 03", slug: "b11-03", title: "Decisiones y arrepentimientos" },
  { date: "2026-12-02", label: "Sesión 04", slug: "b11-04", title: "¿Qué habrías hecho tú?" },
];

function buildMonth(year, monthIndex) {
  const first = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const startOffset = first.getDay();
  const cells = [];
  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  return cells;
}

function CalendarPage() {
  const { user, granted, loading } = useStudentAccess();
  const [config, setConfig] = useState(null);

  useEffect(() => {
    if (!user) return;
    base44.entities.LessonConfig
      .filter({ session_slug: LESSON.slug })
      .then((result) => {
        const rows = Array.isArray(result) ? result : result.items ?? [];
        setConfig(rows[0] ?? null);
      })
      .catch(() => {});
  }, [user]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-amber/25 border-t-brand-amber" />
      </div>
    );
  }

  if (!granted) return <NoAccess email={user?.email} />;

  const cells = buildMonth(2026, 10);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[10px] uppercase tracking-[0.26em] text-brand-muted">Horario del grupo</p>
        <h1 className="mt-2 font-display text-3xl leading-tight text-brand-cream sm:text-4xl">Calendario</h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-brand-muted">
          Una sesión por semana, dos horas en vivo por Zoom. Las fechas se confirman en clase.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-xl text-brand-cream">Noviembre 2026</p>
            <span className="text-[10px] uppercase tracking-[0.16em] text-brand-muted">B1.1</span>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-[0.1em] text-brand-muted">
            {["D", "L", "M", "X", "J", "V", "S"].map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((day, index) => {
              if (!day) return <div key={`empty-${index}`} className="aspect-square" />;
              const iso = `2026-11-${String(day).padStart(2, "0")}`;
              const session = CLASSES.find((c) => c.date === iso);
              const isToday = iso === "2026-11-28";

              return (
                <div
                  key={iso}
                  className={`flex aspect-square flex-col items-center justify-center rounded-lg text-xs ${
                    session
                      ? "bg-brand-amber font-medium text-brand-ink"
                      : isToday
                        ? "bg-brand-teal/20 text-brand-cream"
                        : "text-brand-cream/70"
                  }`}
                >
                  <span>{day}</span>
                  {session && <span className="mt-0.5 h-1 w-1 rounded-full bg-brand-ink/60" />}
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-[10px] uppercase tracking-[0.14em] text-brand-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-brand-amber" /> Clase en vivo
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-brand-teal/40" /> Hoy
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-3">
          <div className="rounded-2xl border border-brand-line bg-brand-amber/10 p-5">
            <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-brand-amber">
              <Video className="h-3.5 w-3.5" /> Próxima clase
            </p>
            <p className="mt-2 font-display text-xl leading-snug text-brand-cream">
              Sesión 03 · próxima clase
            </p>
            <p className="mt-1 text-[13px] text-brand-cream/65">
              {config?.class_date || "Fecha y hora por confirmar"}
            </p>
            {config?.zoom_url ? (
              <a
                href={config.zoom_url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-amber px-4 py-2 text-xs font-medium text-brand-ink"
              >
                Entrar a Zoom <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <p className="mt-4 rounded-xl border border-brand-line px-3 py-2 text-[11px] text-brand-cream/60">
                El enlace de Zoom lo publica Mo antes de la clase.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-brand-line bg-brand-surface p-5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted">Sesiones programadas</p>
            <ul className="mt-3 space-y-3">
              {CLASSES.map((item) => (
                <li key={item.slug} className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-brand-cream">{item.title}</p>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-brand-muted">
                      {item.label} · {item.date.slice(8)}/{item.date.slice(5, 7)}
                    </p>
                  </div>
                  {item.slug === LESSON.slug ? (
                    <Link
                      to="/session/$slug/$section"
                      params={{ slug: item.slug, section: "empieza-aqui" }}
                      className="mt-0.5 text-brand-amber"
                      aria-label="Abrir sesión"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <span className="text-[10px] uppercase tracking-[0.12em] text-brand-muted">
                      {item.date > "2026-11-28" ? "Pronto" : "Vista"}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
