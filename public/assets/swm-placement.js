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
/* swm-placement-recorder-visible-20261229: la toma vacía va a onError
   (plugins) y la anterior sigue aquí; la vista previa revoca su URL.
   swm-placement-send-visible-20261229: el envío tiene timeout y no
   afirma enviado/no enviado sin prueba; sin error crudo en inglés;
   resultado y fluidez validados antes de mostrarse.
   swm-placement-core-shape-visible-20261229: contacto/nivel elegidos,
   avance por tarea, transcripciones, respuestas, audio y respuesta del
   servidor se validan por forma; una respuesta incompleta no se pinta
   como resultado guardado ni inventa nivel, nota o fluidez. */
function setPreview(el,blob){
 if(el._swmUrl)URL.revokeObjectURL(el._swmUrl);
 el._swmUrl=URL.createObjectURL(blob);el.src=el._swmUrl;el.hidden=false;
}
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
 repeatText:"",readings:[],curReading:null,readRec:null,readSR:null,
 listenOk:true,speakSeq:0,timerLeft:0,timerLabel:"",timerDone:null,
 timerPaused:false,advancing:false,fullName:"",contactValue:""};
function isObjP(v){return !!v&&typeof v==="object"&&!Array.isArray(v)}
function txtP(v,max){
 if(typeof v!=="string")return "";
 var s=v.trim().replace(/\s+/g," ");
 return s&&s.length<=(max||240)?s:"";
}
function intP(v,min,max){
 return typeof v==="number"&&Number.isInteger(v)&&v>=min&&v<=max?v:null;
}
function levelP(v){return BANDS.indexOf(v)>=0?v:""}
function sublevelP(v){
 return typeof v==="string"&&/^(A1|A2|B1)\.[123]$/.test(v)?v:"";
}
function weakP(v){
 var skills=["Lectura","Vocabulario","Gramática","Escucha","Conversación"];
 if(!Array.isArray(v))return null;
 var out=[];
 v.forEach(function(x){if(skills.indexOf(x)>=0&&out.indexOf(x)<0)out.push(x)});
 return out;
}
function bySkillP(v){
 var skills=["Lectura","Vocabulario","Gramática","Escucha","Conversación"],out={};
 if(!isObjP(v))return out;
 skills.forEach(function(k){
  var row=v[k];
  if(Array.isArray(row)&&row.length===2){
   var total=intP(row[1],0,SCORED),correct=intP(row[0],0,SCORED);
   if(total!==null&&correct!==null&&correct<=total)out[k]=[correct,total];
  }
 });
 return out;
}
function fluencyP(v){
 if(!isObjP(v))return null;
 var labels=["en construcción","en desarrollo","fluida para tu nivel",
  "muy fluida"],label=txtP(v.label,40),wpm=intP(v.wpm,0,400),
  words=intP(v.words,1,1000),duration=intP(state.duration,20,60);
 if(labels.indexOf(label)<0||wpm===null||words===null||duration===null)
  return null;
 var expected=Math.round(words/duration*60);
 if(Math.abs(wpm-expected)>Math.max(15,expected*.35))return null;
 return{label:label,wpm:wpm,words:words};
}
function resultP(j,r){
 if(!isObjP(j)||j.ok!==true||intP(j.id,1,1000000000)===null||
  j.total!==SCORED)return null;
 var level=levelP(j.level),sub=sublevelP(j.sublevel),
  score=intP(j.score,0,SCORED);
 if(!level||!sub||sub.indexOf(level+".")!==0||score===null)return null;
 var positions=["al principio del nivel","en la mitad del nivel",
  "al final del nivel"],position=positions.indexOf(j.position)>=0
  ?j.position:sub.slice(-1)==="1"?positions[0]
  :sub.slice(-1)==="2"?positions[1]:positions[2];
 var detail=txtP(j.detail,500);
 if(!detail||/\b(D1|binding|Firebase|Firestore|token|Workers|settings_|tabla|interno|undefined|null)\b/i.test(detail))
  detail=txtP(r&&r.detail,500);
 var weak=weakP(j.weak);
 if(weak===null)weak=weakP(r&&r.weak)||[];
 return{level:level,sublevel:sub,score:score,total:SCORED,detail:detail,
  position:position,weak:weak,bySkill:bySkillP(r&&r.bySkill),
  fluency:fluencyP(j.fluency),message:txtP(j.message,180)};
}
function transcriptP(results){
 if(!results||typeof results.length!=="number")return "";
 var parts=[];
 for(var i=0;i<Math.min(results.length,20);i++){
  var alt=results[i]&&results[i][0],
   text=alt?txtP(alt.transcript,500):"";
  if(text)parts.push(text);
 }
 return txtP(parts.join(" "),500);
}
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
 });
}
chips("contactType",function(v){
 if(v!=="phone"&&v!=="gmail")return;
 state.contact=v;
 $("phoneBox").hidden=v!=="phone";$("gmailBox").hidden=v!=="gmail"});
