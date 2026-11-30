import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { sessionLabel } from "@/lib/schedule";
import { groupZoom, groupLetter } from "@/lib/zoom";
import { myAbsence } from "@/lib/absence";
import LiveClock from "@/components/LiveClock";
import AbsenceBox from "@/components/AbsenceBox";

const CLASS_MINUTES = 120;
const p2 = (n) => String(n).padStart(2, "0");
const startOf = (s) => new Date(`${s.date}T${String(s.time).slice(0, 5)}:00`);
const hms = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return `${p2(Math.floor(t / 3600))}:${p2(Math.floor((t % 3600) / 60))}:${p2(t % 60)}`; };

// Today's class for THIS group and level only. Uses the device clock and the start time from Calendario. No server timer.
export default function TodayClass({ group, level, selectedSlot }) {
  const [slots, setSlots] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [abs, setAbs] = useState(null); const [absOpen, setAbsOpen] = useState(false);
  useEffect(() => { myAbsence().then(setAbs); }, []);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const load = () => base44.entities.ClassSlot.list().then((r) => setSlots(Array.isArray(r) ? r : r?.items ?? [])).catch(() => setSlots([]));
    load(); const t = setInterval(load, 15000); return () => clearInterval(t);
  }, []);
  if (!slots) return null;
  const mine = slots.filter((s) => groupLetter(s.group) === groupLetter(group) && s.level === level && s.active !== false);
  const d = new Date(now); const today = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const todays = mine.filter((s) => s.date === today).sort((a, b) => String(a.time).localeCompare(String(b.time)));
  const upcoming = mine.filter((s) => startOf(s).getTime() + CLASS_MINUTES * 6e4 > now).sort((a, b) => startOf(a) - startOf(b));
  const slot = selectedSlot || todays.find((s) => startOf(s).getTime() + CLASS_MINUTES * 6e4 > now) || todays[todays.length - 1];
  const wrap = "rounded-3xl bg-[#0F2A44] p-5 text-white sm:p-7";
  if (!slot) return (<section data-testid="today-card" className={wrap}><p className="text-[10px] uppercase tracking-[0.22em] text-white/60">Clase de hoy</p><p className="mt-3 text-lg">No hay clase hoy.</p></section>);
  const start = startOf(slot).getTime(); const end = start + CLASS_MINUTES * 6e4;
  const state = now >= end ? "done" : now >= start - 10 * 6e4 ? "open" : "wait";
  const isToday = slot.date === today;
  const title = slot.session || slot.title || sessionLabel(slot.date);
  const hhmm = String(slot.time).slice(0, 5);
  const okU = (x) => /^https:\/\//i.test(x || "");
  const u2 = slot.zoom_url2; const u1 = okU(slot.zoom_url1) ? slot.zoom_url1 : slot.zoom_url;
  const two = okU(u1) && okU(u2) && u1 !== u2;
  return (
    <section data-testid="today-card" className={wrap}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] uppercase tracking-[0.2em]">{isToday ? (slot.status === "live" ? "Clase de hoy · en vivo" : "Clase de hoy") : "Próxima clase"}</span>
        <span className="text-xs text-white/70">Grupo {groupLetter(slot.group)} · {slot.level}</span>
      </div>
      <h2 className="mt-4 font-display text-2xl leading-tight sm:text-3xl">{title}</h2>
      <p className="mt-2 text-sm text-white/80" data-testid="today-when">{slot.date.slice(8)}/{slot.date.slice(5, 7)}/{slot.date.slice(0, 4)} · {hhmm}</p>
      {isToday && state !== "done" && <div className="mt-3"><LiveClock slot={slot} dark testid="live-clock-student" /></div>}
      {state === "wait" && <p className="mt-3 font-mono text-xl" data-testid="today-countdown">Empieza en {hms(start - now)}</p>}
      {state === "open" && <p className="mt-3 text-sm text-[#C9A227]" data-testid="today-countdown">{now < start ? `Empieza en ${hms(start - now)}` : "La clase está en curso"}</p>}
      {state === "done" ? <button type="button" disabled data-testid="zoom-btn" className="mt-5 w-full cursor-not-allowed rounded-2xl bg-white/15 px-5 py-3.5 text-sm font-semibold text-white/60">Clase terminada</button>
        : state === "wait" && !/^https:\/\//i.test(slot.zoom_url || "") ? <button type="button" disabled data-testid="zoom-btn" className="mt-5 w-full cursor-not-allowed rounded-2xl bg-gray-400/40 px-5 py-3.5 text-sm font-semibold text-white/70">Empieza a las {hhmm}</button>
        : !/^https:\/\//i.test(slot.zoom_url || "") ? <button type="button" disabled data-testid="zoom-btn" className="mt-5 w-full cursor-not-allowed rounded-2xl bg-gray-400/40 px-5 py-3.5 text-sm font-semibold text-white/80">Link pendiente</button>
        : two ? <div className="mt-5 flex flex-col gap-3">
            <a data-testid="zoom-btn" href={u1} target="_blank" rel="noreferrer" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C9A227] px-5 py-3.5 text-sm font-semibold text-[#0F2A44]">Entrar a Zoom - Parte 1 <ExternalLink className="h-4 w-4" /></a>
            <a data-testid="zoom-btn-2" href={u2} target="_blank" rel="noreferrer" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C9A227] px-5 py-3.5 text-sm font-semibold text-[#0F2A44]">Entrar a Zoom - Parte 2 <ExternalLink className="h-4 w-4" /></a>
            <p className="text-center text-xs text-white/70">Si la Parte 1 se corta, entra a la Parte 2.</p>
          </div>
        : <a data-testid="zoom-btn" href={slot.zoom_url} target="_blank" rel="noreferrer" className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C9A227] px-5 py-3.5 text-sm font-semibold text-[#0F2A44]">Entrar a Zoom - Grupo {groupLetter(slot.group)} <ExternalLink className="h-4 w-4" /></a>}
      {isToday && state !== "done" && (abs
        ? <p data-testid="absent-badge" className="mt-3 rounded-2xl bg-white/15 px-4 py-3 text-center text-sm font-semibold text-white">Ausente (con justificación)</p>
        : <button type="button" data-testid="absence-btn" onClick={() => setAbsOpen(true)} className="mt-3 min-h-12 w-full rounded-2xl bg-[#C62828] px-5 py-3 text-sm font-semibold text-white">No asistiré</button>)}
      <AbsenceBox open={absOpen} onClose={() => setAbsOpen(false)} session={title} onSent={setAbs} />
    </section>
  );
}
