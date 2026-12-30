import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MOBILE_NAV, mobileNavHtml, initDrawer } from "../assets/swm-student-nav.js";

test("mobile nav parity: 4 links + Mas, active aria-current",()=>{
 assert.deepEqual(MOBILE_NAV.map(x=>x[1]),["/panel/","/niveles/","/sesiones/","/mis-tareas/"]);
 const h=mobileNavHtml("sesiones");
 assert.match(h,/href="\/sesiones\/" class="on" aria-current="page"/);
 assert.equal((h.match(/aria-current/g)||[]).length,1);
 assert.match(h,/id="mobileMore" aria-expanded="false" aria-controls="sideNav"/);
 assert.match(mobileNavHtml("inicio"),/href="\/panel\/" class="on"/);
 for(const f of ["app/student.js","assets/swm-pages.js"]){const s=readFileSync(f,"utf8");
  assert.match(s,/mobileNavHtml/); assert.match(s,/initDrawer/);
  assert.doesNotMatch(s,/function drawerState|const _setMenu/);
  assert.doesNotMatch(s,/<nav class="mobile-nav"/);}
});

function el(){const e={attrs:{},style:{},children:[],classList:{s:new Set(),toggle(c,on){on?this.s.add(c):this.s.delete(c)},contains(c){return this.s.has(c)}},
 setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},
 addEventListener(){},appendChild(c){this.children.push(c)},querySelector(){return this.first||null},
 querySelectorAll(){return this.focusables||[]},focus(){this.focused=true},remove(){this.removed=true}};return e}

test("drawer: closed inert, open scrim/scroll-lock/expanded, escape closes",()=>{
 const shell=el(),side=el(),burger=el(),more=el(),first=el();side.first=first;side.focusables=[first];
 const listeners={};const doc={body:{style:{}},activeElement:null,
  createElement:()=>el(),addEventListener:(t,f)=>listeners[t]=f};
 const win={matchMedia:()=>({matches:true,addEventListener(){}})};
 const d=initDrawer({shell,side,burger,more,doc,win});
 assert.equal(side.attrs.inert,""); assert.equal(burger.attrs["aria-expanded"],"false");
 burger.onclick();
 assert.equal(shell.classList.contains("open"),true);
 assert.equal(side.attrs.inert,undefined); assert.equal(doc.body.style.overflow,"hidden");
 assert.equal(burger.attrs["aria-expanded"],"true"); assert.equal(more.attrs["aria-expanded"],"true");
 assert.equal(shell.children.length,1); assert.equal(first.focused,true);
 listeners.keydown({key:"Escape"});
 assert.equal(shell.classList.contains("open"),false);
 assert.equal(side.attrs.inert,""); assert.equal(doc.body.style.overflow,"");
 assert.equal(d.setMenu(true),true); assert.equal(d.setMenu(false),false);
});
