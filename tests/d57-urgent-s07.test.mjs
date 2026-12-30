import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const mat=require('../assets/swm-session-material.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('student PDF blocks contain no Modelo answers in any B1.1 session',()=>{
 for(const s of ['b11-s01-anecdotas','b11-s02-antes-y-ahora','b11-s03-metas-y-suenos','b11-s04-harias-tu','b11-s05-oportunidad','b11-s06-quiero-que','b11-s07-te-recomiendo-que','b11-s08-evaluacion']){
  const blocks=mat.blocksFromHtml(read(`es/clase/${s}/index.html`),'x');
  assert.equal(blocks.filter(b=>/Modelo:/.test(b.text)).length,0,s);}});
test('S07 honest duration/labels and bank images default-deny',()=>{
 const s=read('es/clase/b11-s07-te-recomiendo-que/index.html');
 assert.match(s,/02<\/span><h2>Gramática<\/h2><span class="paso-min">30 min/);
 assert.ok(!s.includes('Mostrar la frase del clip'));
 assert.ok(!s.slice(s.indexOf('id="s5"'),s.indexOf('id="s6"')).includes('Escribe seis frases'));
 const s4=s.slice(s.indexOf('id="s4"'),s.indexOf('id="s5"'));
 assert.equal((s4.match(/<figure/g)||[]).length,0);});
test('notification links submission, true unread, evaluations join, D1 done',()=>{
 const w=read('src/worker.js'),st=read('app/student.js');
 assert.ok(w.includes('"/app/tareas/?submission="'));
 assert.ok(w.includes('ts.source_id'));assert.ok(w.includes('LEFT JOIN class_sessions cs ON cs.id=pe.session_id'));
 assert.ok(w.includes('COUNT(*) AS n FROM notifications'));
 assert.ok(st.includes('b11-s([1-8])-t([1-2])'));});
test('S08 assessment strip in both workers, S06 internal block gone',()=>{
 for(const f of ['src/worker.js','preview/worker.js']){const w=read(f);
  assert.ok(w.includes('stripAssessmentAnswers'),f);assert.ok(w.includes('sn===8'),f);}
 assert.ok(!read('es/clase/b11-s06-quiero-que/index.html').includes('id="videosPendientes"'));});

test('review fixes: options kept, raw S08 strip, notification UI, schema first, student-group filter',()=>{
 const w=read('src/worker.js');
 assert.ok(w.includes('cpath.startsWith("/es/clase/b11-s08-evaluacion")'));
 assert.ok(w.includes('await ensureFeatureSchema(env);\n      const asst'));
 assert.ok(w.includes('WHERE s.group_id IN'));
 assert.ok(read('app/alumnos/index.html').includes('Abrir entrega'));
 assert.ok(read('app/calendario/index.html').includes('Abrir entrega'));
 const s8=read('es/clase/b11-s08-evaluacion/index.html');
 const blocks=mat.blocksFromHtml(s8,'x');
 assert.ok(blocks.some(b=>/A ·/.test(b.text)),'PDF keeps options');});
