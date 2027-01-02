import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const TEACHER=['profesor','alumnos','tareas','calendario','rendimiento','herramientas','acceso'];
const NAV=['/','/app/profesor/','/app/alumnos/','/app/rendimiento/','/app/tareas/','/app/calendario/','/sesiones/','/recursos/?preview=alumno','/comunidad/?preview=alumno','/app/acceso/','/app/herramientas/'];
test('D60 one shell: static fallback nav (no JS), original square logo, d60 cache on all 7 routes',()=>{
 for(const t of TEACHER){const h=read(`app/${t}/index.html`);
  assert.ok(h.includes('teacher-shell.css?v=20270102-d80'),t+' shell css d60');
  assert.ok(h.includes('teacher-shell.js?v=20261230-d61'),t+' shell js d60');
  const nav=h.match(/<nav class="nav"[^>]*>(.*?)<\/nav>/s)[1];
  assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),NAV,t+' static nav order');
  assert.equal((nav.match(/aria-current="page"/g)||[]).length,1,t+' one current');
  assert.ok(h.includes('<img src="/assets/logo-mo.png?v=20261230-d61"'),t+' original logo');
  assert.ok(!/brand img\{[^}]*border-radius:50%/.test(h),t+' logo not circularly clipped');
  assert.ok(!h.includes('src="/favicon.svg"'),t+' no globe/favicon logo');}});
test('D60 compact student cards: no letter-by-letter name, avatar never squeezed, badge wraps',()=>{
 const sh=read('app/teacher-shell.css'),al=read('app/alumnos/index.html');
 assert.ok(sh.includes('.stu-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr))'));
 assert.ok(sh.includes('.stu-h .ava,.stu-ava{flex:0 0 48px;width:48px;height:48px;aspect-ratio:1'));
 assert.ok(sh.includes('.stu-id{flex:1 1 150px;min-width:0}'));
 assert.ok(sh.includes('.stu-h .badge{flex:0 1 auto;white-space:normal'));
 assert.ok(al.includes('class="grid stu-grid"')&&al.includes('class="stu-id"'));
 assert.ok(!al.includes('.stu-h b{overflow-wrap:anywhere}'),'anywhere made min-content one letter');
 assert.ok(!/\.badge\{[^}]*white-space:nowrap/.test(al),'badge must wrap');});
test('D60 search icon never overlaps placeholder (local search moved out of .top keeps flex+padding)',()=>{
 const sh=read('app/teacher-shell.css');
 assert.ok(sh.includes('.search,.swm-local-search{display:flex;align-items:center;gap:8px'));
 assert.ok(sh.includes('.search>svg,.swm-local-search>svg{flex:0 0 20px'));
 assert.ok(sh.includes('.search input,.swm-local-search input{flex:1 1 auto;min-width:0'));
 for(const t of TEACHER.filter(x=>x!=='profesor')){
  assert.ok(read(`app/${t}/index.html`).includes('id="q"'),t+' local search');}});
test('D60 group name exact: no duplicated Grupo prefix or level',()=>{
 const al=read('app/alumnos/index.html'),ac=read('app/acceso/index.html'),
       ta=read('app/tareas/index.html'),re=read('app/rendimiento/index.html');
 // D76: canonical label, levelCode wins over stray level tokens in name
 assert.ok(al.includes('return l?n+" · "+l:n'));
 assert.ok(!al.includes('b1.1 · A1.3'));
 assert.ok(!ac.includes('· Grupo ${esc(grA(s)'));assert.ok(!ac.includes('"Grupo "+grA(s)'));
 assert.ok(!ta.includes('>Grupo ${esc(g)}'));assert.ok(!ta.includes('" · Grupo "+esc(groupOf(s))'));
 assert.ok(!re.includes('" · Grupo "+esc(groupR(s)'));});
test('D60 KPI real or unknown, never fake zero (profesor groups/next + acceso load failure)',()=>{
 const w=read('src/worker.js'),pr=read('app/profesor/index.html'),ac=read('app/acceso/index.html');
 const blk=w.slice(w.indexOf('path === "/api/teacher-summary"'),w.indexOf('// Notificaciones del profesor'));
 assert.ok(blk.includes('groups:groupRows===null?null:'));assert.ok(blk.includes('next_session:nextRows===null?null:'));
 assert.ok(blk.includes('accR.role==="assistant"'),'assistant KPI scoped to own groups');
 assert.ok(pr.includes('kpi("Grupos",cntP(j.groups)===null?"—"'));
 assert.ok(pr.includes('kpi("Próxima sesión",j.next_session===null?"—"'));
 assert.ok(ac.includes('stuBad?"—":students.length'));});
test('D60 attendance/search/review/calendar wired to real API, no dead attendance copy',()=>{
 const he=read('app/herramientas/index.html');
 assert.ok(he.includes('apiHerr("POST","/api/attendance/batch",{items})'));
 assert.ok(he.includes('attendanceHerr("absent")')&&he.includes('attendanceHerr("present")'));
 assert.ok(!he.includes('Esta copia anterior es solo lectura'),'dead attendance removed');
 assert.ok(read('app/alumnos/index.html').includes('/api/attendance/batch'));
 assert.ok(read('app/tareas/index.html').includes('/api/feedback'));
 assert.ok(read('app/calendario/index.html').includes('/api/sessions'));
 const sh=read('app/teacher-shell.js');
 assert.ok(sh.includes('a[href="/app/acceso/"],a[href="/app/herramientas/"]'),'assistant restrictions preserved');
 assert.ok(!he.includes('"Cerrar menú lateral")};'),'orphan fragment killed herramientas module');
 assert.ok(he.includes('const _cb=$("collapse");if(_cb)'));});

test('D60 P0 profesor nav text renders (operator precedence) + search padding + original logo bytes',()=>{const js=read('app/teacher-shell.js');assert.ok(!js.includes('nav.innerHTML'),'D61: static nav owner, labels cannot be swallowed');const sh=read('app/teacher-shell.css');assert.ok(sh.includes('.top .swm-gsearch input{padding-inline:46px 14px!important}'));assert.ok(sh.includes('background:transparent'));});
