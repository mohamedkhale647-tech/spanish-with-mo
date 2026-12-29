/* Spanish with Mo · visitas_pagina: rastreo anónimo, sin datos personales.
   Equivalente a la tabla visitas_pagina: visitante_id, pagina, origen,
   es_registro, es_prueba, creado_en. Un envío por página y sesión. */
(function(){"use strict";
try{
var KEY="AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8",PROJ="spanish-with-mo";
var ls=window.localStorage,ss=window.sessionStorage;
var vid=ls.getItem("swm_vid");
if(!vid){vid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():"v"+Date.now().toString(36)+Math.random().toString(36).slice(2,12);ls.setItem("swm_vid",vid)}
var q=new URLSearchParams(location.search);
if(q.get("prueba")==="1")ls.setItem("swm_prueba","1");
var esPrueba=(ls.getItem("swm_prueba")==="1"||/^(localhost|127\.)/.test(location.hostname)||q.get("prueba")==="1")?1:0;
var pagina=location.pathname+(location.pathname.indexOf("/app")===0&&location.hash?"#"+location.hash.split("?")[0].replace(/^#/,""):"");
pagina=pagina.slice(0,120);
var origen=(q.get("utm_source")||"").toLowerCase().slice(0,40);
if(!origen){try{var h=document.referrer?new URL(document.referrer).hostname:"";
 origen=/instagram/.test(h)?"instagram":/facebook|fb\./.test(h)?"facebook":/google/.test(h)?"google":/youtube/.test(h)?"youtube":/tiktok/.test(h)?"tiktok":h&&h!==location.hostname?h.slice(0,40):"directo"}catch(e){origen="directo"}}
function send(esRegistro){
 var dedupe="swm_vis_"+pagina+"_"+esRegistro;
 if(ss.getItem(dedupe))return;ss.setItem(dedupe,"1");
 var body={fields:{
  visitante_id:{stringValue:vid},
  pagina:{stringValue:pagina},
  origen:{stringValue:origen||"directo"},
  es_registro:{integerValue:String(esRegistro?1:0)},
  es_prueba:{integerValue:String(esPrueba)},
  creado_en:{timestampValue:new Date().toISOString()}
 }};
 fetch("https://firestore.googleapis.com/v1/projects/"+PROJ+"/databases/(default)/documents/visitas_pagina?key="+KEY,
  {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),keepalive:true}).catch(function(){});
}
window.swmVisitaRegistro=function(){if(!ls.getItem("swm_registrado")){ls.setItem("swm_registrado","1");send(1)}};
send(0);
/* Analytics Engine vía Worker: solo ruta pública, sin visitante_id. */
try{fetch("/api/track",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pagina:pagina.split("#")[0],origen:origen||"directo"}),keepalive:true}).catch(function(){})}catch(e){}
/* Registro/login completado: entra al panel (hash de app ya autenticado). */
function checkReg(){if(location.pathname.indexOf("/app")===0&&/#\/(dashboard|sessions|tasks|calendar|teacher)/.test(location.hash))window.swmVisitaRegistro()}
checkReg();addEventListener("hashchange",checkReg);
}catch(e){}
})();
