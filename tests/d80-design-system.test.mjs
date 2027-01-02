// D80 design-system repair guards: one button owner, variant-safe dark,
// reference dark attribute, Lucide burger, contrast class collisions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('D80 button spec lives only in design-system owner', () => {
  const ds = read('assets/swm-design-system.css');
  for (const v of ['.btn.secondary', '.btn.success', '.btn.danger', '.btn.gold', '.btn.ghost', '.btn.sm'])
    assert.ok(ds.includes(v), v);
  assert.match(ds, /--swm-danger:#B42318/);
  assert.match(ds, /svg\.swm-icon[\s\S]*stroke-width:2/);
  const theme = read('assets/swm-theme.css');
  assert.ok(!theme.includes('html body .btn,html body button.btn'), 'theme must not redefine .btn base');
  assert.ok(!/body \.btn\{background:#fff!important;color:#000/.test(theme), 'no blanket dark btn repaint');
  assert.match(theme, /button:not\(\.btn\):not\(\.swm-theme-btn\)/);
  const type = read('assets/swm-type.css');
  assert.ok(!type.includes('Unified buttons'), 'type must not redefine buttons');
  const shell = read('app/teacher-shell.css');
  assert.ok(!shell.includes('.btn,.icon-btn,.chip{display:inline-flex'), 'shell must not redefine .btn base');
});

test('D80 reference dark tokens key on data-swm-theme, variants survive', () => {
  const ref = read('assets/swm-reference.css');
  assert.ok(!ref.includes('html[data-theme="dark"]'), 'dead data-theme selector');
  assert.match(ref, /html\[data-swm-theme="dark"\]\{/);
  assert.match(ref, /\.btn:not\(\.navy\):not\(\.primary\):not\(\.gold\):not\(\.danger\)/);
});

test('D80 contrast class collisions fixed', () => {
  const theme = read('assets/swm-theme.css');
  assert.match(theme, /\.sub:not\(\.ready\)\)\{color:#4A6076!important/);
  assert.match(theme, /footer a:not\(\.swm-foot-course\)/);
  assert.match(theme, /\.preview-wa\{background:#C99A2E!important;color:#0F2744!important/);
  const clase = read('es/clase/index.html');
  assert.match(clase, /\.sub\.ready small\{color:#E9CE7A\}/);
  const home = read('es/reserva/index.html');
  assert.match(home, /class="btn gold lg" href="\/es\/test-nivel\.html"/);
});

test('D80 burger is Lucide SVG, cache bumped', () => {
  for (const f of ['app/acceso/index.html','app/calendario/index.html','app/herramientas/index.html','app/rendimiento/index.html','app/tareas/index.html']) {
    const h = read(f);
    assert.ok(!h.includes('☰'), f + ' no emoji burger');
    assert.match(h, /id="burger"[^>]*><svg class="swm-icon" viewBox="0 0 24 24"/, f);
  }
  assert.match(read('assets/swm-theme.css'), /swm-design-system\.css\?v=20270102-nb1/);
  assert.match(read('index.html'), /swm-theme\.css\?v=20270102-nb1/);
});

test('D80 panel gate matches owner reference, destinations unchanged', () => {
  const w = read('src/worker.js');
  assert.match(w, /No hay sesión abierta\. Te llevamos a Entrar…/); // D80.1-auth: 401 redirect limpio
  assert.ok(!w.includes('en este teléfono'), 'phone-only gate copy removed');
  assert.match(w, /class="gate-card"/);
  assert.match(w, /border-top:4px solid #C99A2E/);
  assert.match(w, /id="dividerTxt">o continúa a</);
  assert.match(w, /href="\/contacto\/">Contacto<\/a><a href="\/privacidad\/">Privacidad<\/a>/); // D80.1-auth footer
  assert.match(w, /data-swm-year>2027<\/span> Spanish with Mo/);
  assert.match(w, /getFullYear\(\)/);
  // destinations preserved exactly
  assert.match(w, /id="loginBtn" href="\$\{denied \? "\/panel\/" : "\/login\/\?next=" \+ next\}"/); // D80.1-auth 403->panel, 401->login
  assert.match(w, /id="homeBtn" href="\/"/);
  assert.match(w, /id="panelBtn" href="\/panel\/"/);
  assert.match(w, /id="levelsBtn" href="\/sesiones\/"/);
  assert.match(w, /id="backBtn" href="\/"/);
});

test('D80 home theme Día/Oscuro labels, Zoom card dark surface, B1.1 visible', () => {
  const js = read('assets/swm-theme.js');
  assert.match(js, /LABEL=\{light:'Día',dark:'Oscuro',system:'Sistema'\}/);
  assert.ok(!js.includes("dark:'Noche'"), 'Noche label replaced by Oscuro');
  const theme = read('assets/swm-theme.css');
  assert.match(theme, /html\[data-swm-theme="dark"\] body \.card\.hero-card\{background:#0D0D0D!important;border:1px solid #C99A2E!important/);
  assert.match(theme, /swm-design-system\.css\?v=20270102-nb1/);
  const homeCss = read('assets/swm-home.css');
  assert.match(homeCss, /#niveles a\.subcard:not\(\.off\)\{color:#fff!important;background:var\(--navy\)!important/);
  assert.match(homeCss, /html\[data-swm-theme="dark"\] #niveles a\.subcard:not\(\.off\)\{color:#000!important;background:#fff!important;border-color:#C99A2E!important\}/);
  const home = read('index.html');
  assert.match(theme, /html\[data-swm-theme="dark"\] body \.kicker\{color:#E9CE7A!important\}/);
  assert.ok(!home.includes('<small>Clases de 120 minutos</small>'), 'repeated 120 minutos line removed');
  assert.match(home, /swm-theme\.js\?v=20270102-nb1/);
  const ds = read('assets/swm-design-system.css');
  assert.match(ds, /\.nav a\[aria-current="page"\]:not\(\.brand\)/);
  const contract = read('assets/swm-contract.css');
  assert.match(contract, /html body\.swm-home header \.brand\{background:transparent!important\}/);
  assert.match(contract, /min-width:1101px\)\{html body\.swm-home header \.menu\{background:transparent!important\}\}/);
});

test('D80 home routes: hub cards, separate pages, one-line tab bar, old anchors', () => {
  const home = read('index.html');
  const routes = ['es/como-funciona/index.html','es/metodo/index.html','es/niveles/index.html',
    'es/acceso/index.html','es/reserva/index.html','es/preguntas/index.html'];
  for (const r of routes) {
    const url = '/' + r.replace('index.html','');
    assert.ok(home.includes(`class="hub-card" href="${url}"`), `hub card ${url}`);
    const page = read(r);
    assert.match(page, /class="journey swm-tabs"/, r);
    assert.equal((page.match(/journey-label/g)||[]).length, 1, `one label ${r}`);
    assert.ok(page.includes(`href="${url}" aria-current="page"`), `aria-current ${r}`);
    assert.match(page, /assets\/swm-home\.css\?v=20270102-nb1/, r);
    assert.doesNotMatch(page, /swm-mobile-views/, r);
  }
  // sections no longer stacked on homepage; content lives on its route
  for (const id of ['como','metodo','recibes','muestra','conversacion','niveles','curso-b11','acceso','reserva','preguntas'])
    assert.ok(!home.includes(`<section id="${id}"`), `home without #${id}`);
  assert.match(read('es/metodo/index.html'), /id="muestra"/);
  assert.match(read('es/niveles/index.html'), /id="curso-b11"/);
  assert.match(read('es/reserva/index.html'), /id="reservaForm"/);
  assert.match(read('es/preguntas/index.html'), /¿Cómo empiezo\?/);
  // old hash anchors land on new routes
  for (const pair of ["'#como':'/es/como-funciona/'","'#metodo':'/es/metodo/'","'#reserva':'/es/reserva/'","'#preguntas':'/es/preguntas/'"])
    assert.ok(home.includes(pair), pair);
  // tab bar single line at ia owner; no duplicate label injection
  const ia = read('assets/swm-ia.css');
  assert.match(ia, /\.journey\{display:flex!important;flex-wrap:nowrap;[^}]*overflow-x:auto/);
  assert.match(ia, /\.journey a\[aria-current="page"\]/);
  assert.doesNotMatch(ia, /\.journey\{grid-template-columns/);
  assert.match(read('assets/swm-ia.js'), /journey\.querySelector\('\.journey-label'\)/);
  assert.match(read('assets/swm-theme.js'), /swm-ia\.css\?v=20270102-d801/);
});

test('D80 spacing/type/footer: 1160 container, 24/16 gutter, separated acceso, footer links', () => {
  const ds = read('assets/swm-design-system.css');
  assert.match(ds, /--swm-content:1160px/);
  assert.match(ds, /--swm-gutter:24px/);
  assert.match(ds, /@media\(max-width:760px\)\{:root\{--swm-gutter:16px/);
  assert.match(ds, /--swm-font-display:'Newsreader'/);
  assert.match(ds, /--swm-font-body:'Archivo'/);
  const homeCss = read('assets/swm-home.css');
  assert.doesNotMatch(homeCss, /max-width:(1180|1440)px/);
  assert.match(read('assets/swm-contract.css'), /main\.wrap,body\.swm-home footer\.wrap\{width:100%;max-width:1160px/);
  assert.match(read('assets/swm-type.css'), /:not\(h1\):not\(h2\):not\(h3\)\{font-family:'Archivo'/);
  const theme = read('assets/swm-theme.css');
  assert.match(theme, /\.swm-foot-top\{max-width:1160px;margin:0 auto;padding:40px 24px 32px;[^}]*gap:24px/);
  assert.match(theme, /\.swm-foot-bottom\{max-width:1160px/);
  const acceso = read('es/acceso/index.html');
  assert.match(acceso, /class="btn" href="\/panel\/">Iniciar sesión</);
  assert.match(acceso, /class="btn ghost" href="\/es\/reserva\/">Solicitar acceso</);
  assert.doesNotMatch(acceso, /Ir a mi panel|access-actions/);
  for (const r of ['index.html','es/acceso/index.html','es/metodo/index.html'])
    assert.match(read(r), /href="\/privacidad\/">Privacidad/, r);
  assert.match(read('src/worker.js'), /id="requestBtn" href="\/es\/reserva\/"/);
  assert.match(read('src/worker.js'), /id="requestTxt">Solicitar acceso</);
});

/* ================================================================
   D80.1 — real CSS-parsing regression guards (not comment checks).
   Parses rules (selector list + declarations, @media flattened) and
   asserts single button ownership, variants, states, dark safety,
   theme attribute, cache unity and skill-mirror equality.
   ================================================================ */
import { readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

function parseCss(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [];
  let i = 0;
  function walk(end, ctx = '') {
    while (i < src.length) {
      const open = src.indexOf('{', i);
      if (open === -1 || (end !== -1 && open > end)) { i = end === -1 ? src.length : end; return; }
      const prelude = src.slice(i, open).trim();
      let depth = 1, j = open + 1;
      while (j < src.length && depth > 0) { if (src[j] === '{') depth++; else if (src[j] === '}') depth--; j++; }
      const body = src.slice(open + 1, j - 1);
      if (/^@(media|supports|layer)/.test(prelude)) { i = open + 1; walk(j - 1, prelude); i = j; }
      else if (!prelude.startsWith('@')) {
        const decls = {};
        for (const d of body.split(';')) {
          const k = d.indexOf(':');
          if (k > 0) decls[d.slice(0, k).trim().toLowerCase()] = d.slice(k + 1).trim();
        }
        const sels = []; let d = 0, cur = '';
        for (const ch of prelude) {
          if (ch === '(') d++; if (ch === ')') d--;
          if (ch === ',' && d === 0) { sels.push(cur.trim()); cur = ''; } else cur += ch;
        }
        if (cur.trim()) sels.push(cur.trim());
        rules.push({ selectors: sels.filter(Boolean), decls, raw: prelude, ctx });
      }
      i = j;
    }
  }
  walk(-1);
  return rules;
}
const SECONDARY = [
  'assets/swm-theme.css', 'assets/swm-type.css', 'assets/swm-ia.css',
  'assets/swm-home.css', 'assets/swm-contract.css', 'assets/swm-reference.css',
  'assets/swm-pages.css', 'assets/swm-panel.css', 'app/teacher-shell.css',
  'app/teacher-bi.css', 'app/student.css',
];
// A selector is a SHARED button definition if its last compound is exactly
// .btn / .btn.<variant> / button.btn... with no component ancestor, or a
// blanket dark .btn repaint. Component contexts (.hero-actions .btn,
// .row .btn, .btn.is-locked, .btn:not(...) panel-plain) are allowed.
const SHARED_BTN = /^(html(\[[^\]]+\])?\s+body\s+)?(:where\()?(\.btn|button\.btn|a\.btn)(\.(gold|navy|ghost|primary|secondary|danger|success|accent|outline|sm|small|lg|wide))?(\))?(:hover|:active|:focus-visible|:disabled|\[disabled\]|\[aria-disabled="true"\])?$/;
const SHARED_PROPS = ['background', 'background-color', 'color', 'border', 'border-color',
  'border-radius', 'padding', 'padding-inline', 'padding-block', 'min-height',
  'font-size', 'font-weight', 'font-family', 'display', 'opacity', 'cursor'];

test('D80.1 no secondary stylesheet redefines shared .btn base or variants', () => {
  for (const f of SECONDARY) {
    for (const r of parseCss(read(f))) {
      if (/print/.test(r.ctx || '')) continue; // print hiding is not a button spec
      for (const sel of r.selectors) {
        const clean = sel.replace(/\s+/g, ' ');
        if (SHARED_BTN.test(clean)) {
          const bad = SHARED_PROPS.filter(p => p in r.decls);
          assert.deepEqual(bad, [], `${f}: shared button rule "${clean}" redefines ${bad.join(',')}`);
        }
        // blanket dark repaint: dark selector whose target is plain .btn
        if (/data-swm-theme="dark"/.test(clean) && /(^|\s)\.btn(:hover|:active)?$/.test(clean)) {
          assert.fail(`${f}: blanket dark .btn repaint "${clean}"`);
        }
      }
    }
  }
});

test('D80.1 design-system owner defines every variant and state', () => {
  const ds = read('assets/swm-design-system.css');
  const rules = parseCss(ds);
  const has = re => rules.some(r => r.selectors.some(s => re.test(s)));
  for (const [name, re] of [
    ['base', /\.btn\b/], ['primary', /\.btn\.primary/], ['secondary', /\.btn\.secondary/],
    ['ghost', /\.btn\.ghost/], ['gold', /\.btn\.gold/], ['danger', /\.btn\.danger/],
    ['success', /\.btn\.success/], ['sm', /\.btn\.sm/], ['small alias', /\.btn\.small/],
    ['lg', /\.btn\.lg/], ['wide', /\.btn\.wide/], ['hover', /\.btn:hover/],
    ['active', /\.btn:active/], ['gold hover', /\.btn\.gold:hover/],
    ['gold active', /\.btn\.gold:active/], ['ghost hover', /\.btn\.ghost:hover/],
    ['secondary hover', /\.btn\.secondary:hover/], ['danger hover', /\.btn\.danger:hover/],
    ['success hover', /\.btn\.success:hover/], ['focus-visible', /\.btn:focus-visible/],
    ['disabled', /\.btn:disabled/], ['aria-disabled', /\.btn\[aria-disabled="true"\]/],
    ['aria-busy', /\.btn\[aria-busy="true"\]/], ['icon-btn', /\.icon-btn/],
  ]) assert.ok(has(re), 'DS missing ' + name);
  // base geometry: 48px / radius 12 / weight 700 / 44px sm
  assert.match(ds, /--swm-btn-h:48px/);
  assert.match(ds, /--swm-btn-h-sm:44px/);
  assert.match(ds, /--swm-btn-radius:12px/);
  assert.match(ds, /--swm-touch:44px/);
  // no conflicting .btn-secondary in ghost group, no bare .ghost variant
  assert.ok(!rules.some(r => r.raw.includes('.btn.ghost') && r.raw.includes('.btn-secondary')),
    '.btn-secondary must not be in ghost group');
  assert.ok(!/:where\([^)]*,\.ghost\)/.test(ds), 'bare .ghost must not be a button variant');
  // dark variants are explicit, not one blanket repaint
  for (const v of ['ghost', 'gold', 'secondary'])
    assert.ok(rules.some(r => r.selectors.some(s =>
      s.includes('data-swm-theme="dark"') && s.includes('.btn.' + v))), 'dark variant ' + v);
  assert.ok(!rules.some(r => r.selectors.some(s =>
    /data-swm-theme="dark"/.test(s) && /(^|\s)\.btn$/.test(s.trim()))), 'no blanket dark .btn in DS');
});

test('D80.1 button colour pairs meet WCAG AA contrast (>=4.5)', () => {
  const lum = hex => {
    const c = hex.replace('#', '');
    const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
      .map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const pairs = [
    ['primary light', '#0F2744', '#FAF8F3'], ['primary dark', '#FFFFFF', '#0F2744'],
    ['gold', '#C99A2E', '#0F2744'], ['gold hover', '#B8891F', '#0F2744'],
    ['gold dark', '#E3C565', '#0F2744'], ['ghost light', '#FFFFFF', '#0F2744'],
    ['ghost dark', '#111111', '#FFFFFF'], ['secondary light', '#EAF1F8', '#0F2744'],
    ['secondary dark', '#1A1A1A', '#FFFFFF'], ['danger', '#B42318', '#FFFFFF'],
    ['success', '#176B4D', '#FFFFFF'],
  ];
  for (const [name, bg, fg] of pairs)
    assert.ok(ratio(bg, fg) >= 4.5, `${name} ${bg}/${fg} = ${ratio(bg, fg).toFixed(2)} < 4.5`);
});

test('D80.1 theme attribute is data-swm-theme everywhere (JS + CSS)', () => {
  const js = read('assets/swm-theme.js');
  assert.match(js, /setAttribute\('data-swm-theme',t\)/);
  assert.ok(!/setAttribute\('data-theme'/.test(js), 'JS must not set data-theme');
  for (const f of [...SECONDARY, 'assets/swm-design-system.css', 'assets/swm-session-shell.css']) {
    assert.ok(!read(f).includes('[data-theme='), f + ' has dead [data-theme=] selector');
  }
});

test('D80.1 dead duplicate layers deleted, cache version unified', () => {
  for (const f of ['assets/swm-v3.css', 'assets/swm-design.css'])
    assert.ok(!existsSync(new URL('../' + f, import.meta.url)), f + ' must stay deleted');
  for (const f of ['assets/swm-type.css', 'assets/swm-theme.css'])
    assert.ok(read(f).startsWith('@import url("/assets/swm-design-system.css?v=20270102-nb1");'),
      f + ' must import DS at the unified cache version');
  // every changed-asset reference in key pages uses the same version
  const changed = /(swm-design-system|swm-type|swm-theme|swm-contract|swm-home|swm-ia|swm-reference|swm-pages|swm-panel|swm-session-shell|student|teacher-shell)\.css\?v=([^"'\s)]+)/g;
  for (const page of ['index.html', 'es/acceso/index.html', 'es/reserva/index.html',
    'es/clase/index.html', 'panel/index.html', 'app/profesor/index.html',
    'app/alumnos/index.html', 'app/calendario/index.html', 'login/index.html']) {
    for (const m of read(page).matchAll(changed))
      assert.equal(m[2], ['swm-design-system','swm-theme','swm-home','swm-session-shell'].includes(m[1])?'20270102-nb1':'20270102-d801', `${page}: ${m[1]}.css cache ${m[2]}`); // Nano Banana bumped only changed assets
  }
});

test('D80.1 skill mirrors are exact (canonical .agents == .github)', () => {
  const canon = readdirSync(new URL('../.agents/skills', import.meta.url)).sort();
  const mirror = readdirSync(new URL('../.github/skills', import.meta.url)).sort();
  assert.deepEqual(mirror, canon, 'skill dir sets differ (missing/orphan)');
  for (const name of canon) {
    const a = read(`.agents/skills/${name}/SKILL.md`);
    const b = read(`.github/skills/${name}/SKILL.md`);
    assert.equal(createHash('sha256').update(b).digest('hex'),
      createHash('sha256').update(a).digest('hex'), name + ' mirror drift');
    assert.ok(!a.includes('html[data-theme'), name + ' must not teach data-theme selector');
    assert.ok(!/C1|C2/.test(a.replace(/no C1\/C2|sin C1\/C2|never C1/g, '')) || a.includes('A1.1'),
      name + ' level scope');
  }
});

test('D80.1 hero/reserva use DS lg variant, not dead component sizing', () => {
  assert.match(read('index.html'), /class="btn lg" href="\/es\/reserva\/"/);
  assert.match(read('index.html'), /class="btn ghost lg" href="\/es\/test-nivel\.html"/);
  assert.match(read('es/reserva/index.html'), /class="btn gold lg" href="\/es\/test-nivel\.html"/);
});
