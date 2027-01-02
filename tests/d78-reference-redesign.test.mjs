import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const PAGES = ['app/profesor/index.html','app/alumnos/index.html','app/tareas/index.html','app/calendario/index.html','app/rendimiento/index.html','app/acceso/index.html','app/herramientas/index.html','panel/index.html','mis-tareas/index.html','calendario/index.html','sesiones/index.html'];

test('D78 reference layer: tokens, identity, tabular KPI, 44px, dark true black', () => {
  const css = read('assets/swm-reference.css');
  for (const t of ['#0F2744','#FAF8F3','#C99A2E','#8A6A1F','tabular-nums','min-height:44px','--ref-bg:#000','.swm-skeleton'])
    assert.ok(css.includes(t), t);
  assert.ok(!/\bC[12]\b/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')), 'no C1/C2 surface');
});

test('D78 shared shell layer linked last on all internal pages', () => {
  for (const p of PAGES) {
    const s = read(p);
    assert.ok(s.includes('swm-reference.css?v=20270102-d801'), p);
    assert.ok(s.indexOf('swm-reference.css') > s.indexOf('swm-contract.css') || !s.includes('swm-contract.css'), p + ' reference after contract');
  }
});

test('D78 profesor reference actions are real routes, no fake data', () => {
  const s = read('app/profesor/index.html');
  for (const t of ['+ Nueva sesión','/app/calendario/','+ Registrar alumno','/app/alumnos/','Datos reales · D1'])
    assert.ok(s.includes(t), t);
  for (const bad of ['preview.invalid','Alumno de prueba','Profesor de prueba','C1','C2'])
    assert.ok(!s.includes(bad), 'no ' + bad);
});

test('D78 no mock identities in internal/public production paths', () => {
  for (const p of [...PAGES, 'index.html', 'login/index.html']) {
    const s = read(p);
    assert.ok(!s.includes('preview.invalid'), p);
    assert.ok(!s.includes('Alumno de prueba'), p);
  }
});

test('D78 auth gate untouched: worker 401 + deny-by-default present', () => {
  const w = read('src/worker.js');
  assert.ok(w.includes('deny-by-default'));
  assert.ok(w.includes('falta token Firebase válido'));
  assert.ok(existsSync(new URL('../app/teacher-shell.js', import.meta.url)));
});
