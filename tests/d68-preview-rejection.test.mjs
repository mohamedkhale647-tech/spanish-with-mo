import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const pub = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../assets/swm-i18n.js', import.meta.url), 'utf8');
test('D68 rejection blockers: locale, teacher, menu, gated, badges, footer', () => {
  assert.match(html, /<h1>Aprende español\.<br>Habla desde la primera sesión\.<\/h1>/);
  assert.doesNotMatch(html, /<h1>Learn Spanish/);
  assert.match(i18n, /"Aprende español\.":"Learn Spanish\."/);
  assert.match(html, /Aprende con Mohamed, en directo/);
  assert.doesNotMatch(html, /Aprende con Mo,|comentarios de Mo\b/);
  assert.match(html, /href="#curso-b11">Sesiones<\/a>/);
  assert.match(html, />Expresiones<\/a>/);
  assert.match(html, /#curso-b11 \.sgrid\{display:none!important\}/);
  assert.match(html, /compact gated preview has no photo\/Pexels wall/);
  assert.doesNotMatch(html, /preview\.appendChild\(c\)/);
  assert.match(html, /background:#D49B1A!important;color:#0B192C!important;font-weight:800!important;font-variant-numeric:tabular-nums/);
  assert.match(html, /#muestra \.sample\{grid-auto-flow:row/);
  assert.match(html, /\.swm-foot-course\{background:#D49B1A!important;color:#0B192C!important;min-height:52px;border-radius:14px/);
  assert.match(pub, /swm-d68-preview-rejection/);
});
test('D68 Preview PDFs declared: 8 binary A4 libro.pdf, synthetic isolated stubs', () => {
  for (let i = 1; i <= 8; i++) {
    const f = new URL(`../public/sesiones/b1/b1-1/0${i}/libro/libro.pdf`, import.meta.url);
    const head = readFileSync(f).subarray(0, 8).toString();
    assert.equal(head, '%PDF-1.4');
    assert.ok(statSync(f).size > 100000);
  }
});
