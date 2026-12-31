/* Mobile + teacher review QA (dev-only). Usage: node tools/mobile-teacher-qa.mjs before|after */
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const phase = process.argv[2] || "after";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "..", "your_files", "swm-mobile-teacher-review", phase);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".json": "application/json", ".mp3": "audio/mpeg", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.startsWith("/api/")) { res.writeHead(401, { "content-type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "unauthorized-local-qa" })); return; }
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ""));
    if (!(await stat(f)).isFile()) throw 0;
    res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(await readFile(f));
  } catch { res.writeHead(404); res.end("404"); }
});
await new Promise((r) => server.listen(4181, "127.0.0.1", r));
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const BASE = "http://127.0.0.1:4181";
const manifest = [];

const ROUTES = [
  ["home", "/", "public"], ["niveles", "/niveles/", "public"], ["login", "/login/", "public"],
  ["student-panel", "/panel/", "student"], ["aprendizaje", "/aprendizaje/", "student"],
  ["b11-index", "/sesiones/b1/b1-1/", "student"], ["overview-s06", "/sesiones/b1/b1-1/06/", "student"],
  ["live-s01", "/es/clase/b11-s01-anecdotas/#s1", "live"], ["live-s06", "/es/clase/b11-s06-quiero-que/#s1", "live"],
  ["live-s06-conv", "/es/clase/b11-s06-quiero-que/#s5", "live"],
  ["book-s06", "/sesiones/b1/b1-1/06/libro/", "book"], ["book-s06-lectura", "/sesiones/b1/b1-1/06/libro/#capitulo-4", "book"],
  ["repaso", "/repaso/", "student"], ["progreso", "/progreso/", "student"], ["mis-tareas", "/mis-tareas/", "student"],
  ["teacher-home", "/app/profesor/", "teacher"], ["teacher-alumnos", "/app/alumnos/", "teacher"],
  ["teacher-calendario", "/app/calendario/", "teacher"], ["teacher-tareas", "/app/tareas/", "teacher"],
  ["teacher-rendimiento", "/app/rendimiento/", "teacher"], ["teacher-herramientas", "/app/herramientas/", "teacher"],
  ["teacher-acceso", "/app/acceso/", "teacher"],
];
const KEY = new Set(["home", "student-panel", "overview-s06", "live-s01", "live-s06", "book-s06", "teacher-home", "teacher-alumnos", "teacher-calendario", "teacher-herramientas"]);

async function shot(name, url, area, width) {
  const page = await browser.newPage({ viewport: { width, height: 844 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 140)));
  let status = 0;
  try { const r = await page.goto(BASE + url, { waitUntil: "domcontentloaded", timeout: 20000 }); status = r?.status() || 0; } catch (e) { errors.push("goto:" + String(e).slice(0, 100)); }
  await page.waitForTimeout(1100);
  const m = await page.evaluate(() => {
    const de = document.documentElement;
    const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const small = [...document.querySelectorAll("a,button,[role=button]")].filter(vis)
      .filter((el) => el.getBoundingClientRect().height < 44)
      .map((el) => `${(el.textContent || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 28)}:${Math.round(el.getBoundingClientRect().height)}`).slice(0, 10);
    const fixed = [...document.querySelectorAll("body *")].filter((el) => vis(el) && ["fixed", "sticky"].includes(getComputedStyle(el).position))
      .map((el) => { const r = el.getBoundingClientRect(); return `${el.tagName.toLowerCase()}.${(el.className || "").toString().split(" ")[0]}@${Math.round(r.top)}-${Math.round(r.bottom)}h${Math.round(r.height)}`; }).slice(0, 12);
    const h1 = document.querySelector("h1")?.textContent?.trim().replace(/\s+/g, " ").slice(0, 80) || "";
    const text = document.body.innerText.replace(/\s+/g, " ").slice(0, 300);
    return { overflowX: de.scrollWidth - de.clientWidth, height: de.scrollHeight, title: document.title, h1, small, fixed, text,
      modebar: !!document.querySelector(".swm-modebar"), dock: !!document.querySelector(".swm-repaso-dock,[class*=dock]"),
      bottomNav: document.querySelectorAll("[class*=bottom]").length };
  }).catch((e) => ({ error: String(e).slice(0, 120) }));
  const file = `${name}_${width}.png`;
  await page.screenshot({ path: path.join(OUT, file) }).catch(() => {});
  manifest.push({ name, url, area, width, status, file, ...m, pageErrors: errors });
  console.log(phase, name, width, "ov", m.overflowX, "h", m.height, "small", m.small?.length, "fixed", m.fixed?.join("|"), "err", errors.length);
  await page.close();
}
for (const [name, url, area] of ROUTES) {
  await shot(name, url, area, 390);
  if (KEY.has(name)) for (const w of [360, 430, 320]) await shot(name, url, area, w);
}

