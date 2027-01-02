import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(root + p, "utf8");
const consumers = [
  "app/student.js",
  "app/alumnos/index.html",
  "app/tareas/index.html",
  "app/calendario/index.html",
  "app/acceso/index.html",
  "app/rendimiento/index.html",
  "app/profesor/index.html",
  "app/herramientas/index.html",
];

function loadClient(fetchImpl) {
  const context = { window: {}, fetch: fetchImpl, AbortController, setTimeout, clearTimeout, Promise, Error };
  context.window = context;
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(read("assets/swm-api-client.js"), context);
  return context.SWM_API;
}
const user = { getIdToken: async () => "token-test" };
const jsonResponse = (ok, status, json) => ({ ok, status, json: async () => json });

test("request owner sends auth/body and preserves HTTP error contract", async () => {
  let seen;
  const api = loadClient(async (path, init) => {
    seen = { path, init };
    return jsonResponse(false, 403, { ok: false, error: "forbidden" });
  });
  const r = await api.request({ user, method: "POST", path: "/api/students", body: { id: 7 }, jsonContentType: "always" });
  assert.equal(seen.path, "/api/students");
  assert.equal(seen.init.headers.Authorization, "Bearer token-test");
  assert.equal(seen.init.headers["content-type"], "application/json");
  assert.equal(seen.init.body, JSON.stringify({ id: 7 }));
  assert.deepEqual({ ok: r.ok, status: r.status, json: r.json, errorKind: r.errorKind },
    { ok: false, status: 403, json: { ok: false, error: "forbidden" }, errorKind: "" });
});

test("timeout and network are classified, never fake success", async () => {
  const slow = loadClient(async () => new Promise(() => {}));
  const slowUser = { getIdToken: async () => new Promise(() => {}) };
  const timeout = await slow.request({ user: slowUser, path: "/api/me", timeoutMs: 5 });
  assert.equal(timeout.ok, false);
  assert.equal(timeout.errorKind, "timeout");
  assert.equal(timeout.timedOut, true);

  const offline = loadClient(async () => { throw new Error("offline"); });
  const network = await offline.request({ user, path: "/api/me" });
  assert.equal(network.ok, false);
  assert.equal(network.errorKind, "network");

  const noUser = await offline.request({ user: null, path: "/api/me" });
  assert.equal(noUser.errorKind, "no-user");
});

test("body stall after headers is timeout, never fake success", async () => {
  const api = loadClient(async (path, init) => ({
    ok: true,
    status: 200,
    json: () => new Promise((_, reject) => {
      init.signal.addEventListener("abort", () => {
        const error = new Error("aborted");
        error.name = "AbortError";
        reject(error);
      });
    }),
  }));
  const r = await api.request({ user, path: "/api/me", timeoutMs: 5 });
  assert.equal(r.ok, false);
  assert.equal(r.errorKind, "timeout");
});

test("role vinculación: allowed, confirmed-outside and unconfirmed are distinct", async () => {
  const make = (role, ok = true) => loadClient(async () => jsonResponse(ok, ok ? 200 : 401, { role }));
  let seenRole = "";
  assert.equal(await make("assistant").me(user, {
    roles: ["owner", "teacher", "assistant"],
    onRole: (role) => { seenRole = role; },
  }), true);
  assert.equal(seenRole, "assistant");
  assert.equal(await make("assistant").me(user, { roles: ["owner", "teacher"] }), false);
  assert.equal(await make("student").me(user, { roles: ["owner", "teacher", "assistant"] }), false);
  assert.equal(await make("owner", false).me(user), null);
  const broken = loadClient(async () => { throw new Error("offline"); });
  assert.equal(await broken.me(user), null);
});

test("all eight consumers use one owner; copied teacher gates are gone", () => {
  for (const file of consumers) {
    const source = read(file);
    assert.ok(source.includes("swm-api-client.js?v=20270102-nb1"), `${file} loads owner`);
    assert.ok(source.includes("SWM_API"), `${file} uses owner`);
    assert.ok(!source.includes("const swmIsTeacher=async"), `${file} copied gate remains`);
    const pub = read("public/" + file);
    assert.ok(pub.includes("SWM_API"), `public/${file} synced`);
  }
  assert.ok(read("tools/sync-preview-public.mjs").includes("assets/swm-api-client.js"));
  assert.equal(read("public/assets/swm-api-client.js"), read("assets/swm-api-client.js"));
  // Distinct responsibilities stay distinct: audio blob + unauthenticated
  // cookie clear are not forced through the JSON transport.
  assert.ok(read("app/student.js").includes("/audio"));
  assert.ok(read("app/student.js").includes('fetch("/api/access-cookie"'));
});
