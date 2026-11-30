import S04HTML from "./s04-student-material.html?raw"; // pasted by Mo 29 Nov 19:03, stored byte for byte
// Content for the B1.1 Sesión 04 page. ONLY text Mo supplied (WhatsApp 29 Nov 2026, 18:02). Every missing piece is listed in GAPS and shown on the page as pending.
const GUIDE_FIELDS = [
  ["first", "Primera frase que vas a decir", "First sentence to say"],
  ["steps", "Progresión paso a paso", "Step-by-step progression"],
  ["noreply", "Si el estudiante no sabe responder, qué decir", "What to say if the student cannot answer"],
  ["correct", "Si se equivoca, cómo corregir sin avergonzarlo", "How to correct without embarrassing"],
  ["novideo", "Si el vídeo no funciona, qué hacer", "If the video does not work"],
];
const COMMON = { sub: "B1.1", group: "Grupo A", total: 9, videoRule: "No se muestra ningún vídeo hasta verificar que funciona y es real.", completeNote: "La sesión no se cuenta como completada hasta que se termina y se evalúa.", guideFields: GUIDE_FIELDS, transcript: "" };
// Only text Mo supplied. Sesión 03 = ¡Menudo desastre! (Mo, 29 Nov 18:13, corrected). Sesión 04 = Consejos, opiniones y soluciones: nothing else supplied, so everything is Pendiente.
export const SESIONES = {
  3: { ...COMMON, n: 3, scenes: 8, title: "¡Menudo desastre! Entrevista de trabajo", situationTitle: "¡Menudo desastre! Entrevista de trabajo", situationText: "Un chico tenía entrevista...", question: "¿Qué pasó exactamente durante la entrevista?", hasLesson: true,
    gaps: ["Texto completo de la situación (solo se recibió: «Un chico tenía entrevista...»)", "Texto original del audio (no se recibió)", "Lista de vocabulario (la lista sale solo de las palabras del estudiante)", "Texto de las 5 partes de la Guía del profesor (solo los títulos)", "Explicación de la gramática Indefinido vs Imperfecto"] },
  4: { ...COMMON, n: 4, title: "Consejos, opiniones y soluciones", hasLesson: false, html: S04HTML,
    gaps: ["Texto de las 5 partes de la Guía del profesor"] },
};
export const getSesion = (sub, n) => (sub === "B1.1" ? SESIONES[Number(n)] : null);

// Rule-based, client-side check (no AI, no external service). It only spots verb endings, so it is an estimate.
const IRREG_PRET = new Set(["fue", "fueron", "fui", "hizo", "hicieron", "dijo", "dijeron", "tuvo", "tuvieron", "estuvo", "estuvieron", "pudo", "pudieron", "puso", "pusieron", "vino", "vinieron", "quiso", "quisieron", "supo", "supieron", "dio", "vio", "vieron", "trajo", "trajeron", "hubo"]);
const IMPF = new Set(["era", "eran", "eras", "éramos", "iba", "iban", "ibas", "íbamos", "veía", "veían"]);
const NOT_VERB = new Set(["día", "días", "tía", "policía", "energía", "alegría", "compañía", "economía", "mía", "mías", "tenía"].filter((w) => w !== "tenía"));
const PRET_END = /(?:ó|aron|ieron|ió|aste|iste|asteis|isteis)$/; const PRET_E = /^[a-záéíóúñ]{3,}(?:é)$/;
const IMPF_END = /(?:aba|abas|ábamos|aban|ía|ías|íamos|ían)$/;
export function analyze(text) {
  const words = (text.toLowerCase().match(/[\p{L}]+/gu) || []);
  const pret = [], impf = [];
  for (const w of words) {
    if (NOT_VERB.has(w)) continue;
    if (IMPF.has(w) || (IMPF_END.test(w) && w.length >= 4)) { if (!impf.includes(w)) impf.push(w); }
    else if (IRREG_PRET.has(w) || (PRET_END.test(w) && w.length >= 4)) { if (!pret.includes(w)) pret.push(w); }
  }
  const vocab = [...new Set(words.filter((w) => w.length >= 6))].slice(0, 20);
  return { n: words.length, pret, impf, vocab };
}
