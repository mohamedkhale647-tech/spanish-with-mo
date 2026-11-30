import { Link } from "@tanstack/react-router";
import { ArrowLeft, Presentation } from "lucide-react";
import { LESSON } from "@/content/session03";

export default function LessonHeader({ progress, isAdmin }) {
  return (
    <div className="border-b border-brand-line pb-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            to="/sessions"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-brand-muted hover:text-brand-cream"
          >
            <ArrowLeft className="h-3 w-3" /> B1.1 · Sesión {String(LESSON.number).padStart(2, "0")}
          </Link>
          <h1 className="mt-2 max-w-xl font-display text-[1.6rem] leading-tight text-brand-cream sm:text-3xl">
            {LESSON.title}
          </h1>
          <p className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-brand-muted">
            {LESSON.grammar} · {LESSON.duration} min
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link
              to="/teacher/session/$slug"
              params={{ slug: LESSON.slug }}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-plum/40 bg-brand-plum/12 px-3.5 py-2 text-[11px] font-medium text-brand-plum"
            >
              <Presentation className="h-3.5 w-3.5" /> Teacher Mode
            </Link>
          )}
          <div className="text-right">
            <p className="font-display text-lg text-brand-amber">{progress}%</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-brand-muted">completado</p>
          </div>
        </div>
      </div>

      <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/8">
        <div
          className="h-full rounded-full bg-brand-amber transition-all duration-500"
          style={{ width: `${Math.max(progress, 3)}%` }}
        />
      </div>
    </div>
  );
}
