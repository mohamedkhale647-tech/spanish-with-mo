// D80.1-auth QA: local static server + worker gate harness + Chromium.
// Usage: node docs/evidence/d80.1-auth/qa.mjs <before|after>
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const phase = process.argv[2] || 'after';
const root = process.cwd();
const outDir = join(root, 'docs/evidence/d80.1-auth', phase);
mkdirSync(outDir, { recursive: true });
const MIME = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.webmanifest':'application/manifest+json' };

// Worker gate harness: unauthenticated /app/profesor/ exactly as served.
const worker = (await import(join(root, 'src/worker.js'))).default;
const gateEnv = { ASSETS: { fetch: async () => new Response('nf', { status: 404 }) } };
const gateResp = await worker.fetch(new Request('https://example.test/app/profesor/'), gateEnv);
const gateHtml = await gateResp.text();
const gateStatus = gateResp.status;

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/gate-profesor/') { res.writeHead(gateStatus, { 'content-type': 'text/html; charset=utf-8' }); res.end(gateHtml); return; }
    if (p.endsWith('/')) p += 'index.html';
    const file = join(root, normalize(p).replace(/^(\.\.[/\\])+/, ''));
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise(r => server.listen(4181, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:4181';
const results = { phase, gateStatus, routes: {}, anchor: {}, shots: [] };
const browser = await chromium.launch();

async function probe(page) {
  return page.evaluate(() => {
    const de = document.documentElement;
    const vis = e => e && (e.offsetParent !== null || e.getClientRects().length);
    const brandImg = document.querySelector('header .brand img,header .logo img,.auth-brand img,.gate-brand img');
    const brand = document.querySelector('header .brand,header .logo,.auth-brand,.gate-brand');
    const langInFooter = document.querySelectorAll('footer .swm-lang,footer .gate-lang,footer select').length;
    const langTotal = document.querySelectorAll('.swm-lang,.gate-lang').length;
    const themeTotal = document.querySelectorAll('#swm-theme-btn,.gate-theme,[data-swm-theme-btn]').length;
    const footer = document.querySelector('footer');
    const small = [...document.querySelectorAll('.btn,button,a')].filter(vis)
      .map(e => { const r = e.getBoundingClientRect(); return { t:(e.textContent||'').trim().slice(0,28), h:Math.round(r.height), w:Math.round(r.width) }; })
      .filter(b => b.h > 0 && b.h < 44 && b.w > 0);
    const card = document.querySelector('.gate-card,.auth-card');
    const cardR = card ? card.getBoundingClientRect() : null;
    const cta = document.querySelector('.gate-primary,#go');
    return {
      url: location.pathname + location.hash, title: document.title,
      theme: de.getAttribute('data-swm-theme'),
      overflowX: de.scrollWidth - de.clientWidth,
      brandImg: brandImg ? { src: brandImg.getAttribute('src'), w: Math.round(brandImg.getBoundingClientRect().width), h: Math.round(brandImg.getBoundingClientRect().height), complete: brandImg.complete, natural: brandImg.naturalWidth, visible: vis(brandImg) } : null,
      brandText: brand ? brand.textContent.trim().slice(0, 40) : null,
      brandRect: brand ? { x: Math.round(brand.getBoundingClientRect().x), w: Math.round(brand.getBoundingClientRect().width) } : null,
      langInFooter, langTotal, themeTotal,
      footerText: footer ? footer.textContent.replace(/\s+/g,' ').trim().slice(0, 160) : null,
      smallCount: small.length, small: small.slice(0, 6),
      cardCenterDelta: cardR ? Math.round((cardR.x + cardR.width/2) - innerWidth/2) : null,
      ctaH: cta ? Math.round(cta.getBoundingClientRect().height) : null,
      gateMsg: (document.getElementById('m')||{}).textContent || null,
      retryVisible: !!document.querySelector('#gateRetry:not([hidden])'),
    };
  }).catch(e => ({ error: String(e).slice(0, 200) }));
}

const ROUTES = [['home','/'],['login','/login/'],['panel','/panel/'],['gate-profesor','/gate-profesor/'],['metodo','/es/metodo/']];
for (const [name, path] of ROUTES) {
  results.routes[name] = {};
  for (const w of [360,390,768,1440]) {
    for (const theme of ['light','dark']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(String(e).slice(0,140)));
      await page.addInitScript(t => { try { localStorage.setItem('swm_theme', t); } catch(e){} }, theme);
      let status = null;
      try { const r = await page.goto(BASE + path, { waitUntil: 'load', timeout: 20000 }); status = r?.status(); } catch(e) { errors.push('goto '+String(e).slice(0,120)); }
      await page.waitForTimeout(name === 'gate-profesor' ? 4200 : 900);
      const data = await probe(page);
      results.routes[name][`${w}-${theme}`] = { status, ...data, pageErrors: errors.slice(0,4) };
      if ((w === 390 || w === 1440) && ['home','login','gate-profesor'].includes(name)) {
        const f = `${name}-${w}-${theme}.png`;
        await page.screenshot({ path: join(outDir, f) });
        results.shots.push(f);
      }
      await ctx.close();
    }
  }
}

// Anchor landing: direct load with hash, wait footer injection, measure.
for (const theme of ['light','dark']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.addInitScript(t => { try { localStorage.setItem('swm_theme', t); } catch(e){} }, theme);
  await page.goto(BASE + '/es/metodo/#conversacion', { waitUntil: 'load', timeout: 20000 }).catch(()=>{});
  await page.waitForTimeout(1600);
  const m = await page.evaluate(() => {
    const el = document.getElementById('conversacion');
    const header = document.querySelector('header');
    const r = el ? el.getBoundingClientRect() : null;
    return { elTop: r ? Math.round(r.top) : null, headerH: header ? Math.round(header.getBoundingClientRect().height) : null,
      headerBottom: header ? Math.round(header.getBoundingClientRect().bottom) : null,
      scrollY: Math.round(scrollY), scrollMarginTop: el ? getComputedStyle(el).scrollMarginTop : null,
      footerInjected: !!document.querySelector('.swm-footer-pro'), overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  results.anchor[theme] = m;
  const f = `metodo-conversacion-390-${theme}.png`;
  await page.screenshot({ path: join(outDir, f) });
  results.shots.push(f);
  await ctx.close();
}

await browser.close();
server.close();
writeFileSync(join(root, 'docs/evidence/d80.1-auth', `browser-${phase}.json`), JSON.stringify(results, null, 2));
console.log(JSON.stringify({ phase, gateStatus, anchor: results.anchor,
  home390: results.routes.home['390-light'], login390: results.routes.login['390-light'],
  gate390: results.routes['gate-profesor']['390-light'], shots: results.shots }, null, 2));
