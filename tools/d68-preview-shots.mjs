import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const phase = process.argv[2] || 'after';
const out = '/home/hatch/workspace/your_files/swm-d68-preview-rejection/screenshots';
mkdirSync(out, { recursive: true });
const server = spawn('node', ['tools/toolchain-server.mjs'], { cwd: '/home/hatch/workspace/swm-mobile-redesign', stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1200));
const browser = await chromium.launch({ headless: true });
const results = {};
for (const lang of ['es', 'en']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); await page.route('**/*', r => r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort());
  await page.addInitScript(l => { try { localStorage.setItem('swm_lang', l); localStorage.setItem('swm-lang', l); localStorage.setItem('lang', l); } catch {} }, lang);
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  const shot = async (name, locator) => {
    if (locator) await locator.scrollIntoViewIfNeeded().catch(() => {});
    await page.waitForTimeout(120);
    await page.screenshot({ path: `${out}/${phase}-${name}-${lang}-390.png` });
  };
  await shot('header');
  const burger = page.locator('button[aria-expanded]').first();
  if (await burger.count()) { await burger.click().catch(() => {}); await page.waitForTimeout(120); await page.screenshot({ path: `${out}/${phase}-menu-${lang}-390.png` }); await page.keyboard.press('Escape'); }
  const sessionsTab = page.locator('#swm-mobile-views button[data-view="sessions"]');
  if (await sessionsTab.count()) await sessionsTab.click().catch(() => {});
  await shot('gated', page.locator('#curso-b11'));
  const methodTab=page.locator('#swm-mobile-views button[data-view="method"]'); if(await methodTab.count()) await methodTab.click().catch(()=>{}); await shot('step05', page.locator('#metodo .card:nth-child(5)')); await shot('sample05', page.locator('#muestra .sample article:nth-child(5)'));
  const howTab=page.locator('#swm-mobile-views button[data-view="how"]'); if(await howTab.count()) await howTab.click().catch(()=>{}); await shot('badges', page.locator('#como'));
  await shot('footer', page.locator('.swm-foot-route'));
  results[lang] = await page.evaluate(() => {
    const txt = s => document.querySelector(s)?.textContent?.trim().replace(/\s+/g, ' ') || '';
    const cs = s => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { text: e.textContent.trim().replace(/\s+/g,' '), display:c.display, visibility:c.visibility, color:c.color, background:c.backgroundColor, fontWeight:c.fontWeight, fontVariantNumeric:c.fontVariantNumeric, width:r.width, height:r.height }; };
    return {
      lang: document.documentElement.lang,
      h1: txt('h1'),
      teacher: txt('#profesor-titulo'),
      menuText: txt('#menu-principal'),
      gatedGrid: cs('#curso-b11 .sgrid'),
      gatedSelector: cs('#curso-b11 .swm-gated-selector'),
      pexelsVisible: [...document.querySelectorAll('#curso-b11 .credit')].filter(e => e.offsetParent !== null).length,
      step05: txt('#metodo .card:nth-child(5)'),
      badge: cs('#metodo .card:nth-child(5) .num'),
      footerCourse: cs('.swm-foot-course'),
      footerRoute: txt('.swm-foot-route'),
      overflow: document.documentElement.scrollWidth - innerWidth,
      height: document.documentElement.scrollHeight,
    };
  });
  results[lang].pageerrors = errors;
  await ctx.close();
}
await browser.close(); server.kill();
writeFileSync(`/home/hatch/workspace/your_files/swm-d68-preview-rejection/${phase}-metrics.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
