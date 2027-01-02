// D80.1 login/access QA. Usage: node docs/evidence/d80.1-login-access/qa.mjs <before|after>
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
const phase = process.argv[2] || 'after';
const root = process.cwd();
const outDir = join(root, 'docs/evidence/d80.1-login-access', phase);
mkdirSync(outDir, { recursive: true });
const MIME = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.webmanifest':'application/manifest+json' };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const data = await readFile(join(root, normalize(p).replace(/^(\.\.[\/\\])+/, '')));
    res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(data);
  } catch { res.writeHead(404); res.end('nf'); }
});
await new Promise(r => server.listen(4182, '127.0.0.1', r));
const browser = await chromium.launch();
const results = { phase, cells: {} };
for (const [name, path] of [['login','/login/?next=%2Fapp%2Fprofesor%2F'],['acceso','/es/acceso/']]) {
  for (const w of [390,1440]) for (const theme of ['light','dark']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0,140)));
    await page.addInitScript(t => { try{localStorage.setItem('swm_theme',t)}catch(e){} }, theme);
    await page.goto('http://127.0.0.1:4182' + path, { waitUntil: 'load', timeout: 20000 }).catch(()=>{});
    await page.waitForTimeout(900);
    const probe = await page.evaluate(() => {
      const de = document.documentElement, R = e => e ? e.getBoundingClientRect() : null;
      const wrap = document.querySelector('.auth-wrap'), top = document.querySelector('.auth-topbar,header .wrap.nav,header');
      const card = document.querySelector('.auth-card'), foot = document.querySelector('footer');
      const bg = wrap ? getComputedStyle(wrap).backgroundImage : '';
      const stops = [...bg.matchAll(/(\d+(?:\.\d+)?)px/g)].map(m => +m[1]);
      const strip = stops.length ? Math.max(...stops) : null;
      const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
      const small = [...document.querySelectorAll('button,a,input')].filter(vis)
        .map(e => ({t:(e.textContent||e.id||'').trim().slice(0,24), h:Math.round(R(e).height)}))
        .filter(b => b.h > 0 && b.h < 44);
      const row = sel => { const e=document.querySelector(sel); return e?{y:Math.round(R(e).y),h:Math.round(R(e).height),x:Math.round(R(e).x),w:Math.round(R(e).width)}:null };
      return {
        theme: de.getAttribute('data-swm-theme'), overflowX: de.scrollWidth - de.clientWidth,
        stripPx: strip, topbar: row('.auth-topbar,header .wrap.nav,header'),
        brand: row('.auth-brand,header .brand'), lang: row('.swm-lang'), themeBtn: row('#swm-theme-btn'),
        langTotal: document.querySelectorAll('.swm-lang').length,
        themeTotal: document.querySelectorAll('#swm-theme-btn').length,
        langInFooter: document.querySelectorAll('footer .swm-lang,footer select').length,
        cardTop: card ? Math.round(R(card).y) : null,
        cardGold: card ? getComputedStyle(card).borderTopWidth + ' ' + getComputedStyle(card).borderTopColor : null,
        goldCutPx: (strip!=null && card) ? Math.max(0, Math.round(strip - R(card).y)) : null,
        footer: foot ? { text: foot.textContent.replace(/\s+/g,' ').trim().slice(0,120),
          bottomGap: Math.round(de.scrollHeight - (R(foot).y + scrollY + R(foot).height)) } : null,
        smallCount: small.length, small: small.slice(0,5),
        msg: (document.getElementById('m')||{}).textContent || null,
      };
    });
    probe.pageErrors = errors;
    results.cells[`${name}-${w}-${theme}`] = probe;
    await page.screenshot({ path: join(outDir, `${name}-${w}-${theme}.png`), fullPage: w===390 });
    await ctx.close();
  }
}
await browser.close(); server.close();
writeFileSync(join(root,'docs/evidence/d80.1-login-access',`browser-${phase}.json`), JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
