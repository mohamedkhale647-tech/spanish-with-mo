import LiveClock from "@/components/LiveClock";
import Collapsible from "@/components/Collapsible";
import LivePanel from "@/components/teacher/LivePanel";
import Absences from "@/components/teacher/Absences";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/useServerFn";
import { toast } from "sonner";
import { Bell, Check, ClipboardCheck, Link2, ListChecks, Loader2, Plus, Presentation, Save, Search, Send, UserPlus, Users, Video } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { notifyStudents } from "@/lib/server-fns";
import Replies from "@/components/teacher/Replies";
import { inGroup, getFixedLinks, saveFixedLinks } from "@/lib/groups";
import { allowGoogleStudent, listGoogleStudents, setGoogleStudentActive, GOOGLE_GROUPS, GOOGLE_LEVELS } from "@/lib/swm";
import { CONTACT, SITE_URL } from "@/lib/contact";
import { LESSON } from "@/content/session03";

export const Route = createFileRoute("/_authed/teacher/")({
  ssr: false,
  head: () => ({ meta: [{ title: "Teacher Mode · Spanish with Mo" }] }),
  component: TeacherPanel,
});

const LEVELS = ["A1", "A2", "B1.1", "B1.2"];

function TeacherPanel() {
  const { user, isLoadingAuth } = useAuth();
  const notify = useServerFn(notifyStudents);
  const [extraG, setExtraG] = useState(() => { try { return JSON.parse(localStorage.getItem("swm_extra_groups") || "[]"); } catch { return []; } });
  const GG = [...GOOGLE_GROUPS, ...extraG.filter(([l, g]) => !GOOGLE_GROUPS.some(([a, b]) => a === l && b === g))];
  const addGroup = (l, g) => { l = String(l || "").trim().toUpperCase(); g = String(g || "").trim().toUpperCase().slice(0, 1); if (!l || !g || GG.some(([a, b]) => a === l && b === g)) return -1; const n = [...extraG, [l, g]]; setExtraG(n); try { localStorage.setItem("swm_extra_groups", JSON.stringify(n)); } catch {} return GOOGLE_GROUPS.length + n.length - 1; };

  const [config, setConfig] = useState({ id: null, zoom_url: "", class_date: "", share_note: "" });
  const [students, setStudents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [counts, setCounts] = useState({ submissions: 0, pending: 0 });
  const [added, setAdded] = useState(null);
  const [gs, setGs] = useState({ name: "", email: "", gi: 0, level: "B1.1" }); const [gList, setGList] = useState([]);
  const loadG = () => listGoogleStudents().then(setGList).catch(() => setGList(null));
  useEffect(() => { if (user?.role === "admin") loadG(); }, [user?.role]);
  const allowG = async (ev) => { ev.preventDefault(); try { const [gl, g] = GG[gs.gi]; await allowGoogleStudent({ name: gs.name, email: gs.email, level: gs.level, group: g, groupLevel: gl }); setGs({ name: "", email: "", gi: gs.gi, level: gs.level }); toast.success("Gmail permitido: " + gl + " Grupo " + g); loadG(); } catch (x) { toast.error(x?.code === "notgmail" ? "Escribe un Gmail (…@gmail.com)." : x?.code === "badgroup" ? "Elige grupo y nivel." : x?.code === "permission-denied" ? "No se pudo: solo el propietario, y Mo debe publicar las reglas v14.4." : "No se pudo añadir."); } };
  const [zf, setZf] = useState({ gi: 0, session: "Sesión 4", url1: getFixedLinks("").link1, url2: getFixedLinks("").link2 }); const [zSlots, setZSlots] = useState([]); const [off, setOff] = useState({});
  const cairoToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  const cairoNow = () => new Date().toLocaleTimeString("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit" });
  const loadZ = () => base44.entities.ClassSlot.list().then((r) => { setZSlots((Array.isArray(r) ? r : r?.items ?? []).filter((x) => x.date === cairoToday())); window.dispatchEvent(new Event("swm-slot-update")); }).catch(() => setZSlots([]));
  useEffect(() => { if (user?.role === "admin") loadZ(); }, [user?.role]);
  const zGL = GG[zf.gi][0], zG = GG[zf.gi][1];
  const zMembers = (gList || []).filter((x) => inGroup(x, zGL, zG));
  const zTicked = zMembers.filter((x) => !off[x.id]);
  const zMine = zSlots.filter((x) => x.group === zG && x.level === zGL);
  const zWrite = async (fields) => {
    const levels = [...new Set([zGL, ...zMembers.map((x) => x.level)])];
    for (const lv of levels) {
      const old = zSlots.find((x) => x.group === zG && x.level === lv);
      const rec = { date: cairoToday(), group: zG, level: lv, session: zf.session.trim() || "Sesión", ...fields };
      if (old) await base44.entities.ClassSlot.update(old.id, rec); else await base44.entities.ClassSlot.create({ time: cairoNow(), ...rec });
    }
  };
  const zNotify = async (title, link) => { let n = 0; for (const m of zTicked) { await base44.entities.Notification.create({ user_email: m.id, title, body: "Toca para entrar a Zoom", link, kind: "zoom", is_read: false }); n++; } return n; };
  const normUrl = (u) => { let x = String(u || "").replace(/\s+/g, ""); if (!x) return ""; if (/^http:\/\//i.test(x)) x = "https://" + x.slice(7); else if (!/^https:\/\//i.test(x) && /^[a-z0-9-]+(\.[a-z0-9-]+)+\//i.test(x)) x = "https://" + x; return x; };
  const okUrl = (u) => /^https:\/\//i.test(normUrl(u));
  const [zStatus, setZStatus] = useState("");
  const saveLinksNow = async () => {
    const u1 = normUrl(zf.url1), u2 = normUrl(zf.url2);
    if (!okUrl(u1) || (u2 && !okUrl(u2))) { toast.error("Los enlaces deben ser https:// (revisa Link 1 y Link 2)."); setZStatus("NO guardado: enlace inválido."); return; }
    setZf({ ...zf, url1: u1, url2: u2 }); const local = saveFixedLinks(u1, u2);
    const slot = zMine[0];
    if (!slot) { setZStatus((local ? "Guardado solo en este navegador" : "NO guardado") + ": no hay clase de hoy para este grupo todavía. Se guardan en el sitio cuando pulses Empezar Clase Ahora."); toast.message("Guardado en este navegador. Falta Empezar Clase para guardarlo en el sitio."); return; }
    try {
      await base44.entities.ClassSlot.update(slot.id, { zoom_url1: u1, zoom_url2: u2, zoom_url: slot.current === 2 && u2 ? u2 : u1 });
      const r = await base44.entities.ClassSlot.list(); const back = (Array.isArray(r) ? r : r?.items ?? []).find((x) => x.id === slot.id);
      const ok1 = back && back.zoom_url1 === u1, ok2 = !u2 || (back && back.zoom_url2 === u2);
      setZStatus(ok1 && ok2 ? "Guardado y verificado en el sitio: Link 1 " + (u2 ? "y Link 2 " : "") + "(" + zGL + " Grupo " + zG + ")." : "NO se pudo verificar el guardado. Vuelve a intentar.");
      if (ok1 && ok2) toast.success("Links guardados y verificados."); else toast.error("No se pudo verificar el guardado.");
      loadZ();
    } catch (e) { setZStatus("NO guardado en el sitio: " + String(e?.message || "error").slice(0, 80)); toast.error("No se pudo guardar en el sitio (solo el propietario)."); }
  };
  const startClass = async (ev) => {
    ev.preventDefault();
    if (!okUrl(zf.url1) || (zf.url2.trim() && !okUrl(zf.url2))) { toast.error("Los enlaces deben ser https:// (revisa Link 1 y Link 2)."); return; }
    zf.url1 = normUrl(zf.url1); zf.url2 = normUrl(zf.url2); saveFixedLinks(zf.url1, zf.url2);
    try {
      const cur0 = zMine[0]; const keepStart = cur0 && cur0.status === "live" && cur0.date === cairoToday() && Number(cur0.startedAt) > 0;
      await zWrite({ zoom_url1: zf.url1.trim(), zoom_url2: zf.url2.trim(), zoom_url: zf.url1.trim(), current: 1, status: "live", active: true, time: cairoNow(), startedAt: keepStart ? Number(cur0.startedAt) : Date.now() });
      const n = await zNotify("Clase en vivo · " + (zf.session.trim() || "Sesión") + " · " + zGL + " Grupo " + zG, zf.url1.trim());
      toast.success("Clase en vivo. Avisos en la campana: " + n); loadZ();
    } catch { toast.error("No se pudo guardar (solo el propietario)."); }
  };
  const nextLink = async () => {
    const cur = zMine[0]; const u2 = normUrl(cur?.zoom_url2 || zf.url2 || "");
    if (!cur || cur.status !== "live" || !okUrl(u2)) { toast.error("Empieza la clase con el Link 2 puesto primero."); return; }
    try {
      await zWrite({ zoom_url2: u2, zoom_url: u2, current: 2, status: "live", active: true });
      const n = await zNotify("Nuevo enlace · " + (zf.session.trim() || "Sesión") + " · " + zGL + " Grupo " + zG, u2);
      toast.success("Link 2 activo. Avisos: " + n); loadZ();
    } catch { toast.error("No se pudo guardar (solo el propietario)."); }
  };
  const endClass = async () => { try { await zWrite({ status: "ended", active: false }); toast.success("Clase terminada: los estudiantes ven «No hay clase hoy»."); loadZ(); } catch { toast.error("No se pudo guardar."); } };
  const toggleG = async (x) => { try { await setGoogleStudentActive(x.id, x.active === false); loadG(); } catch { toast.error("No se pudo cambiar."); } };
  const [newStudent, setNewStudent] = useState({ email: "", full_name: "", level: "B1.1" });
  const [notice, setNotice] = useState({ title: "", body: "", link: "/session/b11-03" });
  const [saving, setSaving] = useState("");
  const [ng, setNg] = useState(0); const [nOff, setNOff] = useState({});
  const nGL = GG[ng][0], nG = GG[ng][1];
  const nMembers = (gList || []).filter((x) => inGroup(x, nGL, nG));
  const nTicked = nMembers.filter((x) => !nOff[x.id]);
  const [sg, setSg] = useState(-1); // students card filter: -1 = all groups
  const [ng2, setNg2] = useState({ l: "", g: "" }); const [addOpen, setAddOpen] = useState(false); const [ad, setAd] = useState({ email: "", name: "", gi: 0 });
  const addStudent = async (ev) => { ev.preventDefault(); try { const [gl, g] = GG[ad.gi]; const lv = GOOGLE_LEVELS.includes(gl) ? gl : "B1.1"; await allowGoogleStudent({ name: ad.name, email: ad.email, level: lv, group: g, groupLevel: gl }); toast.success("Añadido a " + gl + " Grupo " + g); setAd({ email: "", name: "", gi: ad.gi }); loadG(); setAddOpen(false); } catch (x) { toast.error(x?.code === "notgmail" ? "Escribe un Gmail (…@gmail.com)." : "No se pudo añadir (solo el propietario)."); } };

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
    if (user?.role !== "admin") return;
    const t = setInterval(async () => {
      try {
        const [st, sub] = await Promise.all([base44.entities.AccessList.list(), base44.entities.Submission.filter({ session_slug: LESSON.slug })]);
        setStudents(st); setCounts({ submissions: sub.length, pending: sub.filter((x) => !x.reviewed).length });
      } catch { /* keep last numbers */ }
    }, 10000);
    return () => clearInterval(t);
  }, [user]);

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
        <Link to="/dashboard" className="mt-5 inline-block text-sm text-[#0E3A6E] underline">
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

  const copy = (t, ok) => { try { navigator.clipboard.writeText(t).then(() => toast.success(ok), () => toast.error("No se pudo copiar")); } catch { toast.error("No se pudo copiar"); } };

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
    if (nTicked.length === 0) { toast.error("No hay nadie marcado en este grupo."); return; }
    setSaving("notice");
    try {
      let n = 0;
      for (const m of nTicked) { await base44.entities.Notification.create({ user_email: m.id, title: notice.title, body: notice.body || "", link: notice.link || "", kind: "task", is_read: false }); n++; }
      setNotice({ title: "", body: "", link: "/session/b11-03" });
      toast.success("Aviso enviado a " + n + " de " + nMembers.length + " · " + nGL + " Grupo " + nG);
    } catch {
      toast.error("No se pudo enviar el aviso");
    } finally {
      setSaving("");
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col items-center gap-4 text-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#0E3A6E]">Teacher Mode · privado</p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-brand-cream sm:text-4xl">
            {LESSON.title}
          </h1>
          <p className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-brand-muted">
            B1.1 · Sesión {String(LESSON.number).padStart(2, "0")} · {LESSON.duration} min
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Link
            to="/teacher/session/$slug"
            params={{ slug: LESSON.slug }}
            className="inline-flex items-center gap-2 rounded-full bg-[#0E3A6E] px-4 py-2.5 text-sm font-medium text-white"
          >
            <Presentation className="h-4 w-4" /> Abrir escenas
          </Link>
          <Link
            to="/teacher/students"
            className="inline-flex items-center gap-2 rounded-full border border-brand-line px-4 py-2.5 text-sm font-medium text-[#0E3A6E]"
          >
            <Search className="h-4 w-4" /> Perfiles
          </Link>
          <Link
            to="/teacher/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-brand-line px-4 py-2.5 text-sm font-medium text-[#0E3A6E]"
          >
            Dashboard
          </Link>
          <Link
            to="/teacher/review"
            className="inline-flex items-center gap-2 rounded-full border border-brand-line px-4 py-2.5 text-sm font-medium text-[#0E3A6E]"
          >
            Revisar envíos
          </Link>
        </div>
      </div>

      <div className="mx-auto grid max-w-3xl gap-3 text-center sm:grid-cols-3">
        {[
          { label: "Estudiantes activos", value: students.filter((s) => s.status === "active").length },
          { label: "Envíos de la sesión", value: counts.submissions },
          { label: "Pendientes de revisar", value: counts.pending },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-brand-line bg-brand-surface p-5">
            <p className="font-display text-3xl text-[#0E3A6E]">{stat.value}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-brand-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <Absences />

      <LivePanel />
      <div className="grid items-start gap-3 lg:grid-cols-2">
        {/* ZOOM / CONFIG */}
        <Collapsible id="card-zoom-link" title="Clase en Zoom" hint="Enlace, fecha y nota" icon={<Link2 className="h-5 w-5" />} num="3" className="order-3">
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
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0E3A6E] px-4 py-2.5 text-xs font-medium text-white disabled:opacity-50"
          >
            {saving === "config" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Guardar
          </button>
        </Collapsible>

        {/* NOTIFICATIONS */}
        <Collapsible id="card-notice" title="Enviar aviso a los estudiantes" hint="Elige el grupo, título, enviar" icon={<Bell className="h-5 w-5" />} num="4" className="order-4">
          <form onSubmit={sendNotice} className="space-y-3">
            <label className="block text-[11px] text-brand-muted">Grupo</label>
            <select data-testid="notice-group" value={ng} onChange={(e) => { setNg(+e.target.value); setNOff({}); }} className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm">{GG.map(([l, g], i) => <option key={i} value={i}>{l} · Grupo {g}</option>)}</select>
            <p className="text-xs font-medium text-brand-cream" data-testid="notice-count">{nMembers.length === 0 ? "Nadie en este grupo todavía" : "Avisar a (" + nTicked.length + " de " + nMembers.length + "):"}</p>
            {gList === null ? <p className="text-xs text-brand-muted">No se puede leer la lista de estudiantes.</p> : nMembers.length > 0 && <ul className="space-y-1" data-testid="notice-members">{nMembers.map((m) => <li key={m.id}><label className="flex items-center gap-2 text-xs text-brand-cream"><input type="checkbox" checked={!nOff[m.id]} onChange={() => setNOff({ ...nOff, [m.id]: !nOff[m.id] })} />{m.name || m.id}</label></li>)}</ul>}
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
              disabled={saving === "notice" || nTicked.length === 0}
              className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-4 py-2.5 text-xs font-medium text-[#0F2A44] disabled:opacity-50"
            >
              {saving === "notice" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Enviar a {nGL} Grupo {nG} ({nTicked.length})
            </button>
          </form>
        </Collapsible>

        <Collapsible id="card-replies" title="Respuestas de estudiantes" hint="Lo que contestan a tus avisos" icon={<Bell className="h-5 w-5" />} num="5" className="order-5"><Replies /></Collapsible>

      {/* STUDENTS */}
        <Collapsible id="card-students" title="Estudiantes con acceso" hint={(gList ? gList.length : students.length) + " en la lista"} icon={<Users className="h-5 w-5" />} num="2" className="order-2">
          <div className="mb-3 space-y-2" data-testid="students-group-panel">
            <select data-testid="students-group-filter" value={sg} onChange={(e) => setSg(+e.target.value)} className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm"><option value={-1}>Todos los grupos</option>{GG.map(([l, g], i) => <option key={i} value={i}>{l} · Grupo {g}</option>)}</select>
            {(() => { const rows = (gList || []).filter((x) => sg < 0 || inGroup(x, GG[sg][0], GG[sg][1])); return gList === null ? <p className="text-xs text-brand-muted">No se puede leer la lista.</p> : rows.length === 0 ? <p className="text-xs text-brand-muted" data-testid="students-group-empty">Nadie en este grupo todavía</p> : <><p className="text-xs font-medium text-brand-plum" data-testid="students-group-count">{sg < 0 ? "Todos" : GG[sg][0] + " Grupo " + GG[sg][1]} · {rows.length}</p><ul className="space-y-1" data-testid="students-group-list">{rows.map((x) => <li key={x.id} className="truncate text-xs text-brand-cream">{x.name || "—"} · {x.id} · {x.groupLabel || x.level}</li>)}</ul></>; })()}
            <button type="button" data-testid="students-add-toggle" onClick={() => setAddOpen((v) => !v)} className="rounded-full border border-brand-line px-3 py-1.5 text-xs font-semibold text-brand-cream">{addOpen ? "− Cerrar" : "+ Añadir estudiante"}</button>
            {addOpen && <form onSubmit={addStudent} data-testid="students-add-form" className="space-y-2 rounded-xl border border-brand-line p-3">
              <input required type="email" data-testid="students-add-email" value={ad.email} onChange={(e) => setAd({ ...ad, email: e.target.value })} placeholder="Gmail del estudiante" className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm" />
              <input required data-testid="students-add-name" value={ad.name} onChange={(e) => setAd({ ...ad, name: e.target.value })} placeholder="Nombre" className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm" />
              <select data-testid="students-add-group" value={ad.gi} onChange={(e) => setAd({ ...ad, gi: +e.target.value })} className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm">{GG.map(([l, g], i) => <option key={i} value={i}>{l} · Grupo {g}</option>)}</select>
              <div className="flex gap-2"><input data-testid="newgroup-level" value={ng2.l} onChange={(e) => setNg2({ ...ng2, l: e.target.value })} placeholder="Nuevo nivel (ej. B2.1)" className="min-w-0 flex-1 rounded-xl border border-brand-line bg-brand-ink/50 px-3 py-2 text-xs" /><input data-testid="newgroup-letter" value={ng2.g} maxLength={1} onChange={(e) => setNg2({ ...ng2, g: e.target.value })} placeholder="Grupo" className="w-20 rounded-xl border border-brand-line bg-brand-ink/50 px-3 py-2 text-xs" /><button type="button" data-testid="newgroup-add" onClick={() => { const i = addGroup(ng2.l, ng2.g); if (i < 0) toast.error("Escribe nivel y letra (nuevos)."); else { setAd({ ...ad, gi: i }); setNg2({ l: "", g: "" }); toast.success("Grupo creado: usa los mismos 2 links fijos."); } }} className="rounded-full border border-brand-line px-3 text-xs text-brand-cream">Crear</button></div>
              <button type="submit" data-testid="students-add-ok" aria-label="Añadir al grupo" className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-4 py-2 text-xs font-semibold text-[#0F2A44]"><Check className="h-4 w-4" /> Añadir al grupo con acceso</button>
            </form>}
          </div>
          <ul className="divide-y divide-brand-line">
            {students.length === 0 && !(gList && gList.length) && (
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
                  <span className="rounded-full bg-brand-amber/6 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[#0E3A6E]">
                    {student.level}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] ${
                      student.status === "active"
                        ? "bg-brand-teal/15 text-brand-teal"
                        : "bg-brand-amber/15 text-[#0E3A6E]"
                    }`}
                  >
                    {student.status}
                  </span>
                </div>
                </Link>
              </li>
            ))}
          </ul>
        </Collapsible>

        <div className="contents">
          <Collapsible id="card-zoom-today" title="Clase de hoy: Zoom por grupo" hint="Link 1, Link 2, avisar en la campana" icon={<Video className="h-5 w-5" />} num="1" className="order-1"><form onSubmit={startClass} data-testid="zoom-today-form">
            <p className="mt-1 text-xs text-brand-muted">Hoy {cairoToday()}. Las reglas dejan leer el enlace solo a los estudiantes de ese grupo.</p>
            <select data-testid="zoom-group" value={zf.gi} onChange={(e) => { const gi = +e.target.value; const fl = getFixedLinks(GG[gi][0]); setZf({ ...zf, gi, url1: fl.link1 || zf.url1, url2: fl.link2 || zf.url2 }); setOff({}); }} className="mt-3 w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm">{GG.map(([l, g], i) => <option key={i} value={i}>{l} · Grupo {g}</option>)}</select>
            <input data-testid="zoom-session" value={zf.session} onChange={(e) => setZf({ ...zf, session: e.target.value })} placeholder="Nombre de la sesión" className="mt-2 w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm" />
            <input required data-testid="zoom-url" value={zf.url1} onChange={(e) => setZf({ ...zf, url1: e.target.value })} placeholder="Link 1 (https://…)" className="mt-2 w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm" />
            <input data-testid="zoom-url2" value={zf.url2} onChange={(e) => setZf({ ...zf, url2: e.target.value })} placeholder="Link 2 (https://…)" className="mt-2 w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm" />
            <p className="mt-3 text-xs font-medium text-brand-cream">Avisar en la campana a ({zTicked.length} de {zMembers.length}):</p>
            {gList === null ? <p className="mt-1 text-xs text-brand-muted">No se puede leer la lista (reglas v14.4 sin publicar).</p> : zMembers.length === 0 ? <p className="mt-1 text-xs text-brand-muted">Nadie en este grupo todavía (usa Permitir Gmail).</p> : <ul className="mt-1 space-y-1" data-testid="zoom-members">{zMembers.map((m) => <li key={m.id}><label className="flex items-center gap-2 text-xs text-brand-cream"><input type="checkbox" checked={!off[m.id]} onChange={(e) => setOff({ ...off, [m.id]: !e.target.checked })} /> {m.name || "—"} · {m.id}</label></li>)}</ul>}
            {zMine[0] && <div className="mt-3"><LiveClock slot={zMine[0]} label={"Grupo " + zG} /></div>}
            <button type="button" data-testid="zoom-save-links" onClick={saveLinksNow} className="mt-3 w-full rounded-full border border-brand-line px-4 py-2 text-xs font-medium text-brand-cream">Guardar Link 1 y Link 2 (en el sitio)</button>
            {zStatus && <p className="mt-2 text-xs font-semibold text-brand-cream" data-testid="zoom-save-status">{zStatus}</p>}
            <p className="mt-2 rounded-xl bg-amber-50 p-2 text-xs text-[#172B42]" data-testid="zoom-leave-hint">Al salir de Zoom usa «Leave meeting» (Salir de la reunión) y deja a otra persona como anfitrión. NO uses «End meeting for all» (Finalizar reunión para todos): cierra la reunión y el enlace deja de servir.</p>
            <button type="submit" data-testid="zoom-start" className="mt-3 w-full rounded-full bg-[#0E3A6E] px-4 py-2.5 text-xs font-medium text-white">Empezar Clase Ahora</button>
            <button type="button" data-testid="zoom-next" onClick={nextLink} className="mt-2 w-full rounded-full border border-brand-line px-4 py-2.5 text-xs font-medium text-brand-cream">Link 1 terminó, mandar Link 2</button>
            <button type="button" data-testid="zoom-end" onClick={endClass} className="mt-2 w-full rounded-full border border-brand-line px-4 py-2.5 text-xs font-medium text-brand-muted">Terminar clase</button>
            {zSlots.length > 0 && <ul className="mt-3 space-y-1 text-xs text-brand-cream" data-testid="zoom-today-list">{zSlots.map((x) => <li key={x.id}>{x.level} · Grupo {x.group} · {x.session || ""} · {x.active === false ? "terminada" : x.status === "live" ? "en vivo, link " + (x.current || 1) : "activa"}</li>)}</ul>}
          </form></Collapsible>

          <Collapsible id="card-allow-gmail" title="Permitir Gmail (estudiante con Google)" hint="Dar acceso a un Gmail" icon={<UserPlus className="h-5 w-5" />} num="6" className="order-6"><form onSubmit={allowG} data-testid="google-allow-form">
            <p className="mt-1 text-xs text-brand-muted">Ese Gmail entra con «Entrar con Google» y ve solo su panel y su grupo. Necesita las reglas v14.4 publicadas.</p>
            <input required type="email" value={gs.email} onChange={(e) => setGs({ ...gs, email: e.target.value })} placeholder="Gmail del estudiante" className="mt-3 w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm" />
            <input required value={gs.name} onChange={(e) => setGs({ ...gs, name: e.target.value })} placeholder="Nombre del estudiante" className="mt-2 w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm" />
            <label className="mt-2 block text-[11px] text-brand-muted">Grupo</label>
            <select data-testid="google-allow-group" value={gs.gi} onChange={(e) => { const i = +e.target.value; setGs({ ...gs, gi: i, level: GOOGLE_LEVELS.includes(GG[i][0]) ? GG[i][0] : gs.level }); }} className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm">{GG.map(([l, g], i) => <option key={i} value={i}>{l} · Grupo {g}</option>)}</select>
            <label className="mt-2 block text-[11px] text-brand-muted">Nivel actual</label>
            <select data-testid="google-allow-level" value={gs.level} onChange={(e) => setGs({ ...gs, level: e.target.value })} className="w-full rounded-xl border border-brand-line bg-brand-ink/50 px-3.5 py-2.5 text-sm">{GOOGLE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}</select>
            <button type="submit" className="mt-3 rounded-full bg-[#0E3A6E] px-4 py-2.5 text-xs font-medium text-white">Permitir Gmail</button>
          </form></Collapsible>
          <Collapsible id="card-google-list" title="Estudiantes con Google, por grupo" hint="Lista y Quitar acceso" icon={<ListChecks className="h-5 w-5" />} num="7" className="order-7"><div data-testid="google-by-group">
            {gList === null ? <p className="mt-2 text-xs text-brand-muted">No se puede leer la lista (reglas v14.4 sin publicar).</p> : gList.length === 0 ? <p className="mt-2 text-xs text-brand-muted">Aún no hay Gmail permitidos.</p> : Object.entries(gList.reduce((o, x) => { const k = x.groupLabel || ((x.level || "?") + " Grupo " + (x.group || "?")); (o[k] = o[k] || []).push(x); return o; }, {})).sort(([a], [b]) => a.localeCompare(b)).map(([k, arr]) => (
              <div key={k} className="mt-3"><p className="text-xs font-medium text-brand-plum">{k} · {arr.length}</p>
                <ul className="mt-1 space-y-1">{arr.map((x) => <li key={x.id} className="flex items-center justify-between gap-2 text-xs text-brand-cream"><span className="min-w-0 truncate">{x.name || "—"} · {x.id} · {x.level}{x.active === false ? " (sin acceso)" : ""}</span><button type="button" onClick={() => toggleG(x)} className="shrink-0 rounded-full border border-brand-line px-2.5 py-1 text-[11px]">{x.active === false ? "Reactivar" : "Quitar acceso"}</button></li>)}</ul></div>))}
          </div></Collapsible>

          <div className="rounded-2xl border border-brand-amber/40 bg-brand-amber/10 p-5 order-8">
            <p className="text-sm font-medium text-[#0E3A6E]">Solicitudes nuevas</p>
            {requests.length === 0 ? (
              <p className="mt-2 text-xs text-[#0E3A6E]/80">No hay solicitudes pendientes.</p>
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
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-3 py-1.5 text-[11px] font-medium text-[#0F2A44]"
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
