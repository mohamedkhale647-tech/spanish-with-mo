// D81 login tabs + explicit auth states (2027-01-02, Preview only).
// Static guards for the tab UI/theme slot/state mapping plus a worker
// harness for /api/access-request method/error codes. Real login with
// Mohamed's account and Google on the Preview domain: NOT RUN here
// (synthetic fixtures only; redirect_uri_mismatch is a known blocker).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const login = read("login/index.html");
const pages = read("assets/swm-pages.js");
const theme = read("assets/swm-theme.js");
const authCss = read("assets/swm-auth.css");

test("login: exclusive tabs, one form visible, keyboard APG pattern", () => {
  assert.match(login, /role="tablist"/);
  assert.match(login, /id="tab-login" aria-selected="true" aria-controls="panel-login"/);
  assert.match(login, /id="tab-request" aria-selected="false" aria-controls="panel-request" tabindex="-1"/);
  assert.match(login, /id="panel-request" role="tabpanel"[^>]*hidden/);
  assert.match(login, /ArrowRight/);
  assert.match(login, /ArrowLeft/);
  assert.doesNotMatch(login, /class="or or-q"/);
  // Auth model intact: student no password, staff block only, no sign-up.
  assert.match(login, /id="teacherPass" hidden/);
  assert.doesNotMatch(login, /Crear cuenta/);
  assert.match(login, /id="reqWeb"/); // honeypot kept
});

test("login: theme integrated in header slot, no floating selector", () => {
  assert.match(login, /auth-topbar/);
  assert.match(login, /data-swm-theme-slot/);
  assert.match(theme, /querySelector\('\[data-swm-theme-slot\]'\)/);
  assert.doesNotMatch(authCss, /\.auth-card #swm-theme-btn\{position:absolute/);
  assert.match(login, /id="auth-year">2027</);
  assert.match(login, /getFullYear\(\)/);
  assert.match(login, /20270102-login-d82-1/);
});

test("auth states: explicit, ambiguous final message deleted", () => {
  assert.doesNotMatch(pages, /Entraste, pero no se pudo confirmar tu acceso/);
  for (const s of [
    "Verificando tu sesión…",
    "Credenciales inválidas",
    "Sin conexión: no se pudo confirmar tu acceso",
    "Tu cuenta está pendiente de activación",
    "Ir a mi panel",
    '"Reintentar"',
    'estado:"sin-conexion"',
    'estado:"credenciales"',
    'estado:"pendiente"',
    'estado:"servidor"',
  ]) assert.ok(pages.includes(s), s);
  // Confirmation happens before navigation; retry re-confirms with the
  // same user (no credential resend), pending never auto-navigates.
  assert.match(pages, /msg\("Verificando tu sesión…","info"\)/);
  assert.match(pages, /await irDestino\(u\)/);
  // No account enumeration in credential errors.
  assert.doesNotMatch(pages, /No hay cuenta con este correo/);
});

const worker = (await import("../src/worker.js")).default;
const env = {
  ASSETS: { fetch: async () => new Response("asset") },
  DB: {
    prepare: () => ({
      bind: () => ({
        first: async () => null,
        all: async () => ({ results: [] }),
        run: async () => ({ meta: { last_row_id: 1 } }),
      }),
    }),
  },
};
const call = (method, body) =>
  worker.fetch(
    new Request("https://example.test/api/access-request", {
      method,
      headers: { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    env,
  );

test("access-request: 405 + clear codes, generic existing-account reply", async () => {
  const get = await call("GET");
  assert.equal(get.status, 405);
  assert.equal((await get.json()).code, "method_not_allowed");
  const bad = await call("POST", { request_access: true, email: "no-es-correo" });
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).code, "invalid_email");
  const honey = await call("POST", {
    request_access: true,
    email: "sintetico@example.test",
    website: "spam",
  });
  assert.equal(honey.status, 200);
  assert.equal((await honey.json()).ok, true);
});

test("owner screenshot: password starts masked, toggle is explicit only", () => {
  assert.match(login, /<input id="pass" name="password" type="password"/);
  assert.match(login, /data-pass-toggle="pass" aria-label="Mostrar contraseña" aria-pressed="false"/);
  assert.match(pages, /input\.type="password";btn\.setAttribute\("aria-pressed","false"\)/);
});

test("owner screenshot root cause: no D1 binding must not kill session confirmation", async () => {
  const noDb = { ASSETS: env.ASSETS };
  // access-cookie without token: 401 invalid_token, never the blanket
  // D1 503 that produced dest=null + the ambiguous message.
  const r = await worker.fetch(
    new Request("https://example.test/api/access-cookie", { method: "POST" }),
    noDb,
  );
  assert.equal(r.status, 401);
  assert.equal((await r.json()).code, "invalid_token");
  // auth-mode for a known owner works without D1 (staff reveal rule).
  const m = await worker.fetch(
    new Request(
      "https://example.test/api/auth-mode?email=spanishwithmo.egy%40gmail.com",
    ),
    noDb,
  );
  assert.equal(m.status, 200);
  assert.equal((await m.json()).staff, true);
  // D82.2: /api/me is DB-safe for role confirmation; without a token it
  // answers 401 invalid_token, never the blanket D1 503 that blocked
  // the teacher guard after a valid owner login.
  const me = await worker.fetch(
    new Request("https://example.test/api/me"),
    noDb,
  );
  assert.equal(me.status, 401);
  assert.equal((await me.json()).code, "invalid_token");
  // A truly DB-backed route still answers an honest coded 503.
  const d = await worker.fetch(
    new Request("https://example.test/api/groups"),
    noDb,
  );
  assert.equal(d.status, 503);
  assert.equal((await d.json()).code, "db_unavailable");
});

test("JWKS infra failure is 503 auth_unavailable, not invalid credentials", async () => {
  const b64 = (o) =>
    Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const jwt =
    b64({ alg: "RS256", kid: "synthetic-kid" }) +
    "." +
    b64({
      aud: "spanish-with-mo",
      iss: "https://securetoken.google.com/spanish-with-mo",
      exp: now + 600,
      iat: now,
      sub: "synthetic",
    }) +
    ".c2ln";
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("synthetic network down");
  };
  try {
    const r = await worker.fetch(
      new Request("https://example.test/api/access-cookie", {
        method: "POST",
        headers: { authorization: "Bearer " + jwt },
      }),
      { ASSETS: env.ASSETS },
    );
    assert.equal(r.status, 503);
    assert.equal((await r.json()).code, "auth_unavailable");
  } finally {
    globalThis.fetch = realFetch;
  }
});
