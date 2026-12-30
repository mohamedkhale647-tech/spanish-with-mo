/* swm-teacher-audio-visible-20261229 */
/* Tests de nivel en Gestión de alumnos: resultado, detalle, transcripción,
   borrador IA y grabación desde D1. Solo profesor (token Firebase). */
import{getApps,getApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getAuth,onAuthStateChanged}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const box=document.getElementById("placementBox");
if(box&&getApps().length){
 const auth=getAuth(getApp());
 const STYLE="<style>/* swm-placement-teacher-visible-20261229 */"
 +"#placementBox .pt-head{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;border-top:3px solid #C99A2E;padding-top:14px}"
 +"#placementBox .pt-head h2{margin:0;color:#0F2744;font-family:Newsreader,Georgia,serif;font-size:clamp(24px,3vw,32px);line-height:1.15}"
 +"#placementBox .pt-count{background:#0F2744;color:#FAF8F3;border-radius:999px;padding:7px 14px;font-weight:800}"
 +"#placementBox .placement-msg{margin:10px 0 0;color:#8A6A1F;font-weight:700;min-height:1.4em}"
 +"#placementBox .pt-item{border:1px solid #E6DFD6;border-top:3px solid #C99A2E;border-radius:18px;padding:18px;margin-top:16px;background:#fff;box-shadow:0 10px 28px rgba(15,39,68,.07)}"
 +"#placementBox .pt-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}"
 +"#placementBox .pt-name{margin:0;color:#0F2744;font-size:20px;line-height:1.25}"
 +"#placementBox .pt-score{background:#FAF8F3;border:1px solid #C99A2E;color:#0F2744;border-radius:999px;padding:7px 14px;font-weight:800;white-space:nowrap}"
 +"#placementBox .pt-meta{margin:10px 0 0;color:#33404F;line-height:1.65;overflow-wrap:anywhere}"
 +"#placementBox .pt-meta b{color:#0F2744}"
 +"#placementBox .pt-details{margin-top:12px;border:1px solid #E6DFD6;border-radius:14px;padding:0 14px;background:#FAF8F3}"
 +"#placementBox .pt-details summary{min-height:48px;display:flex;align-items:center;cursor:pointer;font-weight:800;color:#0F2744}"
 +"#placementBox .pt-details summary:focus-visible,#placementBox .btn:focus-visible{outline:3px solid #C99A2E;outline-offset:2px}"
 +"#placementBox .pt-mistake{border-top:1px solid #E6DFD6;padding:12px 0;line-height:1.65}"
 +"#placementBox .pt-readings{margin-top:14px}"
 +"#placementBox .pt-readings h3{margin:0 0 8px;color:#0F2744;font-size:17px}"
 +"#placementBox .pt-reading{margin:0 0 12px;line-height:1.65}"
 +"#placementBox .pt-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}"
 +"#placementBox .pt-actions .btn,#placementBox .pt-reading .btn{min-height:48px}"
 +"#placementBox .pt-audio{width:100%;min-height:48px;margin-top:10px}"
 +"#placementBox .pt-empty{border:1.5px dashed #C99A2E;background:#FAF8F3;border-radius:16px;padding:18px;margin-top:14px;line-height:1.65}"
 +"html[data-theme=dark] #placementBox .pt-item,html[data-swm-theme=dark] #placementBox .pt-item{background:#000;border-color:#333}"
 +"html[data-theme=dark] #placementBox .pt-head h2,html[data-swm-theme=dark] #placementBox .pt-head h2,html[data-theme=dark] #placementBox .pt-name,html[data-swm-theme=dark] #placementBox .pt-name,html[data-theme=dark] #placementBox .pt-details summary,html[data-swm-theme=dark] #placementBox .pt-details summary,html[data-theme=dark] #placementBox .pt-readings h3,html[data-swm-theme=dark] #placementBox .pt-readings h3{color:#fff}"
 +"html[data-theme=dark] #placementBox .pt-meta,html[data-swm-theme=dark] #placementBox .pt-meta{color:#e8e2d4}"
 +"html[data-theme=dark] #placementBox .pt-details,html[data-swm-theme=dark] #placementBox .pt-details,html[data-theme=dark] #placementBox .pt-empty,html[data-swm-theme=dark] #placementBox .pt-empty{background:#000;border-color:#C99A2E}"
 +"@media(max-width:640px){#placementBox .pt-actions .btn,#placementBox .pt-reading .btn{flex:1 1 100%}#placementBox .pt-item{padding:14px}}"
 +"@media(prefers-reduced-motion:reduce){#placementBox *{transition:none!important}}"
 +"@media print{#placementBox .pt-actions,#placementBox .pt-audio{box-shadow:none}}"
 +"</style>";
 /* swm-fecha-visible-20261229: created_at viene en UTC sin zona; se muestra en hora de El Cairo, no crudo */
const fmtFechaPt=v=>{let s=typeof v==="string"?v.trim():"";if(!s)return"Fecha sin confirmar";const m=s.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)(\.\d+)?$/);if(m)s=m[1]+"T"+m[2]+(m[3]||"")+"Z";const d=new Date(s);if(isNaN(d))return"Fecha sin confirmar";if(d.getTime()>Date.now()+864e5)return"Fecha futura sin confirmar";return d.toLocaleString("es-ES",{timeZone:"Africa/Cairo",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+" \u00b7 El Cairo"};
const esc=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* swm-placement-shape-visible-20261229: forma validada antes de pintar; un dato roto no es un cero ni un nivel inventado */
const txtPt=(v,f="")=>typeof v==="string"&&v.trim()?v.trim().slice(0,2000):f;
const numPt=v=>{if(typeof v==="boolean"||v==null||v==="")return null;const n=Number(v);return Number.isFinite(n)?n:null};
const lvlPt=v=>{const t=txtPt(v).toUpperCase().replace(/\s+/g,"");return /^(A1|A2|B1|B2)(\.[123])?$/.test(t)?t:""};
const idPt=v=>(typeof v==="string"&&v.trim())||(typeof v==="number"&&Number.isFinite(v))?String(v).trim():"";
const durPt=v=>{const n=numPt(v);return n!=null&&n>0&&n<=3600?Math.round(n):null};
const pctPt=v=>{const n=numPt(v);return n!=null&&n>=0&&n<=100?Math.round(n):null};
const scorePt=x=>{const a=numPt(x.score),t=numPt(x.total);return a!=null&&t!=null&&t>0&&a>=0&&a<=t?Math.round(a*10)/10+"/"+Math.round(t):""};
const emailPt=v=>{const t=txtPt(v);return /^[^\s@"<>]+@[^\s@"<>]+\.[^\s@"<>]+$/.test(t)?t:""};
const phonePt=v=>{const d=typeof v==="string"||typeof v==="number"?String(v).replace(/\D/g,""):"";return d.length>=8&&d.length<=15?d:""};
const itemsOfPt=j=>{if(!j||!Array.isArray(j.items))return null;const seen=new Map();
 for(const x of j.items){if(!x||typeof x!=="object"||Array.isArray(x))continue;
  const key=idPt(x.id)||(emailPt(x.email)||phonePt(x.phone))+"|"+txtPt(x.created_at)+"|"+txtPt(x.full_name);
  if(!seen.has(key))seen.set(key,{...x});else{const o=seen.get(key);for(const k in x)if(o[k]==null||o[k]==="")o[k]=x[k]}}
 return[...seen.values()]};
const answersOfPt=x=>{let a=x.answers;if(typeof a==="string"){if(!a.trim())return[];try{a=JSON.parse(a)}catch(e){return null}}
 return Array.isArray(a)?a.filter(r=>r&&typeof r==="object"&&!Array.isArray(r)):null};
const isCorrectPt=a=>a.correct===true||a.correct===1||a.correct==="true";
const readingsOfPt=x=>{if(x.readings==null)return[];if(!Array.isArray(x.readings))return null;
 const seen=new Set(),out=[];for(const r of x.readings){if(!r||typeof r!=="object"||Array.isArray(r))continue;
  const key=idPt(r.id)||txtPt(r.task)+"|"+txtPt(r.stimulus);if(seen.has(key))continue;seen.add(key);out.push(r)}return out};
 async function api(path){
  /* swm-authmode-timeout-visible-20261229: plazo real; colgar no es «sin tests» */
  const ctl=("AbortController" in window)?new AbortController():null;
  const timer=ctl?setTimeout(()=>ctl.abort(),15000):null;
  let r;try{
  const t=await Promise.race([auth.currentUser.getIdToken(),new Promise((_,rej)=>setTimeout(()=>rej(new Error("plazo")),15000))]);
  r=await fetch(path,{headers:{Authorization:"Bearer "+t},signal:ctl?ctl.signal:undefined});
  }finally{if(timer)clearTimeout(timer)}
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.ok===false)throw new Error(j.error||("Error "+r.status));
  return j;
 }
 async function play(id,btn){
  const label=btn.textContent;
  btn.disabled=true;btn.setAttribute("aria-busy","true");btn.textContent="Cargando grabación…";
  try{
   const ctl=("AbortController" in window)?new AbortController():null;
   const timer=ctl?setTimeout(()=>ctl.abort(),30000):null;
   let r;try{
   const t=await Promise.race([auth.currentUser.getIdToken(),new Promise((_,rej)=>setTimeout(()=>rej(new Error("plazo")),30000))]);
   const path=btn.dataset.readingAudio
    ?"/api/placement/reading/"+encodeURIComponent(id)+"/audio":"/api/placement/"+encodeURIComponent(id)+"/audio";
   r=await fetch(path,
    {headers:{Authorization:"Bearer "+t},signal:ctl?ctl.signal:undefined});
   }finally{if(timer)clearTimeout(timer)}
   if(!r.ok)throw new Error("Error "+r.status);
   const url=URL.createObjectURL(await r.blob());
   const a=document.createElement("audio");
   a.controls=true;a.preload="none";a.className="pt-audio";a.setAttribute("aria-label",label);a.src=url;
   btn.replaceWith(a);a.play().catch(()=>{box.querySelector(".placement-msg").textContent="La grabación está lista: pulsa ▶ en el reproductor para oírla."});
  }catch(e){btn.disabled=false;btn.removeAttribute("aria-busy");btn.textContent=label;
   /* swm-teacher-raw-error-visible-20261229 */const msg=box.querySelector(".placement-msg");msg.setAttribute("role","alert");msg.textContent="No se pudo cargar la grabación. El test sigue guardado; pulsa otra vez para reintentarlo."}
 }
 async function load(){
  try{
   const j=await api("/api/placement"),items=itemsOfPt(j);
   if(!items)throw new Error("forma");
   const card=x=>{
    const name=txtPt(x.full_name,"Alumno sin nombre");
    const level=lvlPt(x.recommended_sublevel)||lvlPt(x.recommended_level)||"Nivel sin confirmar";
    const score=scorePt(x),chosen=lvlPt(x.chosen_level)||"sin confirmar";
    const email=emailPt(x.email),phone=phonePt(x.phone);
    const contact=email||txtPt(x.phone);
    const answers=answersOfPt(x),mistakes=answers?answers.filter(a=>!isCorrectPt(a)):null;
    const readings=readingsOfPt(x),dur=durPt(x.audio_duration),xid=idPt(x.id);
    const follow="Hola "+name+", soy Mo. Vi tu test de nivel: "+level+(score?" ("+score+")":"")+". \u00bfHablamos para confirmar tu nivel?";
    return '<article class="pt-item" aria-label="Test de nivel de '+esc(name)+'">'+
     '<div class="pt-top"><h3 class="pt-name">'+esc(name)+'</h3><span class="pt-score">'+esc(level)+(score?" \u00b7 "+esc(score):" \u00b7 puntuaci\u00f3n sin confirmar")+'</span></div>'+
     '<p class="pt-meta"><b>Eligi\u00f3:</b> '+esc(chosen)+
     (contact?"<br>"+esc(contact):"")+" \u00b7 "+esc(fmtFechaPt(x.created_at))+
     (txtPt(x.skill_detail)?"<br>"+esc(txtPt(x.skill_detail)):"")+
     (txtPt(x.speaking_prompt)?"<br><b>Tema:</b> "+esc(txtPt(x.speaking_prompt)):"")+
     (txtPt(x.transcript)?"<br><b>Transcripci\u00f3n IA:</b> \u00ab"+esc(txtPt(x.transcript))+"\u00bb":"")+
     (txtPt(x.ai_draft)?"<br><b>Borrador IA para Mo:</b> "+esc(txtPt(x.ai_draft)):"")+"</p>"+
     (mistakes===null?'<p class="pt-meta" role="alert">No se pudo cargar el detalle de errores de este test. No significa que no haya errores.</p>':
      mistakes.length?'<details class="pt-details"><summary>Errores y puntos ('+
      mistakes.length+" errores"+(score?" \u00b7 "+esc(score)+" puntos":"")+")</summary>"+
      mistakes.map(a=>{const task=numPt(a.task);
       return '<div class="pt-mistake"><b>Tarea '+(task!=null&&task>=1&&task<=99?Math.round(task):"sin confirmar")+" \u00b7 "+esc(txtPt(a.skill,"sin confirmar"))+
       " \u00b7 "+esc(lvlPt(a.band)||txtPt(a.band,"sin confirmar"))+"</b><br>"+esc(txtPt(a.question)||txtPt(a.stimulus))+
       "<br>Respondi\u00f3: "+esc(txtPt(a.selected,"Sin respuesta"))+
       "<br>Correcta: "+esc(txtPt(a.correct_answer,"sin confirmar"))+"</div>"}).join("")+"</details>":
      answers.length?'<p class="pt-meta">Sin errores en las tareas puntuables.</p>':
      '<p class="pt-meta">Sin detalle de errores guardado en este test.</p>')+
     (readings===null?'<p class="pt-meta" role="alert">No se pudieron cargar las lecturas grabadas de este test. No significa que no haya lecturas.</p>':
      readings.length?
      '<div class="pt-readings"><h3>Lecturas grabadas ('+readings.length+')</h3>'+
      readings.map(rd=>{const task=numPt(rd.task),pct=pctPt(rd.match_pct),rdur=durPt(rd.audio_duration),rid=idPt(rd.id);
       return '<p class="pt-reading"><b>Tarea '+(task!=null&&task>=1&&task<=99?Math.round(task):"sin confirmar")+"</b>"+
       ' \u00b7 '+esc(lvlPt(rd.band)||txtPt(rd.band,"sin confirmar"))+' \u00b7 \u00ab'+esc(txtPt(rd.stimulus))+'\u00bb'+
       (pct!=null?' \u00b7 se entendi\u00f3 el '+pct+'%':'')+
       (txtPt(rd.transcript)?'<br>Se oy\u00f3: \u00ab'+esc(txtPt(rd.transcript))+'\u00bb':'')+
       (rid?'<br><button class="btn sm" type="button" aria-label="Escuchar lectura de '+esc(name)+', tarea '+(task!=null?Math.round(task):"")+'" data-reading-audio="'+esc(rid)+
       '">Escuchar lectura'+(rdur?" ("+rdur+" s)":"")+"</button>":
       '<br>Grabaci\u00f3n de lectura sin confirmar.')+"</p>"}).join("")+
      '</div>':'<p class="pt-meta">Sin lecturas grabadas en este test.</p>')+
     '<div class="pt-actions">'+
     (xid?'<button class="btn sm navy" type="button" aria-label="Escuchar grabaci\u00f3n de '+esc(name)+'" data-placement-audio="'+
     esc(xid)+'">Escuchar grabaci\u00f3n'+(dur?" ("+dur+" s)":"")+"</button>":
     '<span class="pt-meta">Grabaci\u00f3n sin confirmar.</span>')+
     (phone?'<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/'+phone+"?text="+encodeURIComponent(follow)+
      '" aria-label="WhatsApp de seguimiento a '+esc(name)+'">WhatsApp de seguimiento</a>':"")+
     (email?'<a class="btn sm" href="mailto:'+esc(email)+"?subject="+
      encodeURIComponent("Tu test de nivel \u00b7 Spanish with Mo")+"&body="+encodeURIComponent(follow)+
      '" aria-label="Correo de seguimiento a '+esc(name)+'">Correo de seguimiento</a>':"")+
     (idPt(x.student_id)?'<a class="btn sm" aria-label="Ver perfil de '+esc(name)+'" href="/app/alumnos/?student='+encodeURIComponent(idPt(x.student_id))+
      '">Ver perfil</a> <!-- swm-plain2-visible-20261229 -->':"")+
     "</div></article>"};
   box.innerHTML=STYLE+'<div class="pt-head"><h2 id="placementTitle">Tests de nivel nuevos</h2><span class="pt-count" aria-label="'+items.length+' tests">'+items.length+'</span></div>'+
    '<p class="placement-msg" role="status" aria-live="polite"></p>'+
    (items.length?items.map(card).join("")
     :'<p class="pt-empty">Todav\u00eda no hay tests de nivel. Comparte el enlace del test con tus alumnos.</p>');
   box.querySelectorAll("[data-placement-audio]").forEach(b=>{
    b.onclick=()=>play(b.dataset.placementAudio,b)});
   box.querySelectorAll("[data-reading-audio]").forEach(b=>{
    b.onclick=()=>play(b.dataset.readingAudio,b)});
  }catch(e){
   box.innerHTML=STYLE+'<div class="pt-head"><h2>Tests de nivel</h2></div><p class="pt-empty" role="alert">No se pudieron cargar los tests de nivel. No significa que no haya tests nuevos; recarga la p\u00e1gina para reintentarlo.</p>';
  }
 }
 onAuthStateChanged(auth,async u=>{if(!u)return;
 /* swm-gate-timeout-visible-20261229: un fallo al comprobar la cuenta
    no es «no hay tests»: se dice y se puede recargar. */
 const ctl=("AbortController" in window)?new AbortController():null;
 const timer=ctl?setTimeout(()=>ctl.abort(),15000):null;
 try{const t=await Promise.race([u.getIdToken(),new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),15000))]);
 const r=await fetch("/api/me",{headers:{Authorization:"Bearer "+t},signal:ctl?ctl.signal:undefined});
 const j=await r.json().catch(()=>null);
 if(r.ok&&j&&(j.role==="owner"||j.role==="teacher"))load();
 else if(!r.ok||!j||typeof j.role!=="string")throw new Error("sin confirmar");
 }catch(e){box.innerHTML=STYLE+'<div class="pt-head"><h2>Tests de nivel</h2></div><p class="pt-empty" role="alert">No se pudo comprobar tu cuenta para cargar los tests de nivel. No significa que no haya tests nuevos; recarga la página para reintentarlo.</p>';
 }finally{if(timer)clearTimeout(timer)}});
}
