import { useEffect, useState } from "react";
import { SITE_URL } from "@/lib/contact";
import { ClipboardCheck, Hand, HelpCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { notifyStudents } from "@/lib/server-fns";
import { slotZoomLink, NO_LINK_MSG } from "@/lib/zoomLink";
import Collapsible from "@/components/Collapsible";
import { groupLetter, groupZoom } from "@/lib/zoom";

const today = () => new Date().toISOString().slice(0, 10);
const OPT = [["present", "Presente ✅"], ["absent", "Ausente ❌"], ["late", "Tarde ⏰"]];

export default function Attendance({ level }) {
  const [students, setStudents] = useState([]);
  const [att, setAtt] = useState({});
  const [subs, setSubs] = useState([]);
  const [signals, setSignals] = useState([]);
  const [err, setErr] = useState("");
  const [grp, setGrp] = useState("A");
  const [started, setStarted] = useState("");
  const load = async () => {
    try {
      const [st, at, sb, sg] = await Promise.all([
        base44.entities.AccessList.filter({ level }),
        base44.entities.Attendance.filter({ date: today() }),
        base44.entities.Submission.list(),
        base44.entities.Signal.list(),
      ]);
      setStudents(st.filter((x) => !grp || groupLetter(x.group) === grp));
      setAtt(Object.fromEntries(at.map((a) => [a.student_email, a])));
      setSubs(sb);
      setSignals(sg.filter((x) => x.open !== false && x.level === level));
      setErr("");
    } catch { setErr("No se pudo cargar la lista."); }
  };
  useEffect(() => { load(); const t = setInterval(load, 8000); return () => clearInterval(t); }, [level, grp]);
  const waText = () => `Entra ahora - Clase ${level} Grupo ${grp} empezó.  Sitio: ${SITE_URL}/app/`;
  const waOne = (phone) => { const d = String(phone || "").replace(/\D/g, ""); return d ? `https://wa.me/${d}?text=${encodeURIComponent(waText())}` : ""; };
  const waGroup = () => `https://wa.me/?text=${encodeURIComponent(waText())}`;
  const startClass = async () => { setErr(""); try { const zl = await slotZoomLink(level, grp); if (!zl) { setErr(NO_LINK_MSG); return; } const r = await notifyStudents({ data: { level, group: grp, title: `Entra ahora - Clase ${level} empezó`, body: "", link: zl, byGroup: true, kind: "session" } }); setStarted(`Aviso en el sitio enviado a ${r.sent} estudiante(s) del Grupo ${grp}.`); } catch { setErr("No se pudo enviar el aviso."); } };
  const mark = async (email, status) => {
    const cur = att[email];
    try {
      if (cur) await base44.entities.Attendance.update(cur.id, { status });
      else await base44.entities.Attendance.create({ date: today(), level, student_email: email, status, group: grp });
      load();
    } catch { setErr("No se pudo guardar la asistencia."); }
  };
  const clear = async (id) => { await base44.entities.Signal.update(id, { open: false }); load(); };
  const count = (s) => OPT.map(([k]) => Object.values(att).filter((a) => a.status === k && students.some((x) => x.email === a.student_email)).length);
  const [p, a, l] = count();
  return (
    <div className="mt-5 border-t border-brand-line pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium text-brand-cream">Asistencia de hoy · {level}</p>
        <select data-testid="att-group" value={grp} onChange={(e) => { setGrp(e.target.value); setStarted(""); }} className="rounded-xl border border-brand-line px-2 py-1 text-xs">{["A", "B", "C"].map((g) => <option key={g} value={g}>Grupo {g}</option>)}</select>
        <button type="button" data-testid="start-class" onClick={startClass} className="rounded-full bg-[#0E3A6E] px-4 py-1.5 text-xs font-semibold text-white">Iniciar clase · Grupo {grp}</button>
      </div>
      <a data-testid="wa-group" href={waGroup()} target="_blank" rel="noreferrer" className="mt-2 inline-block rounded-full border border-brand-line px-4 py-1.5 text-xs font-medium text-brand-cream">WhatsApp al grupo (tú pulsas Enviar y eliges el chat del grupo)</a>
      {started && <p data-testid="start-msg" className="mt-1 text-xs text-[#0E3A6E]">{started}</p>}
      {err && <p className="mt-2 text-xs text-[#b3261e]">{err}</p>}
      <Collapsible id="card-attendance" icon={<ClipboardCheck className="h-5 w-5" />} num="5" title="Asistencia" hint={`Presentes ${p} · Ausentes ${a} · Tarde ${l} · ${students.length} estudiantes`} className="mt-3">
      <p className="mt-1 text-xs text-brand-muted">Presentes {p} · Ausentes {a} · Tarde {l} · {students.length} estudiantes. Se actualiza solo cada 8 s.</p>
      {students.length === 0 ? <p className="mt-3 text-sm text-brand-muted">No hay estudiantes en {level} Grupo {grp} todavía.</p> : (
        <ul className="mt-3 space-y-2">
          {students.map((s) => {
            const mine = subs.filter((x) => x.student_email === s.email);
            const sig = signals.filter((x) => x.student_email === s.email);
            return (
              <li key={s.id} className="rounded-xl border border-brand-line p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-brand-cream">{s.full_name || s.email} {s.sid && <span className="text-[10px] text-brand-muted">{s.sid}</span>}</span>
                  <span className="flex flex-wrap gap-1.5">{waOne(s.phone) ? <a data-testid="wa-one" href={waOne(s.phone)} target="_blank" rel="noreferrer" className="rounded-full border border-[#25D366] px-3 py-1 text-xs text-[#128C7E]">WhatsApp</a> : <span className="rounded-full border border-brand-line px-3 py-1 text-xs text-brand-muted" title="Sin teléfono guardado">Sin tel.</span>}{OPT.map(([k, lbl]) => <button key={k} type="button" onClick={() => mark(s.email, k)} className={`rounded-full border px-3 py-1 text-xs ${att[s.email]?.status === k ? "border-[#0E3A6E] bg-[#0E3A6E] text-white" : "border-brand-line text-brand-cream"}`}>{lbl}</button>)}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-brand-muted">
                  <span data-testid="task-state">{mine.length ? `Tarea: HECHA (${mine.length} envíos)` : "Tarea: NO hecha"}</span>
                  {sig.map((g) => <button key={g.id} type="button" onClick={() => clear(g.id)} title="Quitar" className="inline-flex items-center gap-1 rounded-full bg-[#FFF3CD] px-2.5 py-1 text-[#0F2A44]">{g.kind === "hand" ? <Hand className="h-3 w-3" /> : <HelpCircle className="h-3 w-3" />}{g.kind === "hand" ? "Mano levantada" : "Pregunta: " + (g.text || "")}</button>)}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      </Collapsible>
    </div>
  );
}
