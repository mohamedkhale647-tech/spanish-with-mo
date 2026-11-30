import { Users, Activity, MessageSquare, CalendarCheck, Award, BarChart3, Send, TrendingUp, LogIn } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/teacher/dashboard")({
  ssr: false,
  head: () => ({ meta: [{ title: "Dashboard · Spanish with Mo" }] }),
  component: Dash,
});

// Real data only. Live listeners on collections the teacher can already read. Nothing is written here.
const SRC = { students: "students", attendance: "attendance", submissions: "ent_Submission", progress: "ent_Progress", signals: "ent_Signal" };
const PREVIEW_ENT = { students: "AccessList", attendance: "Attendance", submissions: "Submission", progress: "Progress", signals: "Signal" };
const day = (iso) => { try { return new Date(iso).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }); } catch { return ""; } };
const today = () => day(new Date().toISOString());
const lastDays = (n) => Array.from({ length: n }, (_, i) => day(new Date(Date.now() - (n - 1 - i) * 86400000).toISOString()));

function useLive(key, enabled) {
  const [s, setS] = useState({ rows: [], ready: false, denied: false });
  useEffect(() => {
    if (!enabled) return;
    if (import.meta.env.VITE_PREVIEW) {
      let off = false;
      const run = async () => { try { const r = await base44.entities[PREVIEW_ENT[key]].list(); if (!off) setS({ rows: Array.isArray(r) ? r : r?.items ?? [], ready: true, denied: false }); } catch { if (!off) setS({ rows: [], ready: true, denied: true }); } };
      run(); const t = setInterval(run, 1500); return () => { off = true; clearInterval(t); };
    }
    return onSnapshot(collection(db, SRC[key]),
      (snap) => setS({ rows: snap.docs.map((d) => ({ id: d.id, ...d.data() })), ready: true, denied: false }),
      () => setS({ rows: [], ready: true, denied: true }));
  }, [key, enabled]);
  return s;
}


