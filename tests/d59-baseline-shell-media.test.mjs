import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const TEACHER=['profesor','alumnos','rendimiento','tareas','calendario','acceso','herramientas'];
test('D59 cache versions + static nav fallback + original logo on all teacher pages',()=>{
 for(const t of TEACHER){const h=read(`app/${t}/index.html`);
  assert.ok(h.includes('swm-theme.css?v=20270102-d80'),t+' theme css');
  assert.ok(h.includes('teacher-shell.css?v=20270102-d80'),t+' shell css');
  assert.ok(h.includes('swm-contract.js?v=20261230-d61'),t+' contract js');
  assert.ok(h.includes('href="/app/rendimiento/"'),t+' fallback nav');
  assert.ok(h.includes('/assets/logo-mo.png'),t+' logo');
  assert.ok(!h.includes('src="/favicon.svg"'),t+' no globe logo');}});
test('D59 menus closed in teacher-shell.css, badge CSS deleted',()=>{
 const sh=read('app/teacher-shell.css');
 assert.ok(sh.includes('.swm-lang-menu,html body .swm-theme-list{display:none}'));
 assert.ok(!read('assets/swm-contract.css').includes('.swm-build-badge'));
 assert.ok(!read('assets/swm-contract.css').includes('#nightBtn'));});
test('D59 teacher-summary never paints DB failure as real zero',()=>{
 const w=read('src/worker.js');
 assert.ok(w.includes('counts:counts===null?null:'));
 assert.ok(w.includes('errors,counts:'));
 const blk=w.slice(w.indexOf('path === "/api/teacher-summary"'),w.indexOf('// Notificaciones del profesor'));assert.ok(!blk.includes('q("SELECT'));assert.ok(blk.includes('qOrNull("SELECT'));
 const prof=read('app/profesor/index.html');
 assert.ok(prof.includes('j.pending===null?"No se pudo cargar las solicitudes"'));});
test('D59 binary media served by both workers (logo + home photos + s07)',async()=>{
 const {SWM_MEDIA,swmMediaResponse}=await import('../src/media-data.js');
 assert.equal(Object.keys(SWM_MEDIA).length,10);
 for(const k of Object.keys(SWM_MEDIA)){const r=swmMediaResponse(k);
  assert.equal(r.status,200,k);assert.ok((await r.arrayBuffer()).byteLength>1000,k);}
 assert.ok(read('src/worker.js').includes('swmMediaResponse(url.pathname)'));
 assert.ok(read('preview/worker.js').includes('swmMediaResponse(path)'));});
test('D59 duplicate controls removed, assistant cannot open Herramientas',()=>{
 assert.ok(!read('app/calendario/index.html').includes('langBtn'));
 assert.ok(!read('app/rendimiento/index.html').includes('collapseBtn'));
 assert.ok(read('app/teacher-shell.js').includes('a[href="/app/herramientas/"]'));});
test('D59b review P1s: 409 message, assistant search, canonical nav, preview worker imports',async()=>{
 assert.ok(read('app/alumnos/index.html').includes('r.status===409'));
 assert.ok(read('app/teacher-shell.js').includes('Asistencia'));
 for(const f of ['app/acceso/index.html','app/herramientas/index.html'])
  assert.ok(read(f).includes('["Contenido B1.1","/sesiones/"]'),f);
 const pw=(await import('../preview/worker.js')).default;
 const r=await pw.fetch(new Request('https://x.invalid/assets/logo-mo.png'),{ASSETS:{fetch:async()=>new Response('x',{status:404})}});
 assert.equal(r.status,200);assert.equal((await r.arrayBuffer()).byteLength,8507);
 const post=await pw.fetch(new Request('https://x.invalid/assets/logo-mo.png',{method:'POST'}),{ASSETS:{fetch:async()=>new Response('x',{status:404})}});
 assert.equal(post.status,404);});
