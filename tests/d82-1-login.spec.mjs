// D82.1 browser QA: synthetic Firebase/Worker only, no real account,
// password, OTP, cookie or token. Real owner login/Google: NOT RUN.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const evidenceDir = process.env.SWM_D82_EVIDENCE_DIR || "";
if (evidenceDir) mkdirSync(evidenceDir, { recursive: true });
const shot = async (page, name) => {
  if (evidenceDir) await page.screenshot({ path: join(evidenceDir, name), fullPage: true });
};

const firebaseApp = `
export const initializeApp=()=>({name:"synthetic"});
export const getApps=()=>[({name:"synthetic"})];
export const getApp=()=>({name:"synthetic"});`;
const firebaseAuth = `
const S=()=>globalThis.__SWM_SYNTHETIC__||{};
const user=()=>{const u=S().user;if(!u)return null;
 return {...u,getIdToken:async()=>"synthetic-token"};};
export const browserLocalPersistence={type:"LOCAL"};
export const getAuth=()=>({get currentUser(){return S().existing?user():null;}});
export const setPersistence=async()=>{};
export const onAuthStateChanged=(auth,cb)=>{queueMicrotask(()=>cb(S().existing?user():null));return()=>{};};
export const getRedirectResult=async()=>S().redirectUser?{user:user()}:null;
export const isSignInWithEmailLink=()=>!!S().emailLink;
export const signInWithEmailLink=async()=>({user:user()});
export const signInWithEmailAndPassword=async()=>({user:user()});
export const signInWithPopup=async()=>({user:user()});
export const signInWithRedirect=async()=>{};
export const signInWithPhoneNumber=async()=>({confirm:async()=>({user:user()})});
export const sendSignInLinkToEmail=async()=>{};
export const sendPasswordResetEmail=async()=>{};
export const confirmPasswordReset=async()=>{};
export const updatePassword=async()=>{};
export const signOut=async()=>{};
export class RecaptchaVerifier{constructor(){}clear(){}}
export class GoogleAuthProvider{setCustomParameters(){}}
export const multiFactor=()=>({enrolledFactors:[]});
export const TotpMultiFactorGenerator={};`;
const firebaseFirestore = `export const getFirestore=()=>({});`;

const ownerAccess = { ok: true, role: "owner", destination: "/app/profesor/",
  access: { state: "owner", role: "owner", sessions: "all", tasks: "all" } };
const pendingAccess = { ok: true, role: "student", destination: "/panel/",
  access: { state: "pending", level: null, group_id: null, sessions: null, tasks: null } };

async function setup(page, scenario = {}) {
  const state = { accessCalls: 0, accessQueue: [...(scenario.accessQueue || [])] };
  await page.addInitScript((s) => {
    localStorage.setItem("swm_theme", s.theme || "light");
    localStorage.removeItem("swm_session");
    if (s.savedEmail) localStorage.setItem("swm_email_link", s.savedEmail);
    globalThis.__SWM_SYNTHETIC__ = s.synthetic || {};
  }, scenario);
  await page.route("https://www.gstatic.com/firebasejs/**", async (route) => {
    const url = route.request().url();
    const body = url.includes("firebase-auth") ? firebaseAuth
      : url.includes("firebase-firestore") ? firebaseFirestore : firebaseApp;
    await route.fulfill({ contentType: "text/javascript", body });
  });
  await page.route("**/api/auth-mode**", async (route) => {
    const email = new URL(route.request().url()).searchParams.get("email") || "";
    await route.fulfill({ contentType: "application/json",
      body: JSON.stringify({ staff: email === "spanishwithmo.egy@gmail.com" }) });
  });
  await page.route("**/api/access-cookie", async (route) => {
    state.accessCalls++;
    const next = state.accessQueue.length ? state.accessQueue.shift()
      : { status: 200, body: scenario.access || ownerAccess };
    if (next.delay) await new Promise((r) => setTimeout(r, next.delay));
    if (next.abort) return route.abort("connectionrefused");
    await route.fulfill({ status: next.status || 200,
      contentType: "application/json", body: JSON.stringify(next.body || {}) });
  });
  await page.route("**/api/access-request", async (route) => {
    await route.fulfill({ contentType: "application/json",
      body: JSON.stringify({ ok: true, message: "Solicitud recibida." }) });
  });
  for (const dest of ["/app/profesor/", "/app/alumnos/", "/panel/"]) {
    await page.route("**" + dest, async (route) => {
      if (route.request().resourceType() !== "document") return route.continue();
      await route.fulfill({ contentType: "text/html",
        body: "<!doctype html><title>Synthetic destination</title><h1>Destino sintético</h1>" });
    });
  }
  return state;
}
async function openLogin(page, suffix = "") {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const response = await page.goto("/login/" + suffix, { waitUntil: "domcontentloaded" });
  expect(response.status()).toBe(200);
  await page.waitForFunction(() => window.__swmLoginReady === true || location.pathname !== "/login/");
  return errors;
}
async function visibleRetryCount(page) {
  return page.evaluate(() => ["retryConfirm", "retryLoginLoad", "retryAccess", "retrySalir"]
    .filter((id) => { const el = document.getElementById(id);
      return el && !el.hidden && getComputedStyle(el).display !== "none"; }).length);
}

