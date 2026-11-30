import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Timer,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { LESSON } from "@/content/session03";

export const Route = createFileRoute("/_authed/teacher/session/$slug")({
  ssr: false,
  head: () => ({ meta: [{ title: "Escenas de la clase · Spanish with Mo" }] }),
  component: TeacherGate,
});

const SECTION_FOR_SCENE = [
  "empieza-aqui",
  "mira-y-escucha",
  "taller-de-gramatica",
  "taller-de-gramatica",
  "practica-guiada",
  "comunica",
  "practica-guiada",
  "ticket-de-salida",
];

const SCENES_KEY = "swm_teacher_scenes";
function TeacherGate() {
  const [scenes, setScenes] = useState(() => { try { return JSON.parse(localStorage.getItem(SCENES_KEY)); } catch { return null; } });
  const [err, setErr] = useState("");
  const load = async (file) => {
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data) || !data.length || !data[0].teacherSays) throw new Error("bad");
      localStorage.setItem(SCENES_KEY, JSON.stringify(data));
      setScenes(data);
    } catch { setErr("Ese archivo no es la guía del profesor."); }
  };
  if (!scenes) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <p className="text-[10px] uppercase tracking-[0.26em] text-brand-plum">Teacher Mode · privado</p>
        <h1 className="mt-2 font-display text-3xl text-brand-cream">Guía del profesor no cargada</h1>
        <p className="mt-3 text-sm leading-relaxed text-brand-muted">Las respuestas esperadas y las notas del profesor no están en la web pública. Carga tu archivo privado (b11-03-teacher-scenes.json) en este dispositivo. Se guarda solo en este navegador.</p>
        <input type="file" accept="application/json" onChange={(e) => e.target.files[0] && load(e.target.files[0])} className="mt-5 block text-sm text-brand-cream" />
        {err && <p className="mt-3 text-xs text-brand-amber">{err}</p>}
      </div>
    );
  }
  return <TeacherScenes TEACHER_SCENES={scenes} />;
}

