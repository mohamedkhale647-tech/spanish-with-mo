/* Test de nivel adaptativo: 14 preguntas + 1 grabación = 15 puntos.
   Sube de banda con 2 aciertos seguidos; baja con 2 fallos seguidos o
   5 fallos en total. El resultado y el audio se guardan en D1 vía
   /api/placement; Mo confirma el nivel en la primera conversación. */
(function(){
"use strict";
var POOL=[
["Gramática","A1","Yo ____ de Egipto y vivo en El Cairo.",["soy","eres","es","estoy"],0],
["Gramática","A1","¿____ años tienes?",["Cuántas","Qué","Cómo","Cuántos"],3],
["Gramática","A1","Nosotros ____ en El Cairo.",["vive","vivimos","viven","vivo"],1],
["Gramática","A2","Cuando era niño, ____ mucho en el parque.",["juego","jugaré","jugué ayer","jugaba"],3],
["Gramática","A2","Todavía no ____ la tarea de hoy.",["haré","hacía","he hecho","hago ayer"],2],
["Gramática","A2","Mañana ____ a Alejandría con mi familia.",["fui ayer","voy a ir","iba ayer","he ido ayer"],1],
["Gramática","B1","Es importante que ____ temprano a la clase.",["llegues","llegaste","llegas ayer","llegarás ayer"],0],
["Gramática","B1","Si ____ más tiempo, iríamos al cine esta noche.",["tendremos","tuviéramos","tenemos ayer","tuvimos mañana"],1],
["Gramática","B1","Quiero que me ____ la verdad.",["dices ayer","digas","dirás ayer","dijiste mañana"],1],
["Vocabulario","A1","Para pagar en una tienda necesitas ____.",["una llave","dinero","una cama","un mapa"],1],
["Vocabulario","A1","El tren sale de la ____ a las ocho.",["cocina","estación","farmacia","playa"],1],
["Vocabulario","A1","Quiero un café ____ leche, por favor.",["sin","con","de ayer","para mañana"],1],
["Vocabulario","A2","Estoy cansado porque anoche dormí muy ____.",["pronto","poco","lejos","tarde en casa"],1],
["Vocabulario","A2","Si pierdes el autobús, puedes ____ el siguiente.",["perder","esperar","cerrar","romper"],1],
["Vocabulario","A2","Tengo una ____ de trabajo mañana a las diez.",["entrevista","cocina","playa","llave"],0],
["Vocabulario","B1","Aceptó el trabajo aunque el sueldo era ____.",["bajo","alto en la montaña","largo de leer","ancho"],0],
["Vocabulario","B1","Te recomiendo que ____ la reserva antes del viernes.",["confirmes","confirmas ayer","confirmaste mañana","confirmar ayer"],0],
["Vocabulario","B1","Su meta es trabajar ____ clientes en español.",["con","sin ayer","de mañana","para ayer"],0],
["Lectura","A1","Lee: «Ana trabaja de lunes a viernes. El sábado estudia español.» ¿Cuándo estudia Ana?",["El lunes","El sábado","El viernes","Todos los días"],1],
["Lectura","A1","Lee: «La clase empieza a las siete y termina a las nueve.» ¿Cuánto dura la clase?",["Una hora","Dos horas","Tres horas","Media hora"],1],
["Lectura","A1","Lee: «Omar vive con su familia en El Cairo.» ¿Con quién vive Omar?",["Solo","Con su familia","Con Ana","En Alejandría"],1],
["Lectura","A2","Lee: «Omar quería viajar en tren, pero no había billetes, así que fue en autobús.» ¿Cómo viajó Omar?",["En tren","En avión","En autobús","A pie"],2],
["Lectura","A2","Lee: «Antes vivía cerca del trabajo; ahora tardo una hora en llegar.» ¿Qué cambió?",["Su trabajo","La distancia","Su horario","Su ciudad de nacimiento"],1],
["Lectura","A2","Lee: «Ayer Sara no vino porque estaba enferma. Hoy ya está mejor.» ¿Cómo está Sara hoy?",["Enferma","Mejor","De viaje","En clase ayer"],1],
["Lectura","B1","Lee: «Aunque el curso era exigente, Sara no lo dejó porque quería trabajar con clientes en español.» ¿Por qué siguió Sara?",["Porque era fácil","Por su meta laboral","Porque no tenía trabajo","Por el horario"],1],
["Lectura","B1","Lee: «El jefe pidió que el informe estuviera listo antes de la reunión.» ¿Qué pidió el jefe?",["Cancelar la reunión","Preparar el informe antes","Llegar tarde","Cambiar de oficina"],1],
["Lectura","B1","Lee: «Si hubiera sabido la respuesta, la habría dicho.» ¿La dijo?",["Sí","No","Mañana","En la reunión"],1],
["Escucha","A1","Escucha. ¿Cuándo es la clase?",["El lunes a las seis","El martes a las siete","El jueves a las ocho","El sábado a las siete"],1,"La clase de español es el martes a las siete."],
["Escucha","A1","Escucha. ¿Qué quiere la persona?",["Un té","Un café con leche","Agua","Un zumo"],1,"Quiero un café con leche, por favor."],
["Escucha","A1","Escucha. ¿De dónde es la persona?",["De España","De Egipto","De México","De Italia"],1,"Soy de Egipto y vivo en El Cairo."],
["Escucha","A2","Escucha. ¿Por qué no fue al trabajo?",["Estaba de viaje","Estaba enfermo","No había transporte","Era domingo"],1,"Ayer no fui al trabajo porque estaba enfermo."],
["Escucha","A2","Escucha. ¿Dónde vive ahora?",["Con su familia","Solo, cerca de la universidad","En otra ciudad","En la universidad"],1,"Antes vivía con mi familia, pero ahora vivo solo cerca de la universidad."],
["Escucha","A2","Escucha. ¿Qué va a hacer mañana?",["Trabajar","Viajar a Alejandría","Estudiar en casa","Ir al médico"],1,"Mañana voy a viajar a Alejandría con mi familia."],
["Escucha","B1","Escucha. ¿Qué haría si tuviera más tiempo?",["Viajaría","Estudiaría español cada día","Trabajaría más","Dormiría todo el día"],1,"Si tuviera más tiempo, estudiaría español todos los días."],
["Escucha","B1","Escucha. ¿Qué recomienda?",["Estudiar solo gramática","Practicar cada día y hablar sin miedo","Esperar a ser perfecto","No hablar en clase"],1,"Te recomiendo que practiques un poco cada día y que no tengas miedo de hablar."],
["Escucha","B1","Escucha. ¿Qué quiere que haga su amigo?",["Que llegue tarde","Que le diga la verdad","Que no venga","Que estudie solo"],1,"Quiero que me digas la verdad, por favor."],
["Conversación","A1","Alguien te dice: «¡Hola! ¿Cómo te llamas?» Tú respondes:",["Me llamo Omar.","Tengo veinte años ayer.","Soy de mañana.","Vivo en la cocina."],0],
["Conversación","A1","En un café quieres pedir. Dices:",["Un café con leche, por favor.","Ayer café.","Café mañana en casa.","No café ayer."],0],
["Conversación","A1","Alguien te pregunta: «¿De dónde eres?» Tú respondes:",["Soy de Egipto.","Estoy de Egipto ayer.","Tengo Egipto.","Voy Egipto mañana."],0],
["Conversación","A2","Tu amigo te pregunta qué hiciste ayer. Respondes:",["Ayer trabajé y estudié español.","Mañana ayer trabajo.","Ayer voy a trabajar mañana.","Trabajo ayer mañana."],0],
["Conversación","A2","Quieres invitar a tu amigo el sábado. Dices:",["¿Quieres ir al cine el sábado?","Ayer cine sábado.","Cine tú ayer.","El sábado fui mañana."],0],
["Conversación","A2","No entiendes una palabra. Dices:",["¿Puedes repetir, por favor?","Repite ayer mañana.","No palabra cocina.","Habla mañana ayer."],0],
["Conversación","B1","Tu amigo quiere dejar el curso. Le recomiendas:",["Te recomiendo que sigas un poco cada día.","Deja ayer mañana.","No estudia nunca ayer.","Si sigues ayer, bien."],0],
["Conversación","B1","En una entrevista te preguntan tu meta. Respondes:",["Mi meta es trabajar con clientes en español.","Meta ayer trabajo.","Trabajo meta mañana ayer.","Quiero meta en la cocina."],0],
["Conversación","B1","Quieres que tu amigo llegue temprano. Dices:",["Quiero que llegues temprano.","Quiero llegas ayer.","Llega temprano ayer mañana.","Que llegaste mañana."],0]
].map(function(r){return{skill:r[0],band:r[1],q:r[2],opts:r[3],ok:r[4],audio:r[5]||null}});
var SKILLS=["Gramática","Vocabulario","Lectura","Escucha","Conversación"];
var BANDS=["A1","A2","B1"],TOTAL=14;
var params=new URLSearchParams(location.search);
var state={contact:"phone",
 chosen:["A1","A2","B1"].indexOf(params.get("nivel"))>=0?params.get("nivel"):"No sé",
 band:1,idx:0,answers:[],used:{},sel:null,cur:null,
 streakUp:0,streakDown:0,wrong:0,blob:null,mime:"",duration:0,
 rec:null,chunks:[],timer:null,started:0};
function $(id){return document.getElementById(id)}
function chips(id,fn){$(id).addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 [].forEach.call($(id).children,function(x){x.setAttribute("aria-pressed",String(x===b))});
 fn(b.dataset.v)})}
