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
  const home = read('index.html');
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
  const home = read('index.html');
  assert.match(home, /#niveles a\.subcard:not\(\.off\)\{background:var\(--navy\)!important/);
  assert.match(home, /html\[data-swm-theme="dark"\] #niveles a\.subcard:not\(\.off\)\{background:#fff!important;border-color:#C99A2E!important\}/);
  assert.match(theme, /html\[data-swm-theme="dark"\] body \.kicker\{color:#E9CE7A!important\}/);
  assert.ok(!home.includes('<small>Clases de 120 minutos</small>'), 'repeated 120 minutos line removed');
  assert.match(home, /swm-theme\.js\?v=20270102-d80r3/);
  const ds = read('assets/swm-design-system.css');
  assert.match(ds, /\.nav a\[aria-current="page"\]:not\(\.brand\)/);
  const contract = read('assets/swm-contract.css');
  assert.match(contract, /html body\.swm-home header \.brand\{background:transparent!important\}/);
  assert.match(contract, /min-width:1101px\)\{html body\.swm-home header \.menu\{background:transparent!important\}\}/);
});