chips("chosen",function(v){
 if(BANDS.indexOf(v)<0&&v!=="No sé")return;
 state.chosen=v});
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
/* swm-placement-audio-visible-20261229: la voz temporal nunca falla en
   silencio; si no suena, se dice, el temporizador se pausa y el alumno
   puede reintentarlo en vez de responder a ciegas y perder el punto. */
function speakFail(status){
 state.listenOk=false;
 if(status&&status.isConnected){
  status.setAttribute("role","alert");
  status.textContent="No se pudo reproducir la voz temporal en este "+
   "navegador. Sube el volumen y pulsa «Escuchar otra vez»; si sigue sin "+
   "oírse, abre el test en Chrome o Safari actualizado. El tiempo está "+
   "en pausa: no respondas a ciegas.";
 }
 pauseTimer();
}
function speak(text,status){
 var seq=++state.speakSeq;
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
  speakFail(status);return false;
 }
 try{
  speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(text);u.lang="es-ES";u.rate=.92;
  u.onstart=function(){
   if(seq!==state.speakSeq||!status||!status.isConnected)return;
   status.setAttribute("role","status");
   status.textContent="Escuchando la frase… puedes escucharla otra vez "+
    "con el botón.";
  };
  u.onend=function(){
   if(seq!==state.speakSeq||!status||!status.isConnected)return;
   status.setAttribute("role","status");
   status.textContent="Frase escuchada. Puedes escucharla otra vez si "+
    "lo necesitas.";
  };
  u.onerror=function(e){
   if(seq!==state.speakSeq)return;
   if(e&&(e.error==="canceled"||e.error==="interrupted"))return;
   speakFail(status);
  };
  speechSynthesis.speak(u);
  state.listenOk=true;
  if(status&&status.isConnected){
   status.setAttribute("role","status");
   status.textContent="Reproduciendo la frase…";
  }
  resumeTimer();
  return true;
 }catch(e){speakFail(status);return false}
}
function stopSpeak(){
 state.speakSeq++;
 try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}
}
function setTimer(sec,label,done){
 stopTimer();
 state.timerLeft=sec;state.timerLabel=label;state.timerPaused=false;
 state.timerDone=function(){
  state.timerDone=null;state.timerPaused=false;done();
 };
 if(P){state.taskTimer=P.get("timer").create({seconds:sec,
  onTick:function(left){state.timerLeft=left;
   $("taskTimer").textContent=label+" · "+left+" s"},
  onDone:state.timerDone});state.taskTimer.start();return}
 /* swm-placement-timer-visible-20261229: respaldo sin plugins también
    con reloj real; contar ticks estiraba la tarea en pestaña oculta. */
 var endsAt=Date.now()+sec*1000;
 var tickFallback=function(){
  var left=Math.max(0,Math.ceil((endsAt-Date.now())/1000));
  state.timerLeft=left;
  $("taskTimer").textContent=label+" · "+left+" s";
  if(left<=0){clearInterval(state.taskTimer);
   document.removeEventListener("visibilitychange",tickFallback);
   state.timerDone()}};
 $("taskTimer").textContent=label+" · "+sec+" s";
 state.taskTimer=setInterval(tickFallback,250);
 document.addEventListener("visibilitychange",tickFallback);
 state.taskTimerFallbackTick=tickFallback;
}
function clearTimerHandle(){
 if(state.taskTimer&&state.taskTimer.stop)state.taskTimer.stop();
 else clearInterval(state.taskTimer);
 if(state.taskTimerFallbackTick){
  document.removeEventListener("visibilitychange",state.taskTimerFallbackTick);
  state.taskTimerFallbackTick=null;
 }
}
function stopTimer(){
 clearTimerHandle();
 state.timerDone=null;state.timerPaused=false;
}
function pauseTimer(){
 if(!state.timerDone||state.timerPaused)return;
 if(state.taskTimer&&state.taskTimer.remaining){
  state.timerLeft=state.taskTimer.remaining();
 }
 clearTimerHandle();state.timerPaused=true;
 $("taskTimer").textContent=state.timerLabel+" · pausa: sin audio";
}
function resumeTimer(){
 if(!state.timerPaused||!state.timerDone)return;
 var left=state.timerLeft,label=state.timerLabel,done=state.timerDone;
 state.timerPaused=false;
 /* setTimer envuelve done otra vez; se pasa el done original guardado
    en el envoltorio no es accesible, así que se rearma con el mismo. */
 setTimer(left,label,function(){done()});
}
function scrollTop(){
 var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 window.scrollTo({top:0,behavior:reduce?"auto":"smooth"});
}
function render(){
 var plan=PLAN[state.sec],skill=plan[0];
 state.cur=pick(skill);state.sel=null;state.repeatText="";
 $("prog").textContent=skill+" · Tarea "+(state.idx+1)+" de "+TOTAL+
  " · Nivel "+state.cur.band;
 $("fill").style.width=(state.idx/TOTAL*100)+"%";
 var progress=$("testProgress");
 if(progress){progress.setAttribute("aria-valuenow",String(state.idx));
  progress.setAttribute("aria-valuetext","Tarea "+(state.idx+1)+" de "+TOTAL)}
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
  var lb=document.createElement("button");lb.type="button";
  lb.className="btn ghost listen-btn";
  lb.textContent="Escuchar otra vez (voz temporal del navegador)";
  lb.setAttribute("aria-label","Escuchar la frase otra vez (voz temporal del navegador)");
  lb.setAttribute("aria-describedby","listenStatus");
  var ls=document.createElement("p");ls.className="note listen-status";
  ls.id="listenStatus";ls.setAttribute("role","status");
  ls.setAttribute("aria-live","polite");
  ls.textContent="Reproduciendo la frase…";
  lb.onclick=function(){speak(state.cur.stim,ls)};
  $("opts").appendChild(lb);$("opts").appendChild(ls);
  if(skill==="Repite")showRepeat(plan);else showQuestion(plan,true);
  speak(state.cur.stim,ls);
 }else{
  $("q").textContent=state.cur.q;showOptions(plan);
 }
 scrollTop();
 $("q").focus({preventScroll:true});
}

