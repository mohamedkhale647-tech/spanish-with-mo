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
  "biblioteca", "pagos", "asistencia", "historial", "directorio", "expresiones",
];
const EXACT_ASSETS = [
  "app/student.css", "assets/swm-pages.css", "assets/swm-theme.css",
  "assets/swm-type.css", "assets/swm-contract.css", "assets/swm-contract.js",
  "assets/swm-nav.js", "assets/swm-store.js", "assets/swm-i18n.js",
  "assets/swm-ia.css", "assets/swm-ia.js", "assets/swm-auth.css",
  "assets/swm-redirect.css", "assets/swm-redirect.js",
  "assets/swm-session-shell.css", "assets/swm-session-shell.js",
  "assets/swm-activity.js", "assets/swm-present.js",
  "assets/swm-plugins.js", "assets/swm-placement.js", "core/site-guards.css",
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
  for (const lv of ["a1", "a2", "b1"]) walk(`sesiones/${lv}`);
  return out;
}
const FIREBASE = /https:\/\/www\.gstatic\.com\/firebasejs\/10\.12\.2\/firebase-(app|auth|firestore)\.js/g;
function transform(rel, text) {
  // fix-all-20261230: TODO archivo servido en public/ que importe Firebase
  // se sustituye por el stub sintético (antes swm-activity/swm-present
  // conservaban el Firebase real dentro del preview).
  if (rel === "assets/swm-theme.js")
    return text.replace(FIREBASE, "/assets/preview-firebase-stub.js");
  return text.replace(FIREBASE, "/assets/preview-student-firebase-stub.js");
}
const jobs = [];
for (const d of DESTINATIONS) jobs.push(`${d}/index.html`);
jobs.push(...sesionesTree(), ...EXACT_ASSETS, "app/student.js", "assets/swm-pages.js", "assets/swm-theme.js", "es/videos/index.html", "es/test-nivel.html", "es/expresiones/index.html");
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
for (const stubName of ["preview-student-firebase-stub.js", "preview-firebase-stub.js"]) {
  const want = readFileSync(join(root, "preview", stubName), "utf8");
  const dst = join(root, "public/assets", stubName);
  if (!existsSync(dst) || readFileSync(dst, "utf8") !== want) {
    drift++;
    if (check) console.log(`DRIFT assets/${stubName}`);
    else { mkdirSync(dirname(dst), { recursive: true }); writeFileSync(dst, want); written++; console.log(`SYNC assets/${stubName}`); }
  }
}
{ const src=join(root,"assets/logo-mo.png"),dst=join(root,"public/assets/logo-mo.png");
  if(!existsSync(dst)||!readFileSync(src).equals(readFileSync(dst))){drift++;if(check)console.log("DRIFT assets/logo-mo.png");else{mkdirSync(dirname(dst),{recursive:true});writeFileSync(dst,readFileSync(src));written++;console.log("SYNC assets/logo-mo.png");}} }
console.log(check ? `check drift=${drift}` : `sync written=${written} drift=${drift}`);
process.exit(check && drift ? 1 : 0);
