import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const root=process.cwd();
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const worker=(await import(join(root,'src/worker.js'))).default;
const gate=await (await worker.fetch(new Request('https://example.test/app/profesor/'),{ASSETS:{fetch:async()=>new Response('nf',{status:404})}})).text();
const s=createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://x').pathname);
 if(p==='/gate-profesor/'){res.writeHead(401,{'content-type':'text/html'});res.end(gate);return}
 if(p.endsWith('/'))p+='index.html';const d=await readFile(join(root,normalize(p)));res.writeHead(200,{'content-type':MIME[extname(p)]||'text/plain'});res.end(d)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>s.listen(4182,'127.0.0.1',r));
const b=await chromium.launch();
for(const [name,path] of [['home','/'],['login','/login/'],['panel','/panel/'],['gate','/gate-profesor/']]){
 for(const theme of ['light','dark']){
  const ctx=await b.newContext({viewport:{width:390,height:844}});const page=await ctx.newPage();
  await page.addInitScript(t=>{try{localStorage.setItem('swm_theme',t)}catch(e){}},theme);
  await page.goto('http://127.0.0.1:4182'+path,{waitUntil:'load'}).catch(()=>{});
  await page.waitForTimeout(900);
  const r=await new AxeBuilder({page}).analyze();
  console.log(name,theme,'violations',r.violations.length,
    r.violations.map(v=>v.id+'('+v.impact+'x'+v.nodes.length+')').join(' ')||'clean');
  await ctx.close();
 }
}
await b.close();s.close();
