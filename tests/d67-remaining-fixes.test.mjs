import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("D67 shell: one menu/brand/theme/account pattern on overview + niveles", () => {
  const pages = read("assets/swm-pages.js");
  assert.match(pages, /class="swm-shell-bar"/);
  assert.match(pages, /class="btn swm-shell-menu" id="burger"/);
  assert.match(pages, /class="swm-shell-brand" href="\/"><img src="\/assets\/logo-mo\.png"/);
  assert.match(pages, /class="swm-theme-slot"/);
  assert.match(pages, /class="swm-shell-account" href="\/login\/">Entrar/);
  const ia = read("assets/swm-ia.js");
  assert.match(ia, /class="swm-shell-menu" id="burger"/);
  assert.match(ia, /class="swm-theme-slot"/);
  assert.match(ia, /class="swm-shell-account" href="\/login\/">Entrar/);
  assert.match(ia, /burger:document\.getElementById\('burger'\)/);
  // Theme owner honours the slot in both insert and retry paths.
  const theme = read("assets/swm-theme.js");
  assert.ok((theme.match(/\.swm-theme-slot/g) || []).length >= 2);
  const ds = read("assets/swm-design-system.css");
  assert.match(ds, /\.swm-shell-bar\{display:flex/);
  assert.match(ds, /\.swm-shell-bar \.swm-shell-menu,/);
});

test("D67 book: all five actions visible, compact labels, full aria names", () => {
  const book = read("assets/swm-book.css");
  assert.match(book, /\.book-top nav\{display:grid;grid-template-columns:repeat\(5/);
  assert.doesNotMatch(book.slice(book.indexOf("D67 · every book action")), /overflow-x:auto/);
  const tpl = read("tools/build-study-book.mjs");
  assert.match(tpl, /aria-current="page" aria-label="Libro de estudio">Libro</);
  assert.match(tpl, /download aria-label="Descargar PDF">PDF</);
  for (let n = 1; n <= 8; n++) {
    const p = `sesiones/b1/b1-1/0${n}/libro/index.html`;
    assert.ok(existsSync(new URL("../" + p, import.meta.url)), p);
    assert.match(read(p), /swm-book\.css\?v=20261231-d67/);
    assert.match(read(p), /aria-label="Libro de estudio">Libro</);
    assert.ok(existsSync(new URL(`../sesiones/b1/b1-1/0${n}/libro/libro.pdf`, import.meta.url)));
  }
});

test("D67 live: compact mode bar + step strip, fundamentals kept", () => {
  const shellJs = read("assets/swm-session-shell.js");
  assert.match(shellJs, /aria-label="Libro de estudio">Libro</);
  assert.match(shellJs, /aria-label="Descargar PDF">PDF</);
  const shellCss = read("assets/swm-session-shell.css");
  assert.match(shellCss, /\.swm-modebar\{display:grid;grid-template-columns:repeat\(4/);
  assert.match(shellCss, /\.swm-modebar-label\{display:none\}/);
  const ds = read("assets/swm-design-system.css");
  assert.match(ds, /pasos \.paso,\.steps-strip \.step-link/);
  assert.match(ds, /flex-wrap:wrap!important;overflow-x:visible!important/);
  // SWM_KEY / persistence untouched by this batch.
  assert.doesNotMatch(shellJs, /swm_b11_s06_dashboard_v1/);
});

test("D67 homepage: density only, all 11 sections still present", () => {
  const home = read("index.html");
  for (const id of ["como", "metodo", "recibes", "muestra", "conversacion",
    "niveles", "curso-b11", "acceso", "reserva", "preguntas"]) {
    assert.ok(home.includes(`id="${id}"`), id);
  }
  const ds = read("assets/swm-design-system.css");
  assert.match(ds, /D67 homepage density only: no section\/content\/message removed/);
  assert.match(ds, /padding-block:28px!important/);
});

test("D67 dark: true-black contrast fixes in each owner", () => {
  const ds = read("assets/swm-design-system.css");
  assert.match(ds, /D67 dark contrast/);
  assert.match(ds, /html\[data-swm-theme="dark"\] body \.teacher-strip \.kicker/);
  assert.match(ds, /html\[data-swm-theme="dark"\] body #conversacion \.num/);
  assert.match(read("assets/swm-book.css"), /D67 dark reading contrast/);
  assert.match(read("assets/swm-session-shell.css"),
    /dark"\] \.swm-modebar a\[aria-current="page"\][\s\S]{0,120}color:#0F2744/);
  assert.match(read("assets/swm-teacher-guard.js"), /a\.home\{color:#E3C565!important\}/);
});

test("D67 cache: changed assets carry d67, teacher shell unchanged", () => {
  for (const p of ["index.html", "niveles/index.html",
    "sesiones/b1/b1-1/06/index.html", "es/clase/b11-s06-quiero-que/index.html"]) {
    assert.match(read(p), /swm-design-system\.css\?v=20261231-d67/, p);
    assert.match(read(p), /swm-theme\.js\?v=20261231-d67/, p);
  }
  assert.match(read("sesiones/b1/b1-1/06/index.html"), /swm-pages\.js\?v=20261231-d67/);
  assert.match(read("niveles/index.html"), /swm-ia\.js\?v=20261231-d67/);
  assert.match(read("app/profesor/index.html"), /swm-teacher-guard\.js\?v=20261231-d67/);
});
