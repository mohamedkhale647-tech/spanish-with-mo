import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const root = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(root + p, "utf8");
const require = createRequire(import.meta.url);
const material = require("../assets/swm-session-material.js");

test("D49B learning flow is 7 steps and exactly 120 minutes", () => {
  assert.deepEqual(material.SECTION_MINUTES, [15, 30, 15, 20, 25, 10, 5]);
  assert.equal(material.SECTION_MINUTES.reduce((a, b) => a + b, 0), 120);
  for (const worker of ["preview/worker.js", "src/worker.js"]) {
    const s = read(worker);
    assert.match(s, /ls-flow/);
    assert.match(s, /Descargar material de la sesión/);
    assert.match(s, /swm-session-material\.js\?v=20261230-d49b/);
    assert.match(s, /aria-live="polite"/);
  }
  const home = read("index.html");
  for (const t of ["Escucha 15", "Gramática 30", "Vocabulario y lectura 20", "Conversación 25", "Práctica 10", "Cierre 5"])
    assert.ok(home.includes(t), t); // D75 dedup: minutes in #metodo intro
  assert.match(home, /Siete pasos en 120 minutos/);
});

test("D49B PDF extraction excludes answers, teacher notes, controls and Arabic", () => {
  const html = `
    <section id="s1"><h2>Escucha</h2><p>¿Qué pasó ayer en la estación?</p>
      <button>Ver respuesta esperada</button>
      <details class="resp"><p>RESPUESTA-SECRETA</p></details>
      <div class="pv-respuesta">CLAVE-SECRETA</div>
      <div data-teacher="1">NOTA-PROFESOR</div>
      <p lang="ar">نص عربي</p>
      <figure><figcaption>Habla tú Foto: Ana Ejemplo · Pexels</figcaption></figure>
    </section>
    <section id="s4"><h2>Lectura</h2><p>Quiero que vengas mañana.</p>
      <table><tr><th>Palabra</th><td>la estación</td></tr></table>
    </section>`;
  const blocks = material.blocksFromHtml(html, "Sesión 6 · Quiero que…");
  const text = blocks.map(b => b.text).join("\n");
  assert.match(text, /¿Qué pasó ayer en la estación\?/);
  assert.match(text, /Quiero que vengas mañana/);
  assert.match(text, /Foto: Ana Ejemplo · Pexels/);
  assert.doesNotMatch(text, /RESPUESTA-SECRETA|CLAVE-SECRETA|NOTA-PROFESOR|نص عربي/);
  assert.match(text, /01 · Escucha · 15 min/);
  assert.match(text, /04 · Vocabulario y lectura · 20 min/);
});

test("D49B builds a real multi-page A4 PDF with accents and page numbers", () => {
  const blocks = material.blocksFromHtml(
    `<section id="s2"><h2>Gramática</h2>${Array.from({ length: 90 }, (_, i) => `<p>Frase ${i + 1}: quiero que vengas mañana a la estación, por favor.</p>`).join("")}</section>`,
    "Sesión 6 · Quiero que…"
  );
  const bytes = material.buildPdfBytes(blocks, "Sesión 6 · Quiero que…");
  const pdf = Buffer.from(bytes).toString("latin1");
  assert.ok(bytes.length > 3000);
  assert.ok(pdf.startsWith("%PDF-1.4"));
  assert.match(pdf, /\/MediaBox \[0 0 595 842\]/);
  assert.match(pdf, /\/Count [2-9]/);
  assert.match(pdf, /Pagina 1 de [2-9]/);
  assert.ok(pdf.includes("Quiero que"));
  assert.ok(pdf.includes("mañana") || pdf.includes("ma\xf1ana"));
  assert.match(pdf, /%%EOF$/);
});

test("D49B textbook layer and Preview sync preserve canonical identity", () => {
  const css = read("assets/swm-design-system.css");
  assert.match(css, /D49B · textbook \+ learning-flow/);
  assert.match(css, /max-width:74ch/);
  assert.match(css, /\.hl-vocab/);
  assert.match(css, /@media print/);
  assert.ok(!css.includes("#55A6CF"));
  assert.equal(read("public/assets/swm-session-material.js"), read("assets/swm-session-material.js"));
  assert.equal(read("public/assets/swm-design-system.css"), css);
  assert.ok(read("tools/sync-preview-public.mjs").includes('"assets/swm-session-material.js"'));
});
