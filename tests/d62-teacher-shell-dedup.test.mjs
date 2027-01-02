import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const T=['profesor','alumnos','tareas','calendario','rendimiento','herramientas','acceso'];
test('D62 teacher-shell dedup: dead declarations removed, ceiling held, canonical identity + 44px + mobile kept',()=>{
 const sh=read('app/teacher-shell.css');
 assert.ok(sh.split('\n').length-1<=244,'lines ceiling (was 274)');
 assert.ok((sh.match(/!important/g)||[]).length<=190,'!important ceiling (was 227)');
 assert.ok(sh.includes('--swm-navy:#0F2744')&&sh.includes('--swm-cream:#FAF8F3')&&sh.includes('--swm-gold:#C99A2E'));
 assert.ok(sh.includes('.shell .side{background:linear-gradient(180deg,var(--swm-navy),#0A1D33)!important'));
 assert.ok(sh.includes('.icon-btn,.chip{min-height:44px}'));assert.ok(!sh.includes('.btn,.icon-btn,.chip{min-height'),'D80.1: .btn owned by design-system, not teacher-shell');
 assert.ok(sh.includes('@media(max-width:900px)')&&sh.includes('width:min(320px,calc(100vw - 56px))!important'));
 assert.ok(sh.includes('.stu-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr))'));
 assert.ok(sh.includes('.stu-h .ava,.stu-ava{flex:0 0 48px;width:48px;height:48px;aspect-ratio:1'));
 assert.ok(sh.includes('@page{size:A4;margin:14mm}'));assert.ok(sh.includes('html[data-swm-theme="dark"] body')&&sh.includes('background:#000!important'))});
test('D62 seven teacher areas: one static nav owner, original logo, d62 css, no hardcoded identity/group',()=>{
 const js=read('app/teacher-shell.js');assert.ok(!js.includes('nav.innerHTML'));
 for(const t of T){const h=read(`app/${t}/index.html`);
  assert.ok(h.includes('teacher-shell.css?v=20270102-d801'),t+' d62 css');
  const nav=h.match(/<nav class="nav"[^>]*>(.*?)<\/nav>/s)[1];
  assert.equal((nav.match(/aria-current="page"/g)||[]).length,1,t+' one current');
  assert.ok(h.includes('<img src="/assets/logo-mo.png'),t+' original logo');
  assert.ok(!h.includes('<b>Mohamed</b>')&&!h.includes('Profesor · B1.1'),t+' no hardcoded identity');
  assert.ok(!/group_id\s*[:=]\s*\d/.test(h),t+' no hardcoded group_id')}});
test('D62 retry + no false zero preserved',()=>{
 const pr=read('app/profesor/index.html');
 assert.ok(pr.includes('rb.textContent="Reintentar"'));
 assert.ok(pr.includes('kpi("Grupos",cntP(j.groups)===null?"—"'));
 assert.ok(read('app/acceso/index.html').includes('stuBad?"—":students.length'))});
