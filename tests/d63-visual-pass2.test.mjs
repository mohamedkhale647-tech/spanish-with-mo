// D63 · Visual Redesign Pass 2 regression guards (owner rejected Pass 1).
// Guards the exact defects seen in owner screenshots: navy slabs,
// clipped brand, gold competing CTAs, scroll-to-bottom, CSS injection
// order defeating the authoritative design system.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

test("D63 design system carries Pass 2 composition, Pass 1 layer replaced", () => {
  const ds = read("assets/swm-design-system.css");
  assert.ok(ds.includes("VISUAL REDESIGN PASS 2"));
  assert.ok(!ds.includes("MOBILE-FIRST STANDARD"), "Pass 1 layer must be replaced, not stacked");
  assert.ok(!ds.includes("header .brand{font-size:0"), "brand name must never be hidden/clipped");
  for (const marker of [".card.hero-card", ".journey a", ".ia-path a", ".auth-card h1",
    ".menu-pasos", ".flujo-clase li", ".swm-footer-pro", ".ia-mobile"]) {
    assert.ok(ds.includes(marker), marker);
  }
});

test("D63 no navy hero slab / teacher kicker left in theme layer", () => {
  const theme = read("assets/swm-theme.css");
  assert.ok(!theme.includes(".card.hero-card{background:#0F2744"));
  assert.ok(!theme.includes(".teacher-strip .kicker{color:#E3C565"));
});

test("D63 login has no navy band; retry/request are not gold CTAs", () => {
  const auth = read("assets/swm-auth.css");
  assert.ok(!auth.includes("linear-gradient(180deg,#0F2744"));
  const ds = read("assets/swm-design-system.css");
  assert.ok(ds.includes(".auth-card #reqGo"));
  assert.ok(ds.includes(".retry-access"));
});

test("D63 lesson goal is a calm callout, not a navy panel", () => {
  const shell = read("assets/swm-session-shell.css");
  assert.ok(!shell.includes("section .meta{background:var(--shell-navy)"));
  assert.ok(shell.includes("section .meta{background:#FBF3DE"));
});

test("D63 no action scrolls the page to the bottom", () => {
  const theme = read("assets/swm-theme.js");
  assert.ok(!theme.includes("scrollTo({top:document.body.scrollHeight"));
  const shell = read("assets/swm-session-shell.js");
  assert.ok(!shell.includes("active.scrollIntoView"));
  assert.ok(shell.includes("strip.scrollLeft"));
});

test("D63 injected CSS never lands after the design system", () => {
  const theme = read("assets/swm-theme.js");
  assert.ok(theme.includes("insertBefore(c,_ds2)"), "ia.css injected before design system");
  assert.ok(theme.includes("insertBefore(l,_ds)"), "site-guards injected before design system");
  assert.ok(theme.includes("swm-ia.css?v=20261230-pass3"));
});

test("D63 reference routes link design system pass3 last", () => {
  for (const p of ["index.html", "login/index.html", "niveles/index.html",
    "sesiones/index.html", "es/clase/b11-s06-quiero-que/index.html"]) {
    const html = read(p);
    assert.ok(html.match(/swm-design-system\.css\?v=20261231-d67/), p);
    const dsAt = html.lastIndexOf("swm-design-system.css");
    assert.ok(html.lastIndexOf('rel="stylesheet"') <= dsAt, p + " DS is last stylesheet");
  }
});
