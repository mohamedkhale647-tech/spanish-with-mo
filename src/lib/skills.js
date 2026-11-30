// Skill model. Every graded answer: right = +8, wrong = -10. Every handed-in recording or text = +8.
// Start at 0, clamp 0..100, replay in date order. Value = result of replaying the student's CURRENT answers.
export const SKILLS = [
  { key: "conversation", label: "Conversación" },
  { key: "reading", label: "Lectura" },
  { key: "listening", label: "Comprensión auditiva" },
  { key: "speaking", label: "Habla" },
  { key: "writing", label: "Escritura" },
  { key: "grammar", label: "Gramática" },
];
const BY_SECTION = {
  "empieza-aqui": "reading", descubre: "reading",
  "taller-de-gramatica": "grammar", "practica-guiada": "grammar", "posibilidades-del-pasado": "grammar", "ticket-de-salida": "grammar",
  "mira-y-escucha": "listening", comunica: "conversation",
};
export function skillOf(sub) {
  if (sub.skill) return sub.skill;
  if (sub.kind === "audio" || sub.kind === "speech") return sub.section_key === "comunica" ? "conversation" : "speaking";
  if (sub.max_score) return BY_SECTION[sub.section_key] || "grammar";
  if (sub.kind === "text") return sub.section_key === "comunica" ? "conversation" : "writing";
  return BY_SECTION[sub.section_key] || "reading";
}
export function computeSkills(subs) {
  const ev = [];
  subs.forEach((s) => {
    if (s.skill === "none") return;
    const k = skillOf(s);
    if (s.max_score) ev.push({ k, d: (s.score || 0) >= s.max_score ? 8 : -10, t: String(s.updated_date || s.created_date || "") });
    else if (s.response || s.audio_uri) ev.push({ k, d: 8, t: String(s.updated_date || s.created_date || "") });
  });
  ev.sort((a, b) => a.t.localeCompare(b.t));
  const out = Object.fromEntries(SKILLS.map((s) => [s.key, { ...s, value: 0, trend: null, events: 0 }]));
  ev.forEach((e) => { const o = out[e.k]; o.value = Math.max(0, Math.min(100, o.value + e.d)); o.trend = e.d > 0 ? "up" : "down"; o.events++; });
  return SKILLS.map((s) => out[s.key]);
}
export const weakest = (skills) => { const a = skills.filter((s) => s.events > 0).sort((x, y) => x.value - y.value); return a.length ? a[0] : null; };

// Level boxes. Each box has 9 sessions (owner, 29 Nov). The student sees only the box he is enrolled in.
export const BOXES = ["A1.1", "A1.2", "A1.3", "A2.1", "A2.2", "A2.3", "B1.1", "B1.2", "B1.3"];
export const SESSIONS_PER_BOX = 9;
export const CEFR = (code) => String(code || "").slice(0, 2);
