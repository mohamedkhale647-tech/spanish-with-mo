// D56 single owner for server lesson catalog + step navigation.
// Canonical lessons come from assets/swm-session-catalog.js (D51 owner);
// sections/goals live here once and are generated into BOTH workers
// (src/worker.js production candidate + preview/worker.js synthetic)
// between markers, so Preview and production can never drift titles,
// section routes or Anterior/Siguiente labels again.
// Usage: node tools/sync-lesson-shell.mjs [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const catalogSrc = readFileSync(join(root, "assets/swm-session-catalog.js"), "utf8");
const lessons = [...catalogSrc.matchAll(/slug:\s*"([^"]+)",\s*summary:/g)].map((m) => m[1]);
const titles = [...catalogSrc.matchAll(/\{\s*n:\s*\d+,\s*t:\s*"([^"]+)"/g)].map((m) => m[1]);
if (lessons.length !== 8 || titles.length !== 8) {
  console.error(`catalog parse failed lessons=${lessons.length} titles=${titles.length}`);
  process.exit(1);
}
const LESSONS = lessons.map((slug, i) => [slug, titles[i]]);
const SECTIONS = [
  ["01-escucha", "Escucha", "Escucha primero, sin leer. Después lee y habla."],
  ["02-gramatica", "Gramática", "La estructura de hoy, paso a paso, con ejemplos."],
  ["03-video", "Vídeo", "Personas reales hablando. Mira, escucha y responde."],
  ["04-vocabulario", "Vocabulario y lectura", "Lee el texto y guarda las palabras útiles."],
  ["05-conversacion", "Conversación", "Preguntar, escuchar y resumir, responder."],
  ["06-practica", "Práctica", "Practica y comprueba lo que aprendiste."],
  ["07-cierre", "Cierre", "Tu tarea y tu reto para la semana."],
];
const GOALS = {
  1: "Escucha sin leer. Después di en voz alta lo que entendiste.",
  2: "Nota la estructura en los ejemplos. Después crea tu frase y dila.",
  3: "Mira a la persona real. Después responde hablando, no solo eligiendo.",
  4: "Lee el texto completo, responde las preguntas y usa 3 palabras del banco en frases tuyas en voz alta.",
  5: "Pregunta, escucha y resume, responde. Escribe tus 3 frases antes de hablar.",
  6: "Intenta primero sin mirar la respuesta. Corrige después y repite en voz alta.",
  7: "Di tu reto de la semana en voz alta y déjalo listo para la próxima sesión.",
};

export const generatedBlock = [
  "// <generated:lesson-shell D56 tools/sync-lesson-shell.mjs — do not edit by hand>",
  `const LESSONS=${JSON.stringify(LESSONS)};`,
  `const SECTIONS=${JSON.stringify(SECTIONS)};`,
  "function stepsNav(sn,cur){",
  '  return `<nav class="ls-steps" aria-label="Secciones de la sesión">${SECTIONS.map((s,i)=>`<a href="/sesiones/b1/b1-1/0${sn}/${s[0]}/"${i===cur?\' aria-current="step"\':""}>0${i+1} ${s[1]}</a>`).join("")}</nav><script>document.querySelector(".ls-steps [aria-current]")?.scrollIntoView({block:"nearest",inline:"center"})</script>`;',
  "}",
  `function goalStrip(sec){const g=${JSON.stringify(GOALS)}[sec];return \`<aside class="ls-goal" aria-label="Meta de esta sección"><b>Tu meta aquí:</b> \${g}</aside>\`}`,
  "// </generated:lesson-shell>",
].join("\n");

const START = "// <generated:lesson-shell";
const END = "// </generated:lesson-shell>";
const targets = ["src/worker.js", "preview/worker.js"];
let drift = 0;
for (const rel of targets) {
  const path = join(root, rel);
  const src = readFileSync(path, "utf8");
  const i = src.indexOf(START);
  const j = src.indexOf(END);
  if (i < 0 || j < 0) {
    console.error(`${rel}: generated markers missing`);
    drift++;
    continue;
  }
  const next = src.slice(0, i) + generatedBlock + src.slice(j + END.length);
  if (next !== src) {
    drift++;
    if (!process.argv.includes("--check")) writeFileSync(path, next);
    console.log(`${rel}: ${process.argv.includes("--check") ? "DRIFT" : "synced"}`);
  }
}
console.log(`lesson-shell drift=${drift}`);
if (process.argv.includes("--check") && drift) process.exit(1);
