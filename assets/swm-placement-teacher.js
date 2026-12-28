/* Tests de nivel en Gestión de alumnos: resultado, detalle, transcripción,
   borrador IA y grabación desde D1. Solo profesor (token Firebase). */
import{getApps,getApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getAuth,onAuthStateChanged}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const box=document.getElementById("placementBox");
if(box&&getApps().length){
 const auth=getAuth(getApp());
 const esc=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 async function api(path){
  const t=await auth.currentUser.getIdToken();
  const r=await fetch(path,{headers:{Authorization:"Bearer "+t}});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.ok===false)throw new Error(j.error||("Error "+r.status));
  return j;
 }
 async function play(id,btn){
  const label=btn.textContent;
  btn.disabled=true;btn.textContent="Cargando grabación…";
  try{
   const t=await auth.currentUser.getIdToken();
   const path=btn.dataset.readingAudio
    ?"/api/placement/reading/"+id+"/audio":"/api/placement/"+id+"/audio";
   const r=await fetch(path,
    {headers:{Authorization:"Bearer "+t}});
   if(!r.ok)throw new Error("Error "+r.status);
   const url=URL.createObjectURL(await r.blob());
   const a=document.createElement("audio");
   a.controls=true;a.src=url;a.style.width="100%";a.style.marginTop="10px";
   btn.replaceWith(a);a.play().catch(()=>{});
  }catch(e){btn.disabled=false;btn.textContent=label;
   box.querySelector(".placement-msg").textContent="No se pudo cargar: "+e.message}
 }
 async function load(){
  try{
   const j=await api("/api/placement"),items=j.items||[];
   const mistakes=x=>{try{return JSON.parse(x.answers||"[]").filter(a=>!a.correct)}catch(e){return[]}};
   box.innerHTML="<b>Tests de nivel nuevos ("+items.length+")</b>"+
    '<p class="placement-msg"></p>'+
    (items.length?items.map(x=>
     '<div style="border-top:1px solid #E6DFD6;padding:14px 0">'+
     "<b>"+esc(x.full_name)+"</b> · "+esc(x.recommended_sublevel||x.recommended_level||"")+
     " · "+esc(x.score)+"/"+esc(x.total)+" · eligió "+esc(x.chosen_level||"")+
     "<br><span>"+esc(x.email||x.phone||"")+" · "+esc(x.created_at||"")+"</span>"+
     "<br><span>"+esc(x.skill_detail||"")+"</span>"+
     (x.speaking_prompt?"<br><span>Tema: "+esc(x.speaking_prompt)+"</span>":"")+
     (x.transcript?"<br><span>Transcripción IA: «"+esc(x.transcript)+"»</span>":"")+
     (x.ai_draft?"<br><span>Borrador IA para Mo: "+esc(x.ai_draft)+"</span>":"")+
     (mistakes(x).length?'<details style="margin-top:8px"><summary>Errores y puntos ('+
      mistakes(x).length+" errores · "+esc(x.score)+"/"+esc(x.total)+' puntos)</summary>'+
      mistakes(x).map(a=>"<p><b>Tarea "+esc(a.task||"")+" · "+esc(a.skill||"")+
       " · "+esc(a.band||"")+"</b><br>"+esc(a.question||a.stimulus||"")+
       "<br>Respondió: "+esc(a.selected||"Sin respuesta")+
       "<br>Correcta: "+esc(a.correct_answer||"")+"</p>").join("")+"</details>":
      "<p>Sin errores en las tareas puntuables.</p>")+
     ((x.readings&&x.readings.length)?
      '<div style="margin-top:10px"><b>Lecturas grabadas ('+x.readings.length+')</b>'+
      x.readings.map(rd=>'<p style="margin:8px 0">Tarea '+esc(rd.task||"")+
       ' · '+esc(rd.band||"")+' · «'+esc(rd.stimulus||"")+'»'+
       (rd.match_pct!=null?' · se entendió el '+esc(rd.match_pct)+'%':'')+
       (rd.transcript?'<br>Se oyó: «'+esc(rd.transcript)+'»':'')+
       '<br><button class="btn sm" type="button" data-reading-audio="'+rd.id+
       '">Escuchar lectura ('+esc(rd.audio_duration||"?")+' s)</button></p>').join("")+
      '</div>':'<p>Sin lecturas grabadas en este test.</p>')+
     '<div class="row"><button class="btn sm navy" type="button" data-placement-audio="'+
     x.id+'">Escuchar grabación ('+esc(x.audio_duration||"?")+' s)</button>'+
     (x.phone?'<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/'+
      esc(String(x.phone).replace(/\D/g,""))+"?text="+encodeURIComponent(
       "Hola "+x.full_name+", soy Mo. Vi tu test de nivel: "+(x.recommended_sublevel||"")+
       " ("+x.score+"/"+x.total+"). ¿Hablamos para confirmar tu nivel?")+
      '">WhatsApp de seguimiento</a>':"")+
     (x.email?'<a class="btn sm" href="mailto:'+esc(x.email)+"?subject="+
      encodeURIComponent("Tu test de nivel · Spanish with Mo")+"&body="+
      encodeURIComponent("Hola "+x.full_name+", soy Mo. Vi tu test de nivel: "+
       (x.recommended_sublevel||"")+" ("+x.score+"/"+x.total+"). ¿Hablamos para confirmar tu nivel?")+
      '">Correo de seguimiento</a>':"")+
     (x.student_id?'<a class="btn sm" href="/app/alumnos/?student='+esc(x.student_id)+
      '">Ver perfil en D1</a>':"")+
     "</div></div>").join("")
     :"<p>Todavía no hay tests de nivel. Comparte el enlace del test con tus alumnos.</p>");
   box.querySelectorAll("[data-placement-audio]").forEach(b=>{
    b.onclick=()=>play(b.dataset.placementAudio,b)});
   box.querySelectorAll("[data-reading-audio]").forEach(b=>{
    b.onclick=()=>play(b.dataset.readingAudio,b)});
  }catch(e){
   box.innerHTML="<b>Tests de nivel</b><p>No se pudieron cargar: "+esc(e.message)+"</p>";
  }
 }
 onAuthStateChanged(auth,async u=>{if(!u)return;
 try{const t=await u.getIdToken();const r=await fetch("/api/me",{headers:{Authorization:"Bearer "+t}});
 const j=await r.json().catch(()=>({}));if(r.ok&&(j.role==="owner"||j.role==="teacher"))load()}catch(e){}});
}
