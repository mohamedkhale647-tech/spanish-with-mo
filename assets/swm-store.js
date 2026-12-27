/* SWMStore: estado único de navegación nivel/grupo para todo el sitio.
   levelCode + groupId + d1Online + authOk + version, sincronizado con
   URL query (?level=&group=) y hash (#level=&group=) y popstate.
   Render idempotente: bindOnce usa dataset.bound="1" y nunca duplica
   listeners; las vistas reemplazan su único contenedor raíz. */
(function(){
"use strict";
if(window.SWMStore)return;
var VERSION="20261227-store-unico";
var LEVELS=["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"];
var B11=[
 {n:1,t:"Anécdotas: ¡qué me pasó!",slug:"b11-s01-anecdotas"},
 {n:2,t:"Antes y ahora",slug:"b11-s02-antes-y-ahora"},
 {n:3,t:"Metas y sueños",slug:"b11-s03-metas-y-suenos"},
 {n:4,t:"¿Qué harías tú?",slug:"b11-s04-harias-tu"},
 {n:5,t:"Una oportunidad inesperada",slug:"b11-s05-oportunidad"},
 {n:6,t:"Quiero que…",slug:"b11-s06-quiero-que"},
 {n:7,t:"Te recomiendo que…",slug:"b11-s07-te-recomiendo-que"},
 {n:8,t:"Mi evaluación B1.1",slug:"b11-s08-evaluacion"}];
function normLevel(v){v=String(v||"").trim().toUpperCase();
 if(v==="B1")v="B1.1";return LEVELS.indexOf(v)>=0?v:"";}
function fromUrl(){
 var q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.replace(/^#/,""));
 return{levelCode:normLevel(q.get("level")||h.get("level")),
  groupId:String(q.get("group")||h.get("group")||"")};}
var init=fromUrl();
var state={levelCode:init.levelCode||"B1.1",groupId:init.groupId||"",
 d1Online:false,authOk:false,version:VERSION};
var subs=[];
function snapshot(){return{levelCode:state.levelCode,groupId:state.groupId,
 d1Online:state.d1Online,authOk:state.authOk,version:state.version};}
function syncUrl(){
 try{var u=new URL(location.href);
  if(state.levelCode)u.searchParams.set("level",state.levelCode);
  else u.searchParams.delete("level");
  if(state.groupId)u.searchParams.set("group",state.groupId);
  else u.searchParams.delete("group");
  history.replaceState({swmStore:snapshot()},"",u.pathname+u.search+u.hash);}catch(e){}}
function emit(src){var s=snapshot();
 subs.slice().forEach(function(fn){try{fn(s,src)}catch(e){}});
 try{document.dispatchEvent(new CustomEvent("swm:store",{detail:s}))}catch(e){}}
function set(patch,src){
 patch=patch||{};var changed=false;
 if("levelCode" in patch){var l=normLevel(patch.levelCode)||patch.levelCode||"";
  if(l!==state.levelCode){state.levelCode=l;changed=true}}
 if("groupId" in patch){var g=String(patch.groupId||"");
  if(g!==state.groupId){state.groupId=g;changed=true}}
 if("d1Online" in patch&&!!patch.d1Online!==state.d1Online){state.d1Online=!!patch.d1Online;changed=true}
 if("authOk" in patch&&!!patch.authOk!==state.authOk){state.authOk=!!patch.authOk;changed=true}
 if(changed){syncUrl();emit(src||"set")}
 return snapshot();}
function onNav(){
 var u=fromUrl();var patch={};
 if(u.levelCode)patch.levelCode=u.levelCode;
 patch.groupId=u.groupId;set(patch,"popstate");}
window.addEventListener("popstate",onNav);
window.addEventListener("hashchange",function(){
 if(/(^|[#&])(level|group)=/.test(location.hash))onNav();});
function subscribe(fn){if(typeof fn!=="function")return function(){};
 subs.push(fn);return function(){subs=subs.filter(function(f){return f!==fn})};}
/* Guarda de escritura/exportación: mensaje visible, nunca fallo silencioso. */
function guardWrite(opts){
 opts=opts||{};
 if(!state.authOk)return"Entra con tu cuenta de profesor para usar esta acción.";
 if(!state.d1Online)return"D1 sin conexión: pulsa «Reconectar / Verificar sesión».";
 if(opts.needGroup&&!state.groupId)return"Elige primero un grupo (o un nivel con grupo) para esta acción.";
 return"";}
/* Binding idempotente: un solo listener por elemento+clave. */
function bindOnce(el,key,event,fn){
 if(!el||el.dataset.bound==="1"&&el.dataset.boundKey===key)return false;
 el.dataset.bound="1";el.dataset.boundKey=key;
 el.addEventListener(event,fn);return true;}
/* Catálogo real publicado: solo B1.1 tiene sesiones; el resto 0, sin inventar. */
function catalogFor(level){return normLevel(level)==="B1.1"?B11.slice():[];}
window.SWMStore={state:state,get:snapshot,set:set,subscribe:subscribe,
 guardWrite:guardWrite,bindOnce:bindOnce,catalogFor:catalogFor,
 LEVELS:LEVELS.slice(),version:VERSION};
})();
