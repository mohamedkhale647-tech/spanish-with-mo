#!/usr/bin/env node
// Dev-only route/link/interactive inventory. No network, no student data, never deployed.
// Usage: node tools/qa-routes.mjs [--json=path]  Exit 1 on broken internal links.
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, relative, dirname } from "node:path";
const root = resolve(new URL("..", import.meta.url).pathname);
const jsonArg = (process.argv.find((a) => a.startsWith("--json=")) || "").slice(7);
const skip = new Set(["node_modules", "public", ".git"]);
function walk(d, out = []) {
  for (const n of readdirSync(d)) {
    if (n.startsWith(".") || skip.has(n)) continue;
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith(".html")) out.push(p);
  }
  return out;
}
const pages = walk(root);
const routeOf = (p) => {
  const r = "/" + relative(root, p).replace(/\\/g, "/");
  return r.endsWith("/index.html") ? r.slice(0, -"index.html".length) : r;
};
const routes = new Set(pages.map(routeOf));
// Worker-generated lesson sections (8 sessions x 7) + libro are real routes without files.
const sessions = ["01", "02", "03", "04", "05", "06", "07", "08"];
const sections = ["01-escucha", "02-gramatica", "03-video", "04-vocabulario", "05-conversacion", "06-practica", "07-cierre"];
for (const s of sessions) {
  routes.add(`/sesiones/b1/b1-1/${s}/`);
  routes.add(`/sesiones/b1/b1-1/${s}/libro/`);
  for (const sec of sections) routes.add(`/sesiones/b1/b1-1/${s}/${sec}/`);
}
const broken = [];
let links = 0, buttons = 0, forms = 0, deadButtons = 0;
for (const p of pages) {
  const html = readFileSync(p, "utf8").replace(/data:[a-z/.-]+;base64,[A-Za-z0-9+/=]+/g, "data:x");
  const from = routeOf(p);
  buttons += (html.match(/<button\b/gi) || []).length;
  forms += (html.match(/<form\b/gi) || []).length;
  for (const m of html.matchAll(/<button\b([^>]*)>/gi)) {
    if (!/type=|onclick|id=|class=|aria-/.test(m[1])) deadButtons++;
  }
  for (const m of html.matchAll(/\bhref=["']([^"']+)["']/gi)) {
    let href = m[1].trim();
    if (!href || href.startsWith("#") || href.includes("${") || /^(https?:|mailto:|tel:|javascript:|data:|blob:)/i.test(href)) continue;
    links++;
    href = href.split("#")[0].split("?")[0];
    if (!href) continue;
    const abs = href.startsWith("/") ? href : new URL(href, "http://x" + from).pathname;
    const decoded = decodeURIComponent(abs);
    const asFile = join(root, decoded.replace(/^\//, ""));
    const ok =
      routes.has(decoded) ||
      routes.has(decoded.endsWith("/") ? decoded : decoded + "/") ||
      existsSync(asFile) ||
      existsSync(join(asFile, "index.html"));
    if (!ok) broken.push({ from, href: m[1] });
  }
}
const report = {
  generated: new Date().toISOString(),
  pages: pages.length,
  routes: routes.size,
  internalLinks: links,
  buttons,
  forms,
  buttonsWithoutTypeIdClassAria: deadButtons,
  brokenInternalLinks: broken.length,
  broken: broken.slice(0, 100),
};
if (jsonArg) {
  mkdirSync(dirname(resolve(jsonArg)), { recursive: true });
  writeFileSync(resolve(jsonArg), JSON.stringify(report, null, 2));
}
console.log(
  `QA-ROUTES pages=${report.pages} routes=${report.routes} links=${links} buttons=${buttons} forms=${forms} broken=${broken.length}`
);
for (const b of broken.slice(0, 20)) console.log("BROKEN", b.from, "->", b.href);
process.exit(broken.length ? 1 : 0);
