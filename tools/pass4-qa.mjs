/* Pass 4 visual QA harness (dev-only). Serves repo root locally, captures
   Live Session Mode + Study Book Mode at 360/390/430/desktop, runs click
   journeys, overflow/touch metrics and axe. Evidence -> your_files. */
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "..", "your_files", "swm-pass4-two-modes");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".json": "application/json", ".mp3": "audio/mpeg" };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ""));
    if (!(await stat(f)).isFile()) throw 0;
    res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(await readFile(f));
  } catch { res.writeHead(404); res.end("404"); }
});
await new Promise((r) => server.listen(4180, "127.0.0.1", r));
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const manifest = [];
const BASE = "http://127.0.0.1:4180";

async function shot(name, url, width, opts = {}) {
  const page = await browser.newPage({ viewport: { width, height: width > 900 ? 900 : 844 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await page.goto(BASE + url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(opts.wait || 900);
  if (opts.scrollTo) await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView(), opts.scrollTo);
  if (opts.click) { await page.click(opts.click); await page.waitForTimeout(600); }
  await page.waitForTimeout(250);
  const metrics = await page.evaluate(() => {
    const de = document.documentElement;
    const small = [...document.querySelectorAll("a,button")]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 44 && getComputedStyle(el).visibility !== "hidden"; })
      .map((el) => (el.textContent || "").trim().slice(0, 30)).slice(0, 8);
    return {
      overflowX: de.scrollWidth - de.clientWidth,
      height: de.scrollHeight,
      bodyFont: getComputedStyle(document.body).fontSize,
      smallTargets: small,
      title: document.title,
    };
  });
  await page.screenshot({ path: path.join(OUT, name + ".png") });
  manifest.push({ name, url, width, ...metrics, pageErrors: errors });
  console.log(name, width, "overflow", metrics.overflowX, "h", metrics.height, "small", metrics.smallTargets.length, "errors", errors.length);
  return page;
}

/* Overview mode entry */
for (const w of [360, 390, 430, 1440]) await (await shot(`overview_s06_${w}`, "/sesiones/b1/b1-1/06/", w)).close();
/* Live mode S06 sections + S01 */
for (const w of [360, 390, 430, 1440]) await (await shot(`live_s06_escucha_${w}`, "/es/clase/b11-s06-quiero-que/#s1", w)).close();
for (const w of [390, 1440]) {
  await (await shot(`live_s06_gramatica_${w}`, "/es/clase/b11-s06-quiero-que/#s2", w)).close();
  await (await shot(`live_s06_conversacion_${w}`, "/es/clase/b11-s06-quiero-que/#s5", w)).close();
  await (await shot(`live_s01_escucha_${w}`, "/es/clase/b11-s01-anecdotas/#s1", w)).close();
  await (await shot(`live_s04_video_${w}`, "/es/clase/b11-s04-harias-tu/#s3", w)).close();
}
/* Book mode: cover, grammar, reading, vocab, conversation, review */
for (const w of [360, 390, 430, 1440]) await (await shot(`book_s06_portada_${w}`, "/sesiones/b1/b1-1/06/libro/", w)).close();
for (const w of [390, 1440]) {
  await (await shot(`book_s06_gramatica_${w}`, "/sesiones/b1/b1-1/06/libro/#capitulo-2", w)).close();
  await (await shot(`book_s06_lectura_${w}`, "/sesiones/b1/b1-1/06/libro/#capitulo-4", w)).close();
  await (await shot(`book_s01_gramatica_${w}`, "/sesiones/b1/b1-1/01/libro/#capitulo-2", w)).close();
  await (await shot(`book_s04_conversacion_${w}`, "/sesiones/b1/b1-1/04/libro/#capitulo-5", w)).close();
  await (await shot(`book_s08_portada_${w}`, "/sesiones/b1/b1-1/08/libro/", w)).close();
  await (await shot(`book_s06_repaso_${w}`, "/sesiones/b1/b1-1/06/libro/#repaso-final", w)).close();
}

/* Click journey: overview -> live -> book -> pdf link; live timers; answers hidden */
const journey = [];
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(BASE + "/sesiones/b1/b1-1/06/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  journey.push(["overview modes visible", await page.locator(".swm-mode").count()]);
  await page.click(".swm-mode-live");
  await page.waitForTimeout(1200);
  journey.push(["live url", page.url()]);
  journey.push(["modebar current", await page.locator('.swm-modebar a[aria-current="page"]').textContent()]);
  journey.push(["live focus strips", await page.locator(".swm-live-focus").count()]);
  await page.goto(BASE + "/es/clase/b11-s06-quiero-que/#s5", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  journey.push(["conversation method items", await page.locator(".swm-live-method li").count()]);
  await page.click('.swm-live-timers button[data-cuenta="30"]');
  await page.waitForTimeout(1400);
  journey.push(["timer 30s counting", await page.locator(".swm-live-timers .cuenta").first().textContent()]);
  journey.push(["answers closed on load", await page.evaluate(() => document.querySelectorAll("details[open]").length)]);
  await page.click('.swm-modebar a[href$="/libro/"]');
  await page.waitForTimeout(1000);
  journey.push(["book url", page.url()]);
  journey.push(["book chapters", await page.locator(".book-chapter").count()]);
  journey.push(["book answer labels", await page.evaluate(() => (document.body.innerText.match(/Ver respuesta esperada/g) || []).length)]);
  const pdfHref = await page.locator('.book-top a[download]').getAttribute("href");
  const pdfRes = await page.request.get(BASE + pdfHref);
  journey.push(["pdf status/type/bytes", pdfRes.status(), pdfRes.headers()["content-type"], (await pdfRes.body()).length]);
  await page.screenshot({ path: path.join(OUT, "journey_book_390.png") });
  await page.close();
}
console.log("JOURNEY", JSON.stringify(journey));

/* Axe on key routes */
const axeResults = {};
for (const [name, url] of [["overview", "/sesiones/b1/b1-1/06/"], ["live-s06", "/es/clase/b11-s06-quiero-que/#s1"], ["book-s06", "/sesiones/b1/b1-1/06/libro/"], ["book-s01", "/sesiones/b1/b1-1/01/libro/"]]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(BASE + url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  axeResults[name] = res.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
  console.log("AXE", name, JSON.stringify(axeResults[name]));
  await ctx.close();
}

await writeFile(path.join(OUT, "manifest.json"), JSON.stringify({ manifest, journey, axeResults }, null, 2));
await browser.close();
server.close();
console.log("Evidence:", OUT);
