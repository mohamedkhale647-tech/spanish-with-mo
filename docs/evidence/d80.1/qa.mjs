// D80.1 browser QA: local static server + Chromium (Playwright core).
// Usage: node docs/evidence/d80.1/qa.mjs <before|after>
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const phase = process.argv[2] || 'after';
const root = process.cwd();
const outDir = join(root, 'docs/evidence/d80.1', phase);
mkdirSync(outDir, { recursive: true });
const MIME = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.webmanifest':'application/manifest+json' };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = join(root, normalize(p).replace(/^(\.\.[/\\])+/, ''));
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise(r => server.listen(4179, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:4179';

const ROUTES = [
  ['home', '/'], ['como-funciona', '/es/como-funciona/'], ['metodo', '/es/metodo/'],
  ['niveles', '/es/niveles/'], ['acceso', '/es/acceso/'], ['reserva', '/es/reserva/'],
  ['preguntas', '/es/preguntas/'], ['clase', '/es/clase/'],
  ['sesion-s06', '/es/clase/b11-s06-quiero-que/'], ['panel', '/panel/'],
  ['login', '/login/'], ['profesor', '/app/profesor/'], ['alumnos', '/app/alumnos/'],
];
const WIDTHS = [360, 390, 430, 768, 1024, 1440];
const results = { phase, base: 'local static server (root tree)', routes: {}, shots: [] };

const browser = await chromium.launch();
async function probe(page, label) {
  return await page.evaluate(() => {
    const de = document.documentElement;
    const btns = [...document.querySelectorAll('.btn,button')].filter(e => e.offsetParent !== null || e.getClientRects().length);
    const small = btns.map(e => { const r = e.getBoundingClientRect(); return { t: (e.textContent||'').trim().slice(0,30), h: Math.round(r.height), w: Math.round(r.width) }; })
      .filter(b => b.h > 0 && b.h < 44);
    const variants = {};
    for (const v of ['btn','btn gold','btn ghost','btn secondary','btn navy','btn danger','btn success']) {
      const el = document.querySelector('.' + v.split(' ').join('.'));
      if (el) { const s = getComputedStyle(el); variants[v] = { bg: s.backgroundColor, color: s.color, radius: s.borderRadius, h: Math.round(el.getBoundingClientRect().height), fs: s.fontSize, fw: s.fontWeight }; }
    }
    return {
      title: document.title, theme: de.getAttribute('data-swm-theme'), dir: de.dir, lang: de.lang,
      overflowX: de.scrollWidth - de.clientWidth, scrollW: de.scrollWidth, clientW: de.clientWidth,
      smallTargets: small.slice(0, 8), smallCount: small.length, variants,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    };
  }).catch(e => ({ error: String(e).slice(0, 200) }));
}

for (const [name, path] of ROUTES) {
  results.routes[name] = { path, widths: {} };
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    const errors = [], failed = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
    page.on('pageerror', e => errors.push('pageerror: ' + String(e).slice(0, 160)));
    page.on('requestfailed', r => failed.push(r.url().replace(BASE, '') + ' ' + (r.failure()?.errorText || '')));
    page.on('response', r => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url().replace(BASE, '')); });
    let status = null;
    try { const resp = await page.goto(BASE + path, { waitUntil: 'load', timeout: 20000 }); status = resp?.status(); await page.waitForTimeout(600); }
    catch (e) { errors.push('goto: ' + String(e).slice(0, 160)); }
    const light = await probe(page, name);
    // dark
    await page.evaluate(() => { localStorage.setItem('swm_theme', 'dark'); document.documentElement.setAttribute('data-swm-theme', 'dark'); }).catch(()=>{});
    await page.waitForTimeout(250);
    const dark = await probe(page, name);
    results.routes[name].widths[w] = { status, light, dark, consoleErrors: [...new Set(errors)].slice(0,6), failed: [...new Set(failed)].slice(0,8) };
    if ((w === 390 || w === 1440) && ['home','clase','panel','profesor','acceso','sesion-s06'].includes(name)) {
      await page.evaluate(() => document.documentElement.setAttribute('data-swm-theme', 'light')).catch(()=>{});
      await page.waitForTimeout(200);
      await page.screenshot({ path: join(outDir, `${name}-${w}-light.png`) });
      results.shots.push(`${phase}/${name}-${w}-light.png`);
      await page.evaluate(() => document.documentElement.setAttribute('data-swm-theme', 'dark')).catch(()=>{});
      await page.waitForTimeout(200);
      await page.screenshot({ path: join(outDir, `${name}-${w}-dark.png`) });
      results.shots.push(`${phase}/${name}-${w}-dark.png`);
    }
    await ctx.close();
  }
  console.log(name, 'done');
}

