import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readdirSync,readFileSync} from 'node:fs';
import {join,relative} from 'node:path';
const root=new URL('..',import.meta.url).pathname;
function indexes(base,skipPublic=false){
  const out=[];
  const walk=dir=>{for(const e of readdirSync(dir,{withFileTypes:true})){
    if(e.name==='node_modules'||(skipPublic&&e.name==='public'))continue;
    const p=join(dir,e.name);
    if(e.isDirectory())walk(p);else if(e.name==='index.html')out.push(relative(base,p));
  }};
  walk(base);return out.sort();
}
test('D53 every canonical index route exists in Preview public',()=>{
  assert.deepEqual(indexes(join(root,'public')),indexes(root,true));
});
test('D53 formerly missing owner routes are generated, B2 stays noindex',()=>{
  for(const route of ['app','app/bi','es','es/creditos','gestion','mfa','profesor','reset-password','solicitudes','sesiones/b2','sesiones/b2/b2-1','sesiones/b2/b2-2','sesiones/b2/b2-3'])
    assert.ok(existsSync(join(root,'public',route,'index.html')),route);
  for(const route of ['sesiones/b2','sesiones/b2/b2-1','sesiones/b2/b2-2','sesiones/b2/b2-3'])
    assert.match(readFileSync(join(root,'public',route,'index.html'),'utf8'),/name="robots" content="noindex,follow"/);
});
test('D53 creditos Preview does not pull Fraunces bundle or real Firebase',()=>{
  const html=readFileSync(join(root,'public/es/creditos/index.html'),'utf8');
  assert.doesNotMatch(html,/fraunces\.css|gstatic\.com\/firebasejs/);
  assert.equal(existsSync(join(root,'public/assets/fraunces.css')),false);
});
