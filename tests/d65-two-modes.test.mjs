/* Pass 4 · Two distinct learning modes (D65).
   Guards: mode entry on overview, live mode bar + focus strips +
   conversation method, study book generated for all 8 B1.1 sessions with
   no answer/teacher leakage, print-ready PDF fallback, B1.1 gate for libro
   routes in the production worker candidate. Local only. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("D65 overview offers En clase vs Libro de estudio, no auto-redirect", () => {
  const pages = read("assets/swm-pages.js");
  assert.match(pages, /swm-mode-live/);
  assert.match(pages, /swm-mode-book/);
  assert.match(pages, /\/libro\/libro\.pdf/);
  assert.doesNotMatch(pages, /location\.replace\("\/es\/clase\/"\+s\[2\]/);
});

test("D65 live mode: mode bar, 7 focus strips, exact conversation method + timers", () => {
  const shell = read("assets/swm-session-shell.js");
  assert.match(shell, /swm-modebar/);
  assert.match(shell, /aria-current="page"'\) \+ '>En clase/); // D67 conditional single current
  assert.match(shell, /Libro de estudio/);
  assert.match(shell, /swm-live-focus/);
  assert.match(shell, /Tu profesor espera/);
  assert.match(shell, /dos turnos de 2 minutos/);
  assert.match(shell, /corrección[\s\S]{0,40}después del turno, nunca dentro/i);
  assert.match(shell, /data-cuenta="30"/);
  assert.match(shell, /data-cuenta="120"/);
  assert.match(shell, /data-cuenta="60"/);
  const css = read("assets/swm-session-shell.css");
  assert.match(css, /\.swm-modebar/);
  assert.match(css, /\.swm-live-focus/);
  // Pass 4 fix: mode bar anchors under the step strip in every session,
  // never buried below the hero at main.firstChild (S01-S05/S07/S08).
  assert.match(shell, /querySelector\("\.stepbar,\.menu-pasos"\)/);
  assert.match(shell, /strip\.parentNode\.insertBefore\(bar, strip\.nextSibling\)/);
});

test("D65 study book exists for all 8 sessions, typeset, no leakage", () => {
  for (let n = 1; n <= 8; n += 1) {
    const nn = String(n).padStart(2, "0");
    const html = read(`sesiones/b1/b1-1/${nn}/libro/index.html`);
    const chapters = html.replace(/data:image[^"']+/g, "DATA");
    assert.match(html, /Libro de estudio/, nn);
    assert.match(html, /Índice/, nn);
    assert.equal((html.match(/class="book-chapter"/g) || []).length, 7, nn + " chapters");
    assert.match(html, /Repaso y recuperación/, nn);
    assert.match(html, /© 2026 Spanish with Mo/, nn);
    assert.doesNotMatch(chapters, /Guía de Mohamed|data-ok|data-opcion|ziteboard/i, nn + " teacher/key leak");
    assert.doesNotMatch(chapters, /class="[^"]*\bretro\b/, nn + " feedback leak");
    assert.doesNotMatch(chapters, /Foto:\s*Pexels(?!\s*·)/, nn + " uncredited photo");
    // The only "Ver respuesta esperada" allowed is the how-to-use note.
    assert.ok((chapters.match(/Ver respuesta esperada/g) || []).length <= 1, nn + " answer labels");
    // Pass 4 fix: no fused labels («CIENCIAVida real», «0/16Tu habla») in
    // visible text; inline labels separated only by live flex gap must
    // carry a real space in the book.
    const visible = chapters
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<\/?(p|div|section|article|li|h[1-6]|tr|td|th|figure|figcaption|aside|ol|ul|table)(\s[^>]*)?>/gi, "\n")
      .replace(/<[^>]+>/g, "");
    assert.doesNotMatch(visible, /\b[A-ZÁÉÍÓÚÑ]{3,}[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+|\d\/\d+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+/, nn + " fused label");
    // Production candidate: A4 PDF binaries cannot travel through the
    // UTF-8-only GitHub connector; the gated libro.pdf route must fall
    // back to the print-ready book instead of 404 (worker test below),
    // and ?print=1 must open the print dialog. Real PDFs exist locally
    // (41-62pp) and are declared, never claimed live without the asset.
    assert.match(html, /print.*===.*"1"[\s\S]{0,120}window\.print/, nn + " print fallback");
  }
});

test("D65 book CSS is a print book system, not session chrome", () => {
  const css = read("assets/swm-book.css");
  assert.match(css, /@page\{size:A4/);
  assert.match(css, /@media print/);
  assert.match(css, /\.book-top[^{]*\{[^}]*display:none/);
  assert.match(css, /break-before:page/);
  assert.match(css, /\.book-ar/);
  assert.match(css, /--book-navy:#0E3A6E/);
});

test("D65 worker candidate gates libro + libro.pdf as B1.1 and links modes", () => {
  const worker = read("src/worker.js");
  assert.match(worker, /libro\(\?:\\\/libro\\\.pdf\)/);
  assert.match(worker, /En clase \+ Libro candidate/);
  assert.match(worker, /env\.ASSETS\.fetch\(request\)/);
  assert.match(worker, /Libro de estudio · repasar después de clase/);
  assert.doesNotMatch(worker, /Descargar material de la sesión/);
  // PDF fallback lives behind the same B1.1 authorization in protectedAsset.
  assert.match(worker, /\?print=1/);
});

test("D65 extractor is the single book owner, strips answers before typesetting", () => {
  const tool = read("tools/build-study-book.mjs");
  assert.match(tool, /ANSWER_SUMMARY/);
  assert.match(tool, /ar-det/);
  assert.match(tool, /LEAK_PATTERNS/);
  assert.match(tool, /displayHeaderFooter/);
});
