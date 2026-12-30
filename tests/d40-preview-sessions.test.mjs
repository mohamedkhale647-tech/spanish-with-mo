// D40 functional regression: preview worker fetch (executes code, not static).
import test from "node:test";
import assert from "node:assert/strict";
import worker from "../preview/worker.js";
const env = { ASSETS: { fetch: async () => new Response("x", { status: 404 }) } };
test("5 synthetic sessions, one per status, writes honest 403", async () => {
  const r = await worker.fetch(new Request("https://preview.invalid/api/sessions"), env);
  const d = await r.json();
  assert.equal(d.items.length, 5);
  assert.deepEqual(d.items.map(x => x.status).sort(),
    ["cancelled", "done", "live", "postponed", "scheduled"]);
  assert.ok(d.items.every(x => /de prueba/.test(x.topic)));
  const w = await worker.fetch(new Request("https://preview.invalid/api/sessions/101",
    { method: "PATCH", body: JSON.stringify({ status: "done" }) }), env);
  assert.equal(w.status, 403);
  assert.equal((await w.json()).saved, false);
});
