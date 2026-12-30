// Dev-only synthetic journeys: public/student/teacher/session/reading/vocab routes, theme, RTL, menus.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const routes = [
  "/",
  "/niveles/",
  "/unidades/",
  "/sesiones/",
  "/login/",
  "/panel/",
  "/repaso/",
  "/app/profesor/",
  "/app/alumnos/",
  "/es/test-nivel.html",
];
for (const r of routes) {
  test(`route ${r} renders, no h-overflow, axe scan`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    const resp = await page.goto(r, { waitUntil: "domcontentloaded" });
    expect(resp.status(), r).toBeLessThan(400);
    await page.waitForTimeout(600);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, `${r} overflow`).toBeLessThanOrEqual(1);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = axe.violations.filter((v) => ["serious", "critical"].includes(v.impact));
    test.info().annotations.push({
      type: "axe",
      description: `${r} violations=${axe.violations.length} serious=${serious.length} ${serious.map((v) => v.id).join(",")}`,
    });
    expect(errors, `${r} pageerrors`).toEqual([]);
  });
}
test("theme toggle + RTL switch on home", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  const before = await page.evaluate(
    () => document.documentElement.dataset.theme || document.documentElement.className
  );
  const btn = page
    .locator("button")
    .filter({ hasText: /noche|oscuro|tema|🌙|☀/i })
    .first();
  if (await btn.count()) {
    await btn.click().catch(() => {});
    await page.waitForTimeout(400);
  }
  const after = await page.evaluate(() => document.documentElement.dataset.theme || document.documentElement.className);
  test.info().annotations.push({ type: "theme", description: `${before} -> ${after}` });
  await page.evaluate(() => {
    localStorage.setItem("swm_lang", "ar");
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  const dir = await page.evaluate(() => document.documentElement.dir);
  test.info().annotations.push({ type: "rtl", description: `dir=${dir}` });
});
test("student journey niveles->unidades->sesiones links", async ({ page }) => {
  await page.goto("/niveles/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  await expect(page.locator("body")).toContainText(/B1|A1|Niveles/i);
  await page.goto("/sesiones/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  await expect(page.locator("body")).toContainText(/Sesiones|B1\.1/i);
});
