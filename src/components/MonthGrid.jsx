import { useState } from "react";
import { ChevronLeft, ChevronRight, X, ExternalLink, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { notifyStudents } from "@/lib/server-fns";
import { groupZoom } from "@/lib/zoom";
import { BOXES } from "@/lib/skills";

const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const SESSIONS = { "2026-11-11": "Sesión 01", "2026-11-18": "Sesión 02", "2026-11-25": "Sesión 03", "2026-12-02": "Sesión 04" };

export default function MonthGrid({ user, slots, reload, zoom }) {
  const isAdmin = user?.role === "admin";
  const [ym, setYm] = useState({ y: 2026, m: 10 });
  const [day, setDay] = useState(null);
  const [slot, setSlot] = useState(null);
  const [msg, setMsg] = useState("");
  const [f, setF] = useState({ time: "14:00", group: "A", level: "B1.1", zoom_url: "" });
  const first = (new Date(ym.y, ym.m, 1).getDay() + 6) % 7;
  const dim = new Date(ym.y, ym.m + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: dim }, (_, i) => i + 1)];
  const nd = new Date(); const todayIso = iso(nd.getFullYear(), nd.getMonth(), nd.getDate());
  const bySlot = (d) => slots.filter((x) => x.date === iso(ym.y, ym.m, d)).sort((a, b) => String(a.time).localeCompare(String(b.time)));
  const go = (n) => { const d = new Date(ym.y, ym.m + n, 1); setYm({ y: d.getFullYear(), m: d.getMonth() }); setDay(null); };
  const add = async () => {
    setMsg("");
    if (f.zoom_url && !/^https:\/\//i.test(f.zoom_url)) { setMsg("El enlace debe empezar con https://"); return; }
    try { await base44.entities.ClassSlot.create({ date: iso(ym.y, ym.m, day), time: f.time, group: f.group, level: f.level, zoom_url: f.zoom_url.trim() }); await reload(); setMsg("Clase añadida."); } catch { setMsg("No se pudo guardar (reglas o conexión)."); }
  };
  const seed = async () => {
    setMsg("");
    try { for (const [t, g] of [["14:00", "A"], ["15:00", "B"], ["16:00", "C"]]) await base44.entities.ClassSlot.create({ date: "2026-11-30", time: t, group: g, level: "B1.1", zoom_url: "" }); await reload(); setMsg("Día 30 cargado: 2 pm Grupo A, 3 pm Grupo B, 4 pm Grupo C."); } catch { setMsg("No se pudo guardar (reglas o conexión)."); }
  };
  const del = async (id) => { await base44.entities.ClassSlot.delete(id); setSlot(null); reload(); };
  const start = async (sl) => {
    setMsg("");
    try {
      const zl = sl.zoom_url1 || sl.zoom_url || ""; const link = /^https:\/\//i.test(zl) ? zl : "";
      if (!link) { setMsg("No se envió el aviso: este grupo todavía no tiene enlace de Zoom. Pon el enlace en el panel y vuelve a empezar la clase."); return; }
      const r = await notifyStudents({ data: { level: sl.level, group: sl.group, title: "La clase empezó: entra a Zoom ahora", link, body: link ? "Toca para entrar a Zoom" : "Mo todavía no puso el enlace de Zoom.", kind: "session" } });
      setMsg(`Aviso enviado a ${r.sent} estudiante(s) del Grupo ${sl.group} (${sl.level}).`);
    } catch { setMsg("No se pudo enviar (reglas o conexión)."); }
  };
  return (
    <div className="rounded-2xl border border-brand-line bg-white p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => go(-1)} className="rounded-full border border-brand-line p-2" aria-label="Mes anterior"><ChevronLeft className="h-4 w-4" /></button>
        <p className="font-display text-2xl text-brand-cream">{MONTHS[ym.m]} {ym.y}</p>
        <button type="button" onClick={() => go(1)} className="rounded-full border border-brand-line p-2" aria-label="Mes siguiente"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[10px] uppercase tracking-[0.1em] text-brand-muted">{["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="mt-1.5 grid grid-cols-7 gap-1.5">
        {cells.map((d, i) => {
          if (!d) return <div key={"e" + i} />;
          const key = iso(ym.y, ym.m, d), ss = bySlot(d), on = day === d;
          return (
            <div key={key} onClick={() => { setDay(d); setSlot(null); setMsg(""); }} className={`min-h-[84px] cursor-pointer rounded-xl border p-1.5 text-left ${on ? "border-[#0F2A44] bg-[#EEF3F9]" : "border-brand-line bg-[#FBFAF7]"} ${key === todayIso ? "ring-2 ring-[#2F8F7F]/50" : ""}`}>
              <span className="text-xs font-medium text-brand-cream">{d}</span>{key === todayIso && <span data-testid="cal-hoy" className="ml-1 rounded bg-[#C9A227] px-1 py-0.5 text-[9px] font-bold text-[#0F2A44]">HOY</span>}
              {SESSIONS[key] && <span className="mt-1 block truncate rounded bg-[#0F2A44] px-1 py-0.5 text-[9px] text-white">{SESSIONS[key]}</span>}
              {ss.map((x) => <button key={x.id} type="button" onClick={(e) => { e.stopPropagation(); setDay(d); setSlot(x); setMsg(""); }} className="mt-1 block w-full truncate rounded bg-[#C9A227] px-1 py-0.5 text-left text-[9px] font-medium text-[#0F2A44]">{String(x.time).replace(/^0/, "")} G{x.group}</button>)}
            </div>
          );
        })}
      </div>
      {day && (
        <div className="mt-4 rounded-2xl border border-brand-line bg-[#FBFAF7] p-4">
          <div className="flex items-center justify-between"><p className="text-sm font-medium text-brand-cream">{day} de {MONTHS[ym.m]}</p><button type="button" onClick={() => { setDay(null); setSlot(null); }} aria-label="Cerrar"><X className="h-4 w-4" /></button></div>
          {SESSIONS[iso(ym.y, ym.m, day)] && <p data-testid="cal-day-session" className="mt-2 text-sm font-semibold text-[#0F2A44]">{SESSIONS[iso(ym.y, ym.m, day)]}</p>}
          {bySlot(day).length === 0 && !SESSIONS[iso(ym.y, ym.m, day)] && <p className="mt-2 text-xs text-brand-muted">No hay clases este día.</p>}
          <ul className="mt-2 space-y-1.5">{bySlot(day).map((x) => <li key={x.id}><button type="button" onClick={() => { setSlot(x); setMsg(""); }} className={`w-full rounded-xl border px-3 py-2 text-left text-sm ${slot?.id === x.id ? "border-[#0F2A44] bg-white" : "border-brand-line"}`}>{x.time} · Grupo {x.group} · {x.level}</button></li>)}</ul>
          {slot && (
            <div className="mt-3 rounded-xl bg-white p-3 text-sm">
              <p className="font-medium text-brand-cream">Grupo {slot.group} · {slot.level} · {slot.time}</p>
              {/^https:\/\//i.test(slot.zoom_url || "") ? <a href={slot.zoom_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[#0F2A44] underline">Zoom <ExternalLink className="h-3.5 w-3.5" /></a> : <p className="mt-2 text-xs text-brand-muted">Todavía no hay enlace de Zoom.</p>}
              {isAdmin && <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => start(slot)} className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2A44] px-4 py-2 text-xs font-medium text-white"><Play className="h-3.5 w-3.5" /> Iniciar clase</button><button type="button" onClick={() => del(slot.id)} className="rounded-full border border-brand-line px-4 py-2 text-xs">Borrar</button></div>}
            </div>
          )}
          {isAdmin && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <input type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} className="rounded-xl border border-brand-line px-2 py-1.5" />
              <select value={f.group} onChange={(e) => setF({ ...f, group: e.target.value })} className="rounded-xl border border-brand-line px-2 py-1.5">{["A", "B", "C", "D"].map((g) => <option key={g}>{g}</option>)}</select>
              <select value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })} className="rounded-xl border border-brand-line px-2 py-1.5">{BOXES.map((b) => <option key={b}>{b}</option>)}</select>
              <button type="button" onClick={add} className="rounded-full bg-[#C9A227] px-4 py-1.5 font-semibold text-[#0F2A44]">+ Añadir clase</button>
            </div>
          )}
        </div>
      )}
      {isAdmin && ym.y === 2026 && ym.m === 10 && !slots.some((x) => x.date === "2026-11-30") && <button type="button" onClick={seed} className="mt-4 rounded-full border border-brand-line px-4 py-2 text-xs">Cargar día 30: 2 pm A, 3 pm B, 4 pm C</button>}
      {msg && <p className="mt-3 text-xs text-brand-cream">{msg}</p>}
    </div>
  );
}
