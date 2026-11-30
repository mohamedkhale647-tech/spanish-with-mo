import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

// Native version of the owner's "TASKS SESION 04" block. Same labels, placeholders, counters and texts.
const SLUG = "B1.1-S04", ACT = "s04_tasks";
const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const EMPTY = { c1: "", c2: "", c3: "", porque: "", porque2: "", porque3: "", ronda: "", picks: [], dudas: "", e1: "", e2: "", e3: "", e4: "", e5: "", pe1: "", pe2: "", pe3: "", pe4: "", pe5: "", tarea: "", ptarea: "", prod: "", pprod: "" };
const inp = "w-full rounded-md border border-[#C9D3DF] bg-white px-3 py-2 text-base text-[#0F2A44] my-1";

export default function S04Tasks() {
  const { user } = useAuth();
  const [d, setD] = useState(EMPTY); const [saved, setSaved] = useState(null); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => {
    let off = false;
    (async () => {
      let found = null;
      try {
        const rows = await base44.entities.Submission.filter({ session_slug: SLUG });
        const mine = (Array.isArray(rows) ? rows : rows?.items ?? []).find((r) => r.created_by_id === user?.id && r.activity_id === ACT);
        if (mine?.response) found = JSON.parse(mine.response);
      } catch {}
      if (!off && found) { setD({ ...EMPTY, ...found }); setSaved(found); }
    })();
    return () => { off = true; };
  }, [user?.id]);
  const set = (k) => (e) => setD((x) => ({ ...x, [k]: e.target.value }));
  async function guardar() {
    setBusy(true);
    const datos = { ...d, fecha: new Date().toLocaleString("es-ES") };
    let ok = true;
    try {
      const payload = { session_slug: SLUG, section_key: "tasks", activity_id: ACT, kind: "text", skill: "writing", prompt: "Tasks Sesión 04", response: JSON.stringify(datos).slice(0, 8000), student_email: user.email, student_name: user.full_name || user.email, reviewed: false };
      const rows = await base44.entities.Submission.filter({ session_slug: SLUG });
      const mine = (Array.isArray(rows) ? rows : rows?.items ?? []).find((r) => r.created_by_id === user.id && r.activity_id === ACT);
      if (mine) await base44.entities.Submission.update(mine.id, payload); else await base44.entities.Submission.create(payload);
    } catch { ok = false; }
    setSaved(datos); setBusy(false);
    setMsg(ok ? "✅ تم الحفظ - إجابتك ظهرت تحت وهتفضل موجودة لما تدخل تاني." : "No se pudo guardar en tu cuenta. Inténtalo otra vez.");
  }
  return (
    <section className="border-t border-[#E7D9A8] pt-5" data-testid="s04-tasks">
      <h3 className="text-lg font-bold text-[#0F2A44]">✅ TASKS - SESIÓN 04 - إجابتك هتظهر هنا وتتحفظ</h3>
      <p className="mt-3 font-bold text-[#0F2A44]">Mini Reto - 3 consejos:</p>
      <input data-testid="c1" className={inp} placeholder="Consejo 1 - Yo que tú..." value={d.c1} onChange={set("c1")} />
      <p className="mt-1 text-[#0F2A44]" dir="rtl">↓ تحت كل إجابة اكتب السبب: ليه Debe / Debería / Te recomiendo que؟</p>
      <input data-testid="porque" className={inp} placeholder="↓ Por qué: ¿Por qué Debe / Debería / Te recomiendo que?" value={d.porque} onChange={set("porque")} />
      <input data-testid="c2" className={inp} placeholder="Consejo 2 - Te recomendaría que..." value={d.c2} onChange={set("c2")} />
      <input data-testid="porque2" className={inp} placeholder="↓ Por qué: ¿Por qué Debe / Debería / Te recomiendo que?" value={d.porque2} onChange={set("porque2")} />
      <input data-testid="c3" className={inp} placeholder="Consejo 3 - Deberías..." value={d.c3} onChange={set("c3")} />
      <input data-testid="porque3" className={inp} placeholder="↓ Por qué: ¿Por qué Debe / Debería / Te recomiendo que?" value={d.porque3} onChange={set("porque3")} />
      <p className="mt-3 font-bold text-[#0F2A44]">Exit Ticket:</p>
      {[["e1", "1. Si tuviera más tiempo, ..."], ["e2", "2. Yo que tú, ..."], ["e3", "3. Si hubiera aceptado la oferta, ..."], ["e4", "4. Me habría gustado ..."], ["e5", "5. Mi consejo para una persona indecisa es ..."]].map(([k, p]) => <div key={k}><input data-testid={k} className={inp} placeholder={p} value={d[k]} onChange={set(k)} /><input data-testid={"p" + k} className={inp} placeholder="↓ Por qué" value={d["p" + k]} onChange={set("p" + k)} /></div>)}
      <p className="mt-3 font-bold text-[#0F2A44]">Tarea - 120-150 palabras - Mensaje a un amigo:</p>
      <textarea data-testid="tarea" rows={8} className={inp} placeholder="Escribe aquí tu mensaje... aconsejar, argumentar, imaginar consecuencias y expresar arrepentimiento." value={d.tarea} onChange={set("tarea")} />
      <p className="text-[#0F2A44]" data-testid="contador">Palabras: {words(d.tarea)} / 120-150</p>
      <input data-testid="ptarea" className={inp} placeholder="↓ Por qué: ¿Por qué Si tuviera / Si hubiera tenido?" value={d.ptarea} onChange={set("ptarea")} />
      <p className="mt-3 font-bold text-[#0F2A44]">Producción Escrita - ¿Qué decisión cambiarías?</p>
      <textarea data-testid="prod" rows={8} className={inp} placeholder="Escribe 120-150 palabras..." value={d.prod} onChange={set("prod")} />
      <p className="text-[#0F2A44]" data-testid="contador-prod">Palabras: {words(d.prod)}</p>
      <input data-testid="pprod" className={inp} placeholder="↓ Por qué" value={d.pprod} onChange={set("pprod")} />
      <p className="mt-3 font-bold text-[#0F2A44]">Ronda 2 - Elige tu papel:</p>
      <div className="flex gap-2" data-testid="ronda">
        {["A", "B"].map((r) => <button key={r} type="button" data-testid={"ronda-" + r} onClick={() => setD((x) => ({ ...x, ronda: r }))} className={"rounded-lg border px-5 py-2 text-base " + (d.ronda === r ? "bg-[#0F2A44] text-white" : "bg-white text-[#0F2A44] border-[#C9D3DF]")}>{r}</button>)}
      </div>
      {d.ronda === "B" && <div className="mt-2" data-testid="ronda-b"><p className="text-[#0F2A44]">B: elige 3 de estas 4:</p>
        {["Yo que tú...", "Si estuviera en tu lugar...", "Te recomendaría que...", "Deberías..."].map((t) => { const on = d.picks.includes(t); return <label key={t} className="flex items-center gap-2 py-1 text-[#0F2A44]"><input type="checkbox" checked={on} disabled={!on && d.picks.length >= 3} onChange={() => setD((x) => ({ ...x, picks: on ? x.picks.filter((p) => p !== t) : [...x.picks, t] }))} />{t}</label>; })}
        <p className="text-sm text-[#0F2A44]" data-testid="picks-count">{d.picks.length} / 3</p></div>}
      {d.ronda === "A" && <div className="mt-2" data-testid="ronda-a"><p className="text-[#0F2A44]">A: escribe tus dudas.</p><textarea data-testid="dudas" rows={4} className={inp} placeholder="Escribe tus dudas..." value={d.dudas} onChange={set("dudas")} /></div>}
      <p className="mt-3 font-bold text-[#0F2A44]">Producción Oral:</p>
      <a data-testid="wa-audio" href="https://wa.me/201093486391" target="_blank" rel="noopener noreferrer" className="inline-block rounded-lg bg-[#25D366] px-5 py-3 text-base font-semibold text-[#0F2A44]">Enviar audio por WhatsApp</a>
      <button type="button" data-testid="guardar" disabled={busy} onClick={guardar} className="mt-3 rounded-lg bg-[#1a73e8] px-5 py-3 text-base text-white">💾 Guardar mis respuestas</button>
      <p className="mt-2 font-bold text-green-700" data-testid="msg" dir="auto">{msg}</p>
      <div className="mt-4 rounded-lg bg-[#f1f8ff] p-3 text-[#0F2A44]" data-testid="ver">
        <b>📋 Mis respuestas guardadas - هتظهر هنا:</b><br />
        {!saved ? <span dir="rtl">لسه مكتبتش حاجة - اكتب واحفظ وهتظهر هنا وتفضل موجودة لما تدخل تاني بنفس الكود.</span> : <span className="break-words"><br />Consejo 1: {saved.c1}<br />Por qué: {saved.porque}<br />Consejo 2: {saved.c2}<br />Por qué: {saved.porque2}<br />Consejo 3: {saved.c3}<br />Por qué: {saved.porque3}<br />{[1, 2, 3, 4, 5].map((i) => <span key={i}>Exit {i}: {saved["e" + i]}<br />Por qué: {saved["pe" + i]}<br /></span>)}Ronda 2: {saved.ronda}{saved.ronda === "B" ? " - " + (saved.picks || []).join(" / ") : ""}{saved.ronda === "A" ? " - " + (saved.dudas || "") : ""}<br />Tarea: {(saved.tarea || "").substring(0, 300)}<br />Por qué: {saved.ptarea}<br />Producción: {(saved.prod || "").substring(0, 300)}<br />Por qué: {saved.pprod}<br /><small>Guardado: {saved.fecha}</small></span>}
      </div>
    </section>
  );
}
