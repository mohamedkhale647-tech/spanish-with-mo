import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const root=process.cwd();
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png'};
const s=createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const d=await readFile(join(root,normalize(p)));res.writeHead(200,{'content-type':MIME[extname(p)]||'text/plain'});res.end(d)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>s.listen(4180,'127.0.0.1',r));
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});const page=await ctx.newPage();
await page.goto('http://127.0.0.1:4180/es/clase/',{waitUntil:'load'});await page.waitForTimeout(600);
const r=await new AxeBuilder({page}).analyze();
for(const v of r.violations){console.log(v.id,v.impact);for(const n of v.nodes.slice(0,3))console.log(' ',n.target.join(' '),n.failureSummary?.split('\n').slice(0,3).join(' | '))}
await b.close();s.close();
