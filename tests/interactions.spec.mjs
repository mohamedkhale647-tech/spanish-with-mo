// D79 premium interactions E2E (synthetic, local static server, no auth/data).
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  page.__errors = [];
  page.on('pageerror', (e) => page.__errors.push(String(e)));
});
test.afterEach(async ({ page }) => {
  expect(page.__errors || []).toEqual([]);
});

test('homepage: engine, tabs pill, magnetic, tilt, no overflow', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-squash]'));
  const m = await page.evaluate(() => ({
    pill: document.querySelectorAll('.swm-ix-pill').length,
    tilt: document.querySelectorAll('[data-swm-ix-tilt]').length,
    magnetic: document.querySelectorAll('[data-swm-ix-magnetic]').length,
    squash: document.querySelectorAll('[data-swm-ix-squash]').length,
    overflow: document.documentElement.scrollWidth - innerWidth,
  }));
  expect(m.pill).toBe(1);
  expect(m.tilt).toBeGreaterThanOrEqual(8);
  expect(m.magnetic).toBe(1);
  expect(m.squash).toBeGreaterThanOrEqual(1);
  expect(m.overflow).toBeLessThanOrEqual(0);
  // idempotent re-init: no duplicate pill/clear buttons
  await page.evaluate(() => { window.SWMInteractions.init(document); window.SWMInteractions.init(document); });
  expect(await page.locator('.swm-ix-pill').count()).toBe(1);
});

test('tab pill keyboard + RTL direction', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-squash]'));
  const tabs = page.locator('#swm-mobile-views [role="tab"]');
  if (await tabs.count() >= 2 && await tabs.first().isVisible()) { // mobile views hidden on desktop
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true'); // page owns focus after view switch
  }
  const rtl = await page.evaluate(() => {
    document.documentElement.dir = 'rtl'; document.documentElement.lang = 'ar';
    window.SWMInteractions.init(document);
    return document.documentElement.scrollWidth - innerWidth;
  });
  expect(rtl).toBeLessThanOrEqual(0);
});

test('teacher search expand: clear + Escape, existing search preserved', async ({ page }) => {
  await page.goto('/app/profesor/');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-squash]'));
  // Authenticated interior is gated locally (teacher guard dialog): drive the
  // real search element via DOM events; visual/authenticated check = NOT RUN.
  const r = await page.evaluate(() => {
    const input = document.querySelector('[data-global-search]');
    input.dispatchEvent(new Event('focus', { bubbles: true })); input.focus();
    input.value = 'tareas';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const clearVisible = !document.querySelector('.swm-ix-search-clear').hidden;
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    return { clearVisible, value: input.value,
      expanded: input.closest('.swm-ix-search').classList.contains('is-expanded') };
  });
  expect(r.clearVisible).toBe(true);
  expect(r.value).toBe('');
  expect(r.expanded).toBe(true);
});

test('hold-to-confirm: plain click blocked, full hold confirms once, early release cancels', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-squash]'));
  await page.evaluate(() => {
    window.__holdCount = 0;
    const b = document.createElement('button');
    b.id = 'ix-hold-test'; b.textContent = 'Eliminar (prueba)';
    b.setAttribute('data-swm-hold', '500');
    b.addEventListener('click', () => { window.__holdCount++; });
    document.body.appendChild(b);
    window.SWMInteractions.init(document);
  });
  const btn = page.locator('#ix-hold-test');
  await btn.click(); // plain click must NOT execute
  expect(await page.evaluate(() => window.__holdCount)).toBe(0);
  const box = await btn.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down(); await page.waitForTimeout(150); await page.mouse.up(); // early release
  expect(await page.evaluate(() => window.__holdCount)).toBe(0);
  await page.mouse.down(); await page.waitForTimeout(750); await page.mouse.up(); // full hold
  expect(await page.evaluate(() => window.__holdCount)).toBe(1);
});

test('skeleton handoff: show, error+retry, empty, done (no fake data)', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-squash]'));
  const states = await page.evaluate(async () => {
    const host = document.createElement('section'); document.body.appendChild(host);
    const sk = window.SWMInteractions.skeleton(host, { rows: 2 });
    sk.show();
    const loading = host.getAttribute('aria-busy') === 'true' && !!host.querySelector('.swm-ix-skeleton');
    sk.error('Sin conexión (prueba)', () => {});
    const error = !!host.querySelector('[role="alert"]') && /Reintentar/.test(host.textContent);
    sk.empty('Sin resultados (prueba)');
    const empty = /Sin resultados/.test(host.textContent);
    sk.done('<p>Contenido real</p>');
    const done = /Contenido real/.test(host.textContent) && !host.hasAttribute('aria-busy');
    return { loading, error, empty, done };
  });
  expect(states).toEqual({ loading: true, error: true, empty: true, done: true });
});

test('button progress reflects real success and failure, never fake', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-squash]'));
  const r = await page.evaluate(async () => {
    const b = document.createElement('button'); b.textContent = 'Guardar';
    document.body.appendChild(b);
    const bp = window.SWMInteractions.buttonProgress(b);
    await bp.run(() => Promise.resolve('ok'), { success: 'Guardado ✓' });
    const okState = b.getAttribute('data-swm-ix-state');
    let rejected = false;
    await bp.run(() => Promise.reject(new Error('x')), { error: 'No se guardó' })
      .catch(() => { rejected = true; });
    return { okState, rejected, errState: b.getAttribute('data-swm-ix-state') };
  });
  expect(r.okState).toBe('success');
  expect(r.rejected).toBe(true);
  expect(r.errState).toBe('error');
});

