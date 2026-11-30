import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import LessonBlocks from "@/components/lesson/LessonBlocks";
import LessonHeader from "@/components/lesson/LessonHeader";
import SectionNav from "@/components/lesson/SectionNav";
import NoAccess from "@/components/NoAccess";
import useStudentAccess from "@/hooks/useStudentAccess";
import { saveProgress } from "@/lib/progress";
import { LESSON, SECTIONS, getSection, sectionIndex } from "@/content/session03";


export const Route = // ARCHIVED (disabled): old b11-03 lesson. Kept in code until Mo confirms the new Sesión 03 page works.
createFileRoute("/_authed/session/$slug/$section")({
  ssr: false,
  beforeLoad: () => { throw redirect({ to: "/sessions" }); },
  component: SectionPage,
});

function SectionPage() {
  const { slug, section } = Route.useParams();
  const { user, granted, loading, isAdmin, record } = useStudentAccess();
  const [completed, setCompleted] = useState([]);

  const sectionData = getSection(section);

  useEffect(() => {
    if (!user || !sectionData) return;
    let alive = true;
    saveProgress({ user, sessionSlug: slug, sectionKey: section, totalMinutes: LESSON.duration })
      .then((progress) => {
        if (alive) setCompleted(progress?.completed_sections ?? []);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user, slug, section, sectionData]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-amber/25 border-t-brand-amber" />
      </div>
    );
  }

  if (!granted) return <NoAccess email={user?.email} />;

  if (!sectionData) {
    return (
      <div className="py-12 text-center">
        <p className="font-display text-xl text-brand-cream">Esta sección no existe.</p>
        <Link
          to="/session/$slug/$section"
          params={{ slug, section: SECTIONS[0].key }}
          className="mt-4 inline-block rounded-full bg-brand-amber px-5 py-2.5 text-sm text-[#0F2A44]"
        >
          Volver al inicio de la sesión
        </Link>
      </div>
    );
  }

  const index = sectionIndex(section);
  const prev = SECTIONS[index - 1];
  const next = SECTIONS[index + 1];
  const percent = Math.round((completed.length / SECTIONS.length) * 100);

  return (
    <div className="mx-auto max-w-3xl">
      <LessonHeader progress={percent} isAdmin={isAdmin} />

      <div className="sticky top-16 z-20 -mx-4 mt-4 bg-brand-ink/95 px-4 py-3 backdrop-blur md:mx-0 md:px-0">
        <SectionNav slug={slug} currentKey={section} completed={completed} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.18em] text-brand-muted">
        <span>Sección {String(index + 1).padStart(2, "0")} / 09</span>
        <span>{sectionData.minutes > 0 ? `${sectionData.minutes} min` : "Tarea"}</span>
      </div>

      <div className="mt-6">
        <LessonBlocks blocks={sectionData.blocks} sessionSlug={slug} sectionKey={section} />
      </div>

      {record?.status === "paused" && (
        <p className="mt-6 rounded-xl border border-brand-amber/30 bg-brand-amber/10 px-4 py-3 text-xs text-brand-cream">
          Tu acceso está en pausa. Escríbele a Mo para reactivarlo.
        </p>
      )}

      <nav className="mt-10 flex items-center justify-between gap-3 border-t border-brand-line pt-5">
        {prev ? (
          <Link
            to="/session/$slug/$section"
            params={{ slug, section: prev.key }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-line px-4 py-2.5 text-sm text-brand-cream"
          >
            <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">{prev.label}</span>
            <span className="sm:hidden">Anterior</span>
          </Link>
        ) : (
          <Link to="/sessions" className="text-sm text-brand-muted hover:text-brand-cream">
            Salir
          </Link>
        )}

        {next ? (
          <Link
            to="/session/$slug/$section"
            params={{ slug, section: next.key }}
            className="inline-flex items-center gap-2 rounded-full bg-brand-amber px-5 py-2.5 text-sm font-medium text-[#0F2A44]"
          >
            {next.label} <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-medium text-[#0F2A44]"
          >
            Terminar <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </nav>
    </div>
  );
}
