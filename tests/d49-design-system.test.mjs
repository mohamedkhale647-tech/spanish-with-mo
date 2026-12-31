import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const css = read("assets/swm-design-system.css");

function luminance(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function htmlFiles(dir = root, out = []) {
  for (const name of readdirSync(dir)) {
    if (["node_modules", "public", ".agents", ".github"].includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) htmlFiles(p, out);
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}

test("D49 canonical tokens, compact type, logo, controls, themes", () => {
  for (const token of ["#0F2744", "#FAF8F3", "#C99A2E", "#8A6A1F", "#0E3A6E", "#F8F6EF", "#C9A227"])
    assert.ok(css.includes(token), token);
  for (const rejected of ["#FBFAF7", "#173B63", "#55A6CF", "#E8A04A", "#E7F1EC", "#172B42", "#718096"])
    assert.ok(!css.includes(rejected), rejected);
  assert.match(css, /--swm-h1:clamp\(27px,4vw,38px\)/);
  assert.match(css, /--swm-hero:clamp\(32px,5vw,46px\)/);
  assert.match(css, /width:40px!important;height:40px!important/);
  assert.match(css, /object-fit:contain!important/);
  assert.match(css, /--swm-touch:44px;--swm-control:48px/);
  assert.match(css, /html\[data-swm-theme="dark"\]/);
  assert.match(css, /--swm-bg:#000000/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /@media\(max-width:430px\)/);
  assert.ok(contrast("#0F2744", "#FAF8F3") >= 4.5);
  assert.ok(contrast("#52657A", "#FFFFFF") >= 4.5);
  assert.ok(contrast("#8A6A1F", "#FAF8F3") >= 4.5);
  assert.ok(contrast("#FFFFFF", "#000000") >= 4.5);
  assert.ok(contrast("#E3C565", "#000000") >= 4.5);
});

test("D49 design layer reaches real route families (mobile direct-link contract)", () => {
  // 2026-12-30 mobile redesign: design system is linked directly LAST
  // on every route; the old double @import at cascade bottom is gone.
  assert.ok(!read("assets/swm-type.css").includes("@import url(\"/assets/swm-design-system.css"));
  assert.ok(!read("assets/swm-theme.css").includes("@import url(\"/assets/swm-design-system.css"));
  for (const p of ["index.html", "login/index.html", "sesiones/index.html", "app/profesor/index.html"])
    assert.ok(read(p).match(/swm-design-system\.css\?v=20261231-(pass[34]|d67)/), p);
  // public/ Preview sync is a separate authorized step; not asserted here.
  assert.ok(read("tools/sync-preview-public.mjs").includes('"assets/swm-design-system.css"'));
  const files = htmlFiles();
  assert.equal(files.length, 155); // 147 + 8 Pass 4 study-book pages (sesiones/.../libro/)
  let covered = 0, redirect = 0;
  for (const p of files) {
    const s = readFileSync(p, "utf8");
    if (/swm-(type|theme)\.css/.test(s)) covered++;
    else if (/swm-redirect\.css/.test(s)) redirect++;
  }
  assert.equal(covered, 82); // +8 Pass 4 book pages link swm-type.css
  assert.equal(redirect, 72);
});

test("D49 preserves identity/content boundaries", () => {
  const home = read("index.html");
  assert.ok(!home.includes("Build Your Future"));
  assert.ok(!css.includes("url(data:image"));
  assert.match(css, /--swm-content:1240px;--swm-reading:74ch/);
  assert.match(css, /\.libro-shell/);
  assert.match(css, /html\[dir="rtl"\]/);
});
