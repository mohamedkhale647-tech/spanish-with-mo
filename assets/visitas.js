/* Spanish with Mo · visitas_pagina: rastreo anónimo, sin datos personales.
   swm-visitas-visible-20261229: respeta Do Not Track / Global Privacy
   Control, un envío por página y sesión (también /api/track), y la marca
   de enviado solo se guarda tras una respuesta correcta para poder
   reintentar en la siguiente carga si la red falló. */
(function(){"use strict";
try{
if(navigator.doNotTrack==="1"||window.doNotTrack==="1"||navigator.globalPrivacyControl===true)return;
var KEY="AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8",PROJ="spanish-with-mo";
function store(kind){try{return window[kind]}catch(e){return null}}
var ls=store("localStorage"),ss=store("sessionStorage");
function get(s,k){try{return s?s.getItem(k):null}catch(e){return null}}
function set(s,k,v){try{if(s)s.setItem(k,v)}catch(e){}}
var vid=get(ls,"swm_vid");
if(!vid){vid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():"v"+Date.now().toString(36)+Math.random().toString(36).slice(2,12);set(ls,"swm_vid",vid)}
var q=new URLSearchParams(location.search);
if(q.get("prueba")==="1")set(ls,"swm_prueba","1");
var esPrueba=(get(ls,"swm_prueba")==="1"||/^(localhost|127\.)/.test(location.hostname)||q.get("prueba")==="1")?1:0;
function clean(v,n){return String(v||"").replace(/[\u0000-\u001f\u007f]/g,"").slice(0,n)}
var pagina=clean(location.pathname,120)||"/";
if(pagina.indexOf("/app")===0&&/^#\/(dashboard|sessions|tasks|calendar|teacher)(?:[/?]|$)/.test(location.hash))pagina=clean(pagina+"#"+location.hash.split("?")[0].replace(/^#/,""),120);
var origen=clean((q.get("utm_source")||"").toLowerCase(),40);
if(!origen){try{var h=document.referrer?new URL(document.referrer).hostname:"";
 origen=/instagram/.test(h)?"instagram":/facebook|fb\./.test(h)?"facebook":/google/.test(h)?"google":/youtube/.test(h)?"youtube":/tiktok/.test(h)?"tiktok":h&&h!==location.hostname?clean(h,40):"directo"}catch(e){origen="directo"}}
var inflight={};
function once(key,fn){
 if(get(ss,key)||inflight[key])return Promise.resolve(false);
 inflight[key]=true;
 return Promise.resolve().then(fn).then(function(r){
  if(r&&r.ok){set(ss,key,"1");return true}
  return false;
 }).catch(function(){return false}).then(function(ok){delete inflight[key];return ok});
}
function send(esRegistro){
 var dedupe="swm_vis_"+pagina+"_"+(esRegistro?1:0);
 var body={fields:{
  visitante_id:{stringValue:vid},
  pagina:{stringValue:pagina},
  origen:{stringValue:origen||"directo"},
  es_registro:{integerValue:String(esRegistro?1:0)},
  es_prueba:{integerValue:String(esPrueba)},
  creado_en:{timestampValue:new Date().toISOString()}
 }};
 return once(dedupe,function(){return fetch("https://firestore.googleapis.com/v1/projects/"+PROJ+"/databases/(default)/documents/visitas_pagina?key="+KEY,
  {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),keepalive:true})});
}
window.swmVisitaRegistro=function(){
 if(get(ls,"swm_registrado"))return Promise.resolve(false);
 return send(1).then(function(ok){if(ok)set(ls,"swm_registrado","1");return ok});
};
send(0);
/* Analytics Engine vía Worker: solo ruta pública, sin visitante_id. */
once("swm_track_"+pagina.split("#")[0],function(){return fetch("/api/track",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pagina:pagina.split("#")[0],origen:origen||"directo"}),keepalive:true})});
/* Registro/login completado: entra al panel (hash de app ya autenticado). */
function checkReg(){if(location.pathname.indexOf("/app")===0&&/#\/(dashboard|sessions|tasks|calendar|teacher)/.test(location.hash))window.swmVisitaRegistro()}
checkReg();addEventListener("hashchange",checkReg);
}catch(e){}
})();
