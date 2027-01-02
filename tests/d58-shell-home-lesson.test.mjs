import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('teacher shell: theme CSS loaded, menus closed by default, badge gone',()=>{
 for(const f of ['app/profesor/index.html','app/alumnos/index.html'])
  assert.ok(read(f).includes('swm-theme.css?v=20270102-d801'),f);
 const ds=read('assets/swm-design-system.css');
 assert.ok(ds.includes('.swm-lang.open .swm-lang-menu{display:block}'));
 assert.ok(ds.includes('.swm-theme-menu.open .swm-theme-list{display:grid}'));
 assert.ok(!read('assets/swm-contract.css').includes('.swm-build-badge'));
 assert.ok(!read('assets/swm-contract.js').includes("badge.textContent"));});
test('Solicitudes zero is a real zero, not unknown',()=>{
 assert.ok(read('src/worker.js').includes('counts:counts===null?null:{active:0,pending:0,...byStatus}'));});
test('homepage marketing hierarchy, no internal session labels on cards',()=>{
 const h=read('index.html');
 assert.ok(h.includes('>Expresión</a>')&&h.includes('>Vídeo</a>')&&h.includes('>Cómo funciona</a>'));
 assert.ok(h.includes('home-actions')&&h.includes('>Empezar</a>'));
 assert.ok(!h.includes('Solo alumnos')&&!h.includes('class="snum"'));
 assert.ok(!h.includes('B1.1 · 8 sesiones para hablar'));
 assert.ok(read('es/reserva/index.html').includes('chip on" aria-pressed="true">B1 Intermedio'));}); // D80 route});
test('lesson layout single width/rhythm in design system',()=>{
 const ds=read('assets/swm-design-system.css');
 assert.ok(ds.includes('.ls-wrap{width:min(100%,1080px)'));
 assert.ok(ds.includes('.ls-nav{border-top'));});
