// D41 functional security regression: executes src/worker.js fetch with
// signed synthetic Firebase JWTs (local RSA key, stubbed JWKS) and a mock
// D1. No real data, no network. Covers previous-session + task submissions.
import test from "node:test";
import assert from "node:assert/strict";

const pair = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true, ["sign", "verify"]);
const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
jwk.kid = "d41-test-key"; jwk.alg = "RS256"; jwk.use = "sig";
globalThis.fetch = async () =>
  new Response(JSON.stringify({ keys: [jwk] }),
    { headers: { "content-type": "application/json" } });

const b64u = (buf) => Buffer.from(buf).toString("base64url");
async function token(email) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: "RS256", kid: "d41-test-key" }));
  const body = b64u(JSON.stringify({
    aud: "spanish-with-mo",
    iss: "https://securetoken.google.com/spanish-with-mo",
    sub: "uid-" + email, email, email_verified: true,
    iat: now - 10, exp: now + 3600,
    firebase: { sign_in_provider: "password" } }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey,
    new TextEncoder().encode(head + "." + body));
  return head + "." + body + "." + b64u(sig);
}

const ROLES = {
  "teacher@test.invalid": { role: "teacher", allowed_groups: "[]", active: 1 },
  "assistant@test.invalid": { role: "assistant", allowed_groups: "[1]", active: 1 },
  "assistant-none@test.invalid": { role: "assistant", allowed_groups: "[]", active: 1 },
  "assistant-bad@test.invalid": { role: "assistant", allowed_groups: "not-json", active: 1 },
  "assistant-weird@test.invalid":
    { role: "assistant", allowed_groups: '["x",-1,1.5,null,"2"]', active: 1 },
};
const SECRET = { 1: "SECRET-GROUP-1", 2: "SECRET-GROUP-2" };

function mockDB() {
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    run: async () => ({ meta: { last_row_id: 1 } }),
    first: async () => {
      if (/FROM staff_roles WHERE email/.test(sql))
        return ROLES[args[0]] ? { email: args[0], ...ROLES[args[0]] } : null;
      if (/FROM students s/.test(sql) && /lower\(s\.email\)/.test(sql))
        return args[0] === "student@test.invalid"
          ? { id: 7, full_name: "Alumno", email: args[0], status: "active",
              group_id: 1, level: "B1.1", group_level: "B1.1", grupo: "G1" }
          : null;
      if (/FROM groups WHERE id=\?/.test(sql))
        return [1, 2].includes(args[0])
          ? { id: args[0], name: "Grupo " + args[0], level: "B1.1" } : null;
      if (/SELECT group_id FROM tasks WHERE id=\?/.test(sql))
        return args[0] === 10 ? { group_id: 1 }
          : args[0] === 20 ? { group_id: 2 } : null;
      return null;
    },
    all: async () => {
      if (/FROM groups WHERE id IN/.test(sql))
        return { results: args.map((id) => ({ id, level: "B1.1" })) };
      if (/FROM students WHERE group_id=\?/.test(sql))
        return { results: [{ id: args[0] * 10, full_name: SECRET[args[0]],
          email: "s@test.invalid", level: "B1.1", status: "active" }] };
      if (/FROM tasks WHERE group_id=\?/.test(sql))
        return { results: [{ id: args[0] * 10, title: SECRET[args[0]] }] };
      if (/FROM task_submissions ts/.test(sql) && /s\.group_id=\?/.test(sql))
        return { results: [{ id: 1, student_id: 10, task_id: 10,
          full_name: SECRET[1] }] };
      if (/FROM task_submissions ts/.test(sql) && /ts\.task_id=\?/.test(sql)) {
        const rows = [
          { id: 1, student_id: 10, task_id: args[0], full_name: SECRET[1] },
          { id: 2, student_id: 20, task_id: args[0], full_name: SECRET[2] }];
        // Simulate real SQL: assistant query carries AND s.group_id=?
        return { results: /AND s\.group_id=\?/.test(sql)
          ? rows.filter((r) => r.full_name === SECRET[args[1]]) : rows };
      }
      return { results: [] };
    },
  });
  return { prepare: (sql) => stmt(sql), batch: async () => [] };
}

