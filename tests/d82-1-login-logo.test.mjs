// D82.1 final login verification + logo repository repair (2027-01-02).
// Synthetic accounts/tokens only. Real owner login and Google Preview
// are NOT RUN here; Google remains BLOCKED by redirect_uri_mismatch.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url));
const text = (p) => read(p).toString("utf8");
const LOGO_SHA256 =
  "31b55a1f5d3eec45fdd870f68cadd1e1e5b10b38c512f8dc1c7185c89a380487";

test("logo: exact original binary in both repository paths + media fallback", async () => {
  for (const p of ["assets/logo-mo.png", "public/assets/logo-mo.png"]) {
    const bytes = read(p);
    assert.equal(bytes.length, 8507, p);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), LOGO_SHA256, p);
    assert.equal(bytes.readUInt32BE(16), 64, p + " width");
    assert.equal(bytes.readUInt32BE(20), 64, p + " height");
  }
  assert.ok(read("assets/logo-mo.png").equals(read("public/assets/logo-mo.png")));
  const { swmMediaResponse } = await import("../src/media-data.js");
  const served = swmMediaResponse("/assets/logo-mo.png");
  assert.equal(served.status, 200);
  assert.equal(served.headers.get("content-type"), "image/png");
  const servedBytes = Buffer.from(await served.arrayBuffer());
  assert.equal(createHash("sha256").update(servedBytes).digest("hex"), LOGO_SHA256);
  const login = text("login/index.html");
  assert.match(login, /<img src="\/assets\/logo-mo\.png"[^>]*onerror="this\.remove\(\)"/);
  assert.match(login, /<span>Spanish with Mo<\/span>/);
  assert.match(text("wrangler.jsonc"), /"directory": "\.\/"/);
  assert.match(login, /auth-controls[\s\S]*data-swm-theme-slot[\s\S]*data-swm-lang-slot/);
  assert.match(login, /© <span id="auth-year">2027<\/span> Spanish with Mo[\s\S]*Contacto[\s\S]*Privacidad/);
  const acceso = text("es/acceso/index.html");
  assert.match(acceso, /home-controls[\s\S]*data-swm-theme-slot[\s\S]*data-swm-lang-slot/);
  assert.match(acceso, /data-swm-footer="simple"[\s\S]*© <span data-swm-year>2027<\/span> Spanish with Mo[\s\S]*Contacto[\s\S]*Privacidad/);
  assert.match(text("assets/swm-auth.css"), /#0F2744 76px/);
  assert.doesNotMatch(text("assets/swm-auth.css"), /#0F2744 112px|#0F2744 104px/);
  assert.doesNotMatch(text(".assetsignore"), /^assets\/logo-mo\.png$/m);
});