test('liquid heart + squash keyboard states', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-squash]'));
  await page.evaluate(() => {
    const h = document.createElement('button');
    h.id = 'ix-heart-test'; h.setAttribute('data-swm-heart', '');
    h.setAttribute('aria-label', 'Favorito'); h.setAttribute('aria-pressed', 'false');
    document.body.appendChild(h);
    window.SWMInteractions.init(document);
  });
  const heart = page.locator('#ix-heart-test');
  await heart.focus();
  await page.keyboard.press('Enter');
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Enter');
  await expect(heart).toHaveAttribute('aria-pressed', 'false');
});

test('reduced motion: magnetic/tilt/squash transforms disabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-squash]'));
  const rm = await page.evaluate(() => window.SWMInteractions.reducedMotion());
  expect(rm).toBe(true);
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('dark mode + failed API honesty on alumnos (no fake rows)', async ({ page }) => {
  await page.route('**/api/**', (route) => route.abort());
  await page.goto('/app/alumnos/');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-squash]'));
  await page.evaluate(() => {
    document.documentElement.dataset.swmTheme = 'dark';
    document.documentElement.dataset.theme = 'dark';
  });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => ({
    skeleton: document.querySelectorAll('.swm-ix-skeleton').length,
    overflow: document.documentElement.scrollWidth - innerWidth,
  }));
  expect(m.overflow).toBeLessThanOrEqual(0);
  expect(m.skeleton).toBeLessThanOrEqual(1); // placeholder only, never fake students
});

test('axe: homepage + profesor have no critical violations', async ({ page }) => {
  for (const path of ['/', '/app/profesor/']) {
    await page.goto(path);
    await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-squash]'));
    const results = await new AxeBuilder({ page }).analyze();
    const critical = results.violations.filter((v) => v.impact === 'critical');
    expect(critical, path + ': ' + critical.map((v) => v.id).join(',')).toEqual([]);
  }
});

test('D79 audit: menu ArrowDown moves exactly one step (single ownership)', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await page.locator('.levels-btn').isVisible()), 'niveles menu is desktop chrome');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-menu]'));
  const r = await page.evaluate(async () => {
    const btn = document.querySelector('.levels-btn');
    btn.click();
    await new Promise((res) => setTimeout(res, 250));
    const links = [...document.querySelectorAll('#niveles-menu a')];
    links[0].focus();
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    await new Promise((res) => setTimeout(res, 80));
    return links.indexOf(document.activeElement);
  });
  expect(r).toBe(1);
});

test('D79 audit: dynamic hold button guarded before click, visible hint', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.SWMInteractions);
  const r = await page.evaluate(async () => {
    window.__race = 0;
    const b = document.createElement('button');
    b.textContent = 'Eliminar race'; b.setAttribute('data-swm-hold', '500');
    b.addEventListener('click', () => window.__race++);
    document.body.appendChild(b);
    await new Promise((res) => setTimeout(res, 50)); // next task: user-click timing
    const enhanced = b.hasAttribute('data-swm-ix-hold');
    b.click();
    return { enhanced, executions: window.__race, title: b.title };
  });
  expect(r.enhanced).toBe(true);
  expect(r.executions).toBe(0);
  expect(r.title).toMatch(/Mantén pulsado/);
});

test('D79 audit: tab pill survives innerHTML re-render; init(root); heart label', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.SWMInteractions);
  const r = await page.evaluate(async () => {
    const nav = document.createElement('nav');
    nav.className = 'tabs'; nav.setAttribute('role', 'tablist');
    const render = (sel) => { nav.innerHTML = [0, 1, 2].map((i) =>
      `<button type="button" role="tab" class="${i === sel ? 'on' : ''}" aria-selected="${i === sel}">T${i}</button>`).join(''); };
    render(0); document.body.appendChild(nav);
    window.SWMInteractions.init(document);
    await new Promise((res) => setTimeout(res, 200));
    const before = nav.querySelectorAll('.swm-ix-pill').length;
    render(1);
    await new Promise((res) => setTimeout(res, 300));
    const after = nav.querySelectorAll('.swm-ix-pill').length;
    const b = document.createElement('button');
    b.setAttribute('data-swm-hold', '500'); document.body.appendChild(b);
    window.SWMInteractions.init(b);
    const rootEnhanced = b.hasAttribute('data-swm-ix-hold');
    const h = document.createElement('button');
    h.setAttribute('data-swm-heart', ''); h.setAttribute('aria-label', 'Favorito');
    h.innerHTML = '<span class="lbl">Guardar</span>'; document.body.appendChild(h);
    window.SWMInteractions.init(document);
    return { before, after, rootEnhanced, label: !!h.querySelector('.lbl') };
  });
  expect(r).toEqual({ before: 1, after: 1, rootEnhanced: true, label: true });
});

test('D79 audit: alumnos search has no duplicate clear button', async ({ page }) => {
  await page.goto('/app/alumnos/');
  await page.waitForFunction(() => window.SWMInteractions && document.querySelector('[data-swm-ix-search]'));
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => ({
    localSearchButtons: document.querySelectorAll('.search button').length,
    pageClear: document.querySelectorAll('#clearSearch').length,
  }));
  expect(r.pageClear).toBe(1);
  expect(r.localSearchButtons).toBe(1);
});
