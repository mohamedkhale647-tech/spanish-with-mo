// Nano Banana UI audit (2027-01-02, local branch): grey logo box,
// button states without colour/contrast loss, one session sync owner,
// login/profesor 401-403-network separation, Spanish capitalization.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const ds = read("assets/swm-design-system.css");
const themeCss = read("assets/swm-theme.css");
const themeJs = read("assets/swm-theme.js");
const shell = read("assets/swm-session-shell.js");
const router = read("assets/session-router.js");
const guard = read("assets/swm-teacher-guard.js");
const profesor = read("app/profesor/index.html");
const home = read("index.html");

const lum = (h) => {
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

test("P1 logo: sin recuadro gris/blanco, Oscuro borde dorado fino, marca nunca .on", () => {
  assert.match(ds, /img\[src\*="logo-mo"\][\s\S]*?background:transparent!important;padding:0!important;border:0!important/);
  assert.match(ds, /html\[data-swm-theme="dark"\] body :where\(\.brand img[\s\S]*?border:1px solid #C99A2E!important/);
  for (const css of [themeCss, read("assets/swm-home.css"), read("assets/swm-book.css"), read("assets/swm-session-shell.css")])
    assert.doesNotMatch(css, /(brand img|logo img|foot-logo img|book-brand img)\{[^}]*background:(#fff|var\(--cream\))/);
  assert.match(themeJs, /classList\.contains\('brand'\)[\s\S]*?removeAttribute\('aria-current'\);a\.classList\.remove\('on'\);return/);
});

test("P1 titular en un idioma y capitalizacion espanola en tarjetas", () => {
  assert.match(home, /<h1>Aprende español\.<br>Habla desde la primera sesión\.<\/h1>/);
  assert.doesNotMatch(home, /Learn Spanish/);
  assert.match(profesor, /\.bar span\{[^}]*text-transform:none\}/);
  assert.doesNotMatch(profesor, /text-transform:capitalize/);
});

test("P1 sin corte brusco: grid3 lateral auto-fit, paleta Dia/Oscuro", () => {
  assert.match(themeCss, /\.grid3\)\{display:grid!important;grid-template-columns:repeat\(auto-fit,minmax\(min\(100%,220px\),1fr\)\)!important/);
  assert.match(ds, /--swm-bg:#FAF8F3/);
  assert.match(ds, /--swm-primary:#0F2744/);
  assert.match(ds, /--swm-accent:#C99A2E/);
  assert.match(ds, /html\[data-swm-theme="dark"\]\{[\s\S]*?--swm-bg:#000000/);
});

test("P2 botones: disabled/busy sin velo de opacidad, contraste >=4.5", () => {
  assert.match(ds, /\.btn\[aria-disabled="true"\][\s\S]*?opacity:1;cursor:not-allowed/);
  assert.match(ds, /\.btn\[aria-busy="true"\][\s\S]*?opacity:1\}/);
  assert.doesNotMatch(ds, /opacity:\.58|opacity:\.78/);
  assert.doesNotMatch(guard, /opacity:\.65/);
  // gold active keeps navy text at AA (was #A67C1B = 3.96:1)
  assert.ok(ratio("B8891F", "0F2744") >= 4.5);
  assert.match(ds, /\.btn\.gold:active[\s\S]*?background:#B8891F!important/);
  assert.doesNotMatch(ds, /#A67C1B/);
});

test("P2 Oscuro: primario cambia en hover/active, foco visible dorado", () => {
  assert.match(ds, /html\[data-swm-theme="dark"\] body \.btn:not\(\.ghost\)[\s\S]*?:hover\{background:#EAF1F8!important/);
  assert.match(ds, /html\[data-swm-theme="dark"\] body \.btn:not\(\.ghost\)[\s\S]*?:active\{background:#D7E4F2!important/);
  assert.match(ds, /\.btn:focus-visible[\s\S]*?outline:3px solid var\(--swm-focus\)!important/);
});

test("P3 un solo propietario de sincronizacion en las 8 sesiones", () => {
  assert.match(shell, /window\.SWMSessionSync = \{ sync: sync/);
  assert.match(shell, /swm-modebar/);
  assert.match(shell, /swm-live-focus/);
  assert.match(shell, /aria-current', 'step'/);
  assert.doesNotMatch(themeJs, /function marcarMenu|IntersectionObserver/);
  assert.match(router, /SWMSessionSync\.sync\(i\)/);
  assert.doesNotMatch(router, /a\.classList\.toggle\("on",on\)/);
  for (const s of ["b11-s03-metas-y-suenos", "b11-s04-harias-tu", "b11-s05-oportunidad",
                   "b11-s07-te-recomiendo-que", "b11-s08-evaluacion"]) {
    const html = read(`es/clase/${s}/index.html`);
    assert.match(html, /SWMSessionSync\.sync\(rutas\.indexOf\(ruta\)\)/, s);
    assert.doesNotMatch(html, /a\.setAttribute\("aria-current","page"\)/, s);
  }
  // Sesion 6 navigation core untouched by this batch (no SWM_KEY/off edits)
  const s06 = read("es/clase/b11-s06-quiero-que/index.html");
  assert.doesNotMatch(s06, /SWMSessionSync\.sync\(rutas/);
});

test("P4 profesor/guard: 401 login+next, 403 explicito, 1 reintento de red", () => {
  assert.match(guard, /r\.status===401[\s\S]*?sin-sesion/);
  assert.match(guard, /r\.status===403[\s\S]*?sin-permiso/);
  assert.match(guard, /location\.replace\("\/login\/\?next="\+next\)/);
  assert.match(guard, /swm-guard-401/); // anti-bucle
  assert.equal((guard.match(/SWMCheckTeacher\(u\)/g) || []).length, 2); // inicial + 1 reintento
  assert.match(profesor, /SWM_API_LAST_ME/);
  assert.match(profesor, /st===401[\s\S]*?location\.replace\("\/login\/\?next="\+NEXT\)/);
  assert.match(profesor, /st===403[\s\S]*?no tiene rol de profesor/);
  assert.match(profesor, /if\(!r\.ok&&r\.errorKind\)r=await window\.SWM_API\.request/);
  assert.doesNotMatch(profesor, /href="\/login\/"/); // next siempre conservado
});

test("P4 login: Google/correo/telefono +20 y next seguro (sin regresion)", async () => {
  const login = read("login/index.html");
  assert.match(login, /Continuar con Google/);
  assert.match(login, /Sin prefijo usamos \+20/);
  const v = await import("../assets/swm-login-validate.js");
  assert.equal(v.classifyIdentifier("0100 123 4567").value, "+201001234567");
  assert.equal(v.safeNext("/app/profesor/"), "/app/profesor/");
  assert.equal(v.safeNext("//evil.example"), null);
});

test("skill nano-banana guardada y espejo sin drift", () => {
  const a = read(".agents/skills/nano-banana-ui-audit/SKILL.md");
  const b = read(".github/skills/nano-banana-ui-audit/SKILL.md");
  assert.equal(a, b);
  assert.match(a, /^---\nname: nano-banana-ui-audit\n/);
  assert.ok(existsSync(new URL("../docs/evidence/nano-banana/before/browser.json", import.meta.url)));
});