function TeacherScenes({ TEACHER_SCENES }) {
  const { user, isLoadingAuth } = useAuth();
  const [index, setIndex] = useState(0);
  const [config, setConfig] = useState(null);
  const [remaining, setRemaining] = useState(TEACHER_SCENES[0].duration * 60);
  const [running, setRunning] = useState(false);

  const scene = TEACHER_SCENES[index];

  useEffect(() => {
    if (user?.role !== "admin") return;
    base44.entities.LessonConfig
      .filter({ session_slug: LESSON.slug })
      .then((result) => {
        const rows = Array.isArray(result) ? result : result.items ?? [];
        setConfig(rows[0] ?? null);
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    setRemaining(TEACHER_SCENES[index].duration * 60);
    setRunning(false);
  }, [index]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          clearInterval(id);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (remaining === 0) setRunning(false);
  }, [remaining]);

  const timeLabel = useMemo(() => {
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, [remaining]);

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copiado");
    } catch {
      toast.error("No se pudo copiar");
    }
  };

  if (isLoadingAuth) {
    return <div className="py-16 text-center text-sm text-brand-muted">Cargando…</div>;
  }

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-brand-line bg-brand-surface p-8 text-center">
        <TriangleAlert className="mx-auto h-6 w-6 text-brand-amber" />
        <h1 className="mt-4 font-display text-2xl text-brand-cream">Acceso reservado</h1>
        <p className="mt-2 text-sm text-brand-muted">
          Estas notas son privadas: guion, respuestas esperadas y explicaciones en árabe.
        </p>
        <Link to="/dashboard" className="mt-5 inline-block text-sm text-brand-amber underline">
          Volver a mi panel
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl pb-48 md:pb-28">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/teacher"
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-brand-muted hover:text-brand-cream"
        >
          <ArrowLeft className="h-3 w-3" /> Teacher Mode
        </Link>
        <div className="flex items-center gap-2">
          {config?.zoom_url && (
            <a
              href={config.zoom_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-amber px-3.5 py-2 text-[11px] font-medium text-brand-ink"
            >
              Abrir Zoom <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <Link
            to="/session/$slug/$section"
            params={{ slug: LESSON.slug, section: SECTION_FOR_SCENE[index] }}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-line px-3.5 py-2 text-[11px] font-medium text-brand-cream"
          >
            Student Book <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-[10px] uppercase tracking-[0.24em] text-brand-plum">
          B1.1 · Sesión {String(LESSON.number).padStart(2, "0")} · {LESSON.title}
        </p>
        <h1 className="mt-2 font-display text-2xl leading-tight text-brand-cream sm:text-3xl">
          Escena {String(index + 1).padStart(2, "0")} · {scene.label}
        </h1>
      </div>

      <div className="hide-scrollbar mt-4 -mx-4 overflow-x-auto px-4">
        <div className="flex min-w-max gap-1.5">
          {TEACHER_SCENES.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(itemIndex)}
              className={`rounded-full border px-3 py-1.5 text-[11px] transition-colors ${
                itemIndex === index
                  ? "border-brand-amber bg-brand-amber text-brand-ink"
                  : itemIndex < index
                    ? "border-brand-teal/30 bg-brand-teal/15 text-brand-teal"
                    : "border-brand-line bg-brand-surface text-brand-cream/60"
              }`}
            >
              {String(itemIndex + 1).padStart(2, "0")} · {item.minutes}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted">Di esto, tal cual</p>
          <blockquote className="font-reading mt-3 text-[22px] leading-[1.5] text-brand-cream sm:text-[25px]">
            «{scene.teacherSays}»
          </blockquote>
          <button
            type="button"
            onClick={() => copy(scene.teacherSays)}
            className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-brand-amber hover:underline"
          >
            <Copy className="h-3.5 w-3.5" /> Copiar frase
          </button>

          <div className="mt-5 rounded-xl border border-brand-line bg-brand-ink/40 px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.18em] text-brand-muted">Los estudiantes</p>
            <p className="mt-1 text-[14px] leading-[1.8] text-brand-cream/85">{scene.studentsDo}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-teal/30 bg-brand-teal/10 p-5 sm:p-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-brand-teal">Respuestas esperadas</p>
          <ul className="mt-3 space-y-2">
            {scene.expected.map((item, itemIndex) => (
              <li key={itemIndex} className="font-reading flex items-start gap-2 text-[15px] leading-[1.75] text-brand-cream/90">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" /> {item}
              </li>
            ))}
          </ul>
        </div>

        {scene.followUps.length > 0 && (
          <div className="rounded-2xl border border-brand-line bg-brand-surface p-5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted">Preguntas de seguimiento</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {scene.followUps.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => copy(item)}
                  className="font-reading rounded-full border border-brand-line bg-brand-ink/40 px-3 py-1.5 text-[13px] text-brand-cream hover:border-brand-amber/40"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-brand-plum/30 bg-brand-plum/10 p-5 sm:p-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-brand-plum">إرشاد المدرس · خاص</p>
          <p className="font-arabic mt-3 text-[15px] leading-[2] text-brand-cream/90">{scene.arabic}</p>
        </div>

        <div className="rounded-2xl border border-brand-amber/35 bg-brand-amber/10 p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-brand-amber">Si no responden</p>
          <p className="mt-2 text-[14px] leading-[1.8] text-brand-cream/85">{scene.struggle}</p>
        </div>

        {scene.mistakes.length > 0 && (
          <div className="rounded-2xl border border-brand-line bg-brand-surface p-5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted">Errores frecuentes</p>
            <ul className="mt-3 space-y-3">
              {scene.mistakes.map((mistake, mistakeIndex) => (
                <li key={mistakeIndex} className="rounded-xl border border-brand-line bg-brand-ink/40 p-3">
                  <p className="font-reading text-[14px] text-brand-amber/70 line-through decoration-brand-amber/40">
                    {mistake.wrong}
                  </p>
                  <p className="font-reading mt-1 text-[14px] font-medium text-brand-teal">{mistake.right}</p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-brand-muted">{mistake.note}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-2xl border border-brand-line bg-brand-surface p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-brand-amber">Comparte en Zoom</p>
          <p className="mt-2 text-[14px] leading-[1.8] text-brand-cream/85">{scene.zoomShare}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copy(scene.zoomShare)}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-line px-3 py-1.5 text-[11px] text-brand-cream"
            >
              <Copy className="h-3 w-3" /> Copiar
            </button>
            <Link
              to="/session/$slug/$section"
              params={{ slug: LESSON.slug, section: SECTION_FOR_SCENE[index] }}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-amber px-3 py-1.5 text-[11px] font-medium text-brand-ink"
            >
              Abrir sección <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <p className="px-1 text-[13px] leading-relaxed text-brand-muted">
          <span className="font-medium text-brand-cream">Transición: </span>
          {scene.transition}
        </p>
      </div>

      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-brand-line bg-brand-ink/95 backdrop-blur-md md:bottom-0">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
          <button
            type="button"
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
            disabled={index === 0}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-line text-brand-cream disabled:opacity-30"
            aria-label="Escena anterior"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((value) => !value)}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-plum px-3.5 py-2 text-xs font-medium text-brand-ink"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <Timer className="h-3.5 w-3.5" />
              {timeLabel}
            </button>
            <button
              type="button"
              onClick={() => {
                setRemaining(scene.duration * 60);
                setRunning(false);
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-brand-line text-brand-cream"
              aria-label="Reiniciar temporizador"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIndex((value) => Math.min(TEACHER_SCENES.length - 1, value + 1))}
            disabled={index === TEACHER_SCENES.length - 1}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-amber px-4 text-xs font-medium text-brand-ink disabled:opacity-30"
          >
            Siguiente <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
