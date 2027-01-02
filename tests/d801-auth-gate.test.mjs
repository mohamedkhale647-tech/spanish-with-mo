// D80.1-auth (2027-01-02): 401/403/red separados en puerta y login,
// sin falso positivo, idioma fuera del footer, ancla #conversacion.
// Sintetico: JWT RS256 firmado local + JWKS mock + D1 stub. Login real
// de Mohamed y Google Preview: NOT RUN.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const workerSrc = read("src/worker.js");
const pages = read("assets/swm-pages.js");
const theme = read("assets/swm-theme.js");
const authCss = read("assets/swm-auth.css");
const login = read("login/index.html");

const worker = (await import("../src/worker.js")).default;
const env = { ASSETS: { fetch: async () => new Response("asset") } };

test("401 sin sesion: puerta 401, redirect limpio a /login/ con destino, sin datos de profesor", async () => {
  const r = await worker.fetch(new Request("https://example.test/app/profesor/"), env);
  assert.equal(r.status, 401);
  const html = await r.text();
  assert.match(html, /location\.replace\(LOGIN\)/);
  assert.match(html, /const LOGIN="\/login\/\?next="\+encodeURIComponent\(NEXT\)/);
  assert.match(html, /No hay sesión abierta\. Te llevamos a Entrar/);
  assert.doesNotMatch(html, /Alumnos activos|Solicitudes|Por corregir/);
  assert.match(html, /id="gateRetry"[^>]*hidden/);
});

test("403 sesion valida sin rol profesor: explicito, CTA Mi panel, sin auto-nav", async () => {
  // JWT sintetico de alumno verificado; D1 stub sin fila staff/alumno.
  const pair = await crypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  jwk.kid = "synthetic-d801"; jwk.alg = "RS256"; jwk.use = "sig";
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: "RS256", kid: "synthetic-d801" });
  const body = b64({ aud: "spanish-with-mo", iss: "https://securetoken.google.com/spanish-with-mo",
    exp: now + 600, iat: now, sub: "synthetic-student",
    email: "alumno.sintetico@example.test", email_verified: true,
    firebase: { sign_in_provider: "password" } });
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey,
    new TextEncoder().encode(head + "." + body));
  const jwt = head + "." + body + "." + Buffer.from(sig).toString("base64url");
  const db = { prepare: () => ({ bind: () => ({
    first: async () => null, all: async () => ({ results: [] }),
    run: async () => ({ meta: {} }) }), run: async () => ({}) }),
    batch: async () => [] };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => String(url).includes("googleapis.com")
    ? new Response(JSON.stringify({ keys: [jwk] }), { headers: { "content-type": "application/json" } })
    : realFetch(url);
  try {
    const r = await worker.fetch(new Request("https://example.test/app/profesor/", {
      headers: { cookie: "swm_access=" + encodeURIComponent(jwt) } }),
      { ASSETS: env.ASSETS, DB: db });
    assert.equal(r.status, 403);
    const html = await r.text();
    assert.match(html, /Esta página es solo para el profesor/);
    assert.match(html, /no tiene rol de profesor/);
    assert.match(html, /id="loginBtn" href="\/panel\/"/);
    assert.match(html, /const DENIED=STATE!=="visitor"/);
    assert.match(html, /if\(DENIED\)\{/);
    assert.doesNotMatch(html, /Alumnos activos|Por corregir/);
  } finally { globalThis.fetch = realFetch; }
});

test("red/timeout: reintento visible con plazo, nunca falso entraste", () => {
  assert.match(workerSrc, /mostrarReintento\("Sin conexión o el servidor tardó demasiado/);
  assert.match(workerSrc, /const deadline=Date\.now\(\)\+3500/);
  assert.match(workerSrc, /AbortController/);
  assert.doesNotMatch(workerSrc + pages, /Entraste, pero no se pudo confirmar/);
  assert.doesNotMatch(pages, /Ya estás dentro/);
  assert.equal((pages.match(/Entraste/g) || []).length, 1);
  assert.match(pages, /res\.estado==="ok"\)\{msg\("Entraste ✓"/);
});

test("login: 401 credenciales, 403 sin-permiso, red sin-conexion separados", () => {
  assert.match(pages, /if\(r\.status===401\)return\{estado:"credenciales"\}/);
  assert.match(pages, /if\(r\.status===403\)return\{estado:"sin-permiso"\}/);
  assert.match(pages, /estado==="sin-permiso"[\s\S]*no tiene rol de profesor[\s\S]*Ir a mi panel/);
  assert.match(pages, /catch\(e\)\{return\{estado:"sin-conexion"\}\}/);
  assert.match(pages, /AbortController/);
});

test("idioma en cabecera nunca footer; franja azul reducida; pie con aire", () => {
  assert.match(theme, /querySelector\('\.auth-topbar'\)/);
  assert.match(theme, /host\.closest\('footer'\)/);
  assert.doesNotMatch(theme, /querySelector\('header \.wrap\.nav,header \.nav,\.swm-menu,\.top,\.sidebar \.foot/);
  assert.match(authCss, /#0F2744 76px/);
  assert.match(authCss, /#0F2744 68px/);
  assert.doesNotMatch(authCss, /#0F2744 112px|#0F2744 104px/);
  assert.match(authCss, /\.auth-footer\{padding-block:20px 8px\}/);
  assert.match(login, /auth-footer[\s\S]*Contacto[\s\S]*Privacidad/);
  assert.doesNotMatch(login, /auth-footer[\s\S]*swm-lang/);
});

test("logo original primero con fallback sin icono roto; ancla asentada", () => {
  assert.match(theme, /logo-mo\.png[\s\S]*favicon\.svg/);
  assert.match(theme, /naturalWidth===0/);
  assert.match(theme, /aterrizaje de ancla \(#conversacion\)/);
  assert.match(theme, /scrollTo\(\{top:Math\.max\(0,y\),behavior:'instant'\}\)/);
  assert.match(read("assets/swm-home.css"), /#conversacion\{scroll-margin-top:96px\}/);
});

test("cache nb1 en theme.js (Nano Banana), d804 auth/pages", () => {
  for (const page of ["index.html", "es/metodo/index.html"])
    assert.match(read(page), /swm-theme\.js\?v=20270102-nb1/, page);
  assert.match(login, /swm-theme\.js\?v=20270102-nb1/);
  assert.match(login, /swm-auth\.css\?v=20270102-d804/);
  assert.match(login, /swm-pages\.js\?v=20270102-d804/);
});