function showReading(plan){
 var box=document.createElement("div");box.className="readbox";
 var help=document.createElement("p");help.className="note";
 help.textContent="Pulsa Grabar mi lectura, lee la frase en voz alta y para. "+
  "Si terminas rápido, pulsa Ya leí y sigues sin esperar. Tu grabación "+
  "llega a Mo con tu resultado.";
 var status=document.createElement("p");status.className="readstatus";
 status.id="readStatus";status.setAttribute("role","status");
 status.setAttribute("aria-live","polite");
 status.textContent="Sin grabar todavía.";
 var row=document.createElement("div");row.className="readrow";
 var recBtn=document.createElement("button");recBtn.type="button";
 recBtn.className="btn";recBtn.textContent="Grabar mi lectura";
 recBtn.setAttribute("aria-pressed","false");
 recBtn.setAttribute("aria-describedby","readStatus");
 var doneBtn=document.createElement("button");doneBtn.type="button";
 doneBtn.className="btn ghost";doneBtn.textContent="Ya leí · Siguiente";
 doneBtn.disabled=true;doneBtn.setAttribute("aria-describedby","readStatus");
 var skipBtn=document.createElement("button");skipBtn.type="button";
 skipBtn.className="btn ghost";skipBtn.textContent="Saltar grabación";
 skipBtn.setAttribute("aria-describedby","readStatus");
 var preview=document.createElement("audio");preview.controls=true;
 preview.preload="none";preview.setAttribute("aria-label","Escuchar tu lectura grabada");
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
   sr.onresult=function(e){transcript=transcriptP(e&&e.results)};
   sr.onerror=function(){};
   sr.start();state.readSR=sr;
  }catch(e){state.readSR=null}}
  state.readRec=P.get("recorder").create({maxSeconds:15,
   onStart:function(){
    recBtn.textContent="Parar la grabación";
    recBtn.setAttribute("aria-pressed","true");doneBtn.disabled=true;
    skipBtn.disabled=true;preview.hidden=true;
    status.textContent="Grabando tu lectura… lee la frase en voz alta.";
    startCountdown();
   },
   onTick:function(sec){
    status.textContent="Grabando tu lectura… "+sec+" s. Lee la frase en voz alta.";
   },
   onError:function(){
    recBtn.textContent=state.curReading&&state.curReading.blob
     ?"Grabar otra vez":"Grabar mi lectura";
    recBtn.setAttribute("aria-pressed","false");
    if(state.readSR){try{state.readSR.stop()}catch(e){}state.readSR=null}
    stopTimer();$("taskTimer").textContent="Grabación cortada";
    skipBtn.disabled=false;
    doneBtn.disabled=!(state.curReading&&state.curReading.blob);
    preview.hidden=!(state.curReading&&state.curReading.blob);
    status.textContent="La grabación se cortó y no se guardó esta toma. "+
     "Pulsa Grabar otra vez o Saltar grabación.";
   },
   onStop:function(r){
    recBtn.setAttribute("aria-pressed","false");
    if(state.readSR){try{state.readSR.stop()}catch(e){}state.readSR=null}
    stopTimer();$("taskTimer").textContent="Lectura grabada";
    var match=transcript&&P?P.get("recorder").wordMatch(state.cur.stim,transcript):null;
    state.curReading={task:state.idx+1,band:state.cur.band,
     stimulus:state.cur.stim,blob:r.blob,mime:r.mime,duration:r.duration,
     transcript:transcript,match:match,skipped:false};
    setPreview(preview,r.blob);
    recBtn.textContent="Grabar otra vez";skipBtn.disabled=false;
    doneBtn.disabled=false;
    status.textContent=match===null
     ?"Lectura grabada ("+r.duration+" s). Escúchala: si está bien, pulsa Ya leí."
     :"Lectura grabada ("+r.duration+" s). Se entendió el "+
      Math.round(match*100)+"% de las palabras. Escúchala y pulsa Ya leí.";
   }});
  state.readRec.start().catch(function(){
   recBtn.setAttribute("aria-pressed","false");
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
    x.setAttribute("aria-pressed",String(j===k));
    x.classList.toggle("sel",j===k)});
   $("next").disabled=false};
  $("opts").appendChild(b);
 });
 var taskIdx=state.idx;
 setTimer(plan[3],"Tiempo para responder",function(){advance(taskIdx)});
}
function norm(s){return s.toLowerCase().normalize("NFD")
 .replace(/[\u0300-\u036f]/g,"").replace(/[^a-zñ ]/g," ").split(/\s+/)
 .filter(Boolean)}
