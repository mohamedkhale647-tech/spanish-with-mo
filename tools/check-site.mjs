#!/usr/bin/env node
// Comprobación ligera de Spanish with Mo — Node built-in, sin dependencias.
// Uso: node tools/check-site.mjs
// Verifica en las sesiones B1.1 (es/clase/*/index.html):
//   1. Etiquetas div/section/details sin cerrar o mal anidadas.
//   2. Distribución de claves A/B/C (data-ok="1" y data-opcion="0" = correcta).
//   3. Placeholders pendientes (DESDE EL INICIO / frase literal pendiente).
//   4. Enlaces internos obvios rotos (href/src locales que no existen).
// Sale con código 1 si hay errores duros; los pendientes son avisos.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const claseDir = join(root, 'es', 'clase');
const sessions = readdirSync(claseDir)
  .filter((d) => statSync(join(claseDir, d)).isDirectory())
  .sort();

let hardErrors = 0;
let warnings = 0;
const lines = [];

function stripNoise(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
}

function checkTags(html, file) {
  const clean = stripNoise(html);
  const stack = [];
  const re = /<(\/?)(div|section|details)\b[^>]*?(\/?)>/gi;
  let m;
  const problems = [];
  while ((m = re.exec(clean)) !== null) {
    const [, closing, tag, selfClose] = m;
    const t = tag.toLowerCase();
    if (selfClose) continue;
    if (!closing) {
      stack.push(t);
    } else if (stack.length && stack[stack.length - 1] === t) {
      stack.pop();
    } else if (stack.includes(t)) {
      // Cierre que salta etiquetas abiertas: mal anidado / sin cerrar dentro.
      const skipped = [];
      while (stack.length && stack[stack.length - 1] !== t) skipped.push(stack.pop());
      stack.pop();
      problems.push(`</${t}> cierra con sin cerrar dentro: ${skipped.join(', ')}`);
    } else {
      problems.push(`</${t}> sin apertura`);
    }
  }
  if (stack.length) problems.push(`sin cerrar al final: ${stack.join(', ')}`);
  for (const p of problems) {
    hardErrors++;
    lines.push(`  ERROR etiquetas ${file}: ${p}`);
  }
  return problems.length;
}

function checkKeys(html, file) {
  // Botones de opción: <button ... data-ok="1|0" ...><b>A ·</b> texto</button>
  //                   <button ... data-opcion="0|1" ...><b>B ·</b> texto</button>
  const counts = { A: 0, B: 0, C: 0, otra: 0 };
  let total = 0;
  const re = /<button\b[^>]*\bdata-(ok|opcion)="([01])"[^>]*>([\s\S]*?)<\/button>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const [, kind, val, inner] = m;
    const isCorrect = kind === 'ok' ? val === '1' : val === '0';
    if (!isCorrect) continue;
    const letter = (inner.match(/<b>\s*([ABC])\b/) || [])[1];
    total++;
    if (letter && counts[letter] !== undefined) counts[letter]++;
    else counts.otra++;
  }
  if (total === 0) {
    warnings++;
    lines.push(`  AVISO claves ${file}: 0 ejercicios de opciones detectados`);
    return counts;
  }
  const maxShare = Math.max(counts.A, counts.B, counts.C) / total;
  const dist = `A ${counts.A} · B ${counts.B} · C ${counts.C}` +
    (counts.otra ? ` · otra ${counts.otra}` : '') + ` (total ${total})`;
  if (maxShare > 0.6) {
    hardErrors++;
    lines.push(`  ERROR claves ${file}: distribución desequilibrada ${dist}`);
  } else {
    lines.push(`  OK claves ${file}: ${dist}`);
  }
  return counts;
}

function checkPlaceholders(html, file) {
  const desde = (html.match(/DESDE EL INICIO/g) || []).length;
  const frase = (html.match(/frase literal[^<]{0,40}pendiente/gi) || []).length;
  if (desde || frase) {
    warnings++;
    lines.push(
      `  AVISO pendientes ${file}: DESDE EL INICIO ×${desde}, frase literal pendiente ×${frase}`
    );
  }
  return { desde, frase };
}

function checkLinks(html, file, fileDir) {
  const re = /\b(?:href|src)="([^"]+)"/gi;
  let m;
  let broken = 0;
  let checked = 0;
  while ((m = re.exec(html)) !== null) {
    let url = m[1].trim();
    if (!url || url.startsWith('#') || url.startsWith('data:') ||
        url.startsWith('mailto:') || url.startsWith('tel:') ||
        url.startsWith('javascript:') || url.includes('${')) continue;
    if (/^https?:\/\//i.test(url) || url.startsWith('//')) continue;
    url = url.split('#')[0].split('?')[0];
    if (!url) continue;
    checked++;
    let target;
    try { url = decodeURIComponent(url); } catch { /* deja la URL tal cual */ }
    if (url.startsWith('/')) target = join(root, url);
    else target = resolve(fileDir, url);
    const ok = existsSync(target) ||
      existsSync(join(target, 'index.html')) ||
      existsSync(target + '.html');
    if (!ok) {
      broken++;
      hardErrors++;
      lines.push(`  ERROR enlace ${file}: ${m[1]} no existe`);
    }
  }
  return { checked, broken };
}

console.log('Spanish with Mo — comprobación ligera (tools/check-site.mjs)');
console.log(`Sesiones: ${sessions.length} en es/clase/`);
let totalKeys = { A: 0, B: 0, C: 0, otra: 0 };
let totalDesde = 0;
let totalFrase = 0;
let totalLinks = 0;
let totalBroken = 0;

for (const s of sessions) {
  const file = `es/clase/${s}/index.html`;
  const path = join(claseDir, s, 'index.html');
  if (!existsSync(path)) {
    hardErrors++;
    lines.push(`  ERROR ${file}: no existe`);
    continue;
  }
  const html = readFileSync(path, 'utf8');
  lines.push(`- ${s}`);
  const tagProblems = checkTags(html, file);
  if (!tagProblems) lines.push(`  OK etiquetas ${file}: div/section/details cerrados`);
  const keys = checkKeys(html, file);
  for (const k of Object.keys(totalKeys)) totalKeys[k] += keys[k];
  const ph = checkPlaceholders(html, file);
  totalDesde += ph.desde;
  totalFrase += ph.frase;
  const links = checkLinks(html, file, dirname(path));
  totalLinks += links.checked;
  totalBroken += links.broken;
  lines.push(`  enlaces internos comprobados: ${links.checked}, rotos: ${links.broken}`);
}

console.log(lines.join('\n'));
const keyTotal = totalKeys.A + totalKeys.B + totalKeys.C + totalKeys.otra;
console.log('Resumen:');
console.log(`  claves totales: A ${totalKeys.A} · B ${totalKeys.B} · C ${totalKeys.C}` +
  (totalKeys.otra ? ` · otra ${totalKeys.otra}` : '') + ` (total ${keyTotal})`);
console.log(`  pendientes: DESDE EL INICIO ×${totalDesde}, frase literal pendiente ×${totalFrase}`);
console.log(`  enlaces internos: ${totalLinks} comprobados, ${totalBroken} rotos`);
console.log(`  errores duros: ${hardErrors} · avisos: ${warnings}`);
process.exit(hardErrors ? 1 : 0);
