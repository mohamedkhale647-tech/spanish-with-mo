import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const T=['profesor','alumnos','tareas','calendario','rendimiento','herramientas','acceso'];
test('D61 one nav owner: static HTML, JS enhances only, no innerHTML nav rewrite',()=>{
 const js=read('app/teacher-shell.js');
 assert.ok(!js.includes('nav.innerHTML'));assert.ok(js.includes('ONE nav owner'));
 for(const t of T){const h=read(`app/${t}/index.html`);
  assert.ok(h.includes('teacher-shell.js?v=20261230-d61'),t);
  assert.ok(!h.includes('<b>Mohamed</b>'),t+' no hardcoded identity');
  assert.ok(!h.includes('Profesor · B1.1'),t+' no hardcoded level');
  assert.ok(h.includes('data-swm-user'),t+' identity slot')}});
test('D61 identity from auth contract, local search icon in flow, actividad retry+partial',()=>{
 assert.ok(read('assets/swm-teacher-guard.js').includes('SWMTeacherIdentity'));
 assert.ok(read('app/teacher-shell.js').includes('paintIdentity'));
 assert.ok(read('app/teacher-shell.css').includes('.swm-local-search>svg{position:static'));
 const pr=read('app/profesor/index.html');
 assert.ok(pr.includes('rb.textContent="Reintentar"'));
 const w=read('src/worker.js');
 assert.ok(w.includes('3 independent queries'));
 assert.ok(w.includes('teacher-summary query failed'))});
