/* Spanish with Mo · Tareas: grabar/escribir -> Firebase, 40 días, comentarios automático,
   vista del profesor en cuadrados grupo -> estudiante -> envíos. Sin servicios de pago.
   Audio: colección existente voice_clips (data URI base64, máx. 800k caracteres en el
   código actual) a 32 kbps => ~90 s caben. Envíos: ent_Submission (misma colección). */
(function(){
"use strict";
var CFG=null; // se lee del script swm-recuperar ya presente en la página
try{var m=document.documentElement.innerHTML.match(/apiKey:`([^`]+)`,authDomain:`([^`]+)`,projectId:`([^`]+)`/);
 if(m)CFG={apiKey:m[1],authDomain:m[2],projectId:m[3],authDomain:m[2]};}catch(e){}
if(!CFG)return;
var DAY=864e5, KEEP=40, fb=null, user=null, rec=null, chunks=[], recSec=0, recTimer=null, audioBlob=null, recog=null, transcript="", recogConf=[];
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function cleanText(x){var t=String(x==null?"":x).trim();if(!t)return"";
 if(t[0]==="{"||t[0]==="["){try{var o=JSON.parse(t),vals=[];
  (function walk(v){if(typeof v==="string"){if(v.trim()&&!/^[a-z_]+$/i.test(v.trim()))vals.push(v.trim())}
   else if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==="object")Object.values(v).forEach(walk)})(o);
  if(vals.length)t=vals.join(" · ")}catch(e){
  t=t.replace(/"[^"]*"\s*:/g,"").replace(/[{}\[\]"]/g," ").replace(/\s+/g," ").trim()}}
 return t.replace(/\s+/g," ").slice(0,160)}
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
/* ---------- comentarios automático por reglas (gratis, sin IA externa) ---------- */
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
function autoFeedback(text,seconds,trans,conf){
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
 if(!t&&seconds>0)notes.push("Escribe también lo que dijiste: así la corrección revisa tus frases.");
 var mistakes=[];
 function mk(cat,tag,example,advice){mistakes.push({category:cat,tag:tag,example:String(example||"").slice(0,160),advice:advice})}
 var low=t.toLowerCase();
 if(words>0&&words<15)mk("escritura","respuesta muy corta",t,"Escribe 3 frases: idea + porque + ejemplo.");
 if(words>=15&&!/\bporque\b/i.test(t))mk("escritura","sin razón con «porque»",t.slice(0,120),"Añade «porque…» para explicar tu idea.");
 if(words>0&&miss.length)mk("gramática","estructura por practicar: "+miss[0],"","Prueba a usar: "+miss[0]+".");
 var bad=[[/\byo es\b/i,"yo es → yo soy"],[/\btú tiene\b/i,"tú tiene → tú tienes"],[/\bquiero que (descansas|vienes|haces|tienes|estudias)\b/i,"quiero que + indicativo → subjuntivo (descanses/vengas/hagas)"],[/\brecomiendo que (descansas|vienes|haces|tienes|estudias)\b/i,"recomiendo que + indicativo → subjuntivo"],[/\bsi (ganaría|podría|sería|haría)\b/i,"si + condicional → si + imperfecto de subjuntivo (si ganara…)"],[/\bme gustaría que (descansas|vienes)\b/i,"me gustaría que + subjuntivo"],[/\byo ha\b/i,"yo ha → yo he"],[/\bnosotros es\b/i,"nosotros es → nosotros somos"]];
 bad.forEach(function(b){var mm=t.match(b[0]);if(mm)mk("gramática",b[1],mm[0],"Corrige: "+b[1]+".")});
 if(t&&!/^[¿¡A-ZÁÉÍÓÚÑ]/.test(t))mk("escritura","empieza sin mayúscula",t.slice(0,80),"Empieza la frase con mayúscula.");
 if(words>=8&&!/[.!?]$/.test(t))mk("escritura","sin punto final",t.slice(-80),"Termina con punto.");
 if(seconds>0&&seconds<25)mk("oral","audio corto ("+seconds+" s)","","Habla 30 segundos: idea + razón + ejemplo.");
 if(seconds>0&&!t)mk("oral","sin texto de lo que dijiste","","Escribe lo que dijiste para revisar tus frases.");
 var pron={available:false,confidence:null,match:null};
 if(seconds>0){
  if(trans){
   pron.available=true;pron.confidence=conf!=null?Math.round(conf*100):null;
   var tw=function(x){return x.toLowerCase().replace(/[^a-záéíóúñü ]/gi," ").split(/\s+/).filter(function(w){return w.length>2})};
   var spoken=tw(trans),written=tw(t);
   if(written.length&&spoken.length){var set={};spoken.forEach(function(w){set[w]=1});
    var hit=written.filter(function(w){return set[w]}).length;pron.match=Math.round(hit/written.length*100);
    var lost=written.filter(function(w){return !set[w]}).slice(0,6);
    if(pron.match<60)mk("pronunciación","palabras no reconocidas al hablar",lost.join(", "),"Repite despacio estas palabras y vuelve a grabar.");}
   if(conf!=null&&conf<0.7)mk("pronunciación","pronunciación poco clara para el reconocimiento",trans.slice(0,120),"Habla más despacio y cerca del micrófono.");
   notes.push("Transcripción automática: «"+trans.slice(0,140)+"»"+(pron.confidence!=null?" · claridad "+pron.confidence+"%":"")+(pron.match!=null?" · coincide "+pron.match+"% con tu texto":"")+".");
  }else{
   mk("pronunciación","sin reconocimiento de voz en este navegador","","Solo se midió la duración; usa Chrome para revisar pronunciación.");
   notes.push("Pronunciación: este navegador no reconoce voz; solo se midió la duración.");
  }
 }
 return{score:Math.min(10,score),max:10,text:notes.join(" "),structures:hits,mistakes:mistakes,pronunciation:pron,transcript:trans||""};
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
var SWM_SESSION_TASKS={
1:["Sesión 1 · Graba 60 s: cuenta una anécdota. Usa «ya había…», «nunca había…» y palabras: de repente, al final, me di cuenta.","Sesión 1 · Graba 45 s: ¿qué había pasado antes? Usa «cuando llegué, ya…» y dos palabras de la sesión."],
2:["Sesión 2 · Graba 60 s: antes y ahora. Usa «antes… ahora…», «cuando era…» y palabras: costumbre, barrio, en cambio.","Sesión 2 · Graba 45 s: compara tu vida antes y ahora con «solía…» y «ya no…»."],
3:["Sesión 3 · Graba 60 s: tu meta. Usa «me gustaría…», «voy a…», «mi objetivo es…» y palabras: lograr, paso a paso, plazo.","Sesión 3 · Graba 45 s: tu sueño y tu primer paso esta semana. Usa «quiero… porque…»."],
4:["Sesión 4 · Graba 60 s: ¿qué harías si ganaras la lotería? Usa «si ganara…, haría…» y palabras: en tu lugar, deberías, decisión.","Sesión 4 · Graba 45 s: da un consejo: «yo que tú…» y «si pudieras…, ¿qué harías?»."],
5:["Sesión 5 · Graba 60 s: una oportunidad inesperada. Usa «de repente…», «decidí… porque…» y palabras: oportunidad, aprovechar, riesgo.","Sesión 5 · Graba 45 s: ¿qué harías con una oportunidad nueva? Usa «aceptaría… si…»."],
6:["Sesión 6 · Graba 60 s: pide tres cosas. Usa «quiero que vengas…», «necesito que…», «es importante que…» + subjuntivo.","Sesión 6 · Graba 45 s: organiza una mudanza: «quiero que…» y palabras: cajas, llave, echar una mano."],
7:["Sesión 7 · Graba 60 s: recomienda a un amigo. Usa «te recomiendo que descanses…», «es mejor que…» + subjuntivo.","Sesión 7 · Graba 45 s: dos recomendaciones de salud/estudio con «te recomiendo que… porque…»."],
8:["Sesión 8 · Graba 90 s: tu evaluación B1.1. Cuenta una anécdota, tu meta y una recomendación con «te recomiendo que…».","Sesión 8 · Graba 60 s: ¿qué harías si…? y ¿qué quieres que…? Usa las dos estructuras."]};
function sessionTaskPrompts(){var m=(location.hash||"").match(/[?&]sesion=(\d)/);if(!m)return[];var list=SWM_SESSION_TASKS[m[1]]||[];var q=(location.hash||"").match(/[?&]tarea=(\d)/);if(q&&list[q[1]-1])return[list[q[1]-1]].concat(list.filter(function(x){return x!==list[q[1]-1]}));return list}
function studentPanel(){
 if(document.getElementById("swm-tareas"))return;
 var main=document.querySelector("main")||document.body;
 var prompts=sessionTaskPrompts().concat(taskPrompts());
 var box=document.createElement("section");box.id="swm-tareas";
 box.style.cssText="margin:22px auto;max-width:980px;background:#fff;border:2px solid #0E3A6E;border-radius:20px;padding:20px;color:#33404F;font-family:inherit";
 box.innerHTML='<h2 style="color:#0E3A6E;margin:0 0 4px">Enviar mi tarea</h2>'
 +'<p style="margin:0 0 14px">Graba tu voz o escribe. Llega a Mo con corrección automática. Se guarda <b>40 días</b> y después se borra sola.</p>'
 +'<label style="display:block;font-weight:700;color:#0E3A6E">Tarea</label>'
 +'<select id="swm-t-prompt" style="width:100%;padding:11px;border:1px solid #0B3D6E;border-radius:12px;margin:6px 0 12px;background:#F8F6EF">'
 +(prompts.length?prompts.map(function(p){return'<option>'+esc(p)+'</option>'}).join(""):'<option>Mi tarea de hoy</option>')
 +'<option value="">Otra tarea (escríbela abajo)</option></select>'
 +'<textarea id="swm-t-text" rows="4" placeholder="Escribe tu respuesta… o escribe lo que vas a decir en el audio" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:12px;box-sizing:border-box"></textarea>'
 +'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;align-items:center">'
 +'<button id="swm-t-rec" type="button" style="background:#0E3A6E;color:#fff;border:0;border-radius:999px;padding:12px 20px;font-weight:700;cursor:pointer">● Grabar</button>'
 +'<span id="swm-t-recinfo"></span><audio id="swm-t-audio" controls style="display:none;max-width:260px"></audio>'
 +'<button id="swm-t-send" type="button" style="background:#0B3D6E;color:#0E3A6E;border:0;border-radius:999px;padding:12px 22px;font-weight:800;cursor:pointer;margin-left:auto">Enviar a Mo</button></div>'
 +'<p id="swm-t-msg" style="display:none;margin-top:12px;padding:12px;border-radius:12px"></p>';
 main.appendChild(box);
 var msg=box.querySelector("#swm-t-msg");
 function say(t,ok){msg.style.display="block";msg.style.background=ok?"#EAF6EC":"#FDECEA";msg.style.color=ok?"#14532D":"#8A1F1F";msg.textContent=t}
 box.querySelector("#swm-t-rec").onclick=async function(){
  var btn=this,info=box.querySelector("#swm-t-recinfo");
  if(rec&&rec.state==="recording"){rec.stop();return}
  try{
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error("sin-microfono");
   var stream=await navigator.mediaDevices.getUserMedia({audio:true});
   chunks=[];recSec=0;audioBlob=null;
   if(typeof MediaRecorder==="undefined"){stream.getTracks().forEach(function(x){x.stop()});throw new Error("sin-grabadora")}
   var mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"].find(function(m){try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}});
   try{rec=new MediaRecorder(stream,Object.assign({audioBitsPerSecond:32000},mime?{mimeType:mime}:{}))}
   catch(e){rec=new MediaRecorder(stream)}
   rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};
   rec.onstop=function(){try{recog&&recog.stop()}catch(e){} stream.getTracks().forEach(function(t){t.stop()});clearInterval(recTimer);
    audioBlob=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
    var a=box.querySelector("#swm-t-audio");a.src=URL.createObjectURL(audioBlob);a.style.display="block";
    btn.textContent="● Grabar otra vez";info.textContent="Grabado: "+recSec+" s";};
   transcript="";recogConf=[];
   try{var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(SR){recog=new SR();recog.lang="es-ES";recog.interimResults=false;recog.continuous=true;
     recog.onresult=function(ev){for(var i=ev.resultIndex;i<ev.results.length;i++){if(ev.results[i].isFinal){transcript+=(transcript?" ":"")+ev.results[i][0].transcript;if(ev.results[i][0].confidence)recogConf.push(ev.results[i][0].confidence)}}};
     recog.onerror=function(){};recog.start();}
   }catch(e){recog=null}
   rec.start();btn.textContent="■ Parar";
   recTimer=setInterval(function(){recSec++;info.textContent="Grabando… "+recSec+" s / 90 s";if(recSec>=90)rec.stop()},1000);
  }catch(e){say(e&&e.message==="sin-grabadora"?"Este navegador no puede grabar audio aquí. Abre la página en Chrome o escribe tu respuesta.":"No pude usar el micrófono. Permite el micrófono en el navegador (candado junto a la dirección) o escribe tu respuesta.",false)}
 };
 box.querySelector("#swm-t-send").onclick=async function(){
  var btn=this,text=box.querySelector("#swm-t-text").value.trim();
  var prompt=box.querySelector("#swm-t-prompt").value||text.slice(0,120)||"Mi tarea";
  if(!text&&!audioBlob){say("Graba tu voz o escribe tu respuesta primero.",false);return}
  btn.disabled=true;btn.textContent="Enviando…";
  try{
   await initFb();if(!user)throw new Error("sin-sesion");
   var fs=fb.fs,now=new Date(),exp=new Date(now.getTime()+KEEP*DAY).toISOString(),fileUri="",audioLost=false;
   if(audioBlob){
    var dataUri=await new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result))};r.onerror=rej;r.readAsDataURL(audioBlob)});
    if(dataUri.length>800000)throw new Error("audio-largo");
    try{var clip=await fs.addDoc(fs.collection(fb.db,"voice_clips"),{
     created_by_id:user.uid,student_email:String(user.email||"").toLowerCase(),
     student_name:user.displayName||user.email,created_date:now.toISOString(),
     seconds:recSec,data:dataUri,expires_at:exp});
    fileUri="clip:"+clip.id;}catch(e){fileUri="";audioLost=true}
   }
   var confAvg=recogConf.length?recogConf.reduce(function(a,b){return a+b},0)/recogConf.length:null;
   var fbk=autoFeedback(text,audioBlob?recSec:0,audioBlob?transcript:"",confAvg);
   await fs.addDoc(fs.collection(fb.db,"ent_Submission"),{
    session_slug:"tareas",section_key:"tareas",activity_id:"tarea_"+now.getTime(),
    kind:audioBlob?"speech":"text",skill:audioBlob?"speaking":"writing",
    prompt:prompt.slice(0,600),response:text.slice(0,4000),file_uri:fileUri,seconds:audioBlob?recSec:0,
    student_email:String(user.email||"").toLowerCase(),student_name:user.displayName||user.email,
    created_by_id:user.uid,created_date:now.toISOString(),expires_at:exp,reviewed:false,
    auto_feedback:fbk.text,auto_score:fbk.score,auto_max:fbk.max,auto_structures:fbk.structures,
    auto_mistakes:fbk.mistakes,transcript:fbk.transcript,pronunciation:fbk.pronunciation,score:fbk.score,max_score:fbk.max});
   /* resumen permanente del estudiante: etiquetas de error (sin audio) para evaluación */
   try{
    for(var mi=0;mi<fbk.mistakes.length;mi++){var mm=fbk.mistakes[mi];
     await fs.addDoc(fs.collection(fb.db,"ent_Mistake"),{student_email:String(user.email||"").toLowerCase(),
      student_name:user.displayName||user.email,created_by_id:user.uid,created_date:now.toISOString(),
      category:mm.category,skill:mm.category,tag:mm.tag,example:mm.example,advice:mm.advice,
      prompt:prompt.slice(0,300),score:fbk.score,max_score:fbk.max,source:"auto-tareas"});}
    var emailLc=String(user.email||"").toLowerCase(),pref=fs.doc(fb.db,"allowed_students",emailLc);
    var psnap=await fs.getDoc(pref).catch(function(){return null});
    var prev=(psnap&&psnap.exists()&&psnap.data().auto_summary)||{};
    var counts=Object.assign({},prev.mistake_counts||{});
    fbk.mistakes.forEach(function(mm){counts[mm.category]=(counts[mm.category]||0)+1});
    var nSub=(prev.submissions||0)+1;
    await fs.setDoc(pref,{email:emailLc,auto_summary:{submissions:nSub,
     avg_score:Math.round((((prev.avg_score||0)*(nSub-1))+fbk.score)/nSub*10)/10,
     last_score:fbk.score,last_at:now.toISOString(),mistake_counts:counts,
     top_mistakes:fbk.mistakes.slice(0,5)}},{merge:true});
   }catch(e){}
   say((audioLost?"Tu texto llegó, pero el audio no se pudo guardar (permiso de la base de datos). Avísale a Mo. ":"")+"¡Enviada! Tu nota: "+fbk.score+"/"+fbk.max+". "+fbk.text+(fbk.mistakes.length?" A practicar: "+fbk.mistakes.map(function(m){return m.category+": "+m.tag}).join(" · ")+".":" Sin errores detectados.")+" El audio/texto se borra el "+fmtDate(exp)+"; tu nota y resumen de errores quedan en tu perfil.",true);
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

/* ---------- resumen de errores (histórico + nuevo) ---------- */
function deriveMistakes(x){
 if(Array.isArray(x.auto_mistakes)&&x.auto_mistakes.length)return x.auto_mistakes;
 try{return autoFeedback(cleanText(x.response||""),x.seconds||0,x.transcript||"",x.pronunciation&&x.pronunciation.confidence!=null?x.pronunciation.confidence/100:null).mistakes}catch(e){return[]}
}
function summarize(subs,mistakeDocs){
 var cats={},tags={},examples={},scores=[];
 (subs||[]).forEach(function(x){
  var sc=x.auto_score!=null?x.auto_score:(x.max_score?Math.round(x.score/x.max_score*10):null);
  if(sc!=null&&!isNaN(sc))scores.push(sc);
  deriveMistakes(x).forEach(function(m){cats[m.category]=(cats[m.category]||0)+1;
   tags[m.tag]=(tags[m.tag]||0)+1;if(m.example&&!examples[m.tag])examples[m.tag]=cleanText(m.example);});
 });
 (mistakeDocs||[]).forEach(function(m){/* ya contados vía envíos si existen; si no hay envío, cuentan igual */
  if(!(subs||[]).length){cats[m.category||m.skill||"otro"]=(cats[m.category||m.skill||"otro"]||0)+1;
   tags[m.tag||"error"]=(tags[m.tag||"error"]||0)+1;if(m.example&&!examples[m.tag])examples[m.tag]=cleanText(m.example);}
 });
 var avg=scores.length?Math.round(scores.reduce(function(a,b){return a+b},0)/scores.length*10)/10:null;
 return{cats:cats,tags:tags,examples:examples,avg:avg,scored:scores.length,
  top:Object.keys(tags).sort(function(a,b){return tags[b]-tags[a]}).slice(0,6)};
}
function summaryHTML(sum,title){
 var maxCat=Math.max.apply(null,Object.values(sum.cats).concat([1]));
 var bars=Object.keys(sum.cats).sort(function(a,b){return sum.cats[b]-sum.cats[a]}).map(function(c){
  return '<div style="margin:6px 0"><b style="color:#0E3A6E">'+esc(c)+'</b> · '+sum.cats[c]
  +'<div style="height:10px;background:#E6DFD6;border-radius:99px"><div style="height:10px;width:'+Math.round(sum.cats[c]/maxCat*100)+'%;background:#0B3D6E;border-radius:99px"></div></div></div>'}).join("");
 var tops=sum.top.map(function(t){return '<li><b>'+esc(t)+'</b> ×'+sum.tags[t]+(sum.examples[t]?' — <i>«'+esc(sum.examples[t])+'»</i>':'')+'</li>'}).join("");
 return '<div style="background:#fff;border:2px solid #0E3A6E;border-radius:16px;padding:16px;margin:12px 0">'
 +'<h3 style="color:#0E3A6E;margin:0 0 6px">'+esc(title)+'</h3>'
 +'<p style="margin:0 0 8px">Nota media automática: <b style="font-size:22px;color:#0E3A6E">'+(sum.avg!=null?sum.avg+"/10":"—")+'</b>'
 +' · '+sum.scored+' envíos con nota</p>'+(bars||'<p>Sin errores detectados todavía.</p>')
 +(tops?'<p style="margin:10px 0 4px"><b>Errores que más se repiten (para trabajar en clase):</b></p><ul style="margin:0;padding-left:20px">'+tops+'</ul>':'')
 +'<p style="color:#667;font-size:12px">Pronunciación: solo si el navegador del estudiante reconoce voz (Chrome); si no, se mide la duración.</p></div>';
}
/* ---------- vista del profesor: cuadrados grupo -> estudiante -> envíos ---------- */
async function teacherPanel(anchor){
 if(document.getElementById("swm-cuadrados"))return;
 var main=document.querySelector("main")||document.body;
 var box=document.createElement("section");box.id="swm-cuadrados";
 box.style.cssText="margin:22px auto;max-width:1100px;background:#F8F6EF;border:2px solid #0E3A6E;border-radius:20px;padding:20px;color:#33404F";
 box.innerHTML='<p style="margin:0;color:#8A6A1F;font-weight:700;letter-spacing:.18em;font-size:11px">4 · EVALUACIÓN Y GRUPOS</p><h2 style="color:#0E3A6E;margin:4px 0">Evaluación, errores y grupos</h2>'
 +'<p style="margin:0 0 14px">Toca un grupo, después un estudiante y ves lo que envió. Todo se borra solo a los <b>40 días</b>.</p>'
 +'<div id="swm-c-body">Cargando…</div>';
 if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(box,anchor.nextSibling);else main.appendChild(box);
 var body=box.querySelector("#swm-c-body");
 try{
  await initFb();if(!user){body.textContent="Entra con tu cuenta de profesor.";return}
  cleanupExpired(false);
  var fs=fb.fs;
  var allowSnap=await fs.getDocs(fs.collection(fb.db,"allowed_students")).catch(function(){return{docs:[]}});
  var subSnap=await fs.getDocs(fs.collection(fb.db,"ent_Submission")).catch(function(){return{docs:[]}});
  var misSnap=await fs.getDocs(fs.collection(fb.db,"ent_Mistake")).catch(function(){return{docs:[]}});
  var students={},groups={};
  allowSnap.docs.forEach(function(d){var x=d.data(),email=String(x.email||d.id).toLowerCase();
   students[email]={email:email,name:x.name||email,group:x.group||"Sin grupo",subs:[],mistakes:[],summary:x.auto_summary||null}});
  subSnap.docs.forEach(function(d){var x=Object.assign({id:d.id},d.data()),email=String(x.student_email||"").toLowerCase();
   if(!email||/example\.com$/.test(email))return;
   if(!students[email])students[email]={email:email,name:x.student_name||email,group:x.group||"Sin grupo",subs:[],mistakes:[]};
   students[email].subs.push(x)});
  misSnap.docs.forEach(function(d){var x=d.data(),email=String(x.student_email||"").toLowerCase();
   if(!email||/example\.com$/.test(email))return;
   if(!students[email])students[email]={email:email,name:x.student_name||email,group:"Sin grupo",subs:[],mistakes:[]};
   students[email].mistakes.push(x)});
  Object.values(students).forEach(function(s){s.sum=summarize(s.subs,s.mistakes);(groups[s.group]=groups[s.group]||[]).push(s);
   s.subs.sort(function(a,b){return String(b.created_date||"").localeCompare(String(a.created_date||""))})});
  function square(title,sub,onclick){
   var b=document.createElement("button");b.type="button";
   b.style.cssText="background:#fff;border:2px solid #0E3A6E;border-radius:18px;padding:18px;min-width:150px;flex:1 1 150px;cursor:pointer;text-align:left;color:#33404F";
   b.innerHTML='<b style="color:#0E3A6E;font-size:18px">'+esc(title)+'</b><br><span>'+esc(sub)+'</span>';
   b.onclick=onclick;return b;
  }
  function showGroups(){
   body.innerHTML="";
   var allSubs=[],allMis=[];Object.values(students).forEach(function(st){allSubs=allSubs.concat(st.subs);allMis=allMis.concat(st.mistakes)});
   var ov=document.createElement("div");ov.innerHTML=summaryHTML(summarize(allSubs,allMis),"Evaluación general · errores de todos los estudiantes");
   body.appendChild(ov);
   var wrap=document.createElement("div");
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
    wrap.appendChild(square("◉ "+s.name,s.subs.length+" envíos"+(s.sum&&s.sum.avg!=null?" · nota "+s.sum.avg+"/10":"")+(s.sum&&s.sum.top.length?" · falla en: "+s.sum.top[0]:"")+(last?" · último "+fmtDate(last.created_date):" · sin envíos"),
     function(){showSubs(s,g)}));
   });
   body.appendChild(wrap);
  }
  function showSubs(s,g){
   body.innerHTML="";body.appendChild(back("Grupo "+g,function(){showStudents(g)}));
   var h=document.createElement("h3");h.style.color="#0E3A6E";h.textContent=s.name+" · "+s.email;body.appendChild(h);
   var sd=document.createElement("div");sd.innerHTML=summaryHTML(s.sum||summarize(s.subs,s.mistakes),"Resumen de "+s.name+" · en qué falla y qué trabajar");body.appendChild(sd);
   if(!s.subs.length){body.appendChild(document.createTextNode("Todavía no envió nada."));return}
   s.subs.slice(0,30).forEach(function(x){
    var card=document.createElement("div");
    card.style.cssText="background:#fff;border:1px solid #0B3D6E;border-radius:16px;padding:14px;margin:10px 0";
    var fbk=x.auto_feedback?('<p style="background:#F8F6EF;border-radius:10px;padding:9px"><b>Corrección automática '+(x.auto_score!=null?x.auto_score+"/"+(x.auto_max||10):"")+'</b> '+esc(x.auto_feedback)+'</p>'):"";
    card.innerHTML='<b style="color:#0E3A6E">'+esc(x.prompt||x.session_slug||"Tarea")+'</b>'
     +'<div style="color:#667">'+fmtDate(x.created_date)+(x.seconds?" · audio "+x.seconds+" s":"")+(x.expires_at?" · se borra el "+fmtDate(x.expires_at):"")+'</div>'
     +(x.response?'<p>'+esc(cleanText(x.response))+'</p>':"")+fbk
     +(deriveMistakes(x).length?'<p style="margin:6px 0"><b>Errores detectados:</b> '+deriveMistakes(x).map(function(m){return esc(m.category)+": "+esc(m.tag)}).join(" · ")+'</p>':"")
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

/* ---------- mi progreso (estudiante) ---------- */
async function studentProgress(){
 if(!/#\/(tasks|tareas|progress|progreso)([/?]|$)/.test(location.hash||""))return;
 if(document.getElementById("swm-mi-progreso"))return;
 var main=document.querySelector("main");if(!main)return;
 var box=document.createElement("section");box.id="swm-mi-progreso";
 box.style.cssText="margin:22px auto;max-width:980px;background:#F8F6EF;border:2px solid #0B3D6E;border-radius:20px;padding:20px;color:#33404F";
 box.innerHTML='<h2 style="color:#0E3A6E;margin:0">Mi nota y mis errores</h2><div id="swm-mp-body">Cargando…</div>';
 main.appendChild(box);
 try{await initFb();if(!user){box.querySelector("#swm-mp-body").textContent="Entra con tu cuenta.";return}
  var fs=fb.fs,email=String(user.email||"").toLowerCase();
  var subSnap=await fs.getDocs(fs.query(fs.collection(fb.db,"ent_Submission"),fs.where("student_email","==",email))).catch(function(){return{docs:[]}});
  var misSnap=await fs.getDocs(fs.query(fs.collection(fb.db,"ent_Mistake"),fs.where("student_email","==",email))).catch(function(){return{docs:[]}});
  var subs=subSnap.docs.map(function(d){return Object.assign({id:d.id},d.data())});
  var mis=misSnap.docs.map(function(d){return d.data()});
  subs.sort(function(a,b){return String(b.created_date||"").localeCompare(String(a.created_date||""))});
  var fbHtml=subs.slice(0,10).map(function(x){
   var hasFb=x.teacher_feedback||x.teacher_feedback_audio;
   return '<div style="background:#fff;border:1px solid #E5DFD3;border-radius:14px;padding:12px;margin:10px 0">'
   +'<b style="color:#0E3A6E">'+esc(cleanText(x.prompt||"Mi tarea"))+'</b>'
   +'<div style="color:#667;font-size:12px">'+fmtDate(x.created_date)+(x.auto_score!=null?" · nota automática "+x.auto_score+"/10":"")+(hasFb?" · ✓ corregida por Mo":" · esperando corrección")+'</div>'
   +(x.teacher_feedback?'<p style="background:#FFF8E6;border:1px solid #0B3D6E;border-radius:10px;padding:9px;margin:8px 0"><b>Comentarios de Mo:</b> '+esc(x.teacher_feedback)+'</p>':"")
   +(x.teacher_feedback_audio?'<audio controls src="'+esc(x.teacher_feedback_audio)+'" style="width:100%"></audio>':"")
   +'</div>'}).join("");
  box.querySelector("#swm-mp-body").innerHTML=subs.length||mis.length
   ?summaryHTML(summarize(subs,mis),"Tu resumen desde que empezaste")+(fbHtml?'<h3 style="color:#0E3A6E;margin:16px 0 4px">Mis entregas y los comentarios de Mo</h3>'+fbHtml:"")
   :"<p>Todavía no enviaste tareas. Cuando envíes, aquí verás tu nota y en qué fallas.</p>";
 }catch(e){box.querySelector("#swm-mp-body").textContent="No se pudo cargar tu progreso."}
}
/* ---------- arranque según ruta ---------- */
function tick(){
 var h=location.hash||"";
 var showProgress=/#\/(tasks|tareas|progress|progreso)([/?]|$)/.test(h)&&!/#\/teacher/.test(h);
 if(!showProgress){var stale=document.getElementById("swm-mi-progreso");if(stale)stale.remove()}
 if(!/#\/(tasks|tareas)/.test(h)){var st2=document.getElementById("swm-tareas");if(st2)st2.remove()}
 var isDash=/#\/dashboard/.test(h),isTeacher=/#\/teacher/.test(h);
 if(!isDash&&!isTeacher){var st3=document.getElementById("swm-cuadrados");if(st3)st3.remove()}
 if(/#\/(tasks|tareas)/.test(h)){studentPanel();studentProgress()}
 else if(showProgress)studentProgress();
 if(isTeacher)teacherPanel();
 else if(isDash){var kpi=document.querySelector('[data-testid="teacher-kpi-notifications"]');
  var box=document.getElementById("swm-cuadrados");
  if(kpi&&!box)teacherPanel(kpi);
  else if(kpi&&box&&box.previousElementSibling!==kpi)kpi.parentNode.insertBefore(box,kpi.nextSibling);}
}
addEventListener("hashchange",function(){setTimeout(tick,600)});
setInterval(tick,2500);setTimeout(tick,800);
initFb().then(function(){if(user)cleanupExpired(true)}).catch(function(){});
})();
