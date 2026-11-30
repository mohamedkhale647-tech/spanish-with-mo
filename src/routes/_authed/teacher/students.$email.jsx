import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import MistakeList from "@/components/MistakeList";
import StatCards from "@/components/teacher/StatCards";
import ActivityStrip from "@/components/teacher/ActivityStrip";
import FeedbackList from "@/components/teacher/FeedbackList";
import OwnerStudentTools from "@/components/teacher/OwnerStudentTools";
import { SESSIONS } from "@/content/sessions";

export const Route = createFileRoute("/_authed/teacher/students/$email")({
  ssr: false,
  head: () => ({ meta: [{ title: "Perfil del estudiante · Spanish with Mo" }] }),
  component: StudentProfilePage,
});

function StudentProfilePage() {
  const { email } = Route.useParams();
  const { user, isLoadingAuth } = useAuth();
  const [student, setStudent] = useState(null);
  const [progress, setProgress] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== "admin") return;
    Promise.all([
      base44.entities.AccessList.filter({ email }),
      base44.entities.Progress.filter({ student_email: email }),
      base44.entities.Submission.filter({ student_email: email }),
    ])
      .then(([accessRows, progressRows, submissionRows]) => {
        const access = Array.isArray(accessRows) ? accessRows : accessRows.items ?? [];
        setStudent(access[0] ?? null);
        setProgress(Array.isArray(progressRows) ? progressRows : progressRows.items ?? []);
        setSubmissions(Array.isArray(submissionRows) ? submissionRows : submissionRows.items ?? []);
      })
      .finally(() => setLoading(false));
  }, [email, user]);

  if (isLoadingAuth) {
    return <div className="py-16 text-center text-sm text-brand-muted">Cargando…</div>;
  }

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-brand-line bg-brand-surface p-8 text-center">
        <h1 className="font-display text-2xl text-brand-cream">Acceso reservado</h1>
        <Link to="/dashboard" className="mt-5 inline-block text-sm text-[#0E3A6E] underline">
          Volver a mi panel
        </Link>
      </div>
    );
  }

  if (loading) {
    return <div className="py-16 text-center text-sm text-brand-muted">Cargando…</div>;
  }

  const scored = submissions.filter((item) => typeof item.score === "number" && item.max_score);
  const correct = scored.filter((item) => item.score === item.max_score).length;
  const minutes = progress.reduce((total, row) => total + (row.minutes_spent ?? 0), 0);

  const stats = [
    { label: "Sesiones", value: progress.length },
    { label: "Actividades", value: submissions.length },
    { label: "Acierto", value: scored.length ? `${Math.round((correct / scored.length) * 100)}%` : "—" },
    { label: "Minutos", value: Math.round(minutes) },
  ];

  return (
    <div className="space-y-6">
      <Link
        to="/teacher/students"
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-brand-muted hover:text-[#0E3A6E]"
      >
        <ArrowLeft className="h-3 w-3" /> Estudiantes
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#0E3A6E]">Perfil del estudiante</p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-brand-cream">
            {student?.full_name || email}
          </h1>
          <p className="mt-1 text-[12px] text-brand-muted">{email}{student?.sid ? " · " + student.sid : ""}</p>
          {student && (String(student.phone || "").replace(/\D/g, "").length > 6 ? <a data-testid="student-whatsapp" href={"https://wa.me/" + String(student.phone).replace(/\D/g, "") + "?text=" + encodeURIComponent("Hola " + (student.full_name || "") + ", ")} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center rounded-full bg-[#25D366] px-5 text-sm font-semibold text-[#0F2A44]">Escribir por WhatsApp{student.phone ? " · " + student.phone : ""}</a> : <p className="mt-2 text-xs text-brand-muted" data-testid="student-no-phone">Este estudiante no tiene teléfono registrado.</p>)}
        </div>
        {student && (
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-brand-amber/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[#0E3A6E]">
              {student.level}
            </span>
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] ${
                student.status === "active" ? "bg-brand-teal/15 text-brand-teal" : "bg-brand-amber/15 text-[#0E3A6E]"
              }`}
            >
              {student.status}
            </span>
          </div>
        )}
      </div>

      <StatCards stats={stats} />

      <OwnerStudentTools email={email} submissions={submissions} />

      <MistakeList email={email} title="Feedback: errores por sesión" />

      <ActivityStrip submissions={submissions} />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-brand-line bg-brand-surface p-5">
          <p className="text-sm font-medium text-brand-cream">Progreso por sesión</p>
          {progress.length === 0 ? (
            <p className="mt-3 text-sm text-brand-muted">Todavía no abrió ninguna sesión.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {progress.map((row) => {
                const session = SESSIONS.find((item) => item.slug === row.session_slug);
                const done = row.completed_sections?.length ?? 0;
                return (
                  <li key={row.id}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-[13px] text-brand-cream">
                        {session ? `${String(session.number).padStart(2, "0")} · ${session.title}` : row.session_slug}
                      </p>
                      <span className="shrink-0 text-[11px] text-brand-muted">{done} secciones</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-ink">
                      <div
                        className="h-full rounded-full bg-brand-amber"
                        style={{ width: `${Math.min(100, done * 11)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-brand-cream">Feedback reciente</p>
          <FeedbackList items={submissions} />
        </div>
      </div>
    </div>
  );
}
