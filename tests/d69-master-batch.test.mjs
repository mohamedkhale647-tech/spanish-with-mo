// D69 master batch regression: executes src/worker.js fetch with signed
// synthetic JWTs + mock D1. Covers my-notifications unread (was 500),
// messaging kill switch, assistant scoping, /api/me proven-email gating.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pair = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true, ["sign", "verify"]);
const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
jwk.kid = "d69-test-key"; jwk.alg = "RS256"; jwk.use = "sig";
globalThis.fetch = async () =>
  new Response(JSON.stringify({ keys: [jwk] }),
    { headers: { "content-type": "application/json" } });
const b64u = (buf) => Buffer.from(buf).toString("base64url");
async function token(email, extra = {}) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: "RS256", kid: "d69-test-key" }));
  const body = b64u(JSON.stringify({
    aud: "spanish-with-mo",
    iss: "https://securetoken.google.com/spanish-with-mo",
    sub: "uid-" + email, email, email_verified: true,
    iat: now - 10, exp: now + 3600,
    firebase: { sign_in_provider: "password" }, ...extra }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey,
    new TextEncoder().encode(head + "." + body));
  return head + "." + body + "." + b64u(sig);
}
const ROLES = {
  "assistant@test.invalid": { role: "assistant", allowed_groups: "[1]", active: 1 },
};
function mockDB() {
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    run: async () => ({ meta: { last_row_id: 1, changes: 1 } }),
    first: async () => {
      if (/FROM staff_roles WHERE email/.test(sql))
        return ROLES[args[0]] ? { email: args[0], ...ROLES[args[0]] } : null;
      if (/FROM students s/.test(sql) && /lower\(s\.email\)/.test(sql))
        return args[0] === "student@test.invalid"
          ? { id: 7, full_name: "Alumno", email: args[0], status: "active",
              group_id: 1, level: "B1.1", group_level: "B1.1", grupo: "G1" }
          : null;
      if (/COUNT\(\*\) AS n FROM student_notifications/.test(sql))
        return { n: 3 };
      if (/FROM user_profiles/.test(sql))
        return { full_name: "Victima", phone: "1", prefs_lang: "es",
          prefs_notif: "si", prefs_goal: "secreto" };
      if (/FROM placement_tests/.test(sql))
        return (!args[0] && !args[1]) ? null : { id: 9, recommended_level: "B1", score: 1, total: 2,
          answers: "secreto", transcript: "secreto" };
      return null;
    },
    all: async () => {
      if (/FROM groups WHERE id IN/.test(sql))
        return { results: args.map((id) => ({ id, level: "B1.1" })) };
      if (/FROM student_notifications n/.test(sql))
        return { results: [{ id: 1, title: "Hola", read_at: null }] };
      return { results: [] };
    },
  });
  return { prepare: (sql) => stmt(sql), batch: async () => [] };
}
const worker = (await import("../src/worker.js")).default;
async function call(path, email, opts = {}) {
  const req = new Request("https://x.test" + path, {
    method: opts.method || "GET",
    headers: { authorization: "Bearer " + await token(email, opts.extra),
      "content-type": "application/json" },
    body: opts.body ? JSON.stringify(opts.body) : undefined });
  const res = await worker.fetch(req,
    { DB: mockDB(), ASSETS: { fetch: async () => new Response("asset") } },
    { waitUntil() {} });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

test("my-notifications GET 200 with student unread count (was 500)", async () => {
  const r = await call("/api/my-notifications", "student@test.invalid");
  assert.equal(r.status, 200);
  assert.equal(r.body.unread, 3);
  assert.equal(r.body.items.length, 1);
});
test("messaging writes disabled server-side, reads stay", async () => {
  for (const [path, method] of [
    ["/api/community/posts", "POST"],
    ["/api/community/posts/1/comments", "POST"],
    ["/api/chat/messages", "POST"],
    ["/api/chat/ticket", "POST"],
  ]) {
    const r = await call(path, "student@test.invalid",
      { method, body: { body: "hola", group_id: 1 } });
    assert.equal(r.status, 403, path);
    assert.equal(r.body.disabled, true, path);
  }
  const read = await call("/api/community/posts", "student@test.invalid");
  assert.equal(read.status, 200);
});
test("assistant cannot present, agent cross-group, or usage-all", async () => {
  const present = await call("/api/present", "assistant@test.invalid",
    { method: "POST", body: { active: true, session_slug: "b11-s01-x", section: "01" } });
  assert.equal(present.status, 403);
  const agent = await call("/api/ai/agent", "assistant@test.invalid",
    { method: "POST", body: { task: "weekly", group_id: 2 } });
  assert.equal(agent.status, 403);
  const usage = await call("/api/ai/usage?all=1", "assistant@test.invalid");
  assert.equal(usage.status, 200);
  assert.equal(usage.body.by_tool, undefined);
});
test("/api/me does not leak profile/placement by unproven email", async () => {
  const r = await call("/api/me", "victim@test.invalid", { extra: {
    email_verified: false, phone_number: "+201000000000",
    firebase: { sign_in_provider: "phone" } } });
  assert.equal(r.status, 200);
  assert.equal(r.body.profile, null);
  assert.equal(r.body.placement, null);
});
test("lesson header ctx contrast + nav reserve in design owner", () => {
  const css = readFileSync(new URL("../assets/swm-design-system.css", import.meta.url), "utf8");
  assert.match(css, /\.ls-top \.ctx\{color:var\(--swm-muted-aa\)/);
  assert.match(css, /padding-bottom:calc\(148px/);
});