test("D82.1 visual matrix 360-1440 light/dark + axe + keyboard", async ({ page }) => {
  test.setTimeout(180000);
  const summary = [];
  for (const theme of ["light", "dark"]) {
    for (const width of [360, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
      await setup(page, { theme });
      const errors = await openLogin(page);
      await page.waitForTimeout(150);
      const metrics = await page.evaluate(() => {
        const visible = (el) => {
          const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden";
        };
        const targets = [...document.querySelectorAll(
          ".auth-topbar a,.auth-topbar button,.auth-tabs button,#google,#email,#go,.auth-footer a")]
          .filter(visible).map((el) => {
            const r = el.getBoundingClientRect();
            return { id: el.id || el.textContent.trim().slice(0, 24),
              width: Math.round(r.width), height: Math.round(r.height),
              left: Math.round(r.left), right: Math.round(r.right) };
          });
        const img = document.querySelector(".auth-brand img");
        return {
          theme: document.documentElement.dataset.swmTheme,
          overflow: document.documentElement.scrollWidth - innerWidth,
          msg: document.getElementById("m").textContent,
          msgClass: document.getElementById("m").className,
          logo: img ? { naturalWidth: img.naturalWidth, complete: img.complete } : null,
          targets,
          small: targets.filter((t) => t.height < 44),
          clipped: targets.filter((t) => t.left < 0 || t.right > innerWidth + 1),
          themeCount: document.querySelectorAll("#swm-theme-btn").length,
          langInHeader: document.querySelectorAll(".auth-topbar .swm-lang-btn").length,
          langInFooter: document.querySelectorAll(".auth-footer .swm-lang-btn").length,
          footerText: document.querySelector(".auth-footer").innerText.replace(/\s+/g, " ").trim(),
          footerLinks: [...document.querySelectorAll(".auth-footer a")].map((a) => a.textContent.trim()),
        };
      });
      expect(metrics.theme, `${theme}/${width} theme`).toBe(theme);
      expect(metrics.overflow, `${theme}/${width} overflow`).toBeLessThanOrEqual(1);
      expect(metrics.msg, `${theme}/${width} neutral initial`).toBe("");
      expect(metrics.msgClass).not.toContain("err");
      expect(metrics.logo).toEqual({ naturalWidth: 64, complete: true });
      expect(metrics.small, `${theme}/${width} targets`).toEqual([]);
      expect(metrics.clipped, `${theme}/${width} clipping`).toEqual([]);
      expect(metrics.themeCount).toBe(1);
      expect(metrics.langInHeader).toBe(1);
      expect(metrics.langInFooter).toBe(0);
      expect(metrics.footerText).toBe("© 2027 Spanish with Mo Contacto Privacidad");
      expect(metrics.footerLinks).toEqual(["Contacto", "Privacidad"]);
      expect(errors, `${theme}/${width} pageerrors`).toEqual([]);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      summary.push({ theme, width, violations: axe.violations.map((v) =>
        ({ id: v.id, impact: v.impact, nodes: v.nodes.length })) });
      const serious = axe.violations.filter((v) => ["serious", "critical"].includes(v.impact));
      expect(serious, `${theme}/${width} axe serious`).toEqual([]);
      if (width === 390 || width === 1440)
        await shot(page, `login-${width}-${theme}.png`);
      await page.unrouteAll({ behavior: "ignoreErrors" });
    }
  }
  test.info().annotations.push({ type: "axe-matrix", description: JSON.stringify(summary) });
  if (evidenceDir) {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(evidenceDir, "axe-matrix.json"), JSON.stringify(summary, null, 2));
  }
  // Keyboard tabs + request panel + visible focus at 390.
  await page.setViewportSize({ width: 390, height: 844 });
  await setup(page, { theme: "light" });
  await openLogin(page);
  await page.locator("#tab-login").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#tab-request")).toBeFocused();
  await expect(page.locator("#panel-request")).toBeVisible();
  await expect(page.locator("#panel-login")).toBeHidden();
  await shot(page, "login-390-request-light.png");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#tab-login")).toBeFocused();
  await page.locator("#email").focus();
  const focus = await page.evaluate(() => {
    const cs = getComputedStyle(document.getElementById("email"));
    return { outline: cs.outlineStyle, shadow: cs.boxShadow, border: cs.borderColor };
  });
  expect(focus.shadow).not.toBe("none");
});