// RTL + theme toggle + keyboard + form on home/reserva
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'load' }); await page.waitForTimeout(600);
  await page.evaluate(() => { document.documentElement.dir = 'rtl'; document.documentElement.lang = 'ar'; });
  await page.waitForTimeout(300);
  results.rtlHome390 = await probe(page, 'rtl');
  await page.screenshot({ path: join(outDir, 'home-390-rtl.png') }); results.shots.push(`${phase}/home-390-rtl.png`);
  // keyboard: tab through first 12 focusables, record focus visibility
  await page.evaluate(() => { document.documentElement.dir = 'ltr'; document.documentElement.lang = 'es'; });
  const focusTrail = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    focusTrail.push(await page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { tag: e.tagName, cls: (e.className||'').toString().slice(0,40), text: (e.textContent||'').trim().slice(0,30), outline: s.outlineStyle + ' ' + s.outlineWidth }; }));
  }
  results.keyboardHome = focusTrail;
  // theme persistence: set via localStorage key used by swm-theme.js, reload
  const themeKey = await page.evaluate(() => Object.keys(localStorage));
  results.localStorageKeys = themeKey;
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0,160)));
  await page.goto(BASE + '/es/reserva/', { waitUntil: 'load' }); await page.waitForTimeout(600);
  results.reservaForm = await page.evaluate(() => {
    const f = document.querySelector('form');
    return f ? { id: f.id, fields: [...f.querySelectorAll('input,select,textarea')].map(e => ({ name: e.name||e.id, type: e.type||e.tagName, required: !!e.required, h: Math.round(e.getBoundingClientRect().height) })) } : null;
  });
  results.reservaFormErrors = errs;
  await ctx.close();
}

// axe-core via @axe-core/playwright if resolvable
try {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  results.axe = {};
  for (const [name, path] of [['home','/'],['acceso','/es/acceso/'],['clase','/es/clase/'],['panel','/panel/'],['reserva','/es/reserva/']]) {
    for (const theme of ['light','dark']) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await ctx.newPage();
      await page.goto(BASE + path, { waitUntil: 'load' }); await page.waitForTimeout(600);
      if (theme === 'dark') { await page.evaluate(() => document.documentElement.setAttribute('data-swm-theme','dark')); await page.waitForTimeout(250); }
      const r = await new AxeBuilder({ page }).analyze();
      results.axe[`${name}-${theme}-390`] = r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help }));
      await ctx.close();
    }
  }
} catch (e) { results.axe = { error: String(e).slice(0, 300) }; }

await browser.close(); server.close();
writeFileSync(join(root, 'docs/evidence/d80.1', `browser-${phase}.json`), JSON.stringify(results, null, 1));
// summary
for (const [name, r] of Object.entries(results.routes)) {
  for (const w of WIDTHS) {
    const x = r.widths[w];
    const flags = [];
    if (x.light.overflowX > 0) flags.push(`overflowL=${x.light.overflowX}`);
    if (x.dark.overflowX > 0) flags.push(`overflowD=${x.dark.overflowX}`);
    if (x.light.smallCount) flags.push(`smallL=${x.light.smallCount}`);
    if (x.consoleErrors.length) flags.push(`console=${x.consoleErrors.length}`);
    if (flags.length) console.log(name, w, flags.join(' '));
  }
}
console.log('shots', results.shots.length, 'axe', JSON.stringify(results.axe).slice(0, 400));
