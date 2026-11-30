import { useEffect, useState } from "react";
import { Radio, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { notifyStudents } from "@/lib/server-fns";
import { slotZoomLink, NO_LINK_MSG } from "@/lib/zoomLink";
import LiveClock, { useLiveSlots } from "@/components/LiveClock";
import Attendance from "@/components/teacher/Attendance";
import { BOXES } from "@/lib/skills";
import { SKILLS } from "@/lib/skills";
import { GOOGLE_GROUPS, listGoogleStudents } from "@/lib/swm";

export default function LivePanel() {
  const [level, setLevel] = useState("B1.1");
  const [prompt, setPrompt] = useState("");
  const [skill, setSkill] = useState("conversation");
  const [cfg, setCfg] = useState(null);
  const [open, setOpen] = useState([]);
  const [msg, setMsg] = useState("");
  const liveSlots = useLiveSlots(level);
  const load = () => {
    base44.entities.LessonConfig.list().then((r) => setCfg(r[0] || null)).catch(() => {});
    base44.entities.LiveQuestion.list().then((r) => setOpen(r.filter((q) => q.open !== false && !["sgdbnf", "dbbf"].includes(String(q.prompt || "").trim())))).catch(() => {});
  };
  useEffect(load, []);
  const start = async () => {
    setMsg("");
    try {
      const zl = await slotZoomLink(level); if (!zl) { setMsg(NO_LINK_MSG); return; }
      const n = await notifyStudents({ data: { level, title: "La clase empezó: entra a Zoom ahora", link: zl, byGroup: true, kind: "session" } });
      setMsg(`Aviso enviado a ${n.sent} estudiante(s) de ${level}.`);
    } catch { setMsg("No se pudo enviar (reglas o conexión)."); }
  };
  const ask = async () => {
    if (!prompt.trim()) return;
    setMsg("");
    try {
      await base44.entities.LiveQuestion.create({ prompt: prompt.trim(), level, skill, open: true, session_slug: "b11-03" });
      await notifyStudents({ data: { level, title: "Mo te envió una pregunta en vivo", body: prompt.trim().slice(0, 120), kind: "live" } });
      setPrompt(""); setMsg("Pregunta enviada solo a " + level + "."); load();
    } catch { setMsg("No se pudo enviar (reglas o conexión)."); }
  };
  const [zu, setZu] = useState("");
  useEffect(() => { base44.entities.LessonConfig.filter({ session_slug: "zoom-" + level }).then((r) => setZu(r[0]?.zoom_url || "")).catch(() => setZu("")); }, [level]);
  const saveZoom = async () => {
    setMsg("");
    try {
      const r = await base44.entities.LessonConfig.filter({ session_slug: "zoom-" + level });
      const url = zu.trim();
      if (url && !/^https:\/\/([a-z0-9-]+\.)?zoom\.us\//i.test(url)) { setMsg("El enlace debe empezar con https://zoom.us/"); return; }
      if (r[0]) await base44.entities.LessonConfig.update(r[0].id, { zoom_url: url }); else await base44.entities.LessonConfig.create({ session_slug: "zoom-" + level, zoom_url: url });
      setMsg("Enlace de Zoom guardado para " + level + ".");
    } catch { setMsg("No se pudo guardar."); }
  };
  const [taskGroup, setTaskGroup] = useState(""); const [adding, setAdding] = useState(false);
  useEffect(() => setTaskGroup(""), [level]);
  const [tt, setTt] = useState(""); const [tb, setTb] = useState(""); const [tk, setTk] = useState("task"); const [tu, setTu] = useState("");
  const addItem = async () => {
    setMsg("");
    if (!tt.trim()) { setMsg("Escribe el título."); return; }
    if (tu.trim() && !/^https?:\/\//i.test(tu.trim())) { setMsg("El enlace debe empezar con https://"); return; }
    setAdding(true);
    let saved = 0;
    try {
      const item = { level, kind: tk, title: tt.trim().slice(0, 140), body: tb.trim().slice(0, 2000), url: tu.trim() };
      if (taskGroup) {
        const google = await listGoogleStudents();
        const legacy = await base44.entities.AccessList.list();
        const emails = new Set();
        [...google.map(x => ({ ...x, email: x.id })), ...legacy].forEach(x => {
          if (x.active === false || x.status === "inactive") return;
          const sameLevel = String(x.level || "").toUpperCase() === level.toUpperCase();
          const g = String(x.group || "").trim().toUpperCase();
          if (sameLevel && (g === taskGroup || g === level.toUpperCase() + " GRUPO " + taskGroup) && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.email || "")) emails.add(x.email.toLowerCase());
        });
        if (!emails.size) { setMsg("No se encontraron estudiantes activos para ese grupo. No se ha enviado nada."); return; }
        for (const email of emails) {
          await base44.entities.TeacherItem.create({ ...item, audience: email, student_email: email, group: taskGroup });
          saved++;
        }
        setTt(""); setTb(""); setTu("");
        setMsg("Guardado para " + saved + " estudiante(s) de " + level + " · Grupo " + taskGroup + ". Aparece en sus tareas; no se envió un aviso adicional.");
      } else {
        await base44.entities.TeacherItem.create({ ...item, audience: "level:" + level });
        saved = 1;
        setTt(""); setTb(""); setTu("");
        setMsg("Guardado para todo el nivel " + level + ". Aparece en sus tareas; no se envió un aviso adicional.");
      }
    } catch { setMsg(saved ? "Guardado parcial: " + saved + " registro(s). No repitas el envío sin revisar las tareas para evitar duplicados." : "No se pudo guardar (reglas o conexión). No se confirmó la entrega."); }
    finally { setAdding(false); }
  };
  const close = async (id) => { await base44.entities.LiveQuestion.update(id, { open: false }); load(); };
  return (
    <div className="rounded-2xl border border-brand-line bg-white p-5 sm:p-6 lg:col-span-2">
      <p className="flex items-center gap-2 text-sm font-medium text-brand-cream"><Radio className="h-4 w-4 text-[#0E3A6E]" /> Clase en vivo</p>
      <p className="mt-1 text-xs text-brand-muted">Todo llega solo a los estudiantes del nivel elegido.</p>
      {liveSlots.length > 0 && <div data-testid="teacher-clocks" className="mt-3 grid gap-2 sm:grid-cols-2">{liveSlots.map((x) => <LiveClock key={x.id} slot={x} label={"Grupo " + x.group} testid="live-clock-teacher" />)}</div>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="rounded-xl border border-brand-line bg-white px-3 py-2 text-sm">{BOXES.map((b) => <option key={b}>{b}</option>)}</select>
        <button type="button" onClick={start} className="inline-flex items-center gap-1.5 rounded-full bg-[#0E3A6E] px-4 py-2 text-sm font-medium text-white"><Play className="h-3.5 w-3.5" /> Iniciar clase y avisar</button>
      </div>
      <Attendance level={level} />
      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <input value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Pregunta para resolver ahora" className="rounded-xl border border-brand-line bg-white px-3 py-2 text-sm" />
        <select value={skill} onChange={(e) => setSkill(e.target.value)} className="rounded-xl border border-brand-line bg-white px-3 py-2 text-sm">{SKILLS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select>
        <button type="button" onClick={ask} className="rounded-full bg-[#0E3A6E] px-4 py-2 text-sm font-semibold text-white">Enviar pregunta</button>
      </div>
      <div className="mt-5 border-t border-brand-line pt-4">
        <p className="text-sm font-medium text-brand-cream">Añadir tarea o material · {level}</p>
        <div className="mt-2 grid gap-2" data-testid="group-assignment">
          <label className="text-xs text-brand-muted">Destinatarios<select aria-label="Destinatarios de la tarea" value={taskGroup} onChange={e => setTaskGroup(e.target.value)} className="mt-1 block w-full rounded-xl border border-brand-line bg-white px-3 py-2 text-sm"><option value="">Todo el nivel {level}</option>{GOOGLE_GROUPS.filter(([l]) => l === level).map(([,g]) => <option key={g} value={g}>{level} · Grupo {g}</option>)}</select></label>
          <p className="text-xs text-brand-muted">Se guarda en las tareas del alumnado seleccionado. No inicia una clase ni envía mensajes externos.</p>
          <div className="flex min-w-0 flex-wrap gap-2"><select value={tk} onChange={(e) => setTk(e.target.value)} className="rounded-xl border border-brand-line bg-white px-3 py-2 text-sm"><option value="task">Tarea</option><option value="material">Material</option></select><input value={tt} onChange={(e) => setTt(e.target.value)} placeholder="Título" className="flex-1 rounded-xl border border-brand-line bg-white px-3 py-2 text-sm" /></div>
          <textarea value={tb} onChange={(e) => setTb(e.target.value)} rows={2} placeholder="Instrucciones" className="rounded-xl border border-brand-line bg-white px-3 py-2 text-sm" />
          <input value={tu} onChange={(e) => setTu(e.target.value)} placeholder="Enlace https:// (opcional)" className="rounded-xl border border-brand-line bg-white px-3 py-2 text-sm" />
          <button type="button" onClick={addItem} disabled={adding} className="justify-self-start rounded-full bg-[#0E3A6E] px-6 py-2.5 text-sm font-semibold text-white">{adding ? "Guardando…" : "+ Guardar para " + (taskGroup ? "Grupo " + taskGroup : "todo " + level)}</button>
        </div>
      </div>
      {msg && <p className="mt-3 text-xs text-brand-cream">{msg}</p>}
      {open.length > 0 && <ul className="mt-3 space-y-1 text-xs text-brand-muted">{open.map((q) => <li key={q.id} className="flex items-center justify-between gap-2"><span>{q.level}: {q.prompt}</span><button type="button" onClick={() => close(q.id)} className="underline">Cerrar</button></li>)}</ul>}
    </div>
  );
}
