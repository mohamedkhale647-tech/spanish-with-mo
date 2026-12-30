import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

function harness({ fullscreen = "reject" } = {}) {
  const listeners = {};
  const classes = new Set();
  const make = (id) => ({
    id, textContent: "", open: false, attrs: {},
    setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; },
    addEventListener(type, fn) { (listeners[id + ":" + type] ||= []).push(fn); },
    focus() { this.focused = true; },
    querySelector() { return this.summary || null; },
  });
  const present = make("lsPresentar");
  const arabic = make("lsArabe");
  const status = make("lsToolsEstado");
  const panel = make("lsPanel");
  panel.summary = make("summary");
  const details = [{ open: true }, { open: false }];
  const document = {
    body: { classList: {
      toggle(name, force) { const on = force === undefined ? !classes.has(name) : !!force; on ? classes.add(name) : classes.delete(name); return on; },
      contains(name) { return classes.has(name); },
      remove(name) { classes.delete(name); },
    } },
    documentElement: fullscreen === "missing" ? {} : {
      requestFullscreen() {
        if (fullscreen === "reject") return Promise.reject(new Error("denied"));
        document.fullscreenElement = document.documentElement;
        return Promise.resolve();
      },
    },
    fullscreenElement: null,
    activeElement: present,
    getElementById(id) { return { lsPresentar: present, lsArabe: arabic, lsToolsEstado: status, lsPanel: panel }[id]; },
    querySelectorAll() { return details; },
    addEventListener(type, fn) { (listeners["document:" + type] ||= []).push(fn); },
    exitFullscreen() { document.fullscreenElement = null; return Promise.resolve(); },
  };
  const window = { scrollY: 321, scrollTo(x, y) { window.scrolledTo = [x, y]; } };
  vm.runInNewContext(read("assets/swm-lesson-tools.js"), { document, window, console });
  const fire = (key, event = {}) => (listeners[key] || []).forEach((fn) => fn(event));
  return { present, arabic, status, panel, details, document, window, classes, fire };
}

test("D54 Presentar: fullscreen rejection keeps clean screen; Escape restores scroll/focus", async () => {
  const h = harness();
  h.fire("lsPresentar:click");
  await Promise.resolve(); await Promise.resolve();
  assert.equal(h.classes.has("presentando"), true);
  assert.match(h.status.textContent, /Pantalla completa no disponible/);
  h.fire("document:keydown", { key: "Escape" });
  assert.equal(h.classes.has("presentando"), false);
  assert.deepEqual(h.window.scrolledTo, [0, 321]);
  assert.equal(h.present.focused, true);
  assert.equal(h.present.attrs["aria-pressed"], "false");
});

test("D54 Arabic: con-arabe contract and manually opened details preserved", () => {
  const h = harness({ fullscreen: "missing" });
  h.fire("lsArabe:click");
  assert.equal(h.classes.has("ls-arabe-on"), true);
  assert.equal(h.classes.has("con-arabe"), true);
  assert.deepEqual(h.details.map((d) => d.open), [true, true]);
  h.details[0].open = false; // manual choice while global Arabic is on
  h.fire("lsArabe:click");
  assert.equal(h.classes.has("con-arabe"), false);
  assert.deepEqual(h.details.map((d) => d.open), [false, false]);
});

test("D54 vinculación: one lesson-tools owner, in-session Panel, Preview sync", () => {
  for (const worker of ["preview/worker.js", "src/worker.js"]) {
    const s = read(worker);
    assert.match(s, /swm-lesson-tools\.js\?v=20261230-d54/);
    assert.match(s, /Panel · Tu sesión/);
    assert.doesNotMatch(s, /<a href="\/panel\/">Panel<\/a>/);
    assert.doesNotMatch(s, /details\.arabe-video,details\.ar-det/);
  }
  assert.match(read("tools/sync-preview-public.mjs"), /swm-lesson-tools\.js/);
  assert.equal(read("public/assets/swm-lesson-tools.js"), read("assets/swm-lesson-tools.js"));
  const h = harness();
  h.panel.open = true;
  h.fire("lsPanel:toggle");
  assert.equal(h.panel.summary.attrs["aria-expanded"], "true");
});

test("D54 Presentar pending-fullscreen race and video fullscreenchange", async () => {
  const h = harness({ fullscreen: "ok" });
  let resolve;
  h.document.documentElement.requestFullscreen = () => new Promise((r) => { resolve = r; });
  h.fire("lsPresentar:click");
  h.fire("lsPresentar:click"); // Salir before fullscreen resolves
  h.document.fullscreenElement = h.document.documentElement;
  resolve();
  await Promise.resolve(); await Promise.resolve();
  assert.equal(h.classes.has("presentando"), false);
  assert.equal(h.status.textContent, "Saliste de Presentar.");
  assert.equal(h.document.fullscreenElement, null);
});
