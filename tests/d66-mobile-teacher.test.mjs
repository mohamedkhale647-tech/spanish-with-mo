import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("D66 live: repaso bar in-flow, legacy pill deduped by mode bar", () => {
  const theme = read("assets/swm-theme.js");
  assert.match(theme, /in-flow at the end of the lesson, never floating/);
  assert.doesNotMatch(theme, /document\.body\.appendChild\(bar\)/);
  assert.match(theme, /mode bar \(En clase \/ Libro de/);
  const shell = read("assets/swm-session-shell.js");
  assert.match(shell, /swm-has-modebar/);
  const ds = read("assets/swm-design-system.css");
  assert.match(ds, /\.swm-repaso-bar\{position:static!important/);
  assert.match(ds, /body\.swm-has-modebar :where\(#botonPdf,#botonLibroFinal\)\{display:none!important\}/);
});

test("D66 contrast: Meta de hoy label dark gold, not pale", () => {
  const ds = read("assets/swm-design-system.css");
  assert.match(ds, /\.meta::before\{color:#6E5410!important\}/);
  assert.doesNotMatch(read("assets/swm-session-shell.css"), /meta::before\{color:#E9D9AE/);
});

test("D66 home: publicNav insertBefore guarded", () => {
  assert.match(read("assets/swm-ia.js"), /entrar\.parentNode===header/);
});

test("D66 book header: one scrollable nav row on phones, 44px targets", () => {
  const book = read("assets/swm-book.css");
  assert.match(book, /D67 · every book action visible/);
  assert.match(book, /a\[href\*="youtube"\][\s\S]{0,120}min-height:44px/);
  for (let n = 1; n <= 8; n++) {
    const p = `sesiones/b1/b1-1/0${n}/libro/index.html`;
    assert.ok(existsSync(new URL("../" + p, import.meta.url)), p);
    assert.match(read(p), /swm-book\.css\?v=20261231-d67/);
  }
});

test("D66 teacher guard: logo, destination, home; still fail-closed", () => {
  const g = read("assets/swm-teacher-guard.js");
  assert.match(g, /logo-mo\.png/);
  assert.match(g, /class="dest"/);
  assert.match(g, /Ir al inicio/);
  assert.match(g, /body\{visibility:hidden!important\}/);
  assert.match(g, /\/api\/me/);
});

test("D66 teacher shell: mobile brand + summary before quick nav", () => {
  assert.match(read("app/teacher-shell.js"), /swm-top-brand/);
  const css = read("app/teacher-shell.css");
  assert.match(css, /\.content:has\(> \.quick\) > \.quick\{order:20/);
  assert.match(css, /\.top #burger\{flex:0 0 auto/);
});

test("D66 student boot timeout shortened; bottom nav padding", () => {
  assert.match(read("panel/index.html"), /\},4500\)/);
  assert.doesNotMatch(read("panel/index.html"), /\},9000\)/);
  assert.match(read("assets/swm-design-system.css"), /padding-bottom:calc\(92px/);
});
