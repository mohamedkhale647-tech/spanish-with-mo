import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Loader2, MessageSquare, Save } from "lucide-react";
import { toast } from "sonner";
import { base44, purgeOldClips, CLIP_DAYS } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import AudioReviewPlayer from "@/components/teacher/AudioReviewPlayer";
import { LESSON } from "@/content/session03";

export const Route = createFileRoute("/_authed/teacher/review")({
  ssr: false,
  head: () => ({ meta: [{ title: "Revisar envíos · Spanish with Mo" }] }),
  component: ReviewPage,
});

function ReviewPage() {
  const { user, isLoadingAuth } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [students, setStudents] = useState([]);
  const [filter, setFilter] = useState("all");
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [submissionRows, studentRows] = await Promise.all([
      base44.entities.Submission.filter({ session_slug: LESSON.slug }),
      base44.entities.AccessList.list(),
    ]);
    const list = Array.isArray(submissionRows) ? submissionRows : submissionRows.items ?? [];
    const studentList = Array.isArray(studentRows) ? studentRows : studentRows.items ?? [];
    setSubmissions(list.sort((a, b) => String(b.updated_date).localeCompare(String(a.updated_date))));
    setStudents(studentList);
    setLoading(false);
  };

  useEffect(() => {
    if (user?.role === "admin") load().catch(() => setLoading(false));
  }, [user]);

  const summary = useMemo(() => {
    const map = new Map();
    submissions.forEach((item) => {
      const key = item.student_email || item.student_name || "Sin nombre";
      const entry = map.get(key) ?? { email: key, name: item.student_name, total: 0, scored: 0, correct: 0, pending: 0 };
      entry.total += 1;
      if (typeof item.score === "number" && item.max_score) {
        entry.scored += 1;
        if (item.score === item.max_score) entry.correct += 1;
      }
      if (!item.reviewed) entry.pending += 1;
      map.set(key, entry);
    });
    return Array.from(map.values());
  }, [submissions]);

  if (isLoadingAuth) {
    return <div className="py-16 text-center text-sm text-brand-muted">Cargando…</div>;
  }

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-brand-line bg-brand-surface p-8 text-center">
        <MessageSquare className="mx-auto h-6 w-6 text-brand-plum" />
        <h1 className="mt-4 font-display text-2xl text-brand-cream">Acceso reservado</h1>
        <p className="mt-2 text-sm text-brand-muted">Solo el profesor puede revisar los envíos del grupo.</p>
        <Link to="/dashboard" className="mt-5 inline-block text-sm text-brand-amber underline">
          Volver a mi panel
        </Link>
      </div>
    );
  }

  const visible = submissions.filter((item) => {
    if (filter === "all") return true;
    if (filter === "pending") return !item.reviewed;
    if (filter === "audio") return item.kind === "audio";
    return item.student_email === filter;
  });

  const saveFeedback = async (submission) => {
    setSavingId(submission.id);
    try {
      const feedback = drafts[submission.id] ?? submission.feedback ?? "";
      await base44.entities.Submission.update(submission.id, { feedback, reviewed: true });
      setSubmissions((prev) =>
        prev.map((item) => (item.id === submission.id ? { ...item, feedback, reviewed: true } : item))
      );
      toast.success("Feedback guardado");
    } catch {
      toast.error("No se pudo guardar el feedback");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/teacher"
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-brand-muted hover:text-brand-amber"
      >
        <ArrowLeft className="h-3 w-3" /> Teacher Mode
      </Link>

      <div>
        <p className="text-[10px] uppercase tracking-[0.24em] text-brand-plum">Privado</p>
        <h1 className="mt-2 font-display text-3xl leading-tight text-brand-cream">Envíos del grupo</h1>
        {(import.meta.env.VITE_PREVIEW || import.meta.env.VITE_VOICE) && <button
          type="button"
          onClick={async () => { try { const n = await purgeOldClips(); toast.success(`${n} grabaciones borradas`); } catch { toast.error("No se pudieron borrar"); } }}
          className="mt-3 rounded-full border border-brand-line px-3.5 py-2 text-xs text-brand-cream hover:bg-white/5"
        >
          Borrar grabaciones de más de {CLIP_DAYS} días
        </button>}
        <p className="mt-2 text-sm text-brand-muted">
          {LESSON.title} · respuestas escritas, tests y grabaciones de voz.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {summary.length === 0 && (
          <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 text-sm text-brand-muted sm:col-span-2 lg:col-span-4">
            Todavía no hay envíos en esta sesión.
          </div>
        )}
        {summary.map((student) => (
          <div key={student.email} className="rounded-2xl border border-brand-line bg-brand-surface p-4">
            <p className="truncate text-sm font-medium text-brand-cream">{student.name || student.email}</p>
            <p className="mt-0.5 truncate text-[11px] text-brand-muted">{student.email}</p>
            <div className="mt-3 flex items-center gap-3 text-[11px] text-brand-muted">
              <span>{student.total} envíos</span>
              {student.scored > 0 && (
                <span className="text-brand-teal">
                  {student.correct}/{student.scored} tests
                </span>
              )}
              {student.pending > 0 && <span className="text-brand-amber">{student.pending} sin revisar</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="hide-scrollbar -mx-4 overflow-x-auto px-4">
        <div className="flex min-w-max gap-1.5">
          {[
            { key: "all", label: "Todos" },
            { key: "pending", label: "Sin revisar" },
            { key: "audio", label: "Grabaciones" },
            ...students.map((student) => ({ key: student.email, label: student.full_name || student.email })),
          ].map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => setFilter(chip.key)}
              className={`rounded-full border px-3.5 py-1.5 text-[11px] ${
                filter === chip.key
                  ? "border-brand-amber bg-brand-amber text-brand-ink"
                  : "border-brand-line bg-brand-surface text-brand-cream/70"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-amber/20 border-t-brand-amber" />
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((submission) => (
            <div key={submission.id} className="rounded-2xl border border-brand-line bg-brand-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-brand-cream">
                    {submission.student_name || submission.student_email}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-brand-muted">
                    {submission.section_key} · {submission.kind}
                    {submission.max_score ? ` · ${submission.score ?? 0}/${submission.max_score}` : ""}
                  </p>
                </div>
                {submission.reviewed ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-teal/15 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-brand-teal">
                    <Check className="h-3 w-3" /> Revisado
                  </span>
                ) : (
                  <span className="rounded-full bg-brand-amber/15 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-brand-amber">
                    Pendiente
                  </span>
                )}
              </div>

              {submission.prompt && (
                <p className="mt-3 text-[13px] text-brand-muted">{submission.prompt}</p>
              )}
              {submission.response && (
                <p className="mt-1.5 rounded-xl bg-brand-ink/40 px-3.5 py-3 text-[14px] leading-relaxed text-brand-cream">
                  {submission.response}
                </p>
              )}

              {submission.audio_uri && <AudioReviewPlayer uri={submission.audio_uri} />}

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <textarea
                  value={drafts[submission.id] ?? submission.feedback ?? ""}
                  onChange={(e) => setDrafts({ ...drafts, [submission.id]: e.target.value })}
                  rows={2}
                  placeholder="Feedback privado para el estudiante…"
                  className="w-full resize-y rounded-xl border border-brand-line bg-brand-ink/40 px-3.5 py-2.5 text-sm outline-none focus:border-brand-amber/50 focus:bg-brand-surface"
                />
                <button
                  type="button"
                  onClick={() => saveFeedback(submission)}
                  disabled={savingId === submission.id}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-amber px-4 text-xs font-medium text-brand-ink disabled:opacity-50"
                >
                  {savingId === submission.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Guardar
                </button>
              </div>
            </div>
          ))}

          {visible.length === 0 && (
            <p className="rounded-2xl border border-brand-line bg-brand-surface p-6 text-center text-sm text-brand-muted">
              No hay envíos con este filtro.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
