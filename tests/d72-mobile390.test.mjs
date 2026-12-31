import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const theme = readFileSync(new URL('../assets/swm-theme.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../assets/swm-i18n.js', import.meta.url), 'utf8');
test('D72 mobile390 header, teacher padding, badges, method heading', () => {
  assert.match(index, /viewport-fit=cover/);
  assert.match(index, /header \.brand\{[^}]*min-width:0[^}]*overflow:visible/);
  assert.match(index, /header \.menu\{[^}]*overflow-x:auto/);
  assert.match(index, /\.teacher-strip\{padding:28px 24px!important\}/);
  assert.match(index, /#D49B1A!important;color:#0B192C!important;font-weight:800!important;font-variant-numeric:tabular-nums/);
  assert.match(index, /<div class="num">05<\/div><span class="flow-time">25 min<\/span><h3>Conversación<\/h3>/);
  assert.match(index, /Aprende con Mohamed, en directo/);
  assert.doesNotMatch(index, /Aprende con Mo, en directo/);
});
test('D72 locale dynamic published line and cache versions', () => {
  assert.match(theme, /Now published:/);
  assert.match(theme, /swm-i18n\.js\?v=20261231-d72/);
  assert.match(index, /swm-theme\.js\?v=20261231-d72/);
  assert.match(i18n, /Learn with Mohamed, live/);
  assert.match(i18n, /"Conversación":"Conversation"/);
  assert.match(i18n, /"Hacer el test de nivel":"Take the level test"/);
});
