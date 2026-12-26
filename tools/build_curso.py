#!/usr/bin/env python3
# Spanish with Mo · genera B1.2/B1.3 + A1 + A2 (sesiones completas, 7 secciones)
# Modelo: B1.1 Sesión 6 (ESCALA-SESIONES) · contenido original, sin copiar libros.
import json, os
ROOT=os.path.join(os.path.dirname(__file__),"..")
# (titulo, foco, forma, ejemplo, palabras, pregunta_habla)
C={
"b1-2":[
("Quizás sí, quizás no","Duda y probabilidad","quizás / tal vez + subjuntivo","Quizás venga mañana, pero no es seguro.","quizás,tal vez,probablemente,seguro,duda,seguramente,puede ser,ojalá","¿Qué va a pasar en tu vida el año que viene? Di dos cosas seguras y dos con quizás."),
("Me alegra que…","Emociones con subjuntivo","me alegra / me preocupa que + subjuntivo","Me alegra que estés aquí hoy.","alegrarse,preocuparse,sorprenderse,molestar,encantar,temer,esperar,sentir","¿Qué te alegra y qué te preocupa de tu ciudad?"),
("La persona que…","Relativos que, quien, donde","que / quien / donde + frase","La amiga que vive en Madrid es profesora.","persona,lugar,momento,cosa,amigo,ciudad,recuerdo,idea","Describe a una persona importante sin decir su nombre."),
("¿Por o para?","Por y para","por = causa · para = destino","Estudio español para trabajar y por mi futuro.","causa,destino,plazo,precio,gracias a,con el fin de,por eso,para que","¿Para qué estudias español y por qué empezaste?"),
("Lo que pasó","Relato: pretérito e imperfecto","pasó (hecho) · pasaba (fondo)","Hacía sol cuando salí de casa.","de repente,mientras,al final,primero,después,entonces,una vez,por fin","Cuenta un día que recuerdas bien: fondo y hechos."),
("Será verdad","Futuro de probabilidad","será / estará / tendrá","Serán las ocho, más o menos.","probablemente,seguramente,quizás,tal vez,más o menos,supongo,imagino,creo que","¿Dónde estará tu mejor amigo ahora? ¿Qué estará haciendo?"),
("Hazlo así","Imperativo y consejos","haz / di / ven / no hagas","No llegues tarde y trae tu cuaderno.","consejo,orden,permiso,prohibido,cuidado,despacio,otra vez,juntos","Da tres consejos a un estudiante nuevo."),
("Mi evaluación B1.2","Evaluación B1.2","duda · emociones · relativos · relato","Quizás venga la persona que conocí ayer.","evaluación,repaso,meta,logro,error,mejora,confianza,reto","Habla tres minutos: tu pasado, tu presente y un plan con quizás.")],
"b1-3":[
("¿Podría ayudarme?","Condicional de cortesía","podría / querría / me gustaría","¿Podría decirme dónde está la estación?","cortesía,permiso,favor,ayuda,pregunta,respuesta,gracias,disculpe","Pide tres favores con cortesía en tres lugares."),
("Si tuviera tiempo…","Si + imperfecto → condicional","si + imperfecto, condicional","Si tuviera dinero, viajaría por España.","sueño,condición,posibilidad,viaje,dinero,tiempo,libertad,plan","Si tuvieras un mes libre, ¿qué harías?"),
("Se habla español","Pasiva y se impersonal","se + verbo","Aquí se habla español y árabe.","se vende,se busca,se dice,se necesita,prohibido,permitido,abierto,cerrado","¿Qué se hace y qué no se hace en tu ciudad?"),
("Dijo que…","Discurso indirecto","dijo que / preguntó si","María dijo que venía mañana.","decir,preguntar,contar,explicar,responder,prometer,asegurar,recordar","Cuenta lo que te dijo un amigo ayer."),
("Sin embargo…","Conectores del discurso","sin embargo · por lo tanto · además","Es difícil; sin embargo, es posible.","además,sin embargo,por lo tanto,en cambio,por ejemplo,es decir,en resumen,al contrario","Defiende una idea con dos conectores."),
("Cuando llegue…","Cuando + subjuntivo","cuando + subjuntivo (futuro)","Cuando llegue a casa, te llamo.","cuando,hasta que,en cuanto,antes de que,después de que,mientras,pronto,luego","¿Qué vas a hacer cuando termine el curso?"),
("Me puse nervioso","Verbos de cambio","ponerse / quedarse / volverse","Me puse nervioso antes del examen.","nervioso,contento,triste,cansado,sorprendido,enfadado,tranquilo,preocupado","¿Cómo te pones antes de una entrevista?"),
("Mi evaluación B1","Evaluación B1 completa","todo B1 en habla real","Si tuviera tiempo, viajaría y conocería gente.","evaluación,logro,meta,nivel,confianza,fluidez,error,reto","Habla tres minutos de tu vida y tus planes usando B1.")],
"a1-1":[
("¡Hola! Soy…","Saludos y ser","soy / eres / es","Hola, soy Omar y soy de Egipto.","hola,gracias,por favor,encantado,buenos días,buenas tardes,adiós,hasta luego","Preséntate: nombre, país y ciudad."),
("¿De dónde eres?","Países y nacionalidades","ser de + país","Soy de Egipto, de El Cairo.","país,ciudad,egipcio,español,mexicano,árabe,idioma,capital","¿De dónde eres y qué idiomas hablas?"),
("Un libro, una casa","Artículos y género","el / la · un / una","El libro es nuevo y la casa es grande.","libro,casa,mesa,silla,puerta,ventana,ciudad,coche","Nombra cinco cosas de tu casa con el o la."),
("Mi familia","Tener y la familia","tengo / tienes / tiene","Tengo dos hermanos y una hermana.","padre,madre,hermano,hermana,hijo,hija,abuelo,amigo","Habla de tu familia: ¿cuántas personas sois?"),
("¿Cuántos años tienes?","Números y edad","tener + número + años","Tengo veinticinco años.","uno,dos,tres,diez,veinte,treinta,cien,años","Di tu edad y la edad de dos personas."),
("Me gusta el fútbol","Gustar","me gusta / me gustan","Me gusta el fútbol y me gustan los libros.","fútbol,música,cine,libro,comida,viajar,leer,bailar","Di tres cosas que te gustan y una que no."),
("Mi día","Presente -ar: rutina","hablo / trabajas / estudia","Trabajo por la mañana y estudio por la noche.","levantarse,trabajar,estudiar,comer,hablar,mirar,escuchar,dormir","Cuenta tu día en cinco frases."),
("Mi evaluación A1.1","Evaluación A1.1","ser · tener · gustar · rutina","Soy de Egipto, tengo una familia grande y me gusta viajar.","evaluación,repaso,nombre,familia,rutina,gusto,país,edad","Preséntate y habla de tu familia y tu día.")],
"a1-2":[
("Como y bebo","Presente -er / -ir","como / bebes / vive","Como pan y bebo agua por la mañana.","comer,beber,vivir,escribir,leer,aprender,abrir,subir","¿Qué comes y bebes normalmente?"),
("¿Qué hora es?","La hora y los días","es la una · son las dos","La clase es a las siete de la tarde.","lunes,martes,miércoles,jueves,viernes,sábado,domingo,semana","Di tu horario de un día."),
("Quiero un café","Comida y pedir","quiero / quisiera + comida","Quisiera un café con leche, por favor.","café,té,agua,pan,arroz,pollo,pescado,fruta","Pide comida y bebida en un restaurante."),
("Hay una farmacia","Hay y estar: lugares","hay + cosa · está en","Hay una farmacia cerca de mi casa.","farmacia,banco,mercado,escuela,hospital,calle,plaza,tienda","Describe tu barrio: ¿qué hay cerca?"),
("Voy a estudiar","Ir a + infinitivo","voy a + infinitivo","Mañana voy a estudiar español.","mañana,hoy,esta noche,el lunes,pronto,luego,después,temprano","Di tres planes para mañana."),
("¿Puedes ayudarme?","Poder y querer","puedo / quiero + infinitivo","¿Puedes hablar más despacio, por favor?","poder,querer,ayudar,repetir,hablar,entender,despacio,otra vez","Pide ayuda en clase con tres frases."),
("¿Cuánto cuesta?","Ropa y comprar","cuesta / cuestan · este, esta","Esta camisa cuesta doscientos pesos.","camisa,pantalón,zapatos,vestido,color,talla,precio,tienda","Compra una prenda: pregunta precio y talla."),
("Mi evaluación A1.2","Evaluación A1.2","hora · comida · lugares · planes","Mañana voy a ir al mercado a las diez.","evaluación,horario,comida,barrio,plan,compra,ayuda,rutina","Cuenta tu día y tus planes de mañana.")],
"a1-3":[
("Ayer hablé","Pretérito regular","hablé / comiste / vivió","Ayer hablé con mi amigo por teléfono.","ayer,anoche,la semana pasada,el lunes pasado,antes,después,temprano,tarde","¿Qué hiciste ayer? Di cinco cosas."),
("Fui a la playa","Ir y ser en pasado: fui","fui / fuiste / fue","El viernes fui a la playa con mi familia.","playa,parque,mercado,casa,escuela,ciudad,viaje,fiesta","¿Adónde fuiste el fin de semana pasado?"),
("Mi tiempo libre","Ocio y frecuencia","siempre · a veces · nunca","A veces juego al fútbol con mis amigos.","deporte,música,cine,libro,amigos,familia,paseo,descanso","¿Qué haces en tu tiempo libre?"),
("Mi casa","La casa y estar","está en · hay","La cocina está al lado del salón.","cocina,salón,dormitorio,baño,puerta,ventana,mesa,cama","Describe tu casa habitación por habitación."),
("Me duele la cabeza","El cuerpo y doler","me duele / me duelen","Me duele la cabeza y estoy cansado.","cabeza,espalda,ojos,manos,pies,estómago,cansado,enfermo","Di cómo te sientes hoy y por qué."),
("En tren o en autobús","Viajes y transporte","en tren · en autobús · a pie","Voy al trabajo en autobús.","tren,autobús,coche,taxi,bicicleta,avión,estación,billete","¿Cómo vas al trabajo o a la escuela?"),
("Este fin de semana","Planes y futuro cercano","voy a + infinitivo","Este fin de semana voy a visitar a mi familia.","fin de semana,visitar,descansar,viajar,estudiar,comprar,llamar,quedar","Di tus planes para el fin de semana."),
("Mi evaluación A1","Evaluación A1 completa","presente · pasado · planes","Ayer trabajé, hoy estudio y mañana voy a descansar.","evaluación,logro,meta,confianza,error,mejora,reto,nivel","Habla dos minutos: ayer, hoy y mañana.")],
"a2-1":[
("He viajado mucho","Pretérito perfecto","he / has / ha + participio","He viajado a tres países este año.","ya,todavía,este año,esta semana,hoy,alguna vez,nunca,recientemente","¿Qué has hecho esta semana?"),
("¿Ya has comido?","Ya, todavía, aún no","ya he… · todavía no he…","Todavía no he comido, tengo hambre.","ya,todavía,aún,hambre,sed,sueño,prisa,tiempo","Di tres cosas que ya has hecho hoy y dos que no."),
("Cuando era niño…","Imperfecto: antes","era / tenía / jugaba","Cuando era niño, jugaba en la calle.","niño,antes,siempre,todos los días,calle,escuela,abuela,verano","¿Cómo era tu vida cuando eras niño?"),
("Más alto que…","Comparativos","más… que · menos… que · tan… como","El Cairo es más grande que mi ciudad.","grande,pequeño,alto,bajo,rápido,lento,caro,barato","Compara dos ciudades y dos personas."),
("Lo quiero","Pronombres de objeto","lo / la / los / las","¿El libro? Lo quiero, por favor.","libro,llave,carta,foto,dinero,comida,ropa,llaves","Pide tres cosas usando lo, la, los, las."),
("Me levanto temprano","Reflexivos y salud","me levanto / se ducha","Me levanto a las seis y me ducho.","levantarse,ducharse,vestirse,acostarse,cepillarse,sentirse,cuidarse,descansar","Cuenta tu rutina con verbos reflexivos."),
("Escucha y repite","Imperativo tú","escucha / come / escribe","Escucha, repite y habla sin miedo.","escuchar,repetir,hablar,escribir,leer,mirar,venir,salir","Da instrucciones a un compañero."),
("Mi evaluación A2.1","Evaluación A2.1","perfecto · imperfecto · comparativos","He aprendido mucho y ahora hablo mejor que antes.","evaluación,repaso,logro,error,mejora,confianza,meta,reto","Habla de tu pasado y de lo que has hecho este año.")],
"a2-2":[
("El año que viene","Futuro simple","hablaré / comerás / vivirá","El año que viene trabajaré en una empresa nueva.","futuro,plan,empresa,viaje,dinero,casa,estudios,trabajo","¿Qué harás el año que viene?"),
("Me gustaría viajar","Condicional: me gustaría","me gustaría + infinitivo","Me gustaría viajar a España algún día.","gustaría,sueño,viaje,país,idioma,trabajo,casa,familia","Di tres cosas que te gustaría hacer."),
("Para ti, por ti","Por y para (A2)","por = causa · para = destino","Este regalo es para ti, por tu cumpleaños.","regalo,cumpleaños,gracias,causa,destino,plazo,precio,favor","Explica tres frases con por y para."),
("Desde hace dos años","Desde, desde hace, hace","desde hace + tiempo","Estudio español desde hace dos años.","desde,hace,tiempo,años,meses,semanas,empezar,continuar","¿Desde cuándo estudias español y trabajas?"),
("El chico que…","Relativo que","que + frase","El chico que trabaja aquí es mi amigo.","persona,cosa,lugar,amigo,libro,ciudad,casa,trabajo","Describe personas y cosas con que."),
("Mi evaluación A2.2","Evaluación A2.2","futuro · gustaría · por/para","Me gustaría viajar porque quiero conocer España.","evaluación,plan,sueño,causa,destino,tiempo,logro,reto","Habla de tus planes y sueños.")],
"a2-3":[
("Estoy estudiando","Estar + gerundio","estoy / estás + -ando, -iendo","Ahora estoy estudiando español.","ahora,en este momento,estudiar,trabajar,leer,escribir,hablar,esperar","¿Qué estás haciendo estos días?"),
("Acabo de llegar","Acabar de, llevar, seguir","acabo de + infinitivo","Acabo de llegar a casa.","acabar de,llevar,seguir,empezar,terminar,continuar,pronto,todavía","Di tres cosas que acabas de hacer."),
("Si estudias, aprendes","Si + presente","si + presente, presente/futuro","Si practicas cada día, hablarás mejor.","condición,práctica,día,resultado,esfuerzo,tiempo,paciencia,éxito","Da consejos con si a un estudiante."),
("Espero que vengas","Subjuntivo: deseo (introducción)","espero que + subjuntivo","Espero que vengas a la fiesta.","esperar,querer,desear,ojalá,fiesta,viaje,salud,suerte","Di tres deseos para un amigo."),
("En la entrevista","Trabajo y entrevista","experiencia · sé + infinitivo","Sé trabajar en equipo y hablar con clientes.","trabajo,entrevista,experiencia,equipo,cliente,empresa,horario,sueldo","Preséntate en una entrevista de trabajo."),
("Dijo que sí","Discurso indirecto básico","dijo que…","Mi jefe dijo que el trabajo era mañana.","decir,preguntar,responder,explicar,contar,prometer,recordar,asegurar","Cuenta una conversación de ayer."),
("Hable despacio, por favor","Imperativo usted","hable / coma / escriba","Hable más despacio, por favor.","usted,despacio,por favor,gracias,disculpe,ayuda,pregunta,respuesta","Pide ayuda con usted en tres lugares."),
("Mi evaluación A2","Evaluación A2 completa","todo A2 en habla real","He aprendido mucho y me gustaría seguir hasta B1.","evaluación,logro,nivel,confianza,fluidez,error,meta,reto","Habla tres minutos de tu vida, tu trabajo y tus planes.")]}
LAB={"b1-2":"B1.2","b1-3":"B1.3","a1-1":"A1.1","a1-2":"A1.2","a1-3":"A1.3","a2-1":"A2.1","a2-2":"A2.2","a2-3":"A2.3"}
JS=r'''
const CURSO=__DATA__;
const NAV=[["Inicio","/"],["Sesiones","/sesiones/"],["Mi panel","/panel/"],["Mis tareas","/mis-tareas/"],["Recursos","/recursos/"],["Método","/metodo/"],["Expresiones","/es/expresiones/"],["Vídeos","/es/videos/"]];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function shell(t,sub,body){document.title="Spanish with Mo · "+t;
document.body.innerHTML=`<div class="shell" id="shell"><aside class="side"><div class="side-top"><a class="brand" href="/"><img src="/favicon.svg" alt="Spanish with Mo"><span><b>Spanish with Mo</b><br><small>Habla desde la primera sesión</small></span></a><nav class="nav">${NAV.map(n=>`<a href="${n[1]}" class="${n[1]==="/sesiones/"?"on":""}">${n[0]}</a>`).join("")}</nav></div><div class="foot"><a class="logout" href="/login/?salir=1">⏻ Salir · Cerrar sesión</a>Spanish with Mo</div></aside><div class="main"><main class="content"><button class="btn" id="burger">☰ Menú</button><div class="crumb">Spanish with Mo › Sesiones › ${esc(t)}</div><h1>${esc(t)}</h1><p class="sub">${esc(sub)}</p>${body}</main></div></div>`;
document.getElementById("burger").onclick=()=>document.getElementById("shell").classList.toggle("open");}
const fold=(t,b)=>`<details class="card"><summary><b>${t}</b></summary>${b}</details>`;
const resp=(modelo,porque)=>fold("Ver respuesta esperada",`<p><b>Modelo:</b> ${esc(modelo)}</p><p><b>Por qué:</b> ${esc(porque)}</p><p>¿No puedes responder? Intenta esta pregunta guía: ¿qué quieres decir en una frase corta?</p>${fold("بالعربي",`<p dir="rtl" lang="ar">قول الجملة بصوت عالي الأول، وبعدين افتح النموذج وقارن. العربي جسر للكلام، مش ترجمة لكل كلمة.</p>`)}`);
function sesionHTML(lab,s,prev){
 const [tit,foco,forma,ej,pal,preg]=s, P=pal.split(",");
 const frases=[ej,`En clase decimos: ${forma}.`,`Mi ejemplo: ${ej}`,`Ahora tú: usa «${P[0]}» en una frase.`,`Pregunta a tu compañero sobre ${P[1]}.`,`Al final puedo hablar de ${tit.toLowerCase()}.`];
 const sec={
 "01-escucha":`<h2>01 · Escucha</h2><p>Audio grabado real: <b>pendiente de Mohamed</b>. Mientras tanto, voz del navegador temporal.</p>${frases.map((f,i)=>`<section class="card"><span class="tag">Frase ${i+1}</span><p><button class="btn" onclick="speechSynthesis.speak(new SpeechSynthesisUtterance(${JSON.stringify(f)}))">▶ Escuchar</button></p>${fold("Ver la frase",`<p>${esc(f)}</p>`)}<p>Actúa: di la frase en voz alta. Empieza así: «${esc(ej.split(" ").slice(0,3).join(" "))}…»</p>${resp(f,"Imita el ritmo primero; después cambia una palabra por tu vida.")}</section>`).join("")}`,
 "02-gramatica":`<h2>02 · Gramática</h2><section class="card"><span class="tag">Contraste nuclear</span><p style="font-size:1.25em"><mark>${esc(forma)}</mark></p><p>${esc(ej)}</p></section>${[["Uso 1 · la forma",forma,ej],["Uso 2 · tu vida",`Usa «${P[0]}» con la forma de hoy.`,`Yo uso ${P[0]} cada día.`],["Uso 3 · pregunta",`Pregunta a tu compañero usando ${forma}.`,preg]].map(u=>`<section class="card"><h3>${u[0]}</h3><p>${esc(u[1])}</p><p><i>${esc(u[2])}</i></p>${resp(u[2],"Una regla en una línea: "+forma)}</section>`).join("")}${fold("AHORA HABLA TÚ · 30 SEGUNDOS",`<p>${esc(preg)}</p>${resp(ej,forma)}`)}`,
 "03-video":`<h2>03 · Vídeo</h2><section class="card"><span class="tag">Clip real · pendiente de verificación</span><p>El clip de entrevista real de esta sesión está <b>pendiente de verificar</b> (minuto y frase literal, sin inventar). Hoy trabajamos la escucha con las frases de 01.</p><p>Antes de mirar: ¿qué palabras de hoy esperas oír? (${P.slice(0,4).join(", ")})</p>${resp(`Espero oír: ${P.slice(0,3).join(", ")}.`,foco)}<p><button class="btn" onclick="speechSynthesis.speak(new SpeechSynthesisUtterance(${JSON.stringify(ej)}))">↺ Repetir el fragmento</button></p><p>Habla un minuto imitando: «${esc(ej)}»</p></section>`,
 "04-vocabulario":`<h2>04 · Vocabulario y lectura</h2><section class="card"><h3>Lectura · ${esc(tit)}</h3><p>Hoy el tema es <b>${esc(tit.toLowerCase())}</b>. <mark>${esc(ej)}</mark> En la vida real usamos palabras como ${P.slice(0,4).join(", ")}.</p><p>Para hablar bien, primero escuchamos, después notamos la forma <mark>${esc(forma)}</mark> y al final hablamos sin leer.</p><p>En Egipto y en España la idea es la misma: comunicar. Por eso practicamos con ${P[4]} y ${P[5]}, en frases cortas y claras.</p></section>${[["¿Cuál es el tema de hoy?",tit],["¿Cuál es la forma de hoy?",forma],["¿Qué ejemplo da el texto?",ej]].map(q=>`<section class="card"><p>${q[0]}</p>${resp(q[1],foco)}</section>`).join("")}<h3>Banco de palabras</h3><div class="grid">${P.map(w=>`<section class="card"><h3>${esc(w)}</h3><p>Tapa el ejemplo. Di una frase tuya con «${esc(w)}», sin mirar.</p>${resp(`Uso «${w}» en mi vida cada semana.`,"Palabra viva: frase tuya, no copia.")}</section>`).join("")}</div>`,
 "05-conversacion":`<h2>05 · Conversación</h2><section class="card"><span class="tag">Método</span><p><b>preguntar · escuchar y resumir · responder</b></p><ol><li>Modelo de 30 segundos: «${esc(ej)}»</li><li>Escribe 3 frases tuyas antes de hablar.</li><li>Dos turnos de 2 minutos; quien escucha hace 2 preguntas y resume.</li><li>Corrección después del turno, nunca dentro: 3 errores, sin nombres.</li><li>Salida: 3 frases corregidas + grabación de 1 minuto.</li></ol><p><b>Pregunta de hoy:</b> ${esc(preg)}</p>${resp(ej,forma)}</section>`,
 "06-practica":`<h2>06 · Práctica</h2>${P.slice(0,6).map((w,i)=>`<section class="card"><p>${i+1}. Di una frase con «${esc(w)}» usando <mark>${esc(forma)}</mark>.</p>${resp(`Mi frase con ${w}: ${ej}`,foco)}</section>`).join("")}${fold("¿Cómo lo dirías en español?",`<p dir="rtl" lang="ar">قول بالإسباني: أنا بتعلم وبتمرن كل يوم.</p>${resp("Aprendo y practico cada día.","Frase corta y clara.")}`)}`,
 "07-cierre":`<h2>07 · Cierre</h2><section class="card"><p><b>Al final puedo:</b> hablar de ${esc(tit.toLowerCase())} usando ${esc(forma)}.</p><p><b>Reto:</b> graba 1 minuto respondiendo: ${esc(preg)} La sesión siguiente empieza recuperando este reto.</p><p><button class="btn" onclick="window.print()">Descargar repaso PDF</button></p><div class="repaso"><h3>Repaso · ${esc(lab)} · ${esc(tit)}</h3><p><mark>${esc(forma)}</mark></p><p>${esc(ej)}</p><p>${P.join(" · ")}</p></div></section>`};
 const keys=Object.keys(sec), cur=(location.hash.replace("#/","")||"01-escucha");
 const paso0=prev?`<section class="card"><span class="tag">Paso 0 · Repaso · 2 minutos</span><p>Sesión anterior: <b>${esc(prev[0])}</b> · ${esc(prev[2])}</p><p>Di a tu compañero una frase con la forma anterior y úsala hoy también.</p>${resp(prev[3],prev[1])}</section>`:`<section class="card"><span class="tag">Paso 0 · Empieza aquí</span><p>Primera sesión del subnivel: preséntate en una frase.</p></section>`;
 const nav=`<nav class="card" style="display:flex;flex-wrap:wrap;gap:8px">${keys.map(k=>`<a class="btn" href="#/${k}">${k.replace("-"," ")}</a>`).join("")}</nav>`;
 const i=Math.max(0,keys.indexOf(cur));
 const foot=`<p>${i>0?`<a href="#/${keys[i-1]}">← Anterior</a>`:""} ${i<keys.length-1?`<a href="#/${keys[i+1]}">Siguiente →</a>`:""}</p>`;
 return paso0+`<section class="card"><span class="tag">Foco de hoy</span><p>${esc(foco)} · <mark>${esc(forma)}</mark></p><p>${esc(ej)}</p></section>`+nav+(sec[keys[i]]||sec[keys[0]])+foot;
}
export function curso(){
 const p=location.pathname.replace(/\/+$/,"").split("/").filter(Boolean);
 const sub=p[2], data=CURSO[sub]; if(!data){location.replace("/sesiones/");return}
 const lab=sub.toUpperCase().replace("-",".");
 if(p.length>=4){const n=parseInt(p[3],10),s=data[n-1];if(!s){location.replace("/sesiones/");return}
  const render=()=>shell(`${lab} · Sesión ${n} · ${s[0]}`,`120 minutos · habla desde el primer minuto.`,sesionHTML(lab,s,data[n-2]));
  addEventListener("hashchange",render);render();return}
 shell("Sesiones "+lab,`${data.length} sesiones completas. Cada sesión abre su página con 7 secciones.`,
  `<div class="grid">${data.map((s,i)=>`<section class="card"><span class="tag">Sesión ${String(i+1).padStart(2,"0")}</span><div class="num">${String(i+1).padStart(2,"0")}</div><h2>${esc(s[0])}</h2><p>${esc(s[1])}</p><p><a href="/sesiones/${sub.slice(0,2)}/${sub}/${String(i+1).padStart(2,"0")}/">Abrir sesión →</a></p></section>`).join("")}</div>`);
}
export const CURSO_TITULOS=Object.fromEntries(Object.entries(CURSO).map(([k,v])=>[k,v.map(s=>s[0])]));
'''
def shell_html(title,path,script):
 return f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Spanish with Mo · {title}</title><meta name="description" content="{title} — Spanish with Mo: español para estudiantes egipcios y arabófonos, hasta B1."><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/assets/swm-type.css?v=20261226-curso"><link rel="stylesheet" href="/assets/swm-pages.css?v=20261226-curso"><link rel="stylesheet" href="/assets/swm-theme.css?v=20261226-curso"><script src="/assets/swm-theme.js?v=20261226-curso"></script><link rel="canonical" href="https://spanish-with-mo-site.mohamedkhale647.workers.dev{path}"><meta name="robots" content="index,follow"></head><body><script type="module">{script}</script></body></html>\n'''
def main():
 data={k:[list(s) for s in v] for k,v in C.items()}
 js=JS.replace("__DATA__",json.dumps(data,ensure_ascii=False))
 open(os.path.join(ROOT,"assets/swm-curso.js"),"w",encoding="utf-8").write(js)
 n=0
 for sub,ss in C.items():
  lv=sub[:2]
  d=os.path.join(ROOT,"sesiones",lv,sub); os.makedirs(d,exist_ok=True)
  open(os.path.join(d,"index.html"),"w",encoding="utf-8").write(shell_html("Sesiones "+LAB[sub],f"/sesiones/{lv}/{sub}/",'import{curso}from"/assets/swm-curso.js?v=20261226-curso";curso();'))
  for i,s in enumerate(ss,1):
   dd=os.path.join(d,f"{i:02d}"); os.makedirs(dd,exist_ok=True)
   open(os.path.join(dd,"index.html"),"w",encoding="utf-8").write(shell_html(f"{LAB[sub]} · Sesión {i} · {s[0]}",f"/sesiones/{lv}/{sub}/{i:02d}/",'import{curso}from"/assets/swm-curso.js?v=20261226-curso";curso();'))
   n+=1
 print("sesiones",n,"subleveles",len(C))
if __name__=="__main__": main()
