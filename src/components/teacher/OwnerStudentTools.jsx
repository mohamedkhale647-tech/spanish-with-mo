import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { computeSkills, weakest } from "@/lib/skills";

const KINDS = [["material", "Material (enlace)"], ["task", "Tarea"], ["feedback", "Feedback manual"]];

export default function OwnerStudentTools({ email, submissions }) {
  const [items, setItems] = useState([]);
  const [kind, setKind] = useState("task");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("");
  const [msg, setMsg] = useState("");
  const aud = String(email).toLowerCase();
  const load = () => base44.entities.TeacherItem.filter({ audience: aud }).then(setItems).catch(() => setItems([]));
  useEffect(() => { load(); }, [email]);
  const skills = computeSkills(submissions);
  const weak = weakest(skills);
  const add = async () => {
    setMsg("");
    if (!title.trim()) { setMsg("Escribe un título."); return; }
    if (url.trim() && !/^https?:\/\//i.test(url.trim())) { setMsg("El enlace debe empezar con https://"); return; }
    try {
      await base44.entities.TeacherItem.create({ audience: aud, kind, title: title.trim().slice(0, 140), body: body.trim().slice(0, 2000), url: url.trim(), student_email: aud });
      await base44.entities.Notification.create({ user_email: aud, title: kind === "task" ? "Tarea nueva de Mo" : kind === "material" ? "Material nuevo de Mo" : "Feedback nuevo de Mo", body: title.trim().slice(0, 120), link: "/tasks", kind: "session" });
      setTitle(""); setBody(""); setUrl(""); setMsg("Guardado y enviado solo a este estudiante."); load();
    } catch { setMsg("No se pudo guardar (reglas o conexión)."); }
  };
  const del = async (id) => { await base44.entities.TeacherItem.delete(id); load(); };
  const doneIds = new Set(submissions.map((s) => s.activity_id));
  const tasks = items.filter((i) => i.kind === "task");
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-brand-line bg-white p-5">
        <p className="text-sm font-medium text-brand-cream">Habilidades</p>
        <p className="mt-1 text-xs text-brand-muted">{weak ? `Débil en: ${weak.label} (${weak.value}%).` : "Sin datos todavía."}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">{skills.map((k) => (<div key={k.key}><div className="flex justify-between text-xs"><span>{k.label}</span><span>{k.value}% {k.trend === "up" ? "▲" : k.trend === "down" ? "▼" : ""}</span></div><div className="mt-1 h-2 rounded-full bg-[#E7F1EC]"><div className="h-full rounded-full bg-[#0E3A6E]" style={{ width: k.value + "%" }} /></div></div>))}</div>
      </div>
      <div className="rounded-2xl border border-brand-line bg-white p-5">
        <p className="text-sm font-medium text-brand-cream">Añadir para este estudiante</p>
        <div className="mt-3 grid gap-2">
          <select value={kind} onChange={(e) => setKind(e.target.value)} className="rounded-xl border border-brand-line px-3 py-2 text-sm">{KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título" className="rounded-xl border border-brand-line px-3 py-2 text-sm" />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Texto o instrucciones" className="rounded-xl border border-brand-line px-3 py-2 text-sm" />
          {kind === "material" && <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Enlace https:// (PDF, Drive, video)" className="rounded-xl border border-brand-line px-3 py-2 text-sm" />}
          <button type="button" onClick={add} className="justify-self-start rounded-full bg-[#0E3A6E] px-5 py-2 text-sm font-medium text-white">Guardar</button>
          {msg && <p className="text-xs text-brand-cream">{msg}</p>}
        </div>
      </div>
      <div className="rounded-2xl border border-brand-line bg-white p-5">
        <p className="text-sm font-medium text-brand-cream">Lo que le diste</p>
        {items.length === 0 ? <p className="mt-2 text-sm text-brand-muted">Nada todavía.</p> : (
          <ul className="mt-3 space-y-2 text-sm">{items.map((i) => (<li key={i.id} className="flex items-start justify-between gap-3 rounded-xl border border-brand-line p-3"><span><b className="text-[10px] uppercase tracking-wider text-[#0E3A6E]">{i.kind}</b> {i.title}{i.kind === "task" && <span className={`ms-2 text-xs ${doneIds.has("ti_" + i.id) ? "text-[#0E3A6E]" : "text-brand-muted"}`}>{doneIds.has("ti_" + i.id) ? "hecha" : "pendiente"}</span>}</span><button type="button" onClick={() => del(i.id)} className="text-xs underline">Borrar</button></li>))}</ul>
        )}
        {tasks.length > 0 && <p className="mt-3 text-xs text-brand-muted">Tareas: {tasks.filter((t) => doneIds.has("ti_" + t.id)).length} hechas, {tasks.filter((t) => !doneIds.has("ti_" + t.id)).length} pendientes.</p>}
      </div>
    </div>
  );
}