function StudentTable({ students, logs, ready, denied }) {
  const last = {};
  logs.forEach((r) => { if (r.ok && r.email) { const k = r.email.toLowerCase(); const d = r.at?.toDate ? r.at.toDate() : new Date(r.at); if (!last[k] || d > last[k]) last[k] = d; } });
  const f = (d) => { try { return d.toLocaleString("es-ES", { timeZone: "Africa/Cairo", day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch { return "—"; } };
  const joined = (r) => { const v = r.created_date || r.created_at || r.start_date || r.added_at; if (!v) return "—"; const d = v?.toDate ? v.toDate() : new Date(v); return isNaN(d) ? "—" : d.toLocaleDateString("es-ES", { timeZone: "Africa/Cairo" }); };
  const rows = [...students].sort((a, b) => String(a.level || "~").localeCompare(String(b.level || "~")) || String(a.full_name || a.email).localeCompare(String(b.full_name || b.email)));
  return (
    <section className="rounded-3xl border border-brand-line bg-white p-5" data-testid="student-table">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-[#0E3A6E]"><Users className="h-5 w-5"/>Estudiantes: nivel, alta y último acceso</h2>
      {!ready ? <p className="mt-3 text-sm text-brand-muted">…</p> : denied ? <p className="mt-3 text-sm text-brand-muted">No se pudo leer la lista de estudiantes (permisos).</p> : rows.length === 0 ? <p className="mt-3 text-sm text-brand-muted">No hay datos todavía</p> : (
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[520px] text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="py-2 pr-3">Estudiante</th><th className="pr-3">Nivel</th><th className="pr-3">Grupo</th><th className="pr-3">Alta</th><th>Último acceso</th></tr></thead>
        <tbody className="divide-y divide-brand-line">{rows.map((r) => <tr key={r.id}><td className="py-2 pr-3"><div className="font-semibold text-[#0E3A6E]">{r.full_name || "—"}</div><div className="break-all text-xs text-slate-500">{r.email}</div></td><td className="pr-3">{r.level || "—"}</td><td className="pr-3">{r.group || "—"}</td><td className="pr-3">{joined(r)}</td><td>{last[(r.email || "").toLowerCase()] ? f(last[(r.email || "").toLowerCase()]) : "—"}</td></tr>)}</tbody></table></div>
      )}
      <p className="mt-2 text-[11px] text-slate-500">"—" = el dato no existe en el registro. Último acceso viene del registro de inicios de sesión (últimos 200).</p>
    </section>
  );
}

function useLogs(n) {
  const [s, setS] = useState({ rows: [], ready: false, denied: false });
  useEffect(() => {
    if (import.meta.env.VITE_PREVIEW) { try { setS({ rows: JSON.parse(localStorage.getItem("swm_demo_loginlogs") || "[]"), ready: true, denied: false }); } catch { setS({ rows: [], ready: true, denied: false }); } return; }
    return onSnapshot(query(collection(db, "login_logs"), orderBy("at", "desc"), limit(n)),
      (snap) => setS({ rows: snap.docs.map((d) => ({ id: d.id, ...d.data() })), ready: true, denied: false }),
      () => setS({ rows: [], ready: true, denied: true }));
  }, [n]);
  return s;
}
function LoginLog() {
  const s = useLogs(30);
  const fmt = (r) => { try { const d = r.at?.toDate ? r.at.toDate() : new Date(r.at); return d.toLocaleString("es-ES", { timeZone: "Africa/Cairo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };
  return (
    <section className="rounded-3xl border border-brand-line bg-white p-5" data-testid="login-log">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-[#0E3A6E]"><LogIn className="h-5 w-5"/>Últimos inicios de sesión</h2>
      {!s.ready ? <p className="mt-3 text-sm text-brand-muted">…</p> : s.denied ? <p className="mt-3 text-sm text-brand-muted" data-testid="login-log-denied">No hay datos todavía (el registro de accesos necesita las reglas nuevas).</p> : s.rows.length === 0 ? <p className="mt-3 text-sm text-brand-muted" data-testid="login-log-empty">No hay datos todavía</p> : (
        <ul className="mt-3 divide-y divide-brand-line">{s.rows.map((r) => <li key={r.id} className="py-2 text-sm"><div className="flex items-center justify-between gap-2"><span className="font-semibold" style={{ color: r.ok ? "#0E3A6E" : "#C0392B" }}>{r.ok ? "Entró" : "Falló"}</span><span className="text-xs text-brand-muted">{fmt(r)}</span></div><div className="break-all text-[#111111]">{r.email}</div><div className="text-xs text-brand-muted">{r.device}</div></li>)}</ul>
      )}
    </section>
  );
}

const chartIcons = { "Estudiantes por nivel": Users, "Asistencia, últimos 7 días": CalendarCheck, "Envíos por día, últimos 14 días": Send };
function Bars({ title, data, empty = "No hay datos todavía", color = "#0E3A6E", fmt = (v) => String(v) }) {
  const max = Math.max(0, ...data.map(d => d.v)); const Icon = chartIcons[title] || TrendingUp;
  return <section className="rounded-3xl border border-brand-line bg-white p-5" data-testid={"chart-"+title}><h2 className="flex items-center gap-2 text-base font-semibold text-[#173B63]"><Icon className="h-5 w-5 shrink-0"/>{title}</h2>{!data.length||max===0?<div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500"><Icon className="h-8 w-8 shrink-0 text-slate-300"/>{empty}</div>:<ul className="mt-4 max-h-64 space-y-3 overflow-auto">{data.map((d,i)=><li key={d.k+i}><div className="mb-1 flex justify-between gap-3 text-xs text-slate-600"><span>{d.k}</span><b className="text-[#173B63]">{fmt(d.v)}</b></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{width:(d.v/max*100)+"%",background:color}}/></div></li>)}</ul>}</section>;
}
const kpiIcons = { "Estudiantes": Users, "Activos ahora": Activity, "Interacciones hoy": MessageSquare, "Asistencia hoy": CalendarCheck, "Nota media": Award };
const Kpi = ({ label, value, note }) => { const Icon=kpiIcons[label]||BarChart3; return <div className="flex items-center gap-4 rounded-3xl border border-brand-line bg-white p-5" data-testid={"kpi-"+label}><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E7F1EC] text-[#173B63]"><Icon className="h-7 w-7"/></div><div><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-semibold text-[#173B63]">{value}</p>{note&&<p className="mt-1 text-[11px] text-slate-500">{note}</p>}</div></div>; };

function Dash() {
  const { user, isLoadingAuth } = useAuth();
  const ok = user?.role === "admin";
  const st = useLive("students", ok), at = useLive("attendance", ok), sb = useLive("submissions", ok), pr = useLive("progress", ok), sg = useLive("signals", ok);
  const lg = useLogs(200);
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 5000); return () => clearInterval(t); }, []);
  const m = useMemo(() => {
    const T = today();
    const byLevel = Object.entries(st.rows.reduce((o, r) => { const k = r.level || "Sin nivel"; o[k] = (o[k] || 0) + 1; return o; }, {})).map(([k, v]) => ({ k, v }));
    const attToday = at.rows.filter((r) => r.date === T);
    const presentToday = attToday.filter((r) => !r.status || r.status === "present" || r.status === "late").length;
    const days7 = lastDays(7);
    const att7 = days7.map((k) => ({ k, v: at.rows.filter((r) => r.date === k && (!r.status || r.status === "present" || r.status === "late")).length }));
    const days14 = lastDays(14);
    const sub14 = days14.map((k) => ({ k, v: sb.rows.filter((r) => day(r.created_date) === k).length }));
    const graded = sb.rows.filter((r) => r.max_score);
    const sc = graded.reduce((a, r) => a + (r.score || 0), 0), mx = graded.reduce((a, r) => a + r.max_score, 0);
    const act = (r) => r.updated_date || r.created_date;
    const recent = new Set([...pr.rows, ...sb.rows, ...sg.rows].filter((r) => act(r) && now - new Date(act(r)) < 15 * 60000).map((r) => (r.student_email || r.created_by_id || "").toLowerCase()).filter(Boolean));
    const inter = [...pr.rows, ...sb.rows, ...sg.rows].filter((r) => day(act(r)) === T).length;
    const bySession = Object.entries(pr.rows.reduce((o, r) => { const k = r.session_slug || "?"; (o[k] = o[k] || []).push((r.completed_sections || []).length); return o; }, {})).map(([k, a]) => ({ k, v: Math.round((a.reduce((x, y) => x + y, 0) / a.length) * 10) / 10 }));
    return { byLevel, attToday: attToday.length, presentToday, att7, sub14, score: mx ? Math.round((sc / mx) * 100) : null, nScored: graded.length, active: recent.size, inter, bySession };
  }, [st.rows, at.rows, sb.rows, pr.rows, sg.rows, now]);

  if (isLoadingAuth) return <div className="py-16 text-center text-sm text-brand-muted">Cargando…</div>;
  if (!ok) return <div className="mx-auto max-w-md rounded-2xl border border-brand-line bg-brand-surface p-8 text-center"><h1 className="font-display text-2xl text-brand-cream">Acceso reservado</h1><p className="mt-2 text-sm text-brand-muted">Solo el profesor puede ver el dashboard.</p><Link to="/dashboard" className="mt-5 inline-block text-sm text-[#0E3A6E] underline">Volver</Link></div>;
  const ready = [st, at, sb, pr, sg].every((x) => x.ready), denied = [st, at, sb, pr, sg].filter((x) => x.denied).length;
  const none = (v) => (ready ? v : "…");
  return (
    <div className="space-y-5" data-testid="teacher-dashboard">
      <div className="flex items-center justify-between gap-3"><h1 className="font-display text-3xl text-brand-cream">Dashboard</h1><p className="text-xs text-brand-muted" data-testid="dash-live"><span className="me-1 inline-block h-2 w-2 rounded-full bg-[#1A5FA0]" />En vivo · {now.toLocaleTimeString("es", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", second: "2-digit" })}</p></div>
      {denied > 0 && <p className="rounded-2xl border border-brand-line bg-white p-3 text-sm text-brand-muted" data-testid="dash-denied">{denied} de 5 fuentes no se pudieron leer (permisos). Esos datos aparecen como "No hay datos todavía".</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Estudiantes" value={none(String(st.rows.length))} />
        <Kpi label="Activos ahora" value={none(String(m.active))} note="Actividad en los últimos 15 min" />
        <Kpi label="Interacciones hoy" value={none(String(m.inter))} note="Envíos, progreso y señales" />
        <Kpi label="Asistencia hoy" value={ready ? (m.attToday ? `${m.presentToday} / ${m.attToday}` : "Sin datos") : "…"} />
      </div>
      <Kpi label="Nota media" value={ready ? (m.score == null ? "Sin datos" : m.score + "%") : "…"} note={m.score == null ? null : `${m.nScored} envíos con nota`} />
      <div className="grid gap-4 md:grid-cols-2">
        <Bars title="Estudiantes por nivel" data={m.byLevel} />
        <Bars title="Asistencia, últimos 7 días" data={m.att7} color="#1A5FA0" />
        <Bars title="Envíos por día, últimos 14 días" data={m.sub14} />
        <Bars title="Progreso medio por sesión (secciones completadas)" data={m.bySession} color="#1A5FA0" />
      </div>
      <StudentTable students={st.rows} logs={lg.rows} ready={st.ready} denied={st.denied} />
      <LoginLog />
      <p className="text-[11px] text-brand-muted">Solo datos reales de Firestore. No se escribe nada desde esta página.</p>
    </div>
  );
}