/* Axe key screens 390 */
const axe = {};
for (const [name, url] of [["home", "/"], ["live-s01", "/es/clase/b11-s01-anecdotas/#s1"], ["live-s06", "/es/clase/b11-s06-quiero-que/#s1"], ["book-s06", "/sesiones/b1/b1-1/06/libro/"], ["overview-s06", "/sesiones/b1/b1-1/06/"], ["teacher-home", "/app/profesor/"], ["teacher-alumnos", "/app/alumnos/"], ["teacher-calendario", "/app/calendario/"], ["teacher-herramientas", "/app/herramientas/"]]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(BASE + url, { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.waitForTimeout(900);
  try { const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    axe[name] = res.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes[0]?.html?.slice(0, 120) }));
  } catch (e) { axe[name] = [{ id: "axe-error", sample: String(e).slice(0, 120) }]; }
  console.log("AXE", name, JSON.stringify(axe[name]));
  await ctx.close();
}

/* Click journeys */
const journey = [];
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(BASE + "/sesiones/b1/b1-1/06/", { waitUntil: "domcontentloaded" }); await page.waitForTimeout(800);
  journey.push(["overview mode links", await page.locator(".swm-mode").count()]);
  await page.click(".swm-mode-live").catch((e) => journey.push(["live click fail", String(e).slice(0, 80)]));
  await page.waitForTimeout(1100);
  journey.push(["live url", page.url(), "modebar", await page.locator(".swm-modebar").count(),
    "dock", await page.evaluate(() => document.querySelectorAll("[class*=dock]").length),
    "legacy pill", await page.evaluate(() => [...document.querySelectorAll("button,a")].filter((e) => /Libro · Repaso/.test(e.textContent)).length)]);
  const wa = await page.evaluate(() => [...document.querySelectorAll("a,button")].filter((e) => /WhatsApp/.test(e.textContent)).map((e) => e.textContent.trim().slice(0, 50)));
  journey.push(["whatsapp controls in live", wa]);
  await page.goBack(); await page.waitForTimeout(700); journey.push(["back url", page.url()]);
  await page.goForward(); await page.waitForTimeout(700); journey.push(["forward url", page.url()]);
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(900);
  journey.push(["after reload modebar", await page.locator(".swm-modebar").count()]);
  await page.click('.swm-modebar a[href$="/libro/"]').catch(() => {});
  await page.waitForTimeout(1000);
  journey.push(["book url", page.url(), "chapters", await page.locator(".book-chapter").count(),
    "book top buttons", await page.evaluate(() => [...document.querySelectorAll(".book-top a,.book-top button")].map((e) => e.textContent.trim()))]);
  const pdfHref = await page.locator(".book-top a[download]").first().getAttribute("href").catch(() => null);
  if (pdfHref) { const r = await page.request.get(BASE + pdfHref); journey.push(["pdf", r.status(), r.headers()["content-type"], (await r.body()).length]); }
  await page.close();
}
console.log("JOURNEY", JSON.stringify(journey));
await writeFile(path.join(OUT, "manifest.json"), JSON.stringify({ phase, manifest, axe, journey }, null, 2));
await browser.close(); server.close();
