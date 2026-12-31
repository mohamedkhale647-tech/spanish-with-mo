// D64 · Pass 3 core learning experience guards (owner: internal
// learning NOT satisfactory; external ~60% only). Guards the exact
// defects found rendered: all 7 lesson sections stacked into one
// ~79k px page, direct section link landing mid-page, blank student
// panel when the auth module fails to load, gold competing next CTA,
// session overview without the 7-step journey.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

test("D64 lesson sections never stack: non-active hidden at source", () => {
  const theme = read("assets/swm-theme.css");
  assert.ok(!theme.includes(":where(#s2,#s3,#s4,#s5,#s6,#s7){display:block}"),
    "stacking rule removed from swm-theme.css");
  assert.ok(theme.includes(".paso-seccion:not(.activa){display:none!important}"));
});

test("D64 design system carries Pass 3 learning composition", () => {
  const ds = read("assets/swm-design-system.css");
  assert.ok(ds.includes("PASS 3 — CORE LEARNING EXPERIENCE"));
  for (const marker of [".swm-journey", "--swm-read:44rem", "#bloqueLectura",
    ".swm-boot", ".ls-flow", ".home-hero", "details:where(.arabe,.ar-det"]) {
    assert.ok(ds.includes(marker), marker);
  }
  assert.ok(ds.includes("VISUAL REDESIGN PASS 2"), "Pass 2 preserved, not discarded");
});

test("D64 session overview shows breadcrumb, objective, 7-step journey, sequence", () => {
  const pages = read("assets/swm-pages.js");
  assert.ok(pages.includes('class="swm-journey"'));
  assert.ok(pages.includes("Tu ruta de hoy · 7 pasos en 120 minutos"));
  assert.ok(pages.includes('class="swm-crumb"'));
  assert.ok(pages.includes('class="swm-seq"'));
  for (const min of ["15", "30", "20", "25", "10", "5"]) assert.ok(pages.includes(min), min);
  assert.ok(pages.includes("Pregunta, escucha y resume, responde"),
    "conversation method purpose line reused, not invented");
});

test("D64 direct section link and Anterior/Siguiente land at top", () => {
  const shell = read("assets/swm-session-shell.js");
  assert.ok(shell.includes("topForSectionHash"));
  assert.ok(shell.includes("Ruta de la sesión"), "return to session overview");
  assert.ok(!shell.includes("cur.el.scrollIntoView"), "no mid-page section scroll");
  const s06 = read("es/clase/b11-s06-quiero-que/index.html");
  assert.ok(!s06.includes('sec.scrollIntoView({behavior:"instant"'));
});

test("D64 student shells never render blank: boot + honest error state", () => {
  for (const p of ["panel/index.html", "aprendizaje/index.html", "mis-tareas/index.html",
    "progreso/index.html", "repaso/index.html", "calendario/index.html",
    "notificaciones/index.html", "perfil/index.html"]) {
    const html = read(p);
    assert.ok(html.includes('id="swmBoot"'), p);
    assert.ok(html.includes("No se pudo cargar esta página"), p);
    assert.ok(html.includes("Reintentar"), p);
  }
});

test("D64 lesson next action is navy, not a competing gold CTA", () => {
  const shell = read("assets/swm-session-shell.css");
  assert.ok(!shell.includes(".swm-lesson-next{background:#C99A2E"));
  assert.ok(shell.includes(".swm-lesson-next{background:#0F2744"));
});

test("D64 reference routes link design system pass3 last", () => {
  for (const p of ["index.html", "sesiones/index.html", "panel/index.html",
    "es/clase/b11-s06-quiero-que/index.html", "app/profesor/index.html"]) {
    const html = read(p);
    assert.ok(html.match(/swm-design-system\.css\?v=20261231-d67/), p);
    const dsAt = html.lastIndexOf("swm-design-system.css");
    assert.ok(html.lastIndexOf('rel="stylesheet"') <= dsAt, p + " DS is last stylesheet");
  }
});
