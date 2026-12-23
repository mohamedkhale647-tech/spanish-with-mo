/* Spanish with Mo · Tareas: grabar/escribir -> Firebase, 40 días, feedback automático,
   vista del profesor en cuadrados grupo -> estudiante -> envíos. Sin servicios de pago.
   Audio: colección existente voice_clips (data URI base64, máx. 800k caracteres en el
   código actual) a 32 kbps => ~90 s caben. Envíos: ent_Submission (misma colección). */
(function(){
"use strict";
var CFG=null; // se lee del script swm-recuperar ya presente en la página
try{var m=document.documentElement.innerHTML.match(/apiKey:`([^`]+)`,authDomain:`([^`]+)`,projectId:`([^`]+)`/);
 if(m)CFG={apiKey:m[1],authDomain:m[2],projectId:m[3],authDomain:m[2]};}catch(e){}
if(!CFG)return;
var DAY=864e5, KEEP=40, fb=null, user=null, rec=null, chunks=[], recSec=0, recTimer=null, audioBlob=null;
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmtDate(iso){try{return new Date(iso).toLocaleDateString("es-ES",{timeZone:"Africa/Cairo",day:"2-digit",month:"2-digit",year:"numeric"})}catch(e){return""}}
async function initFb(){
 if(fb)return fb;
 var appMod=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
 var authMod=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
 var fsMod=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
 var app; try{app=appMod.getApp()}catch(e){app=appMod.initializeApp(CFG)}
 fb={auth:authMod.getAuth(app),db:fsMod.getFirestore(app),fs:fsMod,authMod:authMod};
 await new Promise(function(res){var un=authMod.onAuthStateChanged(fb.auth,function(u){user=u;un();res()})});
 return fb;
}
/* ---------- feedback automático por reglas (gratis, sin IA externa) ---------- */
var STRUCTS=[
 {re:/\bsi\b[^.]{0,60}\b(haría|sería|iría|podría|viviría|ganara|pudiera|tuviera)\b/i,label:"hipótesis con «si… haría/sería»"},
 {re:/\b(quiero que|te recomiendo que|recomiendo que|es importante que)\b[^.]{0,40}\b(descanses|vengas|hagas|tengas|seas|estudies|practiques|duermas|salgas)\b/i,label:"«quiero/recomiendo que» + subjuntivo"},
 {re:/\bporque\b/i,label:"razón con «porque»"},
 {re:/\b(primero|después|luego|por último|finalmente)\b/i,label:"orden: primero / después / por último"},
 {re:/\b(en mi opinión|creo que|pienso que|me parece que)\b/i,label:"opinión: «en mi opinión / creo que»"},
 {re:/\b(ventajas?|desventajas?|por un lado|por otro lado)\b/i,label:"ventajas y desventajas"},
 {re:/\b(me gustaría|voy a|quiero|mi meta|mi objetivo)\b/i,label:"meta: «me gustaría / voy a»"},
 {re:/\b(antes|ahora|cuando era|de niño|de niña)\b/i,label:"antes y ahora"},
 {re:/\b(ya había|nunca había|había pasado)\b/i,label:"«ya había / nunca había» + participio"}
];
function autoFeedback(text,seconds){
 var t=(text||"").trim(), words=t?t.split(/\s+/).length:0, hits=[], miss=[];
 STRUCTS.forEach(function(s){(s.re.test(t)?hits:miss).push(s.label)});
 var score=0, notes=[];
 if(seconds>0){score+=seconds>=25?4:seconds>=12?3:2;notes.push("Audio de "+seconds+" s"+(seconds<25?" — intenta llegar a 30 s.":" — buen tiempo."))}
 if(words>=40){score+=3;notes.push("Texto completo ("+words+" palabras).")}
 else if(words>=15){score+=2;notes.push("Texto corto ("+words+" palabras): añade una razón y un ejemplo.")}
 else if(words>0){score+=1;notes.push("Muy corto ("+words+" palabras): escribe 3 frases como mínimo.")}
 score+=Math.min(3,hits.length);
 if(hits.length)notes.push("Bien usado: "+hits.slice(0,3).join(" · ")+".");
 if(miss.length&&words>0)notes.push("Prueba a añadir: "+miss[0]+".");
 if(!t&&seconds>0)notes.push("Escribe también lo que dijiste: así el feedback revisa tus frases.");
 return{score:Math.min(10,score),max:10,text:notes.join(" "),structures:hits};
}
/* ---------- limpieza 40 días ---------- */
async function cleanupExpired(onlyMine){
 try{await initFb();if(!user)return 0;
  var fs=fb.fs,now=new Date().toISOString(),n=0;
  for(var col of["ent_Submission","voice_clips"]){
   var snap=await fs.getDocs(fs.query(fs.collection(fb.db,col),fs.where("expires_at","<",now)));
   for(var d of snap.docs){var data=d.data();
    if(onlyMine&&String(data.student_email||"").toLowerCase()!==String(user.email||"").toLowerCase())continue;
    try{await fs.deleteDoc(d.ref);n++}catch(e){} if(n>=60)break;}
  }
  return n;
 }catch(e){return 0}
}
/* ---------- panel del estudiante en Tareas ---------- */
function taskPrompts(){
 var out=[],seen={};
 document.querySelectorAll("main *,body *").forEach(function(el){
  if(el.children.length)return;var t=(el.textContent||"").trim();
  if(/^(Graba|Escribe|Tu texto|Habla|Responde)/.test(t)&&t.length>12&&t.length<220&&!seen[t]){seen[t]=1;out.push(t)}
 });
 return out.slice(0,12);
}
function studentPanel(){
 if(document.getElementById("swm-tareas"))return;
 var main=document.querySelector("main")||document.body;
 var prompts=taskPrompts();
 var box=document.createElement("section");box.id="swm-tareas";
 box.style.cssText="margin:22px auto;max-width:980px;background:#fff;border:2px solid #0E3A6E;border-radius:20px;padding:20px;color:#33404F;font-family:inherit";
 box.innerHTML='<h2 style="color:#0E3A6E;margin:0 0 4px">Enviar mi tarea</h2>'
 +'<p style="margin:0 0 14px">Graba tu voz o escribe. Llega a Mo con feedback automático. Se guarda <b>40 días</b> y después se borra sola.</p>'
 +'<label style="display:block;font-weight:700;color:#0E3A6E">Tarea</label>'
 +'<select id="swm-t-prompt" style="width:100%;padding:11px;border:1px solid #C9A227;border-radius:12px;margin:6px 0 12px;background:#F8F6EF">'
 +(prompts.length?prompts.map(function(p){return'<option>'+esc(p)+'</option>'}).join(""):'<option>Mi tarea de hoy</option>')
 +'<option value="">Otra tarea (escríbela abajo)</option></select>'
 +'<textarea id="swm-t-text" rows="4" placeholder="Escribe tu respuesta… o escribe lo que vas a decir en el audio" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:12px;box-sizing:border-box"></textarea>'
 +'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;align-items:center">'
 +'<button id="swm-t-rec" type="button" style="background:#0E3A6E;color:#fff;border:0;border-radius:999px;padding:12px 20px;font-weight:700;cursor:pointer">● Grabar</button>'
 +'<span id="swm-t-recinfo"></span><audio id="swm-t-audio" controls style="display:none;max-width:260px"></audio>'
 +'<button id="swm-t-send" type="button" style="background:#C9A227;color:#0E3A6E;border:0;border-radius:999px;padding:12px 22px;font-weight:800;cursor:pointer;margin-left:auto">Enviar a Mo</button></div>'
 +'<p id="swm-t-msg" style="display:none;margin-top:12px;padding:12px;border-radius:12px"></p>';
 main.appendChild(box);
 var msg=box.querySelector("#swm-t-msg");
 function say(t,ok){msg.style.display="block";msg.style.background=ok?"#EAF6EC":"#FDECEA";msg.style.color=ok?"#14532D":"#8A1F1F";msg.textContent=t}
 box.querySelector("#swm-t-rec").onclick=async function(){
  var btn=this,info=box.querySelector("#swm-t-recinfo");
  if(rec&&rec.state==="recording"){rec.stop();return}
  try{
   var stream=await navigator.mediaDevices.getUserMedia({audio:true});
   chunks=[];recSec=0;audioBlob=null;
   rec=new MediaRecorder(stream,{audioBitsPerSecond:32000});
   rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};
   rec.onstop=function(){stream.getTracks().forEach(function(t){t.stop()});clearInterval(recTimer);
    audioBlob=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
    var a=box.querySelector("#swm-t-audio");a.src=URL.createObjectURL(audioBlob);a.style.display="block";
    btn.textContent="● Grabar otra vez";info.textContent="Grabado: "+recSec+" s";};
   rec.start();btn.textContent="■ Parar";
   recTimer=setInterval(function(){recSec++;info.textContent="Grabando… "+recSec+" s / 90 s";if(recSec>=90)rec.stop()},1000);
  }catch(e){say("No pude usar el micrófono. Permite el micrófono en el navegador o escribe tu respuesta.",false)}
 };
 box.querySelector("#swm-t-send").onclick=async function(){
  var btn=this,text=box.querySelector("#swm-t-text").value.trim();
  var prompt=box.querySelector("#swm-t-prompt").value||text.slice(0,120)||"Mi tarea";
  if(!text&&!audioBlob){say("Graba tu voz o escribe tu respuesta primero.",false);return}
  btn.disabled=true;btn.textContent="Enviando…";
  try{
   await initFb();if(!user)throw new Error("sin-sesion");
   var fs=fb.fs,now=new Date(),exp=new Date(now.getTime()+KEEP*DAY).toISOString(),fileUri="";
   if(audioBlob){
    var dataUri=await new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result))};r.onerror=rej;r.readAsDataURL(audioBlob)});
    if(dataUri.length>800000)throw new Error("audio-largo");
    var clip=await fs.addDoc(fs.collection(fb.db,"voice_clips"),{
     created_by_id:user.uid,student_email:String(user.email||"").toLowerCase(),
     student_name:user.displayName||user.email,created_date:now.toISOString(),
     seconds:recSec,data:dataUri,expires_at:exp});
    fileUri="clip:"+clip.id;
   }
   var fbk=autoFeedback(text,audioBlob?recSec:0);
   await fs.addDoc(fs.collection(fb.db,"ent_Submission"),{
    session_slug:"tareas",section_key:"tareas",activity_id:"tarea_"+now.getTime(),
    kind:audioBlob?"speech":"text",skill:audioBlob?"speaking":"writing",
    prompt:prompt.slice(0,600),response:text.slice(0,4000),file_uri:fileUri,seconds:audioBlob?recSec:0,
    student_email:String(user.email||"").toLowerCase(),student_name:user.displayName||user.email,
    created_by_id:user.uid,created_date:now.toISOString(),expires_at:exp,reviewed:false,
    auto_feedback:fbk.text,auto_score:fbk.score,auto_max:fbk.max,auto_structures:fbk.structures});
   say("¡Enviada! Feedback automático: "+fbk.score+"/"+fbk.max+". "+fbk.text+" Se borra el "+fmtDate(exp)+".",true);
   audioBlob=null;box.querySelector("#swm-t-text").value="";
   cleanupExpired(true);
  }catch(e){
   say(e&&e.message==="audio-largo"?"El audio es demasiado largo: graba máximo 90 segundos."
      :e&&e.message==="sin-sesion"?"Entra con tu cuenta para enviar la tarea."
      :"No se pudo enviar. Revisa tu conexión e inténtalo otra vez.",false);
  }
  btn.disabled=false;btn.textContent="Enviar a Mo";
 };
}
/* ---------- vista del profesor: cuadrados grupo -> estudiante -> envíos ---------- */
async function teacherPanel(){
 if(document.getElementById("swm-cuadrados"))return;
 var main=document.querySelector("main")||document.body;
 var box=document.createElement("section");box.id="swm-cuadrados";
 box.style.cssText="margin:22px auto;max-width:1100px;background:#F8F6EF;border:2px solid #0E3A6E;border-radius:20px;padding:20px;color:#33404F";
 box.innerHTML='<h2 style="color:#0E3A6E;margin:0 0 4px">Tareas por grupo</h2>'
 +'<p style="margin:0 0 14px">Toca un grupo, después un estudiante y ves lo que envió. Todo se borra solo a los <b>40 días</b>.</p>'
 +'<div id="swm-c-body">Cargando…</div>';
 main.appendChild(box);
 var body=box.querySelector("#swm-c-body");
 try{
  await initFb();if(!user){body.textContent="Entra con tu cuenta de profesor.";return}
  cleanupExpired(false);
  var fs=fb.fs;
  var allowSnap=await fs.getDocs(fs.collection(fb.db,"allowed_students")).catch(function(){return{docs:[]}});
  var subSnap=await fs.getDocs(fs.collection(fb.db,"ent_Submission")).catch(function(){return{docs:[]}});
  var students={},groups={};
  allowSnap.docs.forEach(function(d){var x=d.data(),email=String(x.email||d.id).toLowerCase();
   students[email]={email:email,name:x.name||email,group:x.group||"Sin grupo",subs:[]}});
  subSnap.docs.forEach(function(d){var x=Object.assign({id:d.id},d.data()),email=String(x.student_email||"").toLowerCase();
   if(!email||/example\.com$/.test(email))return;
   if(!students[email])students[email]={email:email,name:x.student_name||email,group:x.group||"Sin grupo",subs:[]};
   students[email].subs.push(x)});
  Object.values(students).forEach(function(s){(groups[s.group]=groups[s.group]||[]).push(s);
   s.subs.sort(function(a,b){return String(b.created_date||"").localeCompare(String(a.created_date||""))})});
  function square(title,sub,onclick){
   var b=document.createElement("button");b.type="button";
   b.style.cssText="background:#fff;border:2px solid #0E3A6E;border-radius:18px;padding:18px;min-width:150px;flex:1 1 150px;cursor:pointer;text-align:left;color:#33404F";
   b.innerHTML='<b style="color:#0E3A6E;font-size:18px">'+esc(title)+'</b><br><span>'+esc(sub)+'</span>';
   b.onclick=onclick;return b;
  }
  function showGroups(){
   body.innerHTML="";var wrap=document.createElement("div");
   wrap.style.cssText="display:flex;gap:12px;flex-wrap:wrap";
   Object.keys(groups).sort().forEach(function(g){
    var list=groups[g],total=list.reduce(function(a,s){return a+s.subs.length},0);
    wrap.appendChild(square("Grupo "+g,list.length+" estudiantes · "+total+" envíos",function(){showStudents(g)}));
   });
   if(!Object.keys(groups).length)wrap.textContent="Todavía no hay estudiantes ni envíos.";
   body.appendChild(wrap);
  }
  function back(label,fn){var b=document.createElement("button");b.type="button";b.textContent="← "+label;
   b.style.cssText="background:#0E3A6E;color:#fff;border:0;border-radius:999px;padding:9px 16px;font-weight:700;cursor:pointer;margin-bottom:12px";
   b.onclick=fn;return b}
  function showStudents(g){
   body.innerHTML="";body.appendChild(back("Grupos",showGroups));
   var wrap=document.createElement("div");wrap.style.cssText="display:flex;gap:12px;flex-wrap:wrap";
   groups[g].sort(function(a,b){return a.name.localeCompare(b.name)}).forEach(function(s){
    var last=s.subs[0];
    wrap.appendChild(square("◉ "+s.name,s.subs.length+" envíos"+(last?" · último "+fmtDate(last.created_date):" · sin envíos"),
     function(){showSubs(s,g)}));
   });
   body.appendChild(wrap);
  }
  function showSubs(s,g){
   body.innerHTML="";body.appendChild(back("Grupo "+g,function(){showStudents(g)}));
   var h=document.createElement("h3");h.style.color="#0E3A6E";h.textContent=s.name+" · "+s.email;body.appendChild(h);
   if(!s.subs.length){body.appendChild(document.createTextNode("Todavía no envió nada."));return}
   s.subs.slice(0,30).forEach(function(x){
    var card=document.createElement("div");
    card.style.cssText="background:#fff;border:1px solid #C9A227;border-radius:16px;padding:14px;margin:10px 0";
    var fbk=x.auto_feedback?('<p style="background:#F8F6EF;border-radius:10px;padding:9px"><b>Feedback automático '+(x.auto_score!=null?x.auto_score+"/"+(x.auto_max||10):"")+'</b> '+esc(x.auto_feedback)+'</p>'):"";
    card.innerHTML='<b style="color:#0E3A6E">'+esc(x.prompt||x.session_slug||"Tarea")+'</b>'
     +'<div style="color:#667">'+fmtDate(x.created_date)+(x.seconds?" · audio "+x.seconds+" s":"")+(x.expires_at?" · se borra el "+fmtDate(x.expires_at):"")+'</div>'
     +(x.response?'<p>'+esc(x.response)+'</p>':"")+fbk
     +(x.file_uri?'<button type="button" data-clip="'+esc(x.file_uri)+'" style="background:#0E3A6E;color:#fff;border:0;border-radius:999px;padding:9px 16px;font-weight:700;cursor:pointer">▶ Escuchar</button> <span></span>':"");
    var btn=card.querySelector("[data-clip]");
    if(btn)btn.onclick=async function(){
     btn.disabled=true;btn.textContent="Cargando…";
     try{var id=String(x.file_uri).replace(/^clip:/,"");
      var d=await fs.getDoc(fs.doc(fb.db,"voice_clips",id));
      if(!d.exists())throw new Error("gone");
      var a=document.createElement("audio");a.controls=true;a.src=d.data().data;
      btn.replaceWith(a);a.play().catch(function(){});
     }catch(e){btn.textContent="Audio no disponible (borrado o sin permiso)";btn.disabled=false}
    };
    body.appendChild(card);
   });
  }
  showGroups();
 }catch(e){body.textContent="No se pudieron cargar los grupos. Revisa las reglas de Firestore."}
}
/* ---------- arranque según ruta ---------- */
function tick(){
 var h=location.hash||"";
 if(/#\/(tasks|tareas)/.test(h))studentPanel();
 if(/#\/teacher/.test(h))teacherPanel();
}
addEventListener("hashchange",function(){setTimeout(tick,600)});
setInterval(tick,2500);setTimeout(tick,800);
initFb().then(function(){if(user)cleanupExpired(true)}).catch(function(){});
})();