function showRepeat(plan){
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 var note=document.createElement("p");note.className="note";
 note.id="repeatStatus";note.setAttribute("role","status");
 note.setAttribute("aria-live","polite");
 if(SR){
  note.textContent="Pulsa Repetir y di la frase en 10 segundos.";
  var rb=document.createElement("button");rb.type="button";rb.className="btn";
  rb.textContent="Repetir ahora";rb.setAttribute("aria-pressed","false");
  rb.setAttribute("aria-describedby","repeatStatus");
  rb.onclick=function(){
   if(!state.listenOk){
    note.textContent="Primero escucha la frase: pulsa «Escuchar otra vez» "+
     "y, cuando la oigas, pulsa Repetir ahora.";
    return;
   }
   var r=new SR(),taskIdx=state.idx;
   r.lang="es-ES";r.interimResults=false;
   rb.disabled=true;rb.setAttribute("aria-pressed","true");
   note.textContent="Escuchando… repite la frase.";
   setTimer(10,"Repite",function(){
    try{r.stop()}catch(e){}advance(taskIdx)});
   r.onresult=function(e){
    if(state.idx!==taskIdx)return;
    state.repeatText=transcriptP(e&&e.results);
    stopTimer();
    if(!state.repeatText){rb.remove();
     note.textContent="No se oyó bien. Elige la frase que escuchaste:";
     repeatFallback(plan);return}
    advance(taskIdx)};
   r.onerror=function(){
    if(state.idx!==taskIdx)return;
    stopTimer();rb.remove();
    note.textContent="No se oyó bien. Elige la frase que escuchaste:";
    repeatFallback(plan)};
   try{r.start()}catch(e){rb.remove();
    note.textContent="No se pudo abrir el reconocimiento de voz. Elige la frase que escuchaste:";
    repeatFallback(plan)}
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
function advance(taskIdx){
 if(state.advancing||state.idx>=SCORED||!state.cur||
  (typeof taskIdx==="number"&&taskIdx!==state.idx))return;
 state.advancing=true;
 stopSpeak();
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
 state.advancing=false;
 if(state.idx<SCORED){render();return}
 $("quiz").hidden=true;$("speak").hidden=false;
 var lvl=BANDS[state.band];
 $("prompt").textContent=lvl==="A1"
  ?"Preséntate: tu nombre, tu ciudad, tu trabajo o tus estudios y qué te gusta."
  :lvl==="A2"
  ?"Cuenta tu día de ayer y tus planes para mañana. Habla sin parar."
  :"Cuenta una meta importante para ti y qué quieres que pase en tu trabajo o tu vida. Da tu opinión.";
 scrollTop();$("speak-titulo").focus({preventScroll:true});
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
 if(state.contact!=="phone"&&state.contact!=="gmail"){
  $("introMsg").textContent="Elige teléfono o Gmail para que Mo te contacte.";
  return}
 if(BANDS.indexOf(state.chosen)<0&&state.chosen!=="No sé"){
  $("introMsg").textContent="Elige tu nivel: A1, A2, B1 o No sé.";return}
 $("name").value=name;
 if(state.contact==="phone")$("phone").value=phone;else $("gmail").value=gmail;
 state.fullName=name;
 state.contactValue=state.contact==="phone"?phone:gmail;
 state.band=state.chosen==="A1"?0:state.chosen==="B1"?2:1;
 if(P)state.engine=P.get("adaptive").create(BANDS,state.band);
 $("intro").hidden=true;$("quiz").hidden=false;render();
};
$("next").onclick=function(){if(state.sel!==null)advance(state.idx)};
function fmt(s){return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
$("recBtn").onclick=function(){
 if(state.rec&&state.rec.recording()){state.rec.stop();return}
 if(!P||!P.get("recorder").supported()){
  $("recBtn").setAttribute("aria-pressed","false");
  $("speakMsg").textContent="Tu navegador no permite grabar aquí. Abre el test en Chrome o Safari actualizado.";
  return}
 state.rec=P.get("recorder").create({maxSeconds:60,
  onStart:function(){$("recBtn").textContent="Parar la grabación";
   $("recBtn").setAttribute("aria-pressed","true");
   $("send").disabled=true;
   $("speakMsg").textContent="Grabando… habla en español. Máximo 60 segundos."},
  onTick:function(sec){$("timer").textContent=fmt(sec)+" / 1:00"},
  onError:function(){
   $("recBtn").setAttribute("aria-pressed","false");
   $("recBtn").textContent=state.blob?"Grabar otra vez":"Grabar mi voz";
   $("send").disabled=!(state.blob&&state.duration>=20);
   $("speakMsg").textContent="La grabación se cortó y no se guardó esta "+
    "toma."+(state.blob?" Tu grabación anterior sigue aquí.":"")+
    " Pulsa Grabar otra vez.";
  },
  onStop:function(r){state.duration=r.duration;state.blob=r.blob;
   state.mime=r.mime;$("recBtn").setAttribute("aria-pressed","false");
   setPreview($("preview"),state.blob);
   $("recBtn").textContent="Grabar otra vez";
   if(state.duration<20){
    $("speakMsg").textContent="Muy corto: graba al menos 20 segundos hablando.";
    $("send").disabled=true}
   else{
    $("speakMsg").textContent="Grabación lista ("+state.duration+" segundos). Escúchala y envíala.";
    $("send").disabled=false}}});
 state.rec.start().catch(function(){
  $("recBtn").setAttribute("aria-pressed","false");
  $("speakMsg").textContent="No se abrió el micrófono. Permite el micrófono en tu navegador y pulsa Grabar otra vez."});
};
var SKILLS=["Lectura","Vocabulario","Gramática","Escucha","Conversación"];
function localResult(){
 if(P)return P.get("adaptive").result(state.answers,BANDS,SKILLS);
 var bySkill={},score=0,seen={};
 state.answers.forEach(function(a){
  if(!isObjP(a)||seen[a.task]||SKILLS.indexOf(a.skill)<0||
   BANDS.indexOf(a.band)<0||typeof a.correct!=="boolean")return;
  seen[a.task]=1;
  bySkill[a.skill]=bySkill[a.skill]||[0,0];
  bySkill[a.skill][1]++;
  if(a.correct){score++;bySkill[a.skill][0]++}
 });
 return{level:"",sublevel:"",score:score,
  detail:SKILLS.filter(function(k){return bySkill[k]}).map(function(k){
   return k+": "+bySkill[k][0]+"/"+bySkill[k][1]}).join(" · "),
  bySkill:bySkill,
  weak:SKILLS.filter(function(k){
   return bySkill[k]&&bySkill[k][0]/bySkill[k][1]<0.6}),
  position:""};
}
function blobToDataUrl(blob){
 return new Promise(function(resolve,reject){
  if(!blob||typeof blob.size!=="number"||blob.size<1024||
   blob.size>2*1024*1024){reject(new Error("audio"));return}
  var fr=new FileReader();
  fr.onload=function(){
   var value=typeof fr.result==="string"?fr.result:"";
   if(/^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(value))
    resolve(value);
   else reject(new Error("audio"));
  };
  fr.onerror=reject;fr.readAsDataURL(blob);
 });
}
function answersP(){
 if(!Array.isArray(state.answers)||state.answers.length!==SCORED)return null;
 var seen={},out=[];
 for(var i=0;i<state.answers.length;i++){
  var a=state.answers[i];
  if(!isObjP(a)||intP(a.task,1,SCORED)===null||seen[a.task]||
   SKILLS.indexOf(a.skill)<0||BANDS.indexOf(a.band)<0||
   typeof a.correct!=="boolean")return null;
  seen[a.task]=1;out.push(a);
 }
 return out.sort(function(a,b){return a.task-b.task});
}
$("send").onclick=async function(){
 var answers=answersP();
 if(!state.blob||intP(state.duration,20,60)===null){
  $("speakMsg").textContent="Graba entre 20 y 60 segundos hablando y "+
   "después pulsa Enviar mi resultado a Mo.";
  return}
 if(!answers||!validName(state.fullName)||
  (state.contact==="phone"&&!normalizePhone(state.contactValue))||
  (state.contact==="gmail"&&!validGmail(state.contactValue))||
  (state.contact!=="phone"&&state.contact!=="gmail")||
  (BANDS.indexOf(state.chosen)<0&&state.chosen!=="No sé")){
  $("speakMsg").textContent="No se envió nada: faltan datos del test o "+
   "de contacto. Tu grabación sigue aquí; recarga la página y repite "+
   "el test completo.";
  return}
 $("send").disabled=true;$("send").setAttribute("aria-busy","true");
 $("recBtn").disabled=true;
 $("speakMsg").textContent="Enviando tu resultado y tus grabaciones a Mo…";
 try{
  var r=localResult();
  var readings=[],seenReading={};
  for(var i=0;i<state.readings.length&&readings.length<5;i++){
   var rd=state.readings[i];
   if(!isObjP(rd)||intP(rd.task,1,5)===null||seenReading[rd.task]||
    BANDS.indexOf(rd.band)<0||!txtP(rd.stimulus,500)||
    intP(rd.duration,1,15)===null)continue;
   seenReading[rd.task]=1;
   try{
    readings.push({task:rd.task,band:rd.band,
     stimulus:txtP(rd.stimulus,500),
     audio_base64:await blobToDataUrl(rd.blob),
     audio_mime:txtP(rd.mime,80)||txtP(rd.blob&&rd.blob.type,80),
     audio_duration:rd.duration,
     transcript:txtP(rd.transcript,500),
     match:typeof rd.match==="number"&&isFinite(rd.match)&&
      rd.match>=0&&rd.match<=1?rd.match:null});
   }catch(e){/* una lectura corrupta no bloquea el resultado */}
  }
  var payload={full_name:state.fullName,chosen_level:state.chosen,
   answers:answers,speaking_prompt:txtP($("prompt").textContent,300),
   audio_base64:await blobToDataUrl(state.blob),
   audio_mime:txtP(state.mime,80)||txtP(state.blob.type,80),
   audio_duration:state.duration,readings:readings,
   website:$("website").value};
  if(state.contact==="phone")payload.phone=normalizePhone(state.contactValue);
  else payload.email=state.contactValue;
  var ctrl=(typeof AbortController!=="undefined")?new AbortController():null;
  var timedOut=false;
  var killer=ctrl?setTimeout(function(){timedOut=true;ctrl.abort()},30000):null;
  try{
   var resp=await fetch("/api/placement",{method:"POST",
    headers:{"content-type":"application/json"},body:JSON.stringify(payload),
    signal:ctrl?ctrl.signal:undefined});
   if(killer)clearTimeout(killer);
   var j=await resp.json().catch(function(){return null});
   if(!resp.ok||(isObjP(j)&&j.ok===false)){
    $("speakMsg").textContent="No se pudo enviar tu resultado y Mo todavía no lo tiene."+
     " Tu grabación sigue aquí; pulsa Enviar otra vez.";
    $("send").disabled=false;$("send").setAttribute("aria-busy","false");
    $("recBtn").disabled=false;return;
   }
   var confirmed=resultP(j,r);
   if(!confirmed){
    $("speakMsg").textContent="No se confirmó el envío: tu resultado "+
     "puede haber llegado a Mo. No lo reenvíes todavía; tu grabación "+
     "sigue aquí y puedes preguntarle por WhatsApp.";
    $("send").disabled=false;$("send").setAttribute("aria-busy","false");
    $("recBtn").disabled=false;return;
   }
   showResult(confirmed);
  }catch(e){
   if(killer)clearTimeout(killer);
   $("speakMsg").textContent=timedOut?
    "No se confirmó el envío: tu resultado puede haber llegado a Mo."+
    " No lo reenvíes todavía; tu grabación sigue aquí y puedes preguntarle por WhatsApp.":
    "No se confirmó el envío: puede ser tu conexión y tu resultado puede haber llegado."+
    " No lo reenvíes todavía; tu grabación sigue aquí y puedes preguntarle por WhatsApp.";
   $("send").disabled=false;$("send").setAttribute("aria-busy","false");
   $("recBtn").disabled=false;
  }
 }catch(e){
  $("speakMsg").textContent="No se pudo preparar tu grabación y todavía no se envió nada."+
   " Pulsa Enviar otra vez.";
  $("send").disabled=false;$("send").setAttribute("aria-busy","false");
  $("recBtn").disabled=false;
 }
};
function showResult(result){
 var sub=result.sublevel,score=result.score,detail=result.detail;
 $("speak").hidden=true;$("res").hidden=false;
 $("lvl").textContent=sub;
 $("why").textContent="Estás "+result.position+" ("+sub+"). Acertaste "+
  score+" de "+SCORED+" tareas adaptativas con temporizador. Mo escucha tu "+
  "grabación y confirma tu nivel en la primera conversación.";
 var flu=result.fluency;
 $("fluency").textContent=flu?
  "Fluidez al hablar: "+flu.label+" · "+flu.wpm+" palabras por minuto · "+
  flu.words+" palabras en "+state.duration+" segundos.":
  "Fluidez al hablar: Mo la confirma escuchando tu grabación de "+
  state.duration+" segundos.";
 if(P)P.get("dashboard").skillBars($("skillBars"),SKILLS,result.bySkill);
 $("weak").textContent=result.weak.length?
  "A reforzar primero: "+result.weak.join(", ")+".":
  "Sin puntos débiles claros en este test: a seguir hablando.";
 $("skills").textContent=(detail?detail+" · ":"")+
  "Conversación: grabación enviada";
 /* swm-server-message-visible-20261229 */
 var okMsg=result.message;
 $("saveMsg").textContent=(okMsg&&okMsg.length<=180&&/^(guardad|recibid|tu |mo |ya |listo)/i.test(okMsg)&&!/\b(D1|binding|Firebase|Firestore|token|Workers|settings_|tabla|interno|Failed|Network|fetch|undefined|null)\b/i.test(okMsg))?okMsg:"Tu resultado quedó guardado ✓";
 $("wa").href="https://wa.me/201093486391?text="+encodeURIComponent(
  "Hola Mo, hice el test de nivel. Resultado recomendado: "+sub+
  " ("+score+"/"+SCORED+"). "+detail+". Mi grabación ya está en el sitio.");
 try{localStorage.setItem("swm_assessment",JSON.stringify({
  level:result.level,sublevel:sub,chosen_level:state.chosen,
  score:score,total:SCORED,detail:detail,at:new Date().toISOString()}))}
 catch(e){$("saveMsg").textContent+=" (No se pudo guardar en este navegador; tu resultado ya está con Mo.)"}
 $("send").setAttribute("aria-busy","false");
 scrollTop();$("res-titulo").focus({preventScroll:true});
}
$("again").onclick=function(){location.reload()};
})();
