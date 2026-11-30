import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/useServerFn";
import { toast } from "sonner";
import { Bell, Check, Loader2, Plus, Presentation, Save, Search, Send, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { notifyStudents } from "@/lib/server-fns";
import { LESSON } from "@/content/session03";

export const Route = createFileRoute("/_authed/teacher/")({
  ssr: false,
  head: () => ({ meta: [{ title: "Teacher Mode · Spanish with Mo" }] }),
  component: TeacherPanel,
});

const LEVELS = ["A1", "A2", "B1.1", "B1.2", "B2"];

function TeacherPanel() {
  const { user, isLoadingAuth } = useAuth();
  const notify = useServerFn(notifyStudents);

  const [config, setConfig] = useState({ id: null, zoom_url: "", class_date: "", share_note: "" });
  const [students, setStudents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [counts, setCounts] = useState({ submissions: 0, pending: 0 });
  const [newStudent, setNewStudent] = useState({ email: "", full_name: "", level: "B1.1" });
  const [notice, setNotice] = useState({ title: "", body: "", link: "/session/b11-03" });
  const [saving, setSaving] = useState("");

  const load = async () => {
    const [configRows, studentRows, requestRows, submissions] = await Promise.all([
      base44.entities.LessonConfig.filter({ session_slug: LESSON.slug }),
      base44.entities.AccessList.list(),
      base44.entities.AccessRequest.list(),
      base44.entities.Submission.filter({ session_slug: LESSON.slug }),
    ]);

    const configs = Array.isArray(configRows) ? configRows : configRows.items ?? [];
    const studentList = Array.isArray(studentRows) ? studentRows : studentRows.items ?? [];
    const requestList = Array.isArray(requestRows) ? requestRows : requestRows.items ?? [];
    const submissionList = Array.isArray(submissions) ? submissions : submissions.items ?? [];

    setConfig({
      id: configs[0]?.id ?? null,
      zoom_url: configs[0]?.zoom_url ?? "",
      class_date: configs[0]?.class_date ?? "",
      share_note: configs[0]?.share_note ?? "",
    });
    setStudents(studentList);
    setRequests(requestList.filter((r) => r.status === "new"));
    setCounts({
      submissions: submissionList.length,
      pending: submissionList.filter((s) => !s.reviewed).length,
    });
  };

  useEffect(() => {
    if (user?.role === "admin") load().catch(() => {});
  }, [user]);

  if (isLoadingAuth) {
    return <div className="py-16 text-center text-sm text-brand-muted">Cargando…</div>;
  }

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-brand-line bg-brand-surface p-8 text-center">
        <Presentation className="mx-auto h-6 w-6 text-brand-plum" />
        <h1 className="mt-4 font-display text-2xl text-brand-cream">Acceso reservado</h1>
        <p className="mt-2 text-sm text-brand-muted">
          El Teacher Mode es privado. Solo la cuenta del profesor puede abrirlo.
        </p>
        <Link to="/dashboard" className="mt-5 inline-block text-sm text-brand-amber underline">
          Volver a mi panel
        </Link>
      </div>
    );
  }

  const saveConfig = async () => {
    setSaving("config");
    try {
      const payload = {
        session_slug: LESSON.slug,
        zoom_url: config.zoom_url.trim(),
        class_date: config.class_date.trim(),
        share_note: config.share_note.trim(),
      };
      if (config.id) {
        await base44.entities.LessonConfig.update(config.id, payload);
      } else {
        const created = await base44.entities.LessonConfig.create(payload);
        setConfig((prev) => ({ ...prev, id: created.id }));
      }
      toast.success("Configuración guardada");
    } catch {
      toast.error("No se pudo guardar");
    } finally {
      setSaving("");
    }
  };

  const addStudent = async (event) => {
    event.preventDefault();
    setSaving("student");
    try {
      await base44.entities.AccessList.create({
        email: newStudent.email.trim().toLowerCase(),
        full_name: newStudent.full_name.trim(),
        level: newStudent.level,
        status: "active",
      });
      setNewStudent({ email: "", full_name: "", level: "B1.1" });
      await load();
      toast.success("Estudiante añadido");
    } catch {
      toast.error("No se pudo añadir. Revisa el correo.");
    } finally {
      setSaving("");
    }
  };

  const approveRequest = async (request) => {
    try {
      await base44.entities.AccessList.create({
        email: request.email,
        full_name: request.full_name,
        level: request.level === "No lo sé" ? "B1.1" : request.level,
        status: "active",
        notes: request.goal,
      });
      await base44.entities.AccessRequest.update(request.id, { status: "enrolled" });
      await load();
      toast.success("Acceso activado");
    } catch {
      toast.error("No se pudo activar el acceso");
    }
  };

  const sendNotice = async (event) => {
    event.preventDefault();
    setSaving("notice");
    try {
      const result = await notify({ data: { ...notice, kind: "task" } });
      setNotice({ title: "", body: "", link: "/session/b11-03" });
      toast.success(`Aviso enviado a ${result.sent} estudiantes`);
    } catch {
      toast.error("No se pudo enviar el aviso");
    } finally {
      setSaving("");
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-brand-plum">Teacher Mode · privado</p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-brand-cream sm:text-4xl">
            {LESSON.title}
          </h1>
          <p className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-brand-muted">
            B1.1 · Sesión {String(LESSON.number).padStart(2, "0")} · {LESSON.duration} min
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/teacher/session/$slug"
            params={{ slug: LESSON.slug }}
            className="inline-flex items-center gap-2 rounded-full bg-brand-plum px-4 py-2.5 text-sm font-medium text-brand-ink"
          >
            <Presentation className="h-4 w-4" /> Abrir escenas
          </Link>
          <Link
            to="/teacher/students"
            className="inline-flex items-center gap-2 rounded-full border border-brand-line px-4 py-2.5 text-sm font-medium text-brand-amber"
          >
            <Search className="h-4 w-4" /> Perfiles
          </Link>
          <Link
            to="/teacher/review"
            className="inline-flex items-center gap-2 rounded-full border border-brand-line px-4 py-2.5 text-sm font-medium text-brand-amber"
          >
            Revisar envíos
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Estudiantes activos", value: students.filter((s) => s.status === "active").length },
          { label: "Envíos de la sesión", value: counts.submissions },
          { label: "Pendientes de revisar", value: counts.pending },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-brand-line bg-brand-surface p-5">
            <p className="font-display text-3xl text-brand-amber">{stat.value}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-brand-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* ZOOM / CONFIG */}
        <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
          <p className="text-sm font-medium text-brand-cream">Clase en Zoom</p>
          <p className="mt-1 text-xs leading-relaxed text-brand-muted">
            Pega el enlace real de la reunión. Se muestra a los estudiantes en su panel y en el calendario.
          </p>

          <div className="mt-4 space-y-3">
            <label className="block">
              <span className="text-[10px] uppercase tracking-[0.16em] text-brand-muted">Enlace de Zoom</span>
              <input
                value={config.zoom_url}
                onChange={(e) => setConfig({ ...config, zoom_url: e.target.value })}
                placeholder="https://us05web.zoom.us/j/…"
                className="mt-1.5 w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-amber/50 focus:bg-brand-surface"
              />
            </label>
            <label className="block">
              <span className="text-[10px] uppercase tracking-[0.16em] text-brand-muted">Fecha y hora</span>
              <input
                value={config.class_date}
                onChange={(e) => setConfig({ ...config, class_date: e.target.value })}
                placeholder="Miércoles 25 de noviembre · 19:00 (Cairo)"
                className="mt-1.5 w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-amber/50 focus:bg-brand-surface"
              />
            </label>
            <label className="block">
              <span className="text-[10px] uppercase tracking-[0.16em] text-brand-muted">Nota de pantalla compartida</span>
              <textarea
                value={config.share_note}
                onChange={(e) => setConfig({ ...config, share_note: e.target.value })}
                rows={2}
                placeholder="Comparte el Student Book, sección 04, antes de reproducir el vídeo."
                className="mt-1.5 w-full resize-y rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-amber/50 focus:bg-brand-surface"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={saveConfig}
            disabled={saving === "config"}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-amber px-4 py-2.5 text-xs font-medium text-brand-ink disabled:opacity-50"
          >
            {saving === "config" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Guardar
          </button>
        </div>

        {/* NOTIFICATIONS */}
        <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
          <p className="flex items-center gap-2 text-sm font-medium text-brand-cream">
            <Bell className="h-4 w-4 text-brand-amber" /> Enviar aviso a los estudiantes
          </p>
          <form onSubmit={sendNotice} className="mt-4 space-y-3">
            <input
              required
              value={notice.title}
              onChange={(e) => setNotice({ ...notice, title: e.target.value })}
              placeholder="Título del aviso"
              className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-amber/50 focus:bg-brand-surface"
            />
            <textarea
              value={notice.body}
              onChange={(e) => setNotice({ ...notice, body: e.target.value })}
              rows={2}
              placeholder="Detalle breve"
              className="w-full resize-y rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-amber/50 focus:bg-brand-surface"
            />
            <input
              value={notice.link}
              onChange={(e) => setNotice({ ...notice, link: e.target.value })}
              placeholder="/session/b11-03"
              className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-amber/50 focus:bg-brand-surface"
            />
            <button
              type="submit"
              disabled={saving === "notice"}
              className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-4 py-2.5 text-xs font-medium text-brand-ink disabled:opacity-50"
            >
              {saving === "notice" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Enviar a todos
            </button>
          </form>
        </div>
      </div>

      {/* STUDENTS */}
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-brand-line bg-brand-surface p-5 sm:p-6">
          <p className="flex items-center gap-2 text-sm font-medium text-brand-cream">
            <Users className="h-4 w-4 text-brand-amber" /> Estudiantes con acceso
          </p>
          <ul className="mt-3 divide-y divide-brand-line">
            {students.length === 0 && (
              <li className="py-3 text-sm text-brand-muted">Todavía no hay estudiantes en la lista.</li>
            )}
            {students.map((student) => (
              <li key={student.id}>
                <Link
                  to="/teacher/students/$email"
                  params={{ email: student.email }}
                  className="flex items-center justify-between gap-3 py-3 transition-opacity hover:opacity-80"
                >
                <div className="min-w-0">
                  <p className="truncate text-sm text-brand-cream">{student.full_name || student.email}</p>
                  <p className="truncate text-[11px] text-brand-muted">{student.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full bg-brand-amber/6 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-brand-amber">
                    {student.level}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] ${
                      student.status === "active"
                        ? "bg-brand-teal/15 text-brand-teal"
                        : "bg-brand-amber/15 text-brand-amber"
                    }`}
                  >
                    {student.status}
                  </span>
                </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-5">
          <form onSubmit={addStudent} className="rounded-2xl border border-brand-line bg-brand-surface p-5">
            <p className="text-sm font-medium text-brand-cream">Añadir estudiante</p>
            <div className="mt-3 space-y-2">
              <input
                required
                type="email"
                value={newStudent.email}
                onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                placeholder="correo@ejemplo.com"
                className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-amber/50 focus:bg-brand-surface"
              />
              <input
                value={newStudent.full_name}
                onChange={(e) => setNewStudent({ ...newStudent, full_name: e.target.value })}
                placeholder="Nombre"
                className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-amber/50 focus:bg-brand-surface"
              />
              <select
                value={newStudent.level}
                onChange={(e) => setNewStudent({ ...newStudent, level: e.target.value })}
                className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-amber/50 focus:bg-brand-surface"
              >
                {LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={saving === "student"}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand-amber px-4 py-2.5 text-xs font-medium text-brand-ink disabled:opacity-50"
            >
              {saving === "student" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Activar acceso
            </button>
          </form>

          <div className="rounded-2xl border border-brand-amber/40 bg-brand-amber/10 p-5">
            <p className="text-sm font-medium text-brand-amber">Solicitudes nuevas</p>
            {requests.length === 0 ? (
              <p className="mt-2 text-xs text-brand-amber/80">No hay solicitudes pendientes.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {requests.map((request) => (
                  <li key={request.id} className="rounded-xl bg-brand-surface/70 p-3">
                    <p className="text-sm text-brand-cream">{request.full_name}</p>
                    <p className="text-[11px] text-brand-muted">{request.email} · {request.level}</p>
                    {request.goal && <p className="mt-1 text-[11px] text-brand-muted">{request.goal}</p>}
                    <button
                      type="button"
                      onClick={() => approveRequest(request)}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-3 py-1.5 text-[11px] font-medium text-brand-ink"
                    >
                      <Check className="h-3 w-3" /> Activar acceso
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