test("D82.1 error states: one retry, silent retry, then Worker success", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const state = await setup(page, {
    synthetic: { existing: true, user: { email: "spanishwithmo.egy@gmail.com" } },
    accessQueue: [
      { status: 503, body: { ok: false, code: "auth_unavailable" } },
      { status: 503, body: { ok: false, code: "auth_unavailable" } },
      { status: 200, body: ownerAccess, delay: 250 },
    ],
  });
  await openLogin(page);
  await expect(page.locator("#m")).toContainText("El servidor no confirmó tu acceso");
  await expect(page.locator("#m")).not.toContainText("Entraste");
  expect(state.accessCalls).toBe(2); // initial + exactly one silent retry
  expect(await visibleRetryCount(page)).toBe(1);
  await shot(page, "login-390-server-error-light.png");
  await page.locator("#retryConfirm").click();
  await expect(page.locator("#m")).toContainText("Verificando tu sesión");
  await expect(page.locator("#m")).toHaveClass(/info/);
  await page.waitForURL("**/app/profesor/");
  expect(state.accessCalls).toBe(3);
});

test("D82.1 pending and invalid-credentials states never claim Entraste", async ({ page }) => {
  await setup(page, {
    synthetic: { existing: true, user: { email: "sintetico@example.test" } },
    access: pendingAccess,
  });
  await openLogin(page);
  await expect(page.locator("#m")).toContainText("pendiente de activación");
  await expect(page.locator("#m")).not.toContainText("Entraste");
  expect(await visibleRetryCount(page)).toBe(1);
  await expect(page.locator("#retryConfirm")).toHaveText("Ir a mi panel");

  const page2 = await page.context().newPage();
  await setup(page2, {
    synthetic: { existing: true, user: { email: "sintetico@example.test" } },
    accessQueue: [{ status: 401, body: { ok: false, code: "invalid_token" } }],
  });
  await openLogin(page2);
  await expect(page2.locator("#m")).toContainText("Credenciales inválidas");
  expect(await visibleRetryCount(page2)).toBe(1);
  await expect(page2.locator("#retryConfirm")).toHaveText("Entrar otra vez");
});

