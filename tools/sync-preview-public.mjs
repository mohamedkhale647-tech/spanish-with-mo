// swm-student-repair-20261230 · Sincronización determinista raíz → public/.
// Causa raíz reparada: el preview sirve public/ y no existía build/sync,
// así que el trabajo canónico de la raíz nunca llegaba al preview.
// Uso: node tools/sync-preview-public.mjs [--check]
// Transformaciones SOLO preview: imports Firebase → stub sintético,
// visitas no-op, media de portada embebida (ya existente). La raíz
// canónica (producción) no se toca.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");
const DESTINATIONS = [
  "panel", "aprendizaje", "sesiones", "calendario", "mis-tareas", "progreso",
  "repaso", "notificaciones", "comunidad", "asistente", "perfil",
  "configuracion", "niveles", "unidades", "login", "register",
  "forgot-password", "recursos", "preguntas", "contacto", "metodo",
  "biblioteca", "pagos", "asistencia", "historial", "directorio", "expresiones", "privacidad",
  // D53 route parity: every canonical index route reaches owner Preview.
  "app", "app/bi", "es", "es/creditos", "es/como-funciona", "es/metodo",
  "es/niveles", "es/acceso", "es/reserva", "es/preguntas", "gestion", "mfa", "profesor",
  "reset-password", "solicitudes",
];
const EXACT_ASSETS = [
  "app/student.css", "assets/swm-pages.css", "assets/swm-theme.css", "assets/swm-design-system.css",
  "assets/swm-type.css", "assets/swm-contract.css", "assets/swm-contract.js",
  "assets/swm-nav.js", "assets/swm-interactions.js", "assets/swm-store.js", "assets/swm-i18n.js",
  "assets/swm-ia.css", "assets/swm-ia.js", "assets/swm-home.css", "assets/swm-auth.css", "assets/swm-login-validate.js",
  "assets/swm-redirect.css", "assets/swm-redirect.js",
  "assets/swm-session-shell.css", "assets/swm-session-shell.js",
  "assets/swm-activity.js", "assets/swm-present.js", "assets/session-router.js", "assets/swm-grammar-context.js", "assets/swm-grammar-context.css",
  "assets/swm-plugins.js", "assets/swm-placement.js", "core/site-guards.css",
  // critical2-20261230 D28: teacher platform was absent from public/,
  // so Preview /app/profesor/ was 404 and Mohamed never saw it.
  "app/teacher-shell.css", "app/teacher-shell.js", "app/teacher-bi-state.js",
  "assets/swm-teacher-guard.js", "assets/swm-panel.css",
  "assets/swm-placement-teacher.js", "core/site-state.js",
  "favicon.svg", "site.webmanifest",
];
function sesionesTree() {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(rel);
      else if (e.name === "index.html") out.push(rel);
    }
  };
  for (const lv of ["a1", "a2", "b1", "b2"]) walk(`sesiones/${lv}`);
  return out;
}
const FIREBASE = /https:\/\/www\.gstatic\.com\/firebasejs\/10\.12\.2\/firebase-(app|auth|firestore)\.js/g;
function transform(rel, text) {
  // fix-all-20261230: TODO archivo servido en public/ que importe Firebase
  // se sustituye por el stub sintético (antes swm-activity/swm-present
  // conservaban el Firebase real dentro del preview).
  if (rel === "assets/swm-theme.js")
    return text.replace(FIREBASE, "/assets/preview-firebase-stub.js");
  // e2e-20261230: la portada servida se genera desde la raíz canónica.
  // Solo se embeben los src/href locales de logo y fotos de sesión (el
  // preview no sirve esos binarios); og:/twitter: absolutos quedan intactos.
  if (rel === "index.html") {
    const media = [["assets/logo-mo.png", "image/png"],
      ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => [`assets/home-sesion-${i}.jpg`, "image/jpeg"])];
    for (const [f, mime] of media) {
      // D80.1: missing owner binaries (logo/photos not in repo) must not
      // crash the whole sync; keep the reference and report the gap.
      if (!existsSync(join(root, f))) { console.log(`MISSING-SOURCE ${f}`); continue; }
      const uri = `data:${mime};base64,${readFileSync(join(root, f)).toString("base64")}`;
      text = text.split(`"/${f}"`).join(`"${uri}"`);
    }
    return text;
  }
  // D53: creditos must not pull the 446KB Fraunces bundle into Preview;
  // canonical type/theme fallback renders the same credits content.
  if (rel === "es/creditos/index.html")
    text = text.replace(/<link[^>]+href="\/assets\/fraunces\.css"[^>]*>/, "");
  return text.replace(FIREBASE, "/assets/preview-student-firebase-stub.js");
}
const jobs = [];
for (const d of DESTINATIONS) jobs.push(`${d}/index.html`);
// mandatory-20261230: las 8 sesiones B1.1 + índice es/clase se generan
// desde la raíz (antes solo S06 existía en public/ y S01-S05/S07/S08
// daban 404 en preview). Firebase -> stub sintético vía transform().
const CLASES = ["b11-s01-anecdotas","b11-s02-antes-y-ahora","b11-s03-metas-y-suenos","b11-s04-harias-tu","b11-s05-oportunidad","b11-s06-quiero-que","b11-s07-te-recomiendo-que","b11-s08-evaluacion"];
jobs.push(...["profesor","alumnos","rendimiento","tareas","calendario","acceso","herramientas"].map(d=>`app/${d}/index.html`));
jobs.push("index.html", ...sesionesTree(), ...EXACT_ASSETS, "app/student.js", "assets/swm-pages.js", "assets/swm-student-nav.js", "assets/swm-session-entry.js", "assets/swm-session-catalog.js", "assets/swm-api-client.js", "assets/swm-session-material.js", "assets/swm-lesson-tools.js", "assets/swm-theme.js", "es/videos/index.html", "es/test-nivel.html", "es/expresiones/index.html", "es/clase/index.html", ...CLASES.map(c => `es/clase/${c}/index.html`));
let drift = 0, written = 0;
for (const rel of [...new Set(jobs)]) {
  const src = join(root, rel), dst = join(root, "public", rel);
  if (!existsSync(src)) { console.log(`MISSING-SOURCE ${rel}`); drift++; continue; }
  const want = transform(rel, readFileSync(src, "utf8"));
  const have = existsSync(dst) ? readFileSync(dst, "utf8") : null;
  if (have === want) continue;
  drift++;
  if (check) console.log(`DRIFT ${rel}`);
  else { mkdirSync(dirname(dst), { recursive: true }); writeFileSync(dst, want); written++; console.log(`SYNC ${rel}`); }
}
// Stubs sintéticos (fuente en preview/, servidos en public/assets/).
for (const stubName of ["preview-student-firebase-stub.js", "preview-firebase-stub.js", "visitas.js"]) {
  if (!existsSync(join(root, "preview", stubName))) { drift++; console.log(`MISSING-SOURCE preview/${stubName}`); continue; }
  const want = readFileSync(join(root, "preview", stubName), "utf8");
  const dst = join(root, "public/assets", stubName);
  if (!existsSync(dst) || readFileSync(dst, "utf8") !== want) {
    drift++;
    if (check) console.log(`DRIFT assets/${stubName}`);
    else { mkdirSync(dirname(dst), { recursive: true }); writeFileSync(dst, want); written++; console.log(`SYNC assets/${stubName}`); }
  }
}
for (const bin of ["assets/logo-mo.png", "assets/s07-foto-compartida.webp"]) {
  const src=join(root,bin),dst=join(root,"public",bin);
  if(!existsSync(src)){drift++;console.log(`MISSING-SOURCE ${bin}`);continue;}
  if(!existsSync(dst)||!readFileSync(src).equals(readFileSync(dst))){drift++;if(check)console.log(`DRIFT ${bin}`);else{mkdirSync(dirname(dst),{recursive:true});writeFileSync(dst,readFileSync(src));written++;console.log(`SYNC ${bin}`);}} }
console.log(check ? `check drift=${drift}` : `sync written=${written} drift=${drift}`);
process.exit(check && drift ? 1 : 0);
