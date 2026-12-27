/* Test de nivel v2 adaptativo: 21 tareas en unos 12-20 minutos.
   Lectura 5 (lee en voz alta y se graba, 10 s) · Vocabulario 5 · Gramática 5 ·
   Escucha 3 (comprensión difícil) · Escucha y repite 2 (10 s) ·
   Conversación 1 grabación. Ítems originales orientados por los
   descriptores CEFR/PCIC (Cervantes), DELE y RAE; sin copiar textos.
   Sube de banda con 2 aciertos seguidos; baja con 2 fallos seguidos o
   5 fallos en total. Resultado, fluidez y audio se guardan en D1 vía
   /api/placement; Mo confirma el nivel en la primera conversación. */
(function(){
"use strict";
/* [habilidad, banda, estímulo, pregunta, opciones, correcta] */
var POOL=[
["Lectura","A1","Ana trabaja de lunes a viernes. El sábado estudia español.","¿Cuándo estudia Ana?",["El sábado","El lunes","El viernes","Todos los días"],0],
["Lectura","A1","La clase empieza a las siete y termina a las nueve.","¿Cuánto dura la clase?",["Una hora","Tres horas","Dos horas","Media hora"],2],
["Lectura","A1","Omar vive con su familia en El Cairo y trabaja en una tienda.","¿Dónde trabaja Omar?",["En una escuela","En una tienda","En un hospital","En casa"],1],
["Lectura","A1","El tren a Alejandría sale a las ocho y llega a las once.","¿A qué hora llega el tren?",["A las ocho","A las diez","A las doce","A las once"],3],
["Lectura","A1","Sara quiere un café sin leche porque no le gusta la leche.","¿Cómo quiere Sara el café?",["Con leche","Sin leche","Con azúcar","Frío"],1],
["Lectura","A2","Omar quería viajar en tren, pero no había billetes, así que fue en autobús.","¿Cómo viajó Omar?",["En tren","En autobús","En avión","A pie"],1],
["Lectura","A2","Antes vivía cerca del trabajo; ahora tardo una hora en llegar.","¿Qué cambió?",["Su horario","Su ciudad","La distancia al trabajo","Su jefe"],2],
["Lectura","A2","Ayer Sara no vino porque estaba enferma. Hoy ya está mejor y viene a clase.","¿Cómo está Sara hoy?",["Enferma","De viaje","Mejor","En casa"],2],
["Lectura","A2","Aunque llovía mucho, salimos a caminar con paraguas.","¿Qué hicieron?",["Se quedaron en casa","Salieron a caminar","Cancelaron todo","Durmieron"],1],
["Lectura","A2","He perdido las llaves dos veces esta semana; voy a hacer una copia.","¿Qué va a hacer?",["Cambiar de casa","Hacer una copia de las llaves","Buscar un hotel","Vender la casa"],1],
["Lectura","B1","Aunque el curso era exigente, Sara no lo dejó porque quería trabajar con clientes en español.","¿Por qué siguió Sara?",["Porque era fácil","Por el horario","Por su meta laboral","Porque no tenía trabajo"],2],
["Lectura","B1","El jefe pidió que el informe estuviera listo antes de la reunión.","¿Qué pidió el jefe?",["Cancelar la reunión","Preparar el informe antes","Llegar tarde","Cambiar de oficina"],1],
["Lectura","B1","Si hubiera sabido la respuesta, la habría dicho en la entrevista.","¿Dijo la respuesta?",["Sí","Mañana","No","En la reunión"],2],
["Lectura","B1","A pesar de que el sueldo era bajo, aceptó el trabajo porque le permitía practicar español a diario.","¿Por qué aceptó?",["Por el sueldo","Para practicar español","Por la oficina","Por las vacaciones"],1],
["Lectura","B1","Te recomiendo que confirmes la reserva antes del viernes; después no habrá plazas.","¿Qué pasa si espera?",["Habrá más plazas","Bajará el precio","No habrá plazas","Cambiará el hotel"],2],
["Vocabulario","A1","Sinónimo de «grande»:",["pequeño","enorme","corto","bajo"],1],
["Vocabulario","A1","Antónimo de «rápido»:",["lento","fácil","nuevo","cerca"],0],
["Vocabulario","A1","Para pagar en una tienda necesitas ____.",["una llave","una cama","dinero","un mapa"],2],
["Vocabulario","A1","El tren sale de la ____ a las ocho.",["cocina","estación","farmacia","playa"],1],
["Vocabulario","A1","«Cansado» significa que quieres ____.",["comer","descansar","comprar","viajar"],1],
["Vocabulario","A2","Sinónimo de «empezar»:",["terminar","comenzar","olvidar","perder"],1],
["Vocabulario","A2","Antónimo de «difícil»:",["fácil","caro","largo","tarde"],0],
["Vocabulario","A2","Tengo una ____ de trabajo mañana a las diez.",["cocina","playa","entrevista","llave"],2],
["Vocabulario","A2","Estoy cansado porque anoche dormí muy ____.",["pronto","lejos","tarde en casa","poco"],3],
["Vocabulario","A2","Si pierdes el autobús, puedes ____ el siguiente.",["perder","esperar","cerrar","romper"],1],
["Vocabulario","B1","Sinónimo de «meta»:",["objetivo","problema","costumbre","error"],0],
["Vocabulario","B1","Antónimo de «aceptar»:",["recibir","rechazar","ofrecer","pedir"],1],
["Vocabulario","B1","Aceptó el trabajo aunque el sueldo era ____.",["alto","ancho","bajo","largo"],2],
["Vocabulario","B1","«A pesar de» significa casi lo mismo que:",["gracias a","aunque","porque","para que"],1],
["Vocabulario","B1","Su meta es trabajar ____ clientes en español.",["sin","de","para","con"],3],
["Gramática","A1","¿Cuál frase es correcta?",["Yo soy de Egipto.","Yo es de Egipto.","Yo estoy Egipto.","Yo eres de Egipto."],0],
["Gramática","A1","¿Cuál frase NO es correcta?",["Nosotros vivimos en El Cairo.","Ella trabaja aquí.","Ellos vive en Alejandría.","Tú estudias español."],2],
["Gramática","A1","¿____ años tienes?",["Cuántas","Qué","Cómo","Cuántos"],3],
["Gramática","A1","¿Cuál frase es correcta?",["Hay dos libros en la mesa.","Hay dos libro en la mesa.","Es dos libros en la mesa.","Están dos libros es la mesa."],0],
["Gramática","A1","Mañana ____ a la universidad a las ocho.",["fui","voy","iba ayer","he ido ayer"],1],
["Gramática","A2","¿Cuál frase es correcta?",["Cuando era niño, jugaba mucho.","Cuando era niño, juego mucho ayer.","Cuando era niño, jugaré ayer.","Cuando era niño, jugué mañana."],0],
["Gramática","A2","¿Cuál frase NO es correcta?",["Todavía no he hecho la tarea.","Ayer fui al mercado.","Mañana voy a viajar.","Anoche duermo muy poco ayer."],3],
["Gramática","A2","Mañana ____ a Alejandría con mi familia.",["fui ayer","iba ayer","voy a ir","he ido ayer"],2],
["Gramática","A2","Antes mi barrio ____ más tranquilo que ahora.",["es mañana","era","será ayer","fue mañana"],1],
["Gramática","A2","¿Cuál frase es correcta?",["Me gusta los libros.","Me gustan los libros.","Me gusto los libros.","Me gustas los libros."],1],
["Gramática","B1","¿Cuál frase es correcta?",["Quiero que llegues temprano.","Quiero que llegas temprano.","Quiero llegues ayer.","Quiero que llegarás ayer."],0],
["Gramática","B1","¿Cuál frase NO es correcta?",["Te recomiendo que practiques cada día.","Es importante que estudies.","Busco un trabajo que me gusta ayer mañana.","Si tuviera tiempo, viajaría."],2],
["Gramática","B1","Si ____ más tiempo, iríamos al cine esta noche.",["tendremos","tuviéramos","tenemos ayer","tuvimos mañana"],1],
["Gramática","B1","Es importante que ____ temprano a la clase.",["llegaste","llegas ayer","llegarás ayer","llegues"],3],
["Gramática","B1","¿Cuál frase es correcta?",["Aunque llueva, saldré.","Aunque llueve mañana ayer, saldré.","Aunque llover ayer, saldré.","Aunque llovía mañana, saldré ayer."],0],
["Escucha","A1","La clase de español es el martes a las siete, pero esta semana es el jueves a las ocho.","¿Cuándo es la clase esta semana?",["El martes a las siete","El jueves a las ocho","El sábado a las siete","El lunes a las seis"],1],
["Escucha","A1","Quiero un café con leche, pero sin azúcar, por favor.","¿Qué quiere la persona?",["Un té con azúcar","Un café solo","Un café con leche sin azúcar","Agua"],2],
["Escucha","A1","Soy de Egipto, vivo en El Cairo y trabajo en una tienda cerca de mi casa.","¿Dónde trabaja?",["En una escuela","En una tienda","En un hospital","En casa"],1],
["Escucha","A2","Ayer no fui al trabajo porque estaba enfermo, pero hoy ya estoy mejor y voy a ir.","¿Cómo está hoy?",["Enfermo","De viaje","Mejor","En casa"],2],
["Escucha","A2","Antes vivía con mi familia, pero ahora vivo solo cerca de la universidad porque tardo menos.","¿Por qué vive solo ahora?",["Porque no le gusta su familia","Para tardar menos","Porque trabaja lejos","Porque estudia en casa"],1],
["Escucha","A2","Mañana iba a viajar a Alejandría, pero al final voy a quedarme en casa para estudiar.","¿Qué va a hacer mañana?",["Viajar","Trabajar","Quedarse en casa","Ir al médico"],2],
["Escucha","B1","Si tuviera más tiempo, estudiaría español todos los días, aunque ahora solo puedo practicar los fines de semana.","¿Cuándo practica ahora?",["Todos los días","Los fines de semana","Nunca","Por las mañanas"],1],
["Escucha","B1","Te recomiendo que practiques un poco cada día y que no tengas miedo de hablar, aunque cometas errores.","¿Qué recomienda?",["Esperar a ser perfecto","Practicar a diario sin miedo","Estudiar solo gramática","No hablar en clase"],1],
["Escucha","B1","Quiero que me digas la verdad, aunque sea difícil, porque necesito decidir hoy.","¿Por qué quiere la verdad?",["Para decidir hoy","Para viajar","Para estudiar","Para dormir"],0],
["Repite","A1","Me llamo Omar y soy de Egipto.","Repite la frase que escuchaste.",[],0],
["Repite","A1","La clase empieza a las siete.","Repite la frase que escuchaste.",[],0],
["Repite","A1","Quiero un café con leche, por favor.","Repite la frase que escuchaste.",[],0],
["Repite","A2","Ayer trabajé mucho y hoy estoy cansado.","Repite la frase que escuchaste.",[],0],
["Repite","A2","Mañana voy a viajar con mi familia.","Repite la frase que escuchaste.",[],0],
["Repite","A2","Antes vivía cerca del trabajo.","Repite la frase que escuchaste.",[],0],
["Repite","B1","Te recomiendo que practiques cada día.","Repite la frase que escuchaste.",[],0],
["Repite","B1","Quiero que me digas la verdad.","Repite la frase que escuchaste.",[],0],
["Repite","B1","Si tuviera tiempo, estudiaría más.","Repite la frase que escuchaste.",[],0]
].map(function(r){return{skill:r[0],band:r[1],stim:r[2],q:r[3],opts:r[4],ok:r[5]}});
var PLAN=[["Lectura",5,10,20],["Vocabulario",5,0,30],["Gramática",5,0,30],
 ["Escucha",3,0,45],["Repite",2,0,10]];
var TOTAL=21,SCORED=20;
var BANDS=["A1","A2","B1"];
var P=window.SWMPlugins||null;
var params=new URLSearchParams(location.search);
var state={contact:"phone",
 chosen:BANDS.indexOf(params.get("nivel"))>=0?params.get("nivel"):"No sé",
 band:1,sec:0,inSec:0,idx:0,answers:[],used:{},sel:null,cur:null,
 streakUp:0,streakDown:0,wrong:0,blob:null,mime:"",duration:0,
 rec:null,engine:null,taskTimer:null,phase:"answer",
 repeatText:"",readings:[],curReading:null,readRec:null,readSR:null};
function $(id){return document.getElementById(id)}
function chips(id,fn){
 var box=$(id);if(!box)return;
 function choose(b){
  [].forEach.call(box.querySelectorAll("button"),function(x){
   var on=x===b;x.setAttribute("aria-pressed",String(on));
   x.classList.toggle("sel",on)});
  fn(b.dataset.v);
  var msg=$("introMsg");if(msg)msg.textContent="";
 }
 [].forEach.call(box.querySelectorAll("button"),function(b){
  b.addEventListener("click",function(e){e.preventDefault();choose(b)});
  b.addEventListener("touchend",function(e){e.preventDefault();choose(b)},{passive:false});
 });
}
chips("contactType",function(v){state.contact=v;
 $("phoneBox").hidden=v!=="phone";$("gmailBox").hidden=v!=="gmail"});
chips("chosen",function(v){state.chosen=v});
[].forEach.call($("chosen").children,function(x){
 var on=x.dataset.v===state.chosen;
 x.setAttribute("aria-pressed",String(on));x.classList.toggle("sel",on)});
[].forEach.call($("contactType").children,function(x){
 var on=x.dataset.v===state.contact;
 x.setAttribute("aria-pressed",String(on));x.classList.toggle("sel",on)});
function pick(skill){
 if(P&&state.engine)return state.engine.pick(POOL,skill,state.used);
 var band=BANDS[state.band];
 var pool=POOL.filter(function(q,k){return q.skill===skill&&q.band===band&&!state.used[k]});
 if(!pool.length)pool=POOL.filter(function(q,k){return q.skill===skill&&!state.used[k]});
 var q=pool[Math.floor(Math.random()*pool.length)];
 state.used[POOL.indexOf(q)]=1;return q;
}
function speak(text){try{speechSynthesis.cancel();
 var u=new SpeechSynthesisUtterance(text);u.lang="es-ES";u.rate=.92;
 speechSynthesis.speak(u)}catch(e){}}
function setTimer(sec,label,done){
 stopTimer();
 if(P){state.taskTimer=P.get("timer").create({seconds:sec,
  onTick:function(left){$("taskTimer").textContent=label+" · "+left+" s"},
  onDone:done});state.taskTimer.start();return}
 var left=sec;$("taskTimer").textContent=label+" · "+left+" s";
 state.taskTimer=setInterval(function(){left--;
  $("taskTimer").textContent=label+" · "+Math.max(0,left)+" s";
  if(left<=0){clearInterval(state.taskTimer);done()}},1000);
}
function stopTimer(){
 if(state.taskTimer&&state.taskTimer.stop)state.taskTimer.stop();
 else clearInterval(state.taskTimer);
}
function render(){
 var plan=PLAN[state.sec],skill=plan[0];
 state.cur=pick(skill);state.sel=null;state.repeatText="";
 $("prog").textContent=skill+" · Tarea "+(state.idx+1)+" de "+TOTAL+
  " · Nivel "+state.cur.band;
 $("fill").style.width=(state.idx/TOTAL*100)+"%";
 $("stim").hidden=true;$("opts").textContent="";$("next").disabled=true;
 $("next").textContent=state.idx===SCORED-1?"Ir a mi grabación":"Siguiente";
 if(skill==="Lectura"){
  state.phase="read";state.curReading=null;
  $("q").textContent="Lee esta frase en voz alta y grábala:";
  $("stim").textContent=state.cur.stim;$("stim").hidden=false;
  showReading(plan);
 }else if(skill==="Escucha"||skill==="Repite"){
  state.phase="listen";
  $("q").textContent=skill==="Repite"
   ?"Escucha y repite la frase en voz alta.":"Escucha el audio y responde.";
  var lb=document.createElement("button");lb.type="button";lb.className="btn ghost";
  lb.textContent="Escuchar (voz temporal del navegador)";
  lb.onclick=function(){speak(state.cur.stim)};
  $("opts").appendChild(lb);speak(state.cur.stim);
  if(skill==="Repite")showRepeat(plan);else showQuestion(plan,true);
 }else{
  $("q").textContent=state.cur.q;showOptions(plan);
 }
 window.scrollTo({top:0,behavior:"smooth"});
}

function showReading(plan){
 var box=document.createElement("div");box.className="readbox";
 var help=document.createElement("p");help.className="note";
 help.textContent="Pulsa Grabar mi lectura, lee la frase en voz alta y para. "+
  "Si terminas rápido, pulsa Ya leí y sigues sin esperar. Tu grabación "+
  "llega a Mo con tu resultado.";
 var status=document.createElement("p");status.className="readstatus";
 status.setAttribute("role","status");
 status.textContent="Sin grabar todavía.";
 var row=document.createElement("div");row.className="readrow";
 var recBtn=document.createElement("button");recBtn.type="button";
 recBtn.className="btn";recBtn.textContent="Grabar mi lectura";
 var doneBtn=document.createElement("button");doneBtn.type="button";
 doneBtn.className="btn ghost";doneBtn.textContent="Ya leí · Siguiente";
 doneBtn.disabled=true;
 var skipBtn=document.createElement("button");skipBtn.type="button";
 skipBtn.className="btn ghost";skipBtn.textContent="Saltar grabación";
 var preview=document.createElement("audio");preview.controls=true;
 preview.hidden=true;
 row.appendChild(recBtn);row.appendChild(doneBtn);row.appendChild(skipBtn);
 box.appendChild(help);box.appendChild(status);box.appendChild(preview);
 box.appendChild(row);$("opts").appendChild(box);
 function finishReading(){
  stopTimer();
  if(state.readSR){try{state.readSR.stop()}catch(e){}state.readSR=null}
  showQuestion(plan);
 }
 doneBtn.onclick=finishReading;
 skipBtn.onclick=function(){
  state.curReading={task:state.idx+1,band:state.cur.band,
   stimulus:state.cur.stim,skipped:true,transcript:"",match:null};
  finishReading();
 };
 function startCountdown(){
  setTimer(plan[2],"Leyendo",function(){
   if(state.readRec&&state.readRec.recording()){
    state.readRec.stop();
    status.textContent="Tiempo terminado. Escucha tu lectura y pulsa Ya leí.";
   }else if(state.curReading&&state.curReading.blob){
    status.textContent="Lectura grabada. Escúchala o pulsa Ya leí.";
   }else{
    state.curReading={task:state.idx+1,band:state.cur.band,
     stimulus:state.cur.stim,skipped:true,transcript:"",match:null};
    showQuestion(plan);
   }
  });
 }
 startCountdown();
 recBtn.onclick=function(){
  if(state.readRec&&state.readRec.recording()){state.readRec.stop();return}
  if(!P||!P.get("recorder").supported()){
   status.textContent="Tu navegador no permite grabar aquí. Abre el test "+
    "en Chrome o Safari actualizado, o pulsa Saltar grabación.";
   return}
  var transcript="";
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){try{
   var sr=new SR();sr.lang="es-ES";sr.interimResults=true;sr.continuous=true;
   sr.onresult=function(e){
    transcript=[].map.call(e.results,function(r){return r[0].transcript}).join(" ");
   };
   sr.onerror=function(){};
   sr.start();state.readSR=sr;
  }catch(e){state.readSR=null}}
  state.readRec=P.get("recorder").create({maxSeconds:15,
   onStart:function(){
    recBtn.textContent="Parar la grabación";doneBtn.disabled=true;
    skipBtn.disabled=true;preview.hidden=true;
    status.textContent="Grabando tu lectura… lee la frase en voz alta.";
    startCountdown();
   },
   onTick:function(sec){
    status.textContent="Grabando tu lectura… "+sec+" s. Lee la frase en voz alta.";
   },
   onStop:function(r){
    if(state.readSR){try{state.readSR.stop()}catch(e){}state.readSR=null}
    stopTimer();$("taskTimer").textContent="Lectura grabada";
    var match=transcript&&P?P.get("recorder").wordMatch(state.cur.stim,transcript):null;
    state.curReading={task:state.idx+1,band:state.cur.band,
     stimulus:state.cur.stim,blob:r.blob,mime:r.mime,duration:r.duration,
     transcript:transcript,match:match,skipped:false};
    preview.src=URL.createObjectURL(r.blob);preview.hidden=false;
    recBtn.textContent="Grabar otra vez";skipBtn.disabled=false;
    doneBtn.disabled=false;
    status.textContent=match===null
     ?"Lectura grabada ("+r.duration+" s). Escúchala: si está bien, pulsa Ya leí."
     :"Lectura grabada ("+r.duration+" s). Se entendió el "+
      Math.round(match*100)+"% de las palabras. Escúchala y pulsa Ya leí.";
   }});
  state.readRec.start().catch(function(){
   if(state.readSR){try{state.readSR.stop()}catch(e){}state.readSR=null}
   status.textContent="No se abrió el micrófono. Permite el micrófono en "+
    "tu navegador y pulsa Grabar mi lectura otra vez, o pulsa Saltar grabación.";
  });
 };
}
function showQuestion(plan,keepAudio){
 state.phase="answer";$("stim").hidden=true;
 $("q").textContent=state.cur.q;
 if(!keepAudio)$("opts").textContent="";
 showOptions(plan);
}
function showOptions(plan){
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
 setTimer(plan[3],"Tiempo para responder",function(){advance()});
}
function norm(s){return s.toLowerCase().normalize("NFD")
 .replace(/[\u0300-\u036f]/g,"").replace(/[^a-zñ ]/g," ").split(/\s+/)
 .filter(Boolean)}
function showRepeat(plan){
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 var note=document.createElement("p");note.className="note";
 if(SR){
  note.textContent="Pulsa Repetir y di la frase en 10 segundos.";
  var rb=document.createElement("button");rb.type="button";rb.className="btn";
  rb.textContent="Repetir ahora";
  rb.onclick=function(){
   var r=new SR();r.lang="es-ES";r.interimResults=false;
   rb.disabled=true;note.textContent="Escuchando… repite la frase.";
   setTimer(10,"Repite",function(){try{r.stop()}catch(e){}advance()});
   r.onresult=function(e){state.repeatText=e.results[0][0].transcript||"";
    stopTimer();advance()};
   r.onerror=function(){stopTimer();
    note.textContent="No se oyó bien. Elige la frase que escuchaste:";
    repeatFallback(plan)};
   try{r.start()}catch(e){repeatFallback(plan)}
  };
  $("opts").appendChild(note);$("opts").appendChild(rb);
  $("taskTimer").textContent="Repite · 10 s";
 }else{
  note.textContent="Tu navegador no reconoce voz aquí: elige la frase exacta que escuchaste.";
  $("opts").appendChild(note);repeatFallback(plan);
 }
}
function repeatFallback(plan){
 var variants=[state.cur.stim,
  state.cur.stim.replace(/hoy|mañana|ayer/,"ayer"),
  state.cur.stim.replace(/\.$/," mañana.")];
 if(variants[1]===variants[0])variants[1]=state.cur.stim.replace(/\.$/," hoy.");
 state.cur.opts=variants;state.cur.ok=0;showOptions(plan);
}
function scoreCurrent(){
 if(state.cur.skill==="Repite"&&state.repeatText){
  if(P)return P.get("recorder").wordMatch(state.cur.stim,state.repeatText)>=0.6;
  var want=norm(state.cur.stim),got=norm(state.repeatText);
  var hit=want.filter(function(w){return got.indexOf(w)>=0}).length;
  return hit/Math.max(1,want.length)>=0.6;
 }
 return state.sel!==null&&state.sel===state.cur.ok;
}
function advance(){
 stopTimer();
 var correct=scoreCurrent();
 state.answers.push({task:state.idx+1,
  skill:state.cur.skill==="Repite"?"Conversación":state.cur.skill,
  band:state.cur.band,correct:correct,points:correct?1:0,
  question:state.cur.q||"",stimulus:state.cur.stim||"",
  selected:state.repeatText||(state.sel===null?"Sin respuesta":state.cur.opts[state.sel]),
  correct_answer:state.cur.skill==="Repite"?state.cur.stim:state.cur.opts[state.cur.ok],
  repeat:state.repeatText||undefined,
  reading_recorded:state.cur.skill==="Lectura"&&!!(state.curReading&&state.curReading.blob),
  reading_skipped:state.cur.skill==="Lectura"&&!!(state.curReading&&state.curReading.skipped),
  reading_duration:state.curReading?state.curReading.duration||0:0,
  reading_transcript:state.curReading?state.curReading.transcript||"":"",
  reading_match:state.curReading?state.curReading.match:null});
 if(state.cur.skill==="Lectura"&&state.curReading&&state.curReading.blob)
  state.readings.push(state.curReading);
 state.curReading=null;
 if(P&&state.engine){state.band=state.engine.answer(correct)}
 else if(correct){state.streakUp++;state.streakDown=0;
  if(state.streakUp>=2&&state.band<2){state.band++;state.streakUp=0}}
 else{state.wrong++;state.streakDown++;state.streakUp=0;
  if((state.streakDown>=2||state.wrong>=5)&&state.band>0){
   state.band--;state.streakDown=0;if(state.wrong>=5)state.wrong=0}}
 state.idx++;state.inSec++;
 if(state.inSec>=PLAN[state.sec][1]){state.sec++;state.inSec=0}
 if(state.idx<SCORED){render();return}
 $("quiz").hidden=true;$("speak").hidden=false;
 var lvl=BANDS[state.band];
 $("prompt").textContent=lvl==="A1"
  ?"Preséntate: tu nombre, tu ciudad, tu trabajo o tus estudios y qué te gusta."
  :lvl==="A2"
  ?"Cuenta tu día de ayer y tus planes para mañana. Habla sin parar."
  :"Cuenta una meta importante para ti y qué quieres que pase en tu trabajo o tu vida. Da tu opinión.";
 window.scrollTo({top:0,behavior:"smooth"});
}
function fieldError(id,msg){var el=$(id);["name","phone","gmail"].forEach(function(x){
  $(x).removeAttribute("aria-invalid")});el.setAttribute("aria-invalid","true");
 $("introMsg").textContent=msg;el.focus();el.select&&el.select()}
function validName(v){return v.length>=3&&v.length<=80&&
 /^[\p{L}][\p{L} .'-]*$/u.test(v)&&(v.match(/\p{L}/gu)||[]).length>=3}
function normalizePhone(v){var x=v.trim().replace(/[\s().-]/g,"");
 if(/^01[0125]\d{8}$/.test(x))return "+20"+x.slice(1);
 if(/^\+201[0125]\d{8}$/.test(x))return x;
 if(/^00201[0125]\d{8}$/.test(x))return "+"+x.slice(2);
 if(/^\+[1-9]\d{7,14}$/.test(x))return x;
 return ""}
function validGmail(v){return /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]{4,62}[A-Za-z0-9])?@(?:gmail|googlemail)\.com$/i.test(v)&&
 !v.includes("..")}
["name","phone","gmail"].forEach(function(id){$(id).addEventListener("input",function(){
 this.removeAttribute("aria-invalid");$("introMsg").textContent=""})});
$("start").onclick=function(){
 var name=$("name").value.trim().replace(/\s+/g," "),
     phone=normalizePhone($("phone").value),
     gmail=$("gmail").value.trim().toLowerCase();
 if(!validName(name)){fieldError("name",
  "Error: escribe tu nombre real con letras (mínimo 3 letras).");return}
 if(state.contact==="phone"&&!phone){fieldError("phone",
  "Error: teléfono no válido. Escribe un móvil egipcio correcto, por ejemplo 01012345678, o un número internacional con + y código de país.");return}
 if(state.contact==="gmail"&&!validGmail(gmail)){fieldError("gmail",
  "Error: Gmail no válido. Debe terminar en @gmail.com; revisa cada letra o elige teléfono.");return}
 $("name").value=name;
 if(state.contact==="phone")$("phone").value=phone;else $("gmail").value=gmail;
 if(!state.chosen){$("introMsg").textContent=
  "Elige tu nivel: A1, A2, B1 o No sé.";return}
 state.band=state.chosen==="A1"?0:state.chosen==="B1"?2:1;
 if(P)state.engine=P.get("adaptive").create(BANDS,state.band);
 $("intro").hidden=true;$("quiz").hidden=false;render();
};
$("next").onclick=function(){if(state.sel!==null)advance()};
function fmt(s){return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
$("recBtn").onclick=function(){
 if(state.rec&&state.rec.recording()){state.rec.stop();return}
 if(!P||!P.get("recorder").supported()){
  $("speakMsg").textContent="Tu navegador no permite grabar aquí. Abre el test en Chrome o Safari actualizado.";
  return}
 state.rec=P.get("recorder").create({maxSeconds:60,
  onStart:function(){$("recBtn").textContent="Parar la grabación";
   $("send").disabled=true;
   $("speakMsg").textContent="Grabando… habla en español. Máximo 60 segundos."},
  onTick:function(sec){$("timer").textContent=fmt(sec)+" / 1:00"},
  onStop:function(r){state.duration=r.duration;state.blob=r.blob;
   state.mime=r.mime;
   $("preview").src=URL.createObjectURL(state.blob);$("preview").hidden=false;
   $("recBtn").textContent="Grabar otra vez";
   if(state.duration<5){
    $("speakMsg").textContent="Muy corto: graba al menos 20 segundos hablando.";
    $("send").disabled=true}
   else{
    $("speakMsg").textContent="Grabación lista ("+state.duration+" segundos). Escúchala y envíala.";
    $("send").disabled=false}}});
 state.rec.start().catch(function(){
  $("speakMsg").textContent="No se abrió el micrófono. Permite el micrófono en tu navegador y pulsa Grabar otra vez."});
};
var SKILLS=["Lectura","Vocabulario","Gramática","Escucha","Conversación"];
function localResult(){
 if(P)return P.get("adaptive").result(state.answers,BANDS,SKILLS);
 return{level:"A1",sublevel:"A1.1",score:0,detail:"",bySkill:{},weak:[],
  position:"al principio del nivel"};
}
function blobToDataUrl(blob){
 return new Promise(function(resolve,reject){
  var fr=new FileReader();
  fr.onload=function(){resolve(String(fr.result))};
  fr.onerror=reject;fr.readAsDataURL(blob);
 });
}
$("send").onclick=async function(){
 if(!state.blob)return;
 $("send").disabled=true;
 $("speakMsg").textContent="Enviando tu resultado y tus grabaciones a Mo…";
 try{
  var r=localResult();
  var readings=[];
  for(var i=0;i<state.readings.length;i++){
   var rd=state.readings[i];
   readings.push({task:rd.task,band:rd.band,stimulus:rd.stimulus,
    audio_base64:await blobToDataUrl(rd.blob),
    audio_mime:rd.mime||rd.blob.type,audio_duration:rd.duration,
    transcript:rd.transcript||"",match:rd.match});
  }
  var payload={full_name:$("name").value.trim(),chosen_level:state.chosen,
   answers:state.answers,speaking_prompt:$("prompt").textContent,
   audio_base64:await blobToDataUrl(state.blob),
   audio_mime:state.mime||state.blob.type,
   audio_duration:state.duration,readings:readings,
   website:$("website").value};
  if(state.contact==="phone")payload.phone=normalizePhone($("phone").value);
  else payload.email=$("gmail").value.trim().toLowerCase();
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
 }catch(e){
  $("speakMsg").textContent="No se pudo preparar tu grabación: "+e.message+
   " Pulsa Enviar otra vez.";
  $("send").disabled=false;
 }
};
function showResult(j,r){
 var sub=j.sublevel||r.sublevel,
     score=j.score!=null?j.score:r.score,
     detail=j.detail||r.detail;
 $("speak").hidden=true;$("res").hidden=false;
 $("lvl").textContent=sub;
 $("why").textContent="Estás "+(j.position||r.position)+" ("+sub+"). Acertaste "+
  score+" de "+SCORED+" tareas adaptativas con temporizador. Mo escucha tu "+
  "grabación y confirma tu nivel en la primera conversación.";
 var flu=j.fluency;
 $("fluency").textContent=flu?
  "Fluidez al hablar: "+flu.label+" · "+flu.wpm+" palabras por minuto · "+
  flu.words+" palabras en "+state.duration+" segundos.":
  "Fluidez al hablar: Mo la confirma escuchando tu grabación de "+
  state.duration+" segundos.";
 if(P)P.get("dashboard").skillBars($("skillBars"),SKILLS,r.bySkill);
 $("weak").textContent=r.weak.length?
  "A reforzar primero: "+r.weak.join(", ")+".":
  "Sin puntos débiles claros en este test: a seguir hablando.";
 $("skills").textContent=detail+" · Conversación: grabación enviada";
 $("saveMsg").textContent=j.message||"Guardado en D1 ✓";
 $("wa").href="https://wa.me/201093486391?text="+encodeURIComponent(
  "Hola Mo, hice el test de nivel. Resultado recomendado: "+sub+
  " ("+score+"/"+SCORED+"). "+detail+". Mi grabación ya está en el sitio.");
 try{localStorage.setItem("swm_assessment",JSON.stringify({
  level:j.level||r.level,sublevel:sub,chosen_level:state.chosen,
  score:score,total:SCORED,detail:detail,at:new Date().toISOString()}))}catch(e){}
 window.scrollTo({top:0,behavior:"smooth"});
}
$("again").onclick=function(){location.reload()};
})();
