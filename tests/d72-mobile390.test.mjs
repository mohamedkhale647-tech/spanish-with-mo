import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const homeCss = readFileSync(new URL('../assets/swm-home.css', import.meta.url), 'utf8');
const metodo = readFileSync(new URL('../es/metodo/index.html', import.meta.url), 'utf8');
const theme = readFileSync(new URL('../assets/swm-theme.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../assets/swm-i18n.js', import.meta.url), 'utf8');
test('D72 mobile390 header, teacher padding, badges, method heading', () => {
  assert.match(index, /viewport-fit=cover/);
  assert.match(homeCss, /header \.brand\{[^}]*min-width:0[^}]*overflow:visible/);
  assert.match(homeCss, /header \.menu\{[^}]*overflow-x:auto/);
  assert.match(homeCss, /\.teacher-strip\{padding:28px 24px!important\}/);
  assert.match(homeCss, /#D49B1A!important;color:#0B192C!important;font-weight:800!important;font-variant-numeric:tabular-nums/);
  assert.match(metodo, /Conversación 25/); // D75/D80: 7-step grid deduplicated into #muestra on /es/metodo/
  assert.match(metodo, /Aprende con Mohamed, en directo/);
  assert.doesNotMatch(metodo, /Aprende con Mo, en directo/);
});
test('D72 locale dynamic published line and cache versions', () => {
  assert.match(theme, /Now published:/);
  assert.match(theme, /swm-i18n\.js\?v=20261231-d72/);
  assert.match(index, /swm-theme\.js\?v=20270102-d80r4/);
  assert.match(i18n, /Learn with Mohamed, live/);
  assert.match(i18n, /"Conversación":"Conversation"/);
  assert.match(i18n, /"Hacer el test de nivel":"Take the level test"/);
});
