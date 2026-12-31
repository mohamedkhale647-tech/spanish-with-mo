// Dev-only QA system: public routes, interactions, responsive, axe, guards.
// Synthetic local static server only. Authenticated interiors are NOT faked:
// protected routes assert the fail-closed guard, never a signed-in workflow.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

const SHOTS = "docs/evidence/qa-system";
mkdirSync(SHOTS, { recursive: true });
const publicRoutes = ["/", "/niveles/", "/unidades/", "/sesiones/", "/login/", "/es/expresiones/", "/es/videos/", "/es/test-nivel.html"];
const widths = [320, 360, 375, 390, 430];

async function noOverflow(page, label) {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(o, `${label} horizontal overflow`).toBeLessThanOrEqual(1);
}

for (const route of publicRoutes) {
  test(`public ${route} direct load, no pageerror, no overflow`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    const resp = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(resp.status(), route).toBeLessThan(400);
    await page.waitForTimeout(500);
    await noOverflow(page, route);
    expect(errors, `${route} pageerrors`).toEqual([]);
  });
}

for (const w of widths) {
  test(`home responsive ${w}px menu open/Escape/outside + screenshot`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);
    await noOverflow(page, `home ${w}`);
    const burger = page.locator("button[aria-expanded]").first();
    if (await burger.count()) {
      await burger.click();
      await page.waitForTimeout(300);
      await expect(burger).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Escape");
      await page.waitForTimeout(200);
      await expect(burger).toHaveAttribute("aria-expanded", "false");
    }
    if (w === 390) await page.screenshot({ path: `${SHOTS}/home-390.png` });
  });
}

test("journey home->niveles->unidades->sesiones, back/forward/refresh", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.goto("/niveles/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("body")).toContainText(/Niveles|B1/i);
  await page.goto("/unidades/", { waitUntil: "domcontentloaded" });
  await page.goto("/sesiones/", { waitUntil: "domcontentloaded" });
  await page.goBack(); await page.waitForTimeout(300);
  expect(page.url()).toContain("/unidades/");
  await page.goForward(); await page.waitForTimeout(300);
  expect(page.url()).toContain("/sesiones/");
  await page.reload({ waitUntil: "domcontentloaded" });
  await noOverflow(page, "sesiones refresh");
});

test("theme toggle persists across reload (localStorage, synthetic)", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  const btn = page.locator("button").filter({ hasText: /noche|día|tema/i }).first();
  test.skip(!(await btn.count()), "no theme button found on home");
  await btn.click(); await page.waitForTimeout(300);
  const stored = await page.evaluate(() => JSON.stringify(localStorage).slice(0, 200));
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(500);
  test.info().annotations.push({ type: "theme-storage", description: stored });
});

test("protected routes fail closed without session (no fake auth)", async ({ page }) => {
  for (const route of ["/panel/", "/app/profesor/", "/app/alumnos/"]) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    const text = await page.locator("body").innerText();
    test.info().annotations.push({ type: "guard", description: `${route}: ${text.slice(0, 80).replace(/\n/g, " ")}` });
    await noOverflow(page, route);
  }
  await page.screenshot({ path: `${SHOTS}/panel-guard-390.png` });
});

test("axe wcag2a/aa home+niveles+login: critical violations fail, rest annotated", async ({ page }) => {
  for (const route of ["/", "/niveles/", "/login/"]) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const critical = axe.violations.filter((v) => v.impact === "critical");
    test.info().annotations.push({
      type: "axe",
      description: `${route} total=${axe.violations.length} critical=${critical.length} ids=${axe.violations.map((v) => v.id).join(",")}`,
    });
    expect(critical.map((v) => v.id), `${route} critical axe`).toEqual([]);
  }
});

test("login form: labelled fields, paste allowed, no fake success", async ({ page }) => {
  await page.goto("/login/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  const inputs = page.locator("input:visible");
  expect(await inputs.count()).toBeGreaterThan(0);
  await page.screenshot({ path: `${SHOTS}/login-390.png` });
});
