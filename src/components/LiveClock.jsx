import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// LIVE class clock. Start = slot.startedAt (epoch ms written once when the teacher presses Empezar Clase Ahora). Display only, no writes.
export const CLASS_MINUTES = 120;
const p2 = (n) => String(n).padStart(2, "0");
export const hms = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return `${p2(Math.floor(t / 3600))}:${p2(Math.floor((t % 3600) / 60))}:${p2(t % 60)}`; };
const cairoToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
export const isLive = (s) => !!s && s.status === "live" && s.active !== false && Number(s.startedAt) > 0 && s.date === cairoToday();

export function useNow() { const [n, setN] = useState(Date.now()); useEffect(() => { const t = setInterval(() => setN(Date.now()), 1000); return () => clearInterval(t); }, []); return n; }

// Teacher: today's live slots (the owner can read all)
export function useLiveSlots(level) {
  const [slots, setSlots] = useState([]);
  useEffect(() => {
    const load = () => base44.entities.ClassSlot.list().then((r) => setSlots((Array.isArray(r) ? r : r?.items ?? []).filter((x) => isLive(x) && (!level || x.level === level)))).catch(() => setSlots([]));
    load(); const t = setInterval(load, 10000); window.addEventListener("swm-slot-update", load); return () => { clearInterval(t); window.removeEventListener("swm-slot-update", load); };
  }, [level]);
  return slots;
}

export default function LiveClock({ slot, label, dark = false, testid = "live-clock" }) {
  const now = useNow();
  if (!isLive(slot)) return null;
  const total = CLASS_MINUTES * 60000;
  const el = Math.max(0, now - Number(slot.startedAt));
  const left = total - el; const over = left < 0;
  const pct = Math.min(100, (el / total) * 100);
  const warn = !over && left <= 10 * 60000;
  const bar = over ? "bg-[#C62828]" : warn ? "bg-[#C9A227]" : "bg-[#2F8F7F]";
  const box = dark ? "bg-white/10 text-white" : "border border-brand-line bg-white text-[#0F2A44]";
  const sub = dark ? "text-white/70" : "text-brand-muted";
  return (
    <div data-testid={testid} className={`rounded-2xl px-4 py-3 ${box}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] ${dark ? "text-[#FF8A80]" : "text-[#C62828]"}`}><span className={`h-2 w-2 animate-pulse rounded-full ${dark ? "bg-[#FF8A80]" : "bg-[#C62828]"}`} />En vivo{label ? " · " + label : ""}</span>
        <span className={`text-[11px] ${sub}`}>Duración {CLASS_MINUTES} min</span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <div><p className={`text-[10px] uppercase tracking-[0.14em] ${sub}`}>Transcurrido</p><p data-testid="clock-elapsed" className="font-mono text-2xl font-semibold tabular-nums">{hms(el)}</p></div>
        <div><p className={`text-[10px] uppercase tracking-[0.14em] ${sub}`}>{over ? "Tiempo extra" : "Quedan"}</p><p data-testid="clock-left" className={`font-mono text-2xl font-semibold tabular-nums ${over ? "text-[#C62828]" : warn ? "text-[#B9762B]" : ""}`}>{over ? "+" + hms(-left) : hms(left)}</p></div>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/10"><div className={`h-full rounded-full ${bar}`} style={{ width: pct + "%" }} /></div>
    </div>
  );
}
