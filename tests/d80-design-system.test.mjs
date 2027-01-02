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
  assert.match(home, /class="btn gold" href="\/es\/test-nivel\.html" style="min-height:52px/);
});

test('D80 burger is Lucide SVG, cache bumped', () => {
  for (const f of ['app/acceso/index.html','app/calendario/index.html','app/herramientas/index.html','app/rendimiento/index.html','app/tareas/index.html']) {
    const h = read(f);
    assert.ok(!h.includes('☰'), f + ' no emoji burger');
    assert.match(h, /id="burger"[^>]*><svg class="swm-icon" viewBox="0 0 24 24"/, f);
  }
  assert.match(read('assets/swm-theme.css'), /swm-design-system\.css\?v=20270102-d80/);
  assert.match(read('index.html'), /swm-theme\.css\?v=20270102-d80/);
});

test('D80 panel gate matches owner reference, destinations unchanged', () => {
  const w = read('src/worker.js');
  assert.match(w, /No hay sesión abierta en este dispositivo\. Pulsa «Entrar con mi correo»\./);
  assert.ok(!w.includes('en este teléfono'), 'phone-only gate copy removed');
  assert.match(w, /class="gate-card"/);
  assert.match(w, /border-top:4px solid #C99A2E/);
  assert.match(w, /id="dividerTxt">o continúa a</);
  assert.match(w, /Centro de acceso para estudiantes/);
  assert.match(w, /data-swm-year>2026<\/span> Spanish with Mo/);
  assert.match(w, /getFullYear\(\)/);
  // destinations preserved exactly
  assert.match(w, /id="loginBtn" href="\/login\/\?next=\$\{next\}"/);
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
  assert.match(theme, /swm-design-system\.css\?v=20270102-d80r3/);
  const homeCss = read('assets/swm-home.css');
  assert.match(homeCss, /#niveles a\.subcard:not\(\.off\)\{color:#fff!important;background:var\(--navy\)!important/);
  assert.match(homeCss, /html\[data-swm-theme="dark"\] #niveles a\.subcard:not\(\.off\)\{color:#000!important;background:#fff!important;border-color:#C99A2E!important\}/);
  const home = read('index.html');
  assert.match(theme, /html\[data-swm-theme="dark"\] body \.kicker\{color:#E9CE7A!important\}/);
  assert.ok(!home.includes('<small>Clases de 120 minutos</small>'), 'repeated 120 minutos line removed');
  assert.match(home, /swm-theme\.js\?v=20270102-d80r4/);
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
    assert.match(page, /assets\/swm-home\.css\?v=20270102-(d80r5|d82-1)/, r);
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
  assert.match(read('assets/swm-theme.js'), /swm-ia\.css\?v=20270102-d80r4/);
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
