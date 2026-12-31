/* D69 public-entry QA (dev-only): clean visitor journey on local tree +
   manifest contract. Authenticated interiors NOT RUN (no real session). */
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "..", "your_files", "swm-d69-public-entry");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".json": "application/json", ".webp": "image/webp" };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.startsWith("/api/")) { res.writeHead(401, { "content-type": "application/json" }); res.end('{"ok":false}'); return; }
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ""));
    if (!(await stat(f)).isFile()) throw 0;
    res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(await readFile(f));
  } catch { res.writeHead(404, { "content-type": "text/html" }); res.end(await readFile(path.join(ROOT, "404.html")).catch(() => "404")); }
});
await new Promise((r) => server.listen(4202, "127.0.0.1", r));
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const BASE = "http://127.0.0.1:4202";
const rows = [], failures = [];
for (const width of [320, 360, 375, 390, 430]) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 } });
  const page = await ctx.newPage(); const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 140)));
  const resp = await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(700);
  const home = await page.evaluate(() => ({
    title: document.title,
    gate: /No hay sesión/.test(document.body.innerText),
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    manifest: document.querySelector('link[rel="manifest"]')?.getAttribute("href"),
  }));
  const manifest = await page.evaluate(async () => await (await fetch("/site.webmanifest")).json());
  // visitor explores levels, then explicit login
  await page.goto(BASE + "/niveles/", { waitUntil: "domcontentloaded" }); await page.waitForTimeout(500);
  const nivelesGate = await page.evaluate(() => /No hay sesión/.test(document.body.innerText));
  await page.goto(BASE + "/login/", { waitUntil: "domcontentloaded" }); await page.waitForTimeout(500);
  const loginTitle = await page.title();
  await page.reload({ waitUntil: "domcontentloaded" });
  const row = { width, homeStatus: resp.status(), ...home, start_url: manifest.start_url, shortcuts: manifest.shortcuts.map((s) => s.name + "=" + s.url), nivelesGate, loginTitle, errors };
  rows.push(row);
  if (row.homeStatus !== 200 || row.gate || row.overflowX > 0 || row.start_url !== "/" || nivelesGate) failures.push(row);
  if (width === 390) {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded" }); await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, "home-390.png") });
    await page.goto(BASE + "/niveles/", { waitUntil: "domcontentloaded" }); await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, "niveles-390.png") });
  }
  await ctx.close();
}
await browser.close(); server.close();
await writeFile(path.join(OUT, "results.json"), JSON.stringify({ rows, failures }, null, 2));
console.log(JSON.stringify({ rows: rows.length, failures: failures.length, start_url: rows[0].start_url }));
if (failures.length) process.exit(1);
