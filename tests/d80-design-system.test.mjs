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
