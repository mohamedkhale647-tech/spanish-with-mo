// D60 student lesson slice: cache bump, Sistema theme, Arabic behind
// بالعربي without flipping the Spanish lesson, S08 Arabic helps kept
// while answer keys are stripped, aria-live choice feedback, >=44px
// touch targets, mobile Anterior/Siguiente bar, duplicate title head.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import worker from "../preview/worker.js";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const count = (s, re) => (s.match(re) || []).length;

test("D60 cache: design-system import bumped d49 -> d60, public copies in sync", () => {
  for (const f of ["assets/swm-theme.css", "assets/swm-type.css"]) {
    assert.ok(read(f).startsWith('@import url("/assets/swm-design-system.css?v=20270102-d801");'), f);
    assert.ok(!read(f).includes("swm-design-system.css?v=20261230-d49"), f);
  }
  for (const f of ["assets/swm-design-system.css", "assets/swm-theme.css", "assets/swm-type.css", "assets/swm-lesson-tools.js"])
    assert.equal(read("public/" + f), read(f), "public sync " + f);
});

test("D60 S08 student: all 111 Arabic helps preserved, keys/models/retro stripped", async () => {
  const src = read("es/clase/b11-s08-evaluacion/index.html");
  assert.equal(count(src, /class="resp ar-det"/g), 111, "source Arabic helps");
  const env = { ASSETS: { fetch: async () => new Response(src, { status: 200, headers: { "content-type": "text/html" } }) } };
  const sections = ["01-escucha", "02-gramatica", "03-video", "04-vocabulario", "05-conversacion", "06-practica", "07-cierre"];
  let helps = 0;
  for (const slug of sections) {
    const r = await worker.fetch(new Request(`https://preview.invalid/sesiones/b1/b1-1/08/${slug}/`), env);
    assert.equal(r.status, 200, slug);
    const html = await r.text();
    helps += count(html, /class="resp ar-det"/g);
    assert.equal(count(html, /\sdata-(?:ok|opcion)=/g), 0, slug + " no answer keys");
    assert.equal(count(html, /class="retro"/g), 0, slug + " no retro key text");
    assert.ok(!html.includes("Ver respuesta esperada"), slug + " no expected-answer models");
    assert.ok(!html.includes("swm-ar-det-"), slug + " no placeholder leak");
  }
  assert.equal(helps, 111, "every بالعربي help survives stripping");
  // Same strip function in both workers (src edited only there).
  const strip = (s) => s.slice(s.indexOf("function stripAssessmentAnswers"), s.indexOf("async function lessonPage"));
  assert.equal(strip(read("src/worker.js")), strip(read("preview/worker.js")));
});

function harness({ pref = "system", osDark = true, path = "/sesiones/b1/b1-1/01/01-escucha/" } = {}) {
  const listeners = {};
  const classes = new Set();
  const store = { swm_theme: pref, swm_lang: "ar" };
  const make = (id) => ({
    id, textContent: "", open: false, attrs: {}, hidden: false,
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return this.attrs[k]; },
    addEventListener(type, fn) { (listeners[id + ":" + type] ||= []).push(fn); },
    focus() {}, querySelector() { return null; },
    cloneNode() { const c = make(id); c.parentNode = this.parentNode; return c; },
  });
  const els = {};
  for (const id of ["lsPresentar", "lsArabe", "lsToolsEstado", "lsPanel", "lsTheme"]) els[id] = make(id);
  els.lsPanel.summary = make("summary");
  els.lsPanel.querySelector = () => els.lsPanel.summary;
  els.lsTheme.parentNode = { replaceChild(fresh) { els.lsTheme = fresh; } };
  const pasoHead = make("pasoHead");
  pasoHead.querySelector = () => ({ textContent: "15 min" });
  const h1 = make("h1");
  h1.appendChild = (c) => { h1.child = c; };
  const arabicBlock = make("ar");
  const retro = make("retro");
  const document = {
    body: { classList: {
      add: (c) => classes.add(c),
      toggle(name, force) { const on = force === undefined ? !classes.has(name) : !!force; on ? classes.add(name) : classes.delete(name); return on; },
      contains: (name) => classes.has(name),
      remove: (name) => classes.delete(name),
    } },
    documentElement: { lang: "ar", dir: "rtl", attrs: {},
      setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; } },
    getElementById: (id) => els[id],
    querySelector: (s) => s.includes("paso-head") ? pasoHead : s.includes(".ls-minutes") ? null : s.includes("h1") ? h1 : null,
    querySelectorAll: (s) => s.includes("ar-det") ? [arabicBlock] : s === ".retro" ? [retro] : [],
    createElement: () => make("span"),
    addEventListener(type, fn) { (listeners["document:" + type] ||= []).push(fn); },
  };
  const mq = { matches: osDark, addEventListener() {} };
  const window = { scrollY: 0, scrollTo() {}, matchMedia: () => mq };
  const localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  vm.runInNewContext(read("assets/swm-lesson-tools.js"),
    { document, window, localStorage, location: { pathname: path }, console, setTimeout: (fn) => fn() });
  const fire = (key, event = {}) => (listeners[key] || []).forEach((fn) => fn(event));
  return { els, classes, document, store, pasoHead, h1, arabicBlock, retro, fire, listeners };
}

