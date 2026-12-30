import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

function loadCatalog() {
  const context = { globalThis: {} };
  context.globalThis = context;
  vm.runInNewContext(read("assets/swm-session-catalog.js"), context);
  return context.SWM_B11_SESSIONS;
}

test("D51 catalog preserves the exact published B1.1 sessions", () => {
  const sessions = loadCatalog();
  assert.equal(sessions.length, 8);
  assert.deepEqual(
    JSON.parse(JSON.stringify(sessions.map(({ n, t, slug }) => [n, t, slug]))),
    [
      [1, "Anécdotas", "b11-s01-anecdotas"],
      [2, "Antes y ahora", "b11-s02-antes-y-ahora"],
      [3, "Metas y sueños", "b11-s03-metas-y-suenos"],
      [4, "¿Qué harías tú?", "b11-s04-harias-tu"],
      [5, "Una oportunidad inesperada", "b11-s05-oportunidad"],
      [6, "Quiero que…", "b11-s06-quiero-que"],
      [7, "Te recomiendo que…", "b11-s07-te-recomiendo-que"],
      [8, "Mi evaluación B1.1", "b11-s08-evaluacion"],
    ],
  );
  assert.deepEqual(JSON.parse(JSON.stringify(sessions.map((s) => s.summary))), ["Cuenta una anécdota real en pasado: qué te pasó, en qué orden y cómo terminó. Escucha, gramática, vídeo real y conversación para contarlo con tus palabras.", "Compara tu vida de antes con la de ahora: hábitos, barrio, trabajo y cambios. Habla de cómo era todo y de cómo es hoy.", "Habla de tus metas y sueños: qué quieres conseguir, qué piensas hacer y qué te gustaría lograr en español.", "Situaciones imaginarias y decisiones: qué harías tú, qué aconsejarías y por qué. Condicional para opinar y decidir hablando.", "Una oportunidad llega de repente: aceptarla o no, ventajas, riesgos y tu decisión final, contada y defendida en voz alta.", "Pide, desea y aconseja a otros: quiero que…, te pido que…, es importante que…. El subjuntivo de influencia, paso a paso y hablando.", "Recomienda y aconseja como en la vida real: te recomiendo que…, es mejor que…. Consejos para estudiar, trabajar y vivir en español.", "Cierre del nivel: compruebas todo lo aprendido en B1.1 hablando, escuchando, leyendo y escribiendo, con tu nota y tus próximos pasos."]);
  assert.ok(Object.isFrozen(sessions));
  assert.ok(sessions.every((s) => Object.isFrozen(s)));
});

test("D51 all browser catalog consumers use the single owner", () => {
  const consumers = [
    "app/student.js",
    "assets/swm-pages.js",
    "app/calendario/index.html",
    "app/herramientas/index.html",
    "assets/swm-store.js",
    "assets/swm-activity.js",
  ];
  for (const file of consumers) {
    const source = read(file);
    assert.ok(!source.includes("b11-s01-anecdotas"), `${file} still owns a catalog copy`);
  }
  for (const file of consumers.slice(0, 4)) {
    assert.match(read(file), /swm-session-catalog\.js/, file);
  }
  assert.match(read("assets/swm-store.js"), /window\.SWM_B11_SESSIONS/);
  assert.match(read("assets/swm-activity.js"), /window\.SWM_B11_SESSIONS/);
  assert.match(read("assets/swm-theme.js"), /swm-session-catalog\.js/);
  const previewWorker = read("preview/worker.js");
  assert.ok(previewWorker.indexOf("swm-session-catalog.js") < previewWorker.indexOf("swm-activity.js"));
  assert.match(read("tools/sync-preview-public.mjs"), /assets\/swm-session-catalog\.js/);
});

test("D51 store catalogFor returns copies only for B1.1", () => {
  const context = {
    console,
    URLSearchParams,
    location: { search: "", hash: "", pathname: "/" },
    history: { replaceState() {} },
    addEventListener() {},
  };
  context.window = context;
  context.globalThis = context;
  vm.runInNewContext(read("assets/swm-session-catalog.js"), context);
  vm.runInNewContext(read("assets/swm-store.js"), context);
  const catalog = context.SWMStore.catalogFor("B1.1");
  assert.equal(catalog.length, 8);
  assert.deepEqual(JSON.parse(JSON.stringify(catalog[0])), { n: 1, t: "Anécdotas", slug: "b11-s01-anecdotas" });
  catalog[0].t = "mutated copy";
  assert.equal(context.SWMStore.catalogFor("B1.1")[0].t, "Anécdotas");
  assert.equal(context.SWMStore.catalogFor("A1.1").length, 0);
});
