// Auditoría rápida de botones/enlaces/seguridad básica (ui-ux-pro-max dentro de la identidad).
// Uso: node tools/audit-buttons.mjs  · Sale 1 si hay IDs duplicados o viewport/alt ausentes.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const root = new URL('..', import.meta.url).pathname;
const html = [];
(function walk(d){ for (const n of readdirSync(d)) { if (n.startsWith('.') || n==='node_modules' || n==='public') continue;
  const p = join(d,n); if (statSync(p).isDirectory()) walk(p); else if (n.endsWith('.html')) html.push(p); } })(root);
let buttons=0, links=0, onclick=0, imgs=0, noAlt=0, noViewport=0; const dup=[];
for (const p of html) { const s = readFileSync(p,'utf8');
  buttons += (s.match(/<button\b/gi)||[]).length;
  links += (s.match(/<a\b/gi)||[]).length;
  onclick += (s.match(/\bonclick\s*=/gi)||[]).length;
  if (!/name=["']viewport["']/.test(s)) noViewport++;
  for (const tag of s.match(/<img\b[^>]*>/gi)||[]) { imgs++; if (!/\balt=/.test(tag)) noAlt++; }
  const ids = [...s.matchAll(/\bid=["']([^"']+)/g)].map(m=>m[1]);
  const seen = new Set(), d = new Set();
  for (const id of ids) (seen.has(id) ? d : seen).add(id);
  if (d.size) dup.push(p.replace(root,'') + ': ' + [...d].join(','));
}
console.log(`Páginas HTML: ${html.length} · botones: ${buttons} · enlaces: ${links} · onclick inline: ${onclick}`);
console.log(`Imágenes: ${imgs} · sin alt: ${noAlt} · sin viewport: ${noViewport} · archivos con IDs duplicados: ${dup.length}`);
dup.forEach(x=>console.log('  DUP ' + x));
process.exit(dup.length || noAlt || noViewport ? 1 : 0);