test("D60 lesson-tools: activation class, Spanish LTR, Arabic block RTL, Sistema dark", () => {
  const h = harness();
  assert.equal(h.classes.has("swm-libro-final"), true, "dead session-shell layer activated");
  assert.equal(h.document.documentElement.lang, "es");
  assert.equal(h.document.documentElement.dir, "ltr");
  assert.equal(h.arabicBlock.attrs.lang, "ar");
  assert.equal(h.arabicBlock.attrs.dir, "rtl");
  assert.equal(h.document.documentElement.attrs["data-swm-theme"], "dark", "Sistema + OS dark resolves dark");
  assert.equal(h.document.documentElement.attrs["data-swm-theme-pref"], "system");
  assert.match(h.els.lsTheme.textContent, /Sistema/);
  h.fire("lsTheme:click");
  assert.equal(h.store.swm_theme, "light", "cycle Sistema -> Día, persisted");
  assert.equal(h.document.documentElement.attrs["data-swm-theme"], "light");
  // Duplicate title head hidden, existing minutes moved onto shell h1.
  assert.equal(h.pasoHead.hidden, true);
  assert.match(h.h1.child.textContent, /15 min/);
  assert.equal(h.retro.attrs["aria-live"], "polite");
});

test("D60 choice feedback announced; S08 only marks, never reveals correctness", () => {
  const opcion = (cls) => ({
    attrs: {}, classList: { contains: (c) => c === cls },
    setAttribute(k, v) { this.attrs[k] = v; },
    closest: (s) => s === ".opcion" ? opcionSelf : s === ".opciones" ? { querySelectorAll: () => [opcionSelf] }
      : { querySelector: () => ({ textContent: "Había empezado antes." }) },
  });
  let opcionSelf = opcion("bien");
  const h = harness();
  h.fire("document:click", { target: opcionSelf });
  assert.equal(opcionSelf.attrs["aria-pressed"], "true");
  assert.match(h.els.lsToolsEstado.textContent, /✓ Correcto\. Había empezado antes\./);
  opcionSelf = opcion("mal");
  h.fire("document:click", { target: opcionSelf });
  assert.match(h.els.lsToolsEstado.textContent, /✗ No es esa\./);
  const s08 = harness({ path: "/sesiones/b1/b1-1/08/02-gramatica/" });
  opcionSelf = opcion("mal");
  s08.fire("document:click", { target: opcionSelf });
  assert.equal(s08.els.lsToolsEstado.textContent, "Respuesta marcada.");
});

test("D60 CSS: touch >=44, dark feedback colours kept, mobile bottom nav", () => {
  const css = read("assets/swm-design-system.css");
  assert.match(css, /\.ls-wrap :where\(button,summary,\.opcion[^)]*\)\{min-height:44px\}/);
  assert.match(css, /\.ls-wrap \.opcion\{min-height:48px\}/);
  assert.match(css, /html\[data-swm-theme="dark"\] body \.ls-wrap \.opcion\.bien\{background:#123524!important/);
  assert.match(css, /html\[data-swm-theme="dark"\] body \.ls-wrap \.opcion\.mal\{background:#3A1512!important/);
  assert.match(css, /\.opcion\.bien::after\{content:" ✓"/);
  assert.match(css, /@media\(max-width:640px\)\{[^}]*\.ls-nav\{position:fixed;left:0;right:0;bottom:0/);
  assert.match(css, /\.ls-nav a\{flex:1 1 0;min-height:52px/);
  assert.match(css, /body\.presentando \.ls-nav\{display:none!important\}/);
  assert.match(css, /\.ls-wrap :where\(details\.ar-det[^)]*\)\{direction:rtl/);
});
