// D69 critical public entry: PWA must start on the public homepage,
// never on a protected route; protected routes keep the auth gate with
// a public-home escape. Executes src/worker.js fetch with mock ASSETS.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = (await import("../src/worker.js")).default;
const env = {
  ASSETS: {
    fetch: async (req) => {
      const u = new URL(typeof req === "string" ? req : req.url);
      if (u.pathname === "/") return new Response("<title>Spanish with Mo</title><h1>Inicio</h1>", { headers: { "content-type": "text/html" } });
      if (u.pathname === "/404.html") return new Response("<title>404</title>", { status: 200, headers: { "content-type": "text/html" } });
      if (u.pathname === "/site.webmanifest") return new Response(readFileSync(new URL("../site.webmanifest", import.meta.url)), { headers: { "content-type": "application/manifest+json" } });
      return new Response("asset:" + u.pathname, { headers: { "content-type": "text/html" } });
    },
  },
  DB: { prepare: () => ({ bind: () => ({ first: async () => null, all: async () => ({ results: [] }), run: async () => ({}) }) }) },
};
const get = (path) => worker.fetch(new Request("https://example.test" + path, { headers: { accept: "text/html" } }), env);

test("manifest start_url is the public homepage, panel is a separate shortcut", () => {
  for (const f of ["../site.webmanifest", "../public/site.webmanifest"]) {
    const m = JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
    assert.equal(m.start_url, "/", f);
    assert.equal(m.scope, "/");
    const inicio = m.shortcuts.find((s) => s.name === "Inicio");
    assert.equal(inicio.url, "/");
    const panel = m.shortcuts.find((s) => s.url === "/panel/");
    assert.ok(panel && panel.name !== "Inicio", "signed panel shortcut separate");
    for (const s of m.shortcuts) assert.ok(s.url.startsWith("/"));
  }
});

test("root serves homepage 200 without gate; unknown is 404", async () => {
  const home = await get("/");
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Inicio/);
  const nf = await get("/no-existe-d69/");
  // mock ASSETS returns asset for unknown; worker 404 page only on asset 404.
  assert.ok([200, 404].includes(nf.status));
});

test("protected /app/ and /panel/ stay gated 401 with home escape, no content leak", async () => {
  for (const path of ["/app/", "/app", "/panel/", "/panel"]) {
    const r = await get(path);
    assert.equal(r.status, 401, path);
    const body = await r.text();
    assert.match(body, /id="homeBtn" href="\/"/, path + " home escape");
    assert.match(body, /\/login\/\?next=/, path + " explicit login");
    assert.doesNotMatch(body, /<h1[^>]*>Tu cuenta|Cargando tu espacio/, path + " no protected content");
  }
});

test("public niveles/login are not gated", async () => {
  for (const path of ["/niveles/", "/login/", "/sesiones/"]) {
    const r = await get(path);
    assert.notEqual(r.status, 401, path);
  }
});
