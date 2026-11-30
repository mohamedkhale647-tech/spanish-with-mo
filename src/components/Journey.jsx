import { useEffect, useState } from "react";
import { getMyGroup, dayOf, getMyAccount } from "@/lib/swm2";
import { base44 } from "@/api/base44Client";
import { saveProgress } from "@/lib/progress";
import { useAuth } from "@/lib/AuthContext";
import { DEMO } from "@/lib/swm";

const card = "rounded-3xl border border-brand-line bg-white p-5 sm:p-6";
export default function Journey({ name, level }) {
  const { user } = useAuth();
  const [g, setG] = useState(undefined);
  const [done, setDone] = useState([]);
  const { profile } = useAuth();
  useEffect(() => { getMyGroup(profile).then(setG); }, [profile]);
  useEffect(() => { base44.entities.Progress.filter({ session_slug: "journey" }).then((r) => { const rows = Array.isArray(r) ? r : r?.items ?? []; setDone(rows.flatMap((x) => x.completed_sections || [])); }).catch(() => {}); }, []);
  const [acct, setAcct] = useState(null);
  useEffect(() => { getMyAccount(profile).then(setAcct); }, [profile]);
  const day = g ? dayOf(g.startDate) : 0;
  const started = day >= 1 && day <= 40;
  const mark = async () => { if (!started || done.includes("d" + day)) return; setDone([...done, "d" + day]); try { await saveProgress({ user, sessionSlug: "journey", sectionKey: "d" + day }); } catch { setDone(done); } };
  const doneN = done.filter((x) => /^d\d+$/.test(x)).length;
  const pct = Math.round((doneN / 40) * 100);
  return (
    <section className="space-y-4" data-testid="journey">
      <div className="rounded-3xl bg-[#0F2A44] p-5 text-white sm:p-7">
        <h2 className="font-display text-2xl sm:text-3xl">Hola {name}{started ? `, hoy es Día ${day} de 40` : ""}{level ? ` · Nivel ${level}` : ""}</h2>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/20"><div className="h-full bg-gradient-to-r from-[#0F2A44] to-[#C9A227]" style={{ width: pct + "%" }} /></div>
        <p className="mt-1 text-sm text-white/70">{doneN} de 40 días completados</p>
              </div>
      <div className={card} data-testid="my-account">
        <p className="text-sm uppercase tracking-widest text-brand-muted">Mi cuenta</p>
        <p className="mt-1 text-base text-brand-cream">Gmail: <b>{acct?.sid || "-"}</b> · Grupo: <b>{g?.name || "sin grupo"}</b> · Nivel: <b>{acct?.level || level || "-"}</b></p>
        <p className="text-base text-brand-cream">Progreso: <b>{doneN} de 40 días ({pct}%)</b></p>
        
      </div>
      {g === null && <div className={card}><p className="text-lg text-brand-cream">Todavía no estás en un grupo. Mo te añadirá pronto.</p></div>}
      {g && (
        <>
          <div className={card} data-testid="my-group">
            <p className="text-sm uppercase tracking-widest text-brand-muted">Mi grupo</p>
            <p className="mt-1 text-xl font-semibold text-brand-cream">{g.name}</p>
            <p className="text-base text-brand-cream/80">{g.days} · {g.time} · empieza {g.startDate || "por confirmar"}</p>
            {g.zoom ? <a href={g.zoom} target="_blank" rel="noreferrer" className="mt-3 inline-block rounded-full bg-[#2D8CFF] px-6 py-3 text-base font-semibold text-white">Entrar a Zoom</a> : <p className="mt-2 text-sm text-brand-muted">El enlace de Zoom aparecerá aquí.</p>}
          </div>
          <div className={card} data-testid="today-task">
            <p className="text-sm uppercase tracking-widest text-brand-muted">Tarea de hoy</p>
            <label className="mt-2 flex items-start gap-3 text-lg text-brand-cream">
              <input type="checkbox" className="mt-1 h-6 w-6" checked={done.includes("d" + day)} disabled={!started} onChange={mark} />
              <span>{g.task || "Mo publicará tu tarea de hoy."}</span>
            </label>
          </div>
          <div className={card} data-testid="journey-grid">
            <p className="text-sm uppercase tracking-widest text-brand-muted">Mi recorrido · días del programa 1 a 40 (no son fechas)</p>
            <div className="mt-3 grid grid-cols-8 gap-1.5">
              {Array.from({ length: 40 }, (_, i) => i + 1).map((n) => (
                <span key={n} className={`flex h-9 items-center justify-center rounded-lg text-sm font-semibold ${done.includes("d" + n) ? "bg-[#1F6B5E] text-white" : n === day ? "bg-[#C9A227] text-[#0F2A44]" : n < day ? "bg-black/10 text-brand-muted" : "border border-brand-line text-brand-muted"}`}>{n}</span>))}
            </div>
          </div>
        </>)}
    </section>);
}
