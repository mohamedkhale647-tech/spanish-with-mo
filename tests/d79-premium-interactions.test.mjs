// D79 premium interactions: engine, skill, enforcement, integration guards.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('D79 engine exposes all ten interactions, idempotent, no dependency', () => {
  const js = read('assets/swm-interactions.js');
  for (const fn of ['toggleSquash','holdToConfirm','magnetic','tabPill','skeleton',
    'buttonProgress','menu','searchExpand','tilt','liquidHeart','init','destroyAll'])
    assert.match(js, new RegExp(fn), fn);
  assert.match(js, /if \(window\.SWMInteractions\) return/);
  assert.match(js, /WeakMap/);
  assert.doesNotMatch(js, /from\s+['"]|require\(|cdn\.|unpkg|jsdelivr/);
  assert.match(js, /prefers-reduced-motion/);
  assert.match(js, /pointer: fine/);
  // hold: cancel paths + double-execution guard + click suppression
  assert.match(js, /pointerleave/);
  assert.match(js, /executing/);
  assert.match(js, /stopImmediatePropagation/);
  // skeleton: honest error, never forever
  assert.match(js, /aria-busy/);
  assert.match(js, /8000/);
  // progress: real async only, re-entry refused
  assert.match(js, /Promise\.resolve\(\)\.then\(fn\)/);
});

test('D79 tokens/classes in single design owner with reduced-motion gate', () => {
  const css = read('assets/swm-design-system.css');
  for (const t of ['--swm-ix-duration','--swm-ix-ease','--swm-ix-press-scale',
    '--swm-ix-hover-shift','--swm-ix-tilt-max','--swm-ix-progress','--swm-ix-menu-duration'])
    assert.ok(css.includes(t), t);
  for (const c of ['.swm-ix-squash','.swm-ix-hold-bar','.swm-ix-magnetic','.swm-ix-pill',
    '.swm-ix-skeleton','.swm-ix-btn-loading','.swm-ix-menu','.swm-ix-search-clear',
    '.swm-ix-tilt','.swm-ix-heart'])
    assert.ok(css.includes(c), c);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)/);
  assert.ok(css.includes('#0F2744') && css.includes('#C99A2E'));
});

test('D79 real surface integration (not isolated demos)', () => {
  const home = read('index.html');
  assert.match(home, /swm-interactions\.js\?v=20270101-d79/);
  assert.match(home, /data-swm-magnetic/);
  assert.match(read('es/niveles/index.html'), /data-swm-tilt/); // D80: tilt cards live on /es/niveles/
  assert.match(home, /class="journey swm-tabs"/); // D80: tab bar replaces mobile-views tablist
  for (const p of ['app/profesor/index.html','app/alumnos/index.html','app/tareas/index.html',
    'app/calendario/index.html','app/acceso/index.html','es/clase/index.html'])
    assert.match(read(p), /swm-interactions\.js/, p);
  const tareas = read('app/tareas/index.html');
  assert.match(tareas, /data-act="del" data-swm-hold="1200"/);
  assert.match(tareas, /data-swm-skeleton/);
  assert.match(read('app/alumnos/index.html'), /data-swm-skeleton/);
  assert.match(read('es/clase/index.html'), /data-swm-tilt/);
  assert.match(read('app/alumnos/index.html'), /data-revoke-role[^>]*data-swm-hold="1200"/);
  assert.match(read('tools/sync-preview-public.mjs'), /"assets\/swm-interactions\.js"/);
});

test('D79 permanent skill is authoritative, enforced, mirrored', () => {
  const skill = read('.agents/skills/swm-premium-ui-interactions/SKILL.md');
  for (const s of ['Toggle Squash','Hold to Confirm','Magnetic Button','Tab Pill Glide',
    'Skeleton Handoff','Button to Progress','Origin-aware Menu','Search Expand',
    'Velocity Tilt','Liquid Heart','RTL','reduced-motion','Acceptance criteria',
    'Common implementation mistakes','future lesson/session authors'])
    assert.ok(skill.includes(s), s);
  assert.match(read('AGENTS.md'), /swm-premium-ui-interactions/);
  assert.match(read('docs/SKILL.md'), /swm-premium-ui-interactions/);
  assert.match(read('docs/ORGANIZACION-REFERENCIA-SESIONES.md'), /swm-premium-ui-interactions/);
  assert.ok(existsSync(new URL('../.github/skills/swm-premium-ui-interactions/SKILL.md', import.meta.url)));
  assert.equal(read('.github/skills/swm-premium-ui-interactions/SKILL.md'), skill);
});

test('D79 OSS register distinguishes consulted/installed/rejected', () => {
  const r = read('docs/RECURSOS-GITHUB.md');
  const section = r.slice(r.indexOf('Premium interactions — recursos'));
  for (const s of ['AutoAnimate','Floating UI','Motion','Lucide','Playwright','axe-core',
    'MIT','ISC','Apache-2.0','MPL-2.0','Rejected','NOT installed','dev-only'])
    assert.ok(section.includes(s), s);
});

test('D79 no new production dependency', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies['@playwright/test'], '1.66.1');
  assert.equal(pkg.devDependencies['@axe-core/playwright'], '4.14.1');
});

test('D79 audit repair guards (menu ownership, hold race, pill repair, no dup clear)', () => {
  const js = read('assets/swm-interactions.js');
  assert.match(js, /queueMicrotask/); // no throttle window before hold guard
  assert.doesNotMatch(js, /setTimeout\(function \(\) \{\s+mo\.disconnect/);
  assert.match(js, /stopPropagation/); // single menu key ownership
  assert.match(js, /childMo/); // tab pill repair on innerHTML re-render
  assert.match(js, /pageClear/); // never duplicate page-owned clear button
  assert.match(js, /root\.matches\(sel\)/); // init(root) enhances root itself
  assert.match(js, /insertAdjacentHTML\('afterbegin'/); // heart preserves label
  assert.match(js, /Mantén pulsado para confirmar'/); // visible hold hint (title)
  const sync = read('tools/sync-skills.mjs');
  assert.match(sync, /orphan-mirror/); // drift check sees stale mirrors
  const oss = read('docs/RECURSOS-GITHUB.md');
  assert.doesNotMatch(oss, /WAAPI-style transforms/);
});

test('D79 header-fix guards (single Volver, dark contrast, clase menu)', () => {
  const nav = read('assets/swm-nav.js');
  assert.match(nav, /header \.back,\.sitebar \.back/); // no floating duplicate
  const theme = read('assets/swm-theme.css');
  assert.match(theme, /button:not\(\.btn\):not\(\.swm-theme-btn\):not\(\.swm-back\)/); // D80 variant-safe dark rule
  assert.match(theme, /\.swm-theme-btn :where\(span,b,strong,small\)\{color:inherit!important\}/);
  assert.match(theme, /a\.back,\.preview-entrar,\.ar-btn/); // white pills keep navy text at night
  const themeJs = read('assets/swm-theme.js');
  assert.match(themeJs, /'\.top \.in'/); // theme control inside header flow
  const clase = read('es/clase/index.html');
  assert.match(clase, /header\.top \.in \.menu\{display:flex!important/); // ia hides it, no burger here
  assert.match(clase, /\.brand span\{white-space:nowrap\}/);
  assert.match(clase, /swm-nav\.js\?v=20270102-d79r2/);
  const home = read('assets/swm-home.css');
  assert.match(home, /#niveles a\.subcard:not\(\.off\) span\{color:#E9CE7A!important\}/); // B1.1 text on navy (published only)
});
