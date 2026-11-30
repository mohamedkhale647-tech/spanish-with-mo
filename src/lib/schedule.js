// Session calendar from the project's own session list (content/sessions.js). Only 4 dated sessions are known.
// Rule for any other date: the next session on or after that date. After the last known date: unknown (no invented title).
export const KNOWN = [
  { date: "2026-11-11", n: 1, title: "Presente y hábitos que nos definen" },
  { date: "2026-11-18", n: 2, title: "Planes, promesas y futuro" },
  { date: "2026-11-25", n: 3, title: "¡Menudo desastre! Entrevista de trabajo" },
  { date: "2026-11-30", n: 4, time: "19:00", title: "Consejos, opiniones y soluciones" },
  { date: "2026-12-02", n: 5, title: "Título por confirmar" },
];
export const sessionForDate = (iso) => KNOWN.find((k) => k.date >= iso) || null;
export const sessionLabel = (iso) => { const k = sessionForDate(iso); return k ? `Sesión ${String(k.n).padStart(2, "0")} · ${k.title}` : "Sesión por confirmar"; };
export const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