test("D82.1 synthetic paths: email link saved/manual, SMS, Google, password", async ({ browser }) => {
  test.setTimeout(120000);
  const run = async (name, scenario, action, suffix = "") => {
    // Desktop UA explicit: sin esto el proyecto mobile-390 hereda UA
    // Android, esMovil() elige signInWithRedirect y el popup sintetico
    // nunca navega (timeout 120s, verificado 2027-01-02).
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 },
      userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
      isMobile: false, hasTouch: false });
    const page = await context.newPage();
    const state = await setup(page, scenario);
    await openLogin(page, suffix);
    if (action) await action(page);
    await page.waitForURL(/\/(app\/profesor|panel)\/$/);
    expect(state.accessCalls, name + " Worker confirmation").toBeGreaterThanOrEqual(1);
    await context.close();
  };
  const student = { email: "sintetico@example.test" };
  const studentAccess = { ok: true, role: "student", destination: "/panel/",
    access: { state: "active_b11", level: "B1.1", group_id: 1, sessions: "b1-1", tasks: "group" } };
  await run("email-link-saved",
    { synthetic: { user: student, emailLink: true }, savedEmail: student.email, access: studentAccess },
    null, "?mode=signIn&oobCode=synthetic");
  await run("email-link-manual",
    { synthetic: { user: student, emailLink: true }, access: studentAccess },
    async (page) => { await page.fill("#email", student.email); await page.click("#go"); },
    "?mode=signIn&oobCode=synthetic");
  await run("sms",
    { synthetic: { user: { phoneNumber: "+201000000000" } }, access: studentAccess },
    async (page) => {
      await page.fill("#email", "+201000000000"); await page.click("#go");
      await expect(page.locator("#phoneCode")).toBeVisible();
      await page.fill("#smsCode", "123456"); await page.click("#go");
    });
  await run("google-popup",
    { synthetic: { user: student }, access: studentAccess },
    async (page) => { await page.click("#google"); });
  await run("google-redirect-result",
    { synthetic: { user: student, redirectUser: true }, access: studentAccess }, null);
  await run("staff-password",
    { synthetic: { user: { email: "spanishwithmo.egy@gmail.com" } }, access: ownerAccess },
    async (page) => {
      await page.fill("#email", "spanishwithmo.egy@gmail.com");
      await expect(page.locator("#teacherPass")).toBeVisible();
      await expect(page.locator("#pass")).toHaveAttribute("type", "password");
      await page.fill("#pass", "synthetic-password");
      await page.click("#go");
    });
});

test("D82.1 /es/acceso/ unified header + simple footer 390/1440 day/dark", async ({ browser }) => {
  test.setTimeout(120000);
  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 } });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await setup(page, { theme });
      const response = await page.goto("/es/acceso/", { waitUntil: "domcontentloaded" });
      expect(response.status()).toBe(200);
      await page.waitForSelector("header .home-controls #swm-theme-btn");
      await page.waitForSelector("header .home-controls .swm-lang-btn");
      await page.waitForTimeout(250);
      const m = await page.evaluate(() => {
        const targets = [...document.querySelectorAll("header .brand,header .home-controls button,header .home-actions .btn")]
          .filter((el) => { const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== "none"; })
          .map((el) => { const r = el.getBoundingClientRect();
            return { id: el.id || el.textContent.trim().slice(0, 20), left: r.left, right: r.right, height: r.height }; });
        const footer = document.querySelector("footer");
        return {
          theme: document.documentElement.dataset.swmTheme,
          overflow: document.documentElement.scrollWidth - innerWidth,
          themeCount: document.querySelectorAll("#swm-theme-btn").length,
          langCount: document.querySelectorAll(".swm-lang-btn").length,
          langInHeader: document.querySelectorAll("header .swm-lang-btn").length,
          langInFooter: footer.querySelectorAll(".swm-lang-btn").length,
          footerText: footer.innerText.replace(/\s+/g, " ").trim(),
          footerLinks: [...footer.querySelectorAll("a")].map((a) => a.textContent.trim()),
          clipped: targets.filter((t) => t.left < 0 || t.right > innerWidth + 1),
          small: targets.filter((t) => t.height < 44),
        };
      });
      expect(m.theme).toBe(theme);
      expect(m.overflow).toBeLessThanOrEqual(1);
      expect(m.themeCount).toBe(1);
      expect(m.langCount).toBe(1);
      expect(m.langInHeader).toBe(1);
      expect(m.langInFooter).toBe(0);
      expect(m.footerText).toBe("© 2027 Spanish with Mo Contacto Privacidad");
      expect(m.footerLinks).toEqual(["Contacto", "Privacidad"]);
      expect(m.clipped).toEqual([]);
      expect(m.small).toEqual([]);
      expect(errors).toEqual([]);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const serious = axe.violations.filter((v) => ["serious", "critical"].includes(v.impact));
      expect(serious, `acceso ${theme}/${width} axe serious`).toEqual([]);
      await shot(page, `acceso-${width}-${theme}.png`);
      await context.close();
    }
  }
});