const worker = (await import("../src/worker.js")).default;
const env = { DB: mockDB(),
  ASSETS: { fetch: async () => new Response("x", { status: 404 }) } };
async function call(path, email) {
  const headers = email ? { authorization: "Bearer " + await token(email) } : {};
  const r = await worker.fetch(
    new Request("https://site.invalid" + path, { headers }), env);
  return { status: r.status, text: await r.text() };
}
const OWNER = "mohammed.kh01093@gmail.com";
const TEACHER = "teacher@test.invalid";
const ASST = "assistant@test.invalid";

test("previous-session: owner/teacher/assigned assistant allowed", async () => {
  for (const [email, gid] of [[OWNER, 2], [TEACHER, 2], [ASST, 1]]) {
    const r = await call(`/api/groups/${gid}/previous-session`, email);
    assert.equal(r.status, 200, email);
    assert.ok(r.text.includes(SECRET[gid]), email);
  }
});
test("previous-session: cross-group assistant denied, no leak", async () => {
  const r = await call("/api/groups/2/previous-session", ASST);
  assert.equal(r.status, 403);
  assert.ok(!r.text.includes(SECRET[2]) && !r.text.includes("alumnos"));
});
test("previous-session: unauth/student/missing/invalid assignments denied", async () => {
  for (const email of [null, "student@test.invalid",
      "assistant-none@test.invalid", "assistant-bad@test.invalid"]) {
    const r = await call("/api/groups/1/previous-session", email);
    assert.equal(r.status, email ? 403 : 401, String(email));
    assert.ok(!r.text.includes(SECRET[1]), String(email));
  }
  // weird assignment ["x",-1,1.5,null,"2"] parses to [2] only: group 1 denied
  const w = await call("/api/groups/1/previous-session",
    "assistant-weird@test.invalid");
  assert.equal(w.status, 403);
  assert.ok(!w.text.includes(SECRET[1]));
});
test("previous-session: nonexistent group, assistant 403 = cross 403, owner 404", async () => {
  const a = await call("/api/groups/999/previous-session", ASST);
  const b = await call("/api/groups/2/previous-session", ASST);
  assert.equal(a.status, 403); assert.equal(a.text, b.text);
  assert.equal((await call("/api/groups/999/previous-session", OWNER)).status, 404);
});
test("task submissions: owner/teacher allowed, assistant own group filtered", async () => {
  for (const email of [OWNER, TEACHER]) {
    const r = await call("/api/tasks/20/submissions", email);
    assert.equal(r.status, 200, email);
  }
  const r = await call("/api/tasks/10/submissions", ASST);
  assert.equal(r.status, 200);
  assert.ok(r.text.includes(SECRET[1]));
  assert.ok(!r.text.includes(SECRET[2]), "nested cross-group student leaked");
});
test("task submissions: cross/nonexistent assistant identical 403, no oracle", async () => {
  const cross = await call("/api/tasks/20/submissions", ASST);
  const ghost = await call("/api/tasks/999/submissions", ASST);
  assert.equal(cross.status, 403); assert.equal(ghost.status, 403);
  assert.equal(cross.text, ghost.text);
  assert.ok(!cross.text.includes(SECRET[2]));
  assert.equal((await call("/api/tasks/999/submissions", OWNER)).status, 404);
});
test("task submissions: unauth/student/no-group assistant denied", async () => {
  for (const email of [null, "student@test.invalid",
      "assistant-none@test.invalid", "assistant-bad@test.invalid"]) {
    const r = await call("/api/tasks/10/submissions", email);
    assert.equal(r.status, email ? 403 : 401, String(email));
    assert.ok(!r.text.includes(SECRET[1]), String(email));
  }
});
