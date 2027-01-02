import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const js=readFileSync(new URL('../assets/swm-theme.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../assets/swm-theme.css',import.meta.url),'utf8');
const home=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('D42 one theme system with accessible dropdown',()=>{
  assert.match(js,/swm-theme-menu-d42-20261230/);
  assert.match(js,/aria-haspopup="menu"/); assert.match(js,/role="menuitemradio"/);
  assert.match(js,/ArrowDown/); assert.match(js,/Escape/); assert.match(js,/prefers-color-scheme/);
  assert.equal((js.match(/var KEY='swm_theme'/g)||[]).length,1);
});
test('D42 dynamic offer and creative route footer',()=>{
  assert.match(js,/window\.SWM_OFFER/); assert.match(js,/swm-route-steps/);
  assert.match(js,/is-published/); assert.doesNotMatch(js,/Niveles hasta B1 · Sesiones por Zoom/);
  assert.match(home,/data-offer="route"/); assert.match(readFileSync(new URL('../es/como-funciona/index.html',import.meta.url),'utf8'),/data-offer="published"/); // D80 route
});
test('D42 responsive footer breakpoints and touch targets',()=>{
  for(const w of ['1020px','760px','430px','360px']) assert.ok(css.includes('max-width:'+w),w);
  assert.match(css,/\.swm-footer-pro nav a\{[^}]*min-height:44px/);
  assert.match(css,/html\[data-swm-theme="dark"\] \.swm-footer-pro\{background:#000/);
});