test("all login paths confirm in Worker before any Entraste success", () => {
  const pages = text("assets/swm-pages.js");
  assert.equal((pages.match(/Entraste/g) || []).length, 1);
  assert.match(pages, /res\.estado==="ok"\)\{msg\("Entraste ✓",1\)/);
  assert.match(pages, /msg\("Verificando tu sesión…","info"\)/);
  assert.doesNotMatch(pages, /Ya estás dentro|msg\("Entrando…",1\)|msg\("Un momento…",1\)/);
  assert.doesNotMatch(pages, /msg\("Abriendo Google… elige tu cuenta\.",1\)/);
  assert.doesNotMatch(pages, /msg\("Te enviamos un código nuevo[^"]*",1\)/);
  // Email link: saved-email automatic path + manual-email path.
  assert.equal((pages.match(/signInWithEmailLink/g) || []).length, 2);
  assert.match(pages, /signInWithEmailLink\(auth,saved,location\.href\)[\s\S]*?irDestino\(c\.user\)/);
  assert.match(pages, /signInWithEmailLink\(auth,email,location\.href\)[\s\S]*?await irDestino\(c\.user\)/);
  // SMS, staff password, Google popup and Google redirect.
  assert.match(pages, /phoneConfirm\.confirm\([\s\S]*?await irDestino\(c\.user\)/);
  assert.match(pages, /signInWithEmailAndPassword\([\s\S]*?await irDestino\(c\.user\)/);
  assert.match(pages, /signInWithPopup\([\s\S]*?await afterGoogle\(c\.user\)/);
  assert.match(pages, /getRedirectResult\(auth\)[\s\S]*?afterGoogle\(red\.user,reg\)/);
  assert.match(pages, /const afterGoogle=async\(user,reg\)=>\{[\s\S]*?return await irDestino\(user\)/);
  // One silent confirmation retry, stale confirmations cannot paint.
  assert.match(pages, /res\.estado==="sin-conexion"\|\|res\.estado==="servidor"[\s\S]*?setTimeout\(r,800\)[\s\S]*?res=await destinoPorRol\(u\)/);
  assert.match(pages, /confirmacionSeq/);
  assert.match(pages, /estadosValidos\.includes\(estadoAcceso\)/);
  // Neutral initial render and one visible retry action per error.
  assert.match(pages, /else if\(standaloneLogin\)msg\("","info"\)/);
  assert.match(text("login/index.html"), /<p class="msg" id="m" role="status" aria-live="polite"><\/p>/);
  for (const id of ["retryConfirm", "retryLoginLoad", "retryAccess", "retrySalir"])
    assert.ok(pages.includes(id) || text("login/index.html").includes(id), id);
});

const worker = (await import("../src/worker.js")).default;
const b64url = (bytes) => Buffer.from(bytes).toString("base64url");
let syntheticKid = 0;
async function syntheticToken(payload) {
  const pair = await crypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  jwk.kid = "synthetic-d82-1-" + (++syntheticKid); jwk.alg = "RS256"; jwk.use = "sig";
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", kid: jwk.kid, typ: "JWT" }));
  const body = b64url(JSON.stringify({
    aud: "spanish-with-mo", iss: "https://securetoken.google.com/spanish-with-mo",
    iat: now, exp: now + 600, sub: "synthetic-d82-1", ...payload }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey,
    new TextEncoder().encode(head + "." + body));
  return { token: head + "." + body + "." + b64url(sig), jwk };
}
async function accessCookie(payload) {
  const { token, jwk } = await syntheticToken(payload);
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    assert.match(String(url), /securetoken@system\.gserviceaccount\.com/);
    return Response.json({ keys: [jwk] });
  };
  try {
    return await worker.fetch(new Request("https://example.test/api/access-cookie", {
      method: "POST", headers: { authorization: "Bearer " + token } }),
      { ASSETS: { fetch: async () => new Response("asset") } });
  } finally { globalThis.fetch = realFetch; }
}

test("Worker confirms synthetic owner session, role, state and HttpOnly cookie", async () => {
  const r = await accessCookie({
    email: "spanishwithmo.egy@gmail.com", email_verified: true,
    firebase: { sign_in_provider: "password" } });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.ok, true); assert.equal(j.role, "owner");
  assert.equal(j.access.state, "owner"); assert.equal(j.destination, "/app/profesor/");
  assert.match(r.headers.get("set-cookie") || "", /swm_access=.*HttpOnly; Secure; SameSite=Lax/);
});

test("Worker confirms synthetic email-link and SMS students as pending-safe roles", async () => {
  const email = await accessCookie({
    email: "sintetico@example.test", email_verified: true,
    firebase: { sign_in_provider: "emailLink" } });
  assert.equal(email.status, 200);
  const ej = await email.json();
  assert.equal(ej.role, "student"); assert.equal(ej.access.state, "unassigned");
  const sms = await accessCookie({
    phone_number: "+201000000000", firebase: { sign_in_provider: "phone" } });
  assert.equal(sms.status, 200);
  const sj = await sms.json();
  assert.equal(sj.role, "student"); assert.equal(sj.access.state, "unassigned");
});

test("Worker rejects a tampered synthetic token as invalid credentials", async () => {
  const { token, jwk } = await syntheticToken({
    email: "spanishwithmo.egy@gmail.com", email_verified: true,
    firebase: { sign_in_provider: "password" } });
  const bad = token.slice(0, -2) + (token.endsWith("AA") ? "BB" : "AA");
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ keys: [jwk] });
  try {
    const r = await worker.fetch(new Request("https://example.test/api/access-cookie", {
      method: "POST", headers: { authorization: "Bearer " + bad } }),
      { ASSETS: { fetch: async () => new Response("asset") } });
    assert.equal(r.status, 401);
    assert.equal((await r.json()).code, "invalid_token");
    assert.equal(r.headers.get("set-cookie"), null);
  } finally { globalThis.fetch = realFetch; }
});

async function apiCall(path, payload, method = "GET") {
  const { token, jwk } = await syntheticToken(payload);
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ keys: [jwk] });
  try {
    return await worker.fetch(new Request("https://example.test" + path, {
      method, headers: { authorization: "Bearer " + token } }),
      { ASSETS: { fetch: async () => new Response("asset") } });
  } finally { globalThis.fetch = realFetch; }
}

test("D82.2 Preview without D1: owner /api/me opens teacher guard", async () => {
  const r = await apiCall("/api/me", {
    email: "spanishwithmo.egy@gmail.com", email_verified: true,
    firebase: { sign_in_provider: "password" } });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.ok, true); assert.equal(j.role, "owner");
  assert.equal(j.teacher, true); assert.equal(j.owner, true);
  assert.equal(j.access.state, "owner");
  assert.equal(j.destination, "/app/profesor/");
  assert.equal(j.db_unavailable, true);
  assert.equal(j.student, null); assert.equal(j.profile, null);
});

test("D82.2 Preview without D1: teacher-summary honest nulls, student 403", async () => {
  const r = await apiCall("/api/teacher-summary", {
    email: "spanishwithmo.egy@gmail.com", email_verified: true,
    firebase: { sign_in_provider: "password" } });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.ok, true);
  assert.equal(j.counts, null); assert.equal(j.levels, null);
  assert.equal(j.days, null); assert.equal(j.pending, null);
  assert.equal(j.subs, null); assert.equal(j.groups, null);
  assert.ok(Array.isArray(j.errors) && j.errors.length >= 5);
  const s = await apiCall("/api/teacher-summary", {
    email: "sintetico@example.test", email_verified: true,
    firebase: { sign_in_provider: "emailLink" } });
  assert.equal(s.status, 403);
  const me = await apiCall("/api/me", {
    email: "sintetico@example.test", email_verified: true,
    firebase: { sign_in_provider: "emailLink" } });
  assert.equal(me.status, 200);
  const mj = await me.json();
  assert.equal(mj.role, "student"); assert.equal(mj.teacher, false);
});
