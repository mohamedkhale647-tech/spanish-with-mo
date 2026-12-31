/* D67 QA (dev-only): node tools/d67-qa.mjs before|after|dark */
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const phase = process.argv[2] || "after";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "..", "your_files", "swm-d67-fixes-preview", phase);
const types={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".pdf":"application/pdf",".json":"application/json",".mp3":"audio/mpeg",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,"http://x").pathname);
 if(p.startsWith("/api/")){res.writeHead(401,{"content-type":"application/json"});res.end(JSON.stringify({ok:false,error:"unauthorized-local-qa"}));return}
 if(p.endsWith("/"))p+="index.html";const f=path.join(ROOT,path.normalize(p).replace(/^(\.\.[/\\])+/,""));
 if(!(await stat(f)).isFile())throw 0;res.writeHead(200,{"content-type":types[path.extname(f)]||"application/octet-stream","cache-control":"no-store"});res.end(await readFile(f));
}catch{res.writeHead(404);res.end("404")}});
await new Promise(r=>server.listen(4182,"127.0.0.1",r));
await mkdir(OUT,{recursive:true});
const browser=await chromium.launch();const BASE="http://127.0.0.1:4182";const manifest=[];
const ROUTES=[["home","/"],["niveles","/niveles/"],["unidades","/unidades/"],["b11-index","/sesiones/b1/b1-1/"],["overview-s06","/sesiones/b1/b1-1/06/"],["live-s01","/es/clase/b11-s01-anecdotas/#s1"],["live-s06","/es/clase/b11-s06-quiero-que/#s1"],["book-s06","/sesiones/b1/b1-1/06/libro/"],["teacher-guard","/app/profesor/"]];
const KEY=new Set(["home","niveles","b11-index","overview-s06","live-s06","book-s06"]);
async function shot(name,url,width){
 const ctx=await browser.newContext({viewport:{width,height:844},colorScheme:phase==="dark"?"dark":"light"});
 const page=await ctx.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e).slice(0,160)));
 if(phase==="dark")await page.addInitScript(()=>{try{localStorage.setItem("swm_theme","dark");localStorage.setItem("swm-theme","dark")}catch(e){}});
 let status=0;try{const r=await page.goto(BASE+url,{waitUntil:"domcontentloaded",timeout:20000});status=r?.status()||0}catch(e){errors.push("goto:"+e)}
 await page.waitForTimeout(1100);
 if(phase==="dark")await page.evaluate(()=>{document.documentElement.dataset.swmTheme="dark";document.documentElement.dataset.theme="dark";document.documentElement.classList.add("dark")});
 await page.waitForTimeout(250);
 const m=await page.evaluate(()=>{
  const de=document.documentElement,vis=el=>{if(!el)return false;const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.visibility!=="hidden"&&s.display!=="none"};
  const rect=sel=>{const el=document.querySelector(sel);if(!el||!vis(el))return null;const r=el.getBoundingClientRect();return{sel,top:Math.round(r.top+scrollY),vpTop:Math.round(r.top),bottom:Math.round(r.bottom),left:Math.round(r.left),right:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height),text:(el.textContent||"").trim().replace(/\s+/g," ").slice(0,90),pos:getComputedStyle(el).position,bg:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color}};
  const all=sel=>[...document.querySelectorAll(sel)].filter(vis).map(el=>{const r=el.getBoundingClientRect();return{text:(el.textContent||el.getAttribute("aria-label")||"").trim().replace(/\s+/g," ").slice(0,50),left:Math.round(r.left),right:Math.round(r.right),top:Math.round(r.top),h:Math.round(r.height),w:Math.round(r.width),current:el.getAttribute("aria-current")}});
  const small=[...document.querySelectorAll("a,button,[role=button]")].filter(vis).filter(el=>el.getBoundingClientRect().height<44).map(el=>`${(el.textContent||el.getAttribute("aria-label")||"").trim().replace(/\s+/g," ").slice(0,30)}:${Math.round(el.getBoundingClientRect().height)}`).slice(0,12);
  const fixed=[...document.querySelectorAll("body *")].filter(el=>vis(el)&&["fixed","sticky"].includes(getComputedStyle(el).position)).map(el=>{const r=el.getBoundingClientRect();return`${el.tagName.toLowerCase()}.${String(el.className||"").split(" ")[0]}@${Math.round(r.top)}-${Math.round(r.bottom)}h${Math.round(r.height)}`}).slice(0,14);
  const sections=[...document.querySelectorAll("main section")].map((s,i)=>({i,id:s.id||"",h:Math.round(s.getBoundingClientRect().height),top:Math.round(s.getBoundingClientRect().top+scrollY)}));
  return{overflowX:de.scrollWidth-de.clientWidth,height:de.scrollHeight,title:document.title,
   bodyBg:getComputedStyle(document.body).backgroundColor,bodyColor:getComputedStyle(document.body).color,
   htmlTheme:de.dataset.swmTheme||de.dataset.theme||"",small,fixed,sections,
   header:rect("header"),iaTop:rect(".ia-top"),shellBar:rect(".swm-shell-bar"),burger:rect("#burger"),
   brand:rect(".ia-brand,.shell .brand,header .brand,.book-brand"),themeBtn:rect("#swm-theme-btn,.swm-theme-btn"),
   lang:rect(".swm-lang,.swm-lang-btn"),account:rect(".swm-entrar,.logout,.home-actions"),
   bottomNav:rect(".mobile-nav,.ia-mobile"),bookTop:rect(".book-top"),bookNav:rect(".book-top nav"),
   bookActions:all(".book-top nav a,.book-top nav button"),
   stepStrip:rect(".stepbar,.menu-pasos"),modebar:rect(".swm-modebar"),hero:rect(".hero,.cabecera,.session-hero,main h1"),
   firstContent:rect(".swm-live-focus,main section,main h1,.book-sheet"),
   headerControls:all("header a,header button,.ia-top a,.ia-top button,.swm-shell-bar a,.swm-shell-bar button,#burger").slice(0,20),
   modeLinks:all(".swm-modebar a,.swm-mode")};
 }).catch(e=>({error:String(e)}));
 const file=`${name}_${width}.png`;await page.screenshot({path:path.join(OUT,file)}).catch(()=>{});
 manifest.push({name,url,width,status,file,...m,pageErrors:errors});
 console.log(phase,name,width,"ov",m.overflowX,"h",m.height,"small",m.small?.length,"err",errors.length,
  "shell",m.shellBar?.h,"ia",m.iaTop?.h,"book",m.bookTop?.h,"step",m.stepStrip?.h,"mode",m.modebar?.top,m.modebar?.h,"first",m.firstContent?.top);
 await ctx.close();
}
for(const [n,u] of ROUTES){await shot(n,u,390);if(KEY.has(n)&&phase!=="dark")for(const w of [360,430,320])await shot(n,u,w)}
let axe={},keyboard=[],journey=[];
if(phase!=="before"){
 for(const [name,url] of ROUTES.filter(([n])=>["home","niveles","overview-s06","live-s06","book-s06","teacher-guard"].includes(n))){
  const ctx=await browser.newContext({viewport:{width:390,height:844},colorScheme:phase==="dark"?"dark":"light"});
  const page=await ctx.newPage();if(phase==="dark")await page.addInitScript(()=>{try{localStorage.setItem("swm_theme","dark")}catch(e){}});
  await page.goto(BASE+url,{waitUntil:"domcontentloaded"}).catch(()=>{});await page.waitForTimeout(900);
  if(phase==="dark")await page.evaluate(()=>{document.documentElement.dataset.swmTheme="dark";document.documentElement.dataset.theme="dark"});
  try{const res=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa"]).analyze();
   axe[name]=res.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length,sample:v.nodes[0]?.html?.slice(0,140)}));
  }catch(e){axe[name]=[{id:"axe-error",sample:String(e).slice(0,140)}]}
  console.log("AXE",phase,name,JSON.stringify(axe[name]));await ctx.close();
 }
}
if(phase==="after"){
 for(const [name,url] of [["home","/"],["overview","/sesiones/b1/b1-1/06/"],["live","/es/clase/b11-s06-quiero-que/#s1"],["book","/sesiones/b1/b1-1/06/libro/"]]){
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(BASE+url,{waitUntil:"domcontentloaded"});await page.waitForTimeout(900);
  const stops=[];
  for(let i=0;i<18;i++){await page.keyboard.press("Tab");await page.waitForTimeout(60);
   stops.push(await page.evaluate(()=>{const el=document.activeElement;if(!el||el===document.body)return{tag:"BODY"};
    const r=el.getBoundingClientRect(),s=getComputedStyle(el);
    return{tag:el.tagName,text:(el.textContent||el.getAttribute("aria-label")||"").trim().replace(/\s+/g," ").slice(0,45),
     href:el.getAttribute("href")||"",top:Math.round(r.top),h:Math.round(r.height),
     outline:`${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`,shadow:s.boxShadow.slice(0,60)}}));}
  // open menu/dialog if a menu button is reachable, then Escape
  let menuTest="no-menu-button";
  const menuBtn=page.locator("#burger,.ia-menu-btn,button[aria-label*='menú' i],button[aria-label*='menu' i]").first();
  if(await menuBtn.count()){await menuBtn.focus();await page.keyboard.press("Enter");await page.waitForTimeout(350);
   const opened=await page.evaluate(()=>({expanded:document.querySelector("#burger,.ia-menu-btn")?.getAttribute("aria-expanded"),
    bodyClass:document.body.className,shellClass:document.querySelector(".shell,.ia-shell")?.className||"",
    sideVisible:(()=>{const s=document.querySelector(".side,.ia-drawer,header .menu");if(!s)return false;const r=s.getBoundingClientRect();return r.width>0&&r.right>0&&getComputedStyle(s).visibility!=="hidden"})()}));
   await page.keyboard.press("Escape");await page.waitForTimeout(300);
   const closed=await page.evaluate(()=>({expanded:document.querySelector("#burger,.ia-menu-btn")?.getAttribute("aria-expanded"),
    focus:(document.activeElement?.textContent||document.activeElement?.getAttribute("aria-label")||"").trim().slice(0,40)}));
   menuTest={opened,closed};}
  // theme dialog/menu if present
  let themeTest="no-theme-button";
  const themeBtn=page.locator("#swm-theme-btn,.swm-theme-btn").first();
  if(await themeBtn.count()){await themeBtn.focus();await page.keyboard.press("Enter");await page.waitForTimeout(300);
   themeTest=await page.evaluate(()=>({expanded:document.querySelector("#swm-theme-btn,.swm-theme-btn")?.getAttribute("aria-expanded"),
    menuVisible:[...document.querySelectorAll("[class*=theme] [role=menu],[class*=theme-menu],.swm-theme-menu")].some(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=="hidden"})}));
   await page.keyboard.press("Escape");await page.waitForTimeout(200);}
  keyboard.push({name,url,stops,menuTest,themeTest});
  console.log("KB",name,JSON.stringify(stops.map(s=>s.text||s.tag)),JSON.stringify(menuTest),JSON.stringify(themeTest));
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.goto(BASE+"/sesiones/b1/b1-1/06/",{waitUntil:"domcontentloaded"});await page.waitForTimeout(800);
 journey.push(["overview mode links",await page.locator(".swm-mode").count()]);
 await page.click(".swm-mode-live").catch(e=>journey.push(["live click fail",String(e).slice(0,100)]));
 await page.waitForTimeout(1100);journey.push(["live url",page.url(),"modebar",await page.locator(".swm-modebar").count()]);
 await page.click('.swm-modebar a[href$="/libro/"]').catch(e=>journey.push(["book click fail",String(e).slice(0,100)]));
 await page.waitForTimeout(1000);
 journey.push(["book url",page.url(),"chapters",await page.locator(".book-chapter").count(),
  "actions",await page.evaluate(()=>[...document.querySelectorAll(".book-top nav a,.book-top nav button")].map(e=>{const r=e.getBoundingClientRect();return[e.textContent.trim(),Math.round(r.left),Math.round(r.right),Math.round(r.height)]}))]);
 const pdfHref=await page.locator('.book-top a[download]').first().getAttribute("href").catch(()=>null);
 if(pdfHref){const r=await page.request.get(BASE+pdfHref);journey.push(["pdf",r.status(),r.headers()["content-type"],(await r.body()).length])}
 console.log("JOURNEY",JSON.stringify(journey));await page.close();
}
await writeFile(path.join(OUT,"manifest.json"),JSON.stringify({phase,manifest,axe,keyboard,journey},null,2));
await browser.close();server.close();
