import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/teacher/students/")({
  ssr: false,
  head: () => ({ meta: [{ title: "Estudiantes · Spanish with Mo" }] }),
  component: StudentsPage,
});

function StudentsPage() {
  const { user, isLoadingAuth } = useAuth();
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
  const [live, setLive] = useState({ att: {}, subs: {}, hand: {}, q: {} });

  useEffect(() => {
    if (user?.role !== "admin") return;
    base44.entities.AccessList.list().then((rows) => {
      setStudents(Array.isArray(rows) ? rows : rows.items ?? []);
    });
  }, [user]);

  useEffect(() => {
    if (user?.role !== "admin") return;
    const load = async () => {
      const day = new Date().toISOString().slice(0, 10);
      const [at, sb, sg] = await Promise.all([base44.entities.Attendance.filter({ date: day }).catch(() => []), base44.entities.Submission.list().catch(() => []), base44.entities.Signal.list().catch(() => [])]);
      const by = (rows, f) => rows.reduce((o, r) => { o[r.student_email] = f(r, o[r.student_email]); return o; }, {});
      setLive({ att: by(at, (r) => r.status), subs: by(sb, (r, c) => (c || 0) + 1), hand: by(sg.filter((x) => x.open !== false && x.kind === "hand"), () => true), q: by(sg.filter((x) => x.open !== false && x.kind !== "hand"), (r) => r.text || "?") });
    };
    load(); const t = setInterval(load, 8000); return () => clearInterval(t);
  }, [user]);
  const ATT = { present: "Presente", absent: "Ausente", late: "Tarde" };
  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return students;
    return students.filter(
      (student) =>
        (student.email ?? "").toLowerCase().includes(term) ||
        (student.full_name ?? "").toLowerCase().includes(term) ||
        (student.sid ?? "").toLowerCase().includes(term) ||
        (student.phone ?? "").includes(term)
    );
  }, [students, query]);

  if (isLoadingAuth) {
    return <div className="py-16 text-center text-sm text-brand-muted">Cargando…</div>;
  }

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-brand-line bg-brand-surface p-8 text-center">
        <h1 className="font-display text-2xl text-brand-cream">Acceso reservado</h1>
        <p className="mt-2 text-sm text-brand-muted">Solo el profesor puede ver los perfiles.</p>
        <Link to="/dashboard" className="mt-5 inline-block text-sm text-[#0E3A6E] underline">
          Volver a mi panel
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        to="/teacher"
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-brand-muted hover:text-[#0E3A6E]"
      >
        <ArrowLeft className="h-3 w-3" /> Teacher Mode
      </Link>

      <div>
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#0E3A6E]">Perfiles</p>
        <h1 className="mt-2 font-display text-3xl leading-tight text-brand-cream">Buscar estudiante</h1>
        <p className="mt-1.5 text-sm text-brand-muted">
          Busca por correo o por nombre para abrir su progreso, sus tareas y el feedback.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-brand-line bg-brand-surface px-3.5 py-2.5">
        <Search className="h-4 w-4 shrink-0 text-brand-muted" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Código MO-1042, nombre o correo"
          className="w-full bg-transparent text-sm text-brand-cream outline-none placeholder:text-brand-muted"
        />
      </div>

      <ul className="divide-y divide-brand-line overflow-hidden rounded-2xl border border-brand-line bg-brand-surface">
        {results.length === 0 && (
          <li className="px-4 py-5 text-sm text-brand-muted">No hay estudiantes con esa búsqueda.</li>
        )}
        {results.map((student) => (
          <li key={student.id}>
            <Link
              to="/teacher/students/$email"
              params={{ email: student.email }}
              className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-brand-raised"
            >
              <div className="min-w-0">
                <p className="truncate text-sm text-brand-cream">{student.full_name || student.email}</p>
                <p className="truncate text-[11px] text-brand-muted">{student.sid ? student.sid + " · " : ""}{student.email}{student.group ? " · Grupo " + student.group : ""}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 text-[10px]" data-testid="stu-status">
                <span className="rounded-full border border-brand-line px-2 py-0.5">{ATT[live.att[student.email]] || "Sin marcar"}</span>
                <span className="rounded-full border border-brand-line px-2 py-0.5">{live.subs[student.email] ? "Tarea hecha" : "Tarea no hecha"}</span>
                {live.hand[student.email] && <span className="rounded-full bg-[#FFF3CD] px-2 py-0.5">✋ Mano</span>}
                {live.q[student.email] && <span className="max-w-[160px] truncate rounded-full bg-[#FFF3CD] px-2 py-0.5">❓ {live.q[student.email]}</span>}
                <span className="rounded-full bg-brand-amber/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[#0E3A6E]">
                  {student.level}
                </span>
                <ArrowUpRight className="h-4 w-4 text-brand-muted" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