chips("contactType",function(v){state.contact=v;
 $("phoneBox").hidden=v!=="phone";$("gmailBox").hidden=v!=="gmail"});
chips("chosen",function(v){state.chosen=v});
[].forEach.call($("chosen").children,function(x){
 x.setAttribute("aria-pressed",String(x.dataset.v===state.chosen))});
function pick(){
 var skill=SKILLS[state.idx%SKILLS.length],band=BANDS[state.band];
 var pool=POOL.filter(function(q,k){return q.skill===skill&&q.band===band&&!state.used[k]});
 if(!pool.length)pool=POOL.filter(function(q,k){return q.skill===skill&&!state.used[k]});
 if(!pool.length)pool=POOL.filter(function(q,k){return !state.used[k]});
 var q=pool[Math.floor(Math.random()*pool.length)];
 state.used[POOL.indexOf(q)]=1;return q;
}
function render(){
 state.cur=pick();state.sel=null;
 $("prog").textContent=state.cur.skill+" · Pregunta "+(state.idx+1)+" de "+TOTAL+" · Nivel "+state.cur.band;
 $("fill").style.width=(state.idx/15*100)+"%";
 $("q").textContent=state.cur.q;$("opts").textContent="";$("next").disabled=true;
 $("next").textContent=state.idx===TOTAL-1?"Ir a mi grabación":"Siguiente";
 if(state.cur.audio){
  var lb=document.createElement("button");lb.type="button";lb.className="btn ghost";
  lb.textContent="Escuchar (voz temporal del navegador)";
  lb.onclick=function(){try{speechSynthesis.cancel();
   var u=new SpeechSynthesisUtterance(state.cur.audio);
   u.lang="es-ES";u.rate=.92;speechSynthesis.speak(u)}catch(e){}};
  $("opts").appendChild(lb);
 }
 state.cur.opts.forEach(function(t,k){
  var b=document.createElement("button");b.type="button";b.className="opt";
  b.setAttribute("aria-pressed","false");
  var n=document.createElement("b");n.textContent=String.fromCharCode(65+k);
  b.appendChild(n);b.appendChild(document.createTextNode(t));
  b.onclick=function(){state.sel=k;
   [].forEach.call($("opts").querySelectorAll(".opt"),function(x,j){
    x.setAttribute("aria-pressed",String(j===k))});
   $("next").disabled=false};
  $("opts").appendChild(b);
 });
}
$("start").onclick=function(){
 var name=$("name").value.trim(),
     phone=$("phone").value.replace(/[^0-9+]/g,""),
     gmail=$("gmail").value.trim();
 if(!name){$("introMsg").textContent="Escribe tu nombre para empezar.";return}
 if(state.contact==="phone"&&phone.replace(/\D/g,"").length<8){
  $("introMsg").textContent="Escribe tu teléfono o elige Gmail.";return}
 if(state.contact==="gmail"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gmail)){
  $("introMsg").textContent="Escribe tu Gmail o elige teléfono.";return}
 state.band=state.chosen==="A1"?0:state.chosen==="B1"?2:1;
 $("intro").hidden=true;$("quiz").hidden=false;render();
 window.scrollTo({top:0,behavior:"smooth"});
};
$("next").onclick=function(){
 if(state.sel===null)return;
 var correct=state.sel===state.cur.ok;
 state.answers.push({skill:state.cur.skill,band:state.cur.band,correct:correct});
 if(correct){state.streakUp++;state.streakDown=0;
  if(state.streakUp>=2&&state.band<2){state.band++;state.streakUp=0}}
 else{state.wrong++;state.streakDown++;state.streakUp=0;
  if((state.streakDown>=2||state.wrong>=5)&&state.band>0){
   state.band--;state.streakDown=0;if(state.wrong>=5)state.wrong=0}}
 state.idx++;
 if(state.idx<TOTAL){render();return}
 $("quiz").hidden=true;$("speak").hidden=false;
 var lvl=BANDS[state.band];
 $("prompt").textContent=lvl==="A1"
  ?"Preséntate: tu nombre, tu ciudad, tu trabajo o tus estudios y qué te gusta."
  :lvl==="A2"
  ?"Cuenta tu día de ayer y tus planes para mañana. Habla sin parar."
  :"Cuenta una meta importante para ti y qué quieres que pase en tu trabajo o tu vida. Da tu opinión.";
 window.scrollTo({top:0,behavior:"smooth"});
};
function fmt(s){return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
$("recBtn").onclick=async function(){
 if(state.rec&&state.rec.state==="recording"){state.rec.stop();return}
 if(!navigator.mediaDevices||!window.MediaRecorder){
  $("speakMsg").textContent="Tu navegador no permite grabar aquí. Abre el test en Chrome o Safari actualizado.";
  return}
 try{
  var stream=await navigator.mediaDevices.getUserMedia({audio:true});
  var mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"]
   .find(function(m){return MediaRecorder.isTypeSupported(m)})||"";
  state.mime=mime.split(";")[0];state.chunks=[];
  state.rec=new MediaRecorder(stream,
   mime?{mimeType:mime,audioBitsPerSecond:24000}:undefined);
  state.rec.ondataavailable=function(e){if(e.data.size)state.chunks.push(e.data)};
  state.rec.onstop=function(){
   stream.getTracks().forEach(function(t){t.stop()});
   clearInterval(state.timer);
   state.duration=Math.max(1,Math.round((Date.now()-state.started)/1000));
   state.blob=new Blob(state.chunks,{type:state.mime||"audio/webm"});
   $("preview").src=URL.createObjectURL(state.blob);$("preview").hidden=false;
   $("recBtn").textContent="Grabar otra vez";
   if(state.duration<5){
    $("speakMsg").textContent="Muy corto: graba al menos 20 segundos hablando.";
    $("send").disabled=true}
   else{
    $("speakMsg").textContent="Grabación lista ("+state.duration+" segundos). Escúchala y envíala.";
    $("send").disabled=false}
  };
  state.started=Date.now();state.rec.start();
  $("recBtn").textContent="Parar la grabación";$("send").disabled=true;
  $("speakMsg").textContent="Grabando… habla en español.";
  state.timer=setInterval(function(){
   var s=Math.floor((Date.now()-state.started)/1000);
   $("timer").textContent=fmt(s);
   if(s>=60&&state.rec.state==="recording")state.rec.stop();
  },250);
 }catch(e){
  $("speakMsg").textContent="No se abrió el micrófono. Permite el micrófono en tu navegador y pulsa Grabar otra vez.";
 }
};
function localResult(){
 var byBand={},bySkill={},score=0;
 state.answers.forEach(function(a){
  byBand[a.band]=byBand[a.band]||[0,0];bySkill[a.skill]=bySkill[a.skill]||[0,0];
  byBand[a.band][1]++;bySkill[a.skill][1]++;
  if(a.correct){score++;byBand[a.band][0]++;bySkill[a.skill][0]++}});
 var level="A1";
 BANDS.forEach(function(b){var v=byBand[b];
  if(v&&v[1]>=2&&v[0]/v[1]>=.5)level=b});
 var v=byBand[level]||[0,1],pct=v[1]?v[0]/v[1]:0;
 var sub=level+"."+(pct<.4?"1":pct<.8?"2":"3");
 var detail=SKILLS.filter(function(k){return bySkill[k]})
  .map(function(k){return k+": "+bySkill[k][0]+"/"+bySkill[k][1]}).join(" · ");
 return{level:level,sublevel:sub,score:score,detail:detail};
}
$("send").onclick=function(){
 if(!state.blob)return;
 $("send").disabled=true;
 $("speakMsg").textContent="Enviando tu resultado y tu grabación a Mo…";
 var reader=new FileReader();
 reader.onload=async function(){
  var r=localResult();
  var payload={full_name:$("name").value.trim(),chosen_level:state.chosen,
   answers:state.answers,speaking_prompt:$("prompt").textContent,
   audio_base64:String(reader.result),
   audio_mime:state.mime||state.blob.type,
   audio_duration:state.duration,website:$("website").value};
  if(state.contact==="phone")payload.phone=$("phone").value.trim();
  else payload.email=$("gmail").value.trim();
  try{
   var resp=await fetch("/api/placement",{method:"POST",
    headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
   var j=await resp.json().catch(function(){return{}});
   if(!resp.ok||j.ok===false)throw new Error(j.error||("Error "+resp.status));
   showResult(j,r);
  }catch(e){
   $("speakMsg").textContent="No se pudo enviar: "+e.message+
    " Tu grabación sigue aquí; pulsa Enviar otra vez.";
   $("send").disabled=false;
  }
 };
 reader.readAsDataURL(state.blob);
};
function showResult(j,r){
 var sub=j.sublevel||r.sublevel,
     score=j.score!=null?j.score:r.score,
     detail=j.detail||r.detail;
 $("speak").hidden=true;$("res").hidden=false;
 $("lvl").textContent=sub;
 $("why").textContent="Acertaste "+score+" de "+TOTAL+
  " preguntas adaptativas. Mo escucha tu grabación y confirma tu nivel en la primera conversación.";
 $("skills").textContent=detail+" · Conversación: grabación enviada";
 $("saveMsg").textContent=j.message||"Guardado en D1 ✓";
 $("wa").href="https://wa.me/201093486391?text="+encodeURIComponent(
  "Hola Mo, hice el test de nivel. Resultado recomendado: "+sub+
  " ("+score+"/"+TOTAL+"). "+detail+". Mi grabación ya está en el sitio.");
 try{localStorage.setItem("swm_assessment",JSON.stringify({
  level:j.level||r.level,sublevel:sub,chosen_level:state.chosen,
  score:score,total:TOTAL,detail:detail,at:new Date().toISOString()}))}catch(e){}
 window.scrollTo({top:0,behavior:"smooth"});
}
$("again").onclick=function(){location.reload()};
})();
