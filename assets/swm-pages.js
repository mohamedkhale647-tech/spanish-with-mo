import{STUDENT_NAV,mobileNavHtml,initDrawer}from"/assets/swm-student-nav.js";
import"/assets/swm-session-catalog.js?v=20261230-d51";

const NAV=STUDENT_NAV.map(([label,route,path])=>[label,route,path]);
/* swm-sesiones-catalog-visible-20261229: título actual, siete pasos e interés sin promesa automática */
const S8=globalThis.SWM_B11_SESSIONS.map(s=>[String(s.n).padStart(2,"0"),s.t,s.slug,s.summary]);
const LEVELS=[["a1","A1","Principiante","Empiezas desde cero: presentarte, tu familia, tu día y tus primeras conversaciones cortas."],
["a2","A2","Elemental","Ya te defiendes: compras, viajes, rutinas y planes, con frases más completas y seguras."],
["b1","B1","Intermedio","Hablas de tu vida, tus metas y tus opiniones. Ahora está activo B1.1 con sus 8 sesiones en vivo por Zoom."],
["b2","B2","Avanzado","Se abrirá más adelante. Ahora el curso activo llega hasta B1: empieza por tu nivel y sube paso a paso."]];
const SUBDESC={"a1-1":"Primeras palabras y frases: saludar, presentarte y hablar de ti.","a1-2":"Tu familia, tu casa y tu rutina diaria en frases simples.","a1-3":"Compras, comida y planes cercanos: te defiendes en lo básico.",
"a2-1":"Pasado y experiencias: qué hiciste y cómo te fue.","a2-2":"Viajes, ciudad y servicios: moverte en español sin miedo.","a2-3":"Planes, gustos y opiniones cortas con más seguridad.",
"b1-1":"Activo ahora: 8 sesiones en vivo por Zoom para hablar de tu vida, tus metas y tus decisiones, con escucha, vídeo real, conversación y repaso.",
"b1-2":"Próximamente: se construye sesión a sesión con el mismo método de B1.1.","b1-3":"Próximamente: cierre de B1 con más conversación y fluidez.",
"b2-1":"Próximamente: se abrirá más adelante, tras B1.","b2-2":"Próximamente: se abrirá más adelante, tras B1.","b2-3":"Próximamente: se abrirá más adelante, tras B1."};
function shell(title,sub,html,active){
 document.body.innerHTML=`<div class="shell" id="shell"><aside class="side" id="sideNav"><div class="side-top">
 <a class="brand" href="/"><img src="/assets/logo-mo.png" width="120" height="120" alt="Spanish with Mo"><span><b>Spanish with Mo</b><br><small>Habla desde la primera sesión</small></span></a>
 <nav class="nav" aria-label="Principal">${NAV.map((n,i)=>(i===0?'<span class="ia-group">Aprende</span>':i===5?'<span class="ia-group">Tu curso</span>':i===12?'<span class="ia-group">Cuenta</span>':"")+`<a href="${n[1]}" class="${n[1]===active?"on":""}"${n[1]===active?' aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${n[2]}"/></svg><span>${n[0]}</span></a>`).join("")}</nav></div>
 <div class="foot"><a class="logout" href="/login/">Entrar</a></div></aside>
 <a class="skip-link" href="#contenido">Saltar al contenido</a><main class="main"><div class="content" id="contenido"><button class="btn" id="burger" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="sideNav"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg> Menú</button>
 <div class="crumb">Spanish with Mo</div><h1>${title}</h1><p class="sub">${sub}</p>${html}</div></main>${mobileNavHtml((STUDENT_NAV.find(n=>n[1]===active)||[])[3]||"")}</div>`;
 /* D44: drawer owned by swm-student-nav initDrawer (parity). */
 const shellEl=document.getElementById("shell");
 initDrawer({shell:shellEl,side:shellEl?shellEl.querySelector(".side"):null,burger:document.getElementById("burger"),more:document.getElementById("mobileMore")});
}
const WA=t=>`https://wa.me/201093486391?text=${encodeURIComponent(t)}`;
const METODO=`<p><b>Cómo es la clase:</b> 120 minutos en vivo por Zoom · siete pasos: escucha, gramática simple, vídeo real, vocabulario y lectura, conversación, práctica y cierre. Hablas desde la primera sesión y repasas después con tu material.</p>`;
/* Pass 3: the 7-step session journey, same canonical steps/minutes and
   the same purpose lines the Worker section pages already show
   (goalStrip). Presentation only; no new lesson content. */
const PASOS=[["01","Escucha",15,"Escucha sin leer. Después di en voz alta lo que entendiste."],
["02","Gramática",30,"Nota la estructura en los ejemplos. Después crea tu frase y dila."],
["03","Vídeo",15,"Mira a la persona real. Después responde hablando, no solo eligiendo."],
["04","Vocabulario y lectura",20,"Lee el texto completo, responde las preguntas y usa 3 palabras del banco en frases tuyas en voz alta."],
["05","Conversación",25,"Pregunta, escucha y resume, responde. Escribe tus 3 frases antes de hablar."],
["06","Práctica",10,"Intenta primero sin mirar la respuesta. Corrige después y repite en voz alta."],
["07","Cierre",5,"Di tu reto de la semana en voz alta y déjalo listo para la próxima sesión."]];
const journeyHtml=`<ol class="swm-journey" aria-label="Ruta de la sesión: 7 pasos en 120 minutos">${PASOS.map(p=>`<li><span class="j-num" aria-hidden="true">${p[0]}</span><span class="j-name">${p[1]}<span class="j-why">${p[3]}</span></span><span class="j-min">${p[2]} min</span></li>`).join("")}</ol>`;
const lockTag=`<span class="tag lock" data-lock><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg> Bloqueado · solo alumnos</span>`;
function sessionCard(s){return `<article class="card session-card">${lockTag}<span class="session-num" aria-hidden="true">${s[0]}</span><p class="session-kicker">B1.1 · Sesión ${s[0]} de 8</p><h2>${s[1]}</h2><p>${s[3]}</p><p class="session-open"><a class="btn session-action" href="/sesiones/b1/b1-1/${s[0]}/" aria-label="Ver la sesión ${s[0]}: ${s[1]}">Ver la sesión <span aria-hidden="true">→</span></a></p></article>`}
// Candado de interfaz: el contenido completo solo se abre desde aquí con cuenta
// activada por Mo en su cuenta. Visitante o pendiente ve
// la vista breve. Ojo: en sitio estático una URL directa a /es/clase/… sigue
// abriendo; la protección total exige servir el contenido tras verificación.
/* swm-sesiones-shape-visible-20261229: la respuesta de acceso se valida
   antes de pintar. Un estado desconocido o contradictorio no se convierte
   en activo ni en pendiente: queda sin confirmar y se puede reintentar. */
const esObjetoPlano=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
function accesoDeRespuesta(j){
 if(!esObjetoPlano(j)||j.ok!==true||typeof j.teacher!=="boolean"||!esObjetoPlano(j.access))return"error";
 const estado=j.access.state,sesiones=j.access.sessions;
 if((estado==="owner"||estado==="teacher")&&j.teacher&&sesiones==="all")return"activo";
 if(estado==="assistant"&&j.teacher&&sesiones==="groups")return"asistente";
 if(estado==="active_b11"&&!j.teacher&&sesiones==="b1-1")return"activo";
 if(!j.teacher&&sesiones===null&&["active_other","pending","suspended","finished","unassigned","unverified"].includes(estado))return estado;
 return"error";
}
const ETIQUETA_ACCESO={activo:"Abierta para ti ✓",asistente:"Acceso de equipo · revisa tu grupo",active_other:"Cuenta activa · sin B1.1",pending:"Pendiente de activación",suspended:"Cuenta suspendida",finished:"Curso terminado",unassigned:"Sin grupo asignado",unverified:"Correo sin verificar",error:"Estado no cargado"};
function marcaEstadoAcceso(st){
 document.querySelectorAll("[data-lock]").forEach(el=>{
  el.className="tag"+(st==="activo"?"":" lock is-state");
  el.textContent=ETIQUETA_ACCESO[st]||"Bloqueado · solo alumnos";
 });
}
function mensajeAcceso(st){
 const mensajes={
  asistente:"<b>Acceso de equipo.</b> Esta página no confirma que tu grupo sea B1.1. Entra desde tu panel para abrir solo tus grupos.",
  active_other:"<b>Tu cuenta está activa, pero no abre B1.1.</b> Puede ser otro nivel o falta tu grupo B1.1. Habla con Mo por WhatsApp si crees que es un error.",
  pending:"<b>Tu cuenta está pendiente de activación.</b> Mo activa tu nivel y tu grupo; mientras tanto ves esta vista breve. Si ya pagaste o hablaste con Mo, escríbele por WhatsApp.",
  suspended:"<b>Tu cuenta está suspendida.</b> Por eso ves solo esta vista breve. Habla con Mo por WhatsApp para revisar tu acceso.",
  finished:"<b>Tu curso aparece como terminado.</b> Por eso ves solo esta vista breve. Habla con Mo por WhatsApp si quieres seguir o repasar.",
  unassigned:"<b>Tu cuenta todavía no tiene grupo asignado.</b> Mo tiene que asignarte nivel y grupo para abrir B1.1. Habla con Mo por WhatsApp.",
  unverified:"<b>Tu correo todavía no está verificado.</b> Entra con el enlace seguro de tu correo para que podamos comprobar tu acceso.",
  visitante:"<b>Contenido bloqueado.</b> Esto es una vista breve: la sesión completa (escucha, gramática, vídeo, conversación y práctica) es solo para alumnos con cuenta activada por Mo."
 };
 return mensajes[st]||mensajes.visitante;
}
const bindPassToggles=()=>{document.querySelectorAll("[data-pass-toggle]").forEach(btn=>{
  if(btn.dataset.bound)return;btn.dataset.bound="1";
  const input=document.getElementById(btn.dataset.passToggle);if(!input)return;
  // D81 captura owner: la contrasena arranca SIEMPRE enmascarada; solo
  // el toggle explicito del usuario la desenmascara.
  input.type="password";btn.setAttribute("aria-pressed","false");
  btn.setAttribute("aria-label","Mostrar contraseña");btn.title="Mostrar contraseña";
  const eyeOpen=btn.innerHTML;
  const eyeOff='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 8 10 8a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 8 10 8a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/></svg>';
  btn.addEventListener("click",()=>{const show=input.type==="password";
    const pos=input.selectionStart;input.type=show?"text":"password";
    btn.setAttribute("aria-pressed",String(show));
    btn.setAttribute("aria-label",show?"Ocultar contraseña":"Mostrar contraseña");
    btn.title=show?"Ocultar contraseña":"Mostrar contraseña";
    btn.innerHTML=show?eyeOff:eyeOpen;
    input.focus();try{if(pos!=null)input.setSelectionRange(pos,pos)}catch(e){}});
  const hint=document.getElementById("capsHint");
  if(hint)["keydown","keyup"].forEach(ev=>input.addEventListener(ev,e=>{
    if(e.getModifierState)hint.hidden=!e.getModifierState("CapsLock")}));
})};
async function estadoAcceso(){
 try{
  // Ojo mostrar/ocultar contraseña (patrón estándar): botón type=button,
 // aria-pressed + aria-label, SVG ojo/ojo tachado, foco vuelve al campo
 // sin perder la posición del cursor; aviso de Bloq Mayús.
 bindPassToggles();
 let auth,db,A,fs;
 try{({auth,db,A,fs}=await fb())}catch(e){return"error"}
  const u=await new Promise(r=>{let fired=false;const off=A.onAuthStateChanged(auth,x=>{fired=true;off();r(x)});setTimeout(()=>{if(!fired&&!auth.currentUser)r("__timeout__");else r(auth.currentUser)},4000)});
  if(u==="__timeout__")return"error";
  if(!u)return"visitante";
  const proveedores=Array.isArray(u.providerData)?u.providerData:[];
  if((u.emailVerified===true||proveedores.some(x=>esObjetoPlano(x)&&(x.providerId==="google.com"||x.providerId==="phone")))&&
   typeof u.email==="string"&&TEACHER_EMAILS.includes(u.email.trim().toLowerCase()))return"activo";
  /* swm-gate-timeout-visible-20261229: sin timeout, las etiquetas de
     acceso podían no resolverse nunca; el timeout cae en "error"
     honesto, nunca en visitante/pendiente inventado. */
  const ctl=("AbortController" in window)?new AbortController():null;
  const timer=ctl?setTimeout(()=>ctl.abort(),15000):null;
  try{const t=await Promise.race([u.getIdToken(),new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),15000))]);
   const r=await fetch("/api/me",{headers:{Authorization:"Bearer "+t},signal:ctl?ctl.signal:undefined});
   const j=await r.json().catch(()=>null);
   if(!r.ok)return"error";
   return accesoDeRespuesta(j);}catch(e){return"error"}finally{if(timer)clearTimeout(timer)}
 }catch(e){return"error"}
}
function marcaAbierto(){marcaEstadoAcceso("activo")}
// swm-sesiones-access-visible-20261229: un fallo de red/servicio al comprobar
// el acceso NO es "visitante" ni "pendiente": se dice y se puede reintentar.
function avisoAccesoError(){if(document.getElementById("accError"))return;const g=document.querySelector(".grid");if(!g)return;
 const d=document.createElement("div");d.id="accError";d.className="access-alert";d.setAttribute("role","alert");
 d.innerHTML="<b>No se pudo comprobar tu acceso.</b> Las etiquetas de estado de esta página pueden no ser tu estado real: no significa que no tengas acceso. Revisa tu conexión y reintenta. <button type=\"button\" id=\"accRetry\">Reintentar</button>";
 g.parentNode.insertBefore(d,g);const b=document.getElementById("accRetry");if(b)b.onclick=()=>location.reload()}
export function sesiones(){
 const p=location.pathname.replace(/\/+$/,"").split("/").filter(Boolean); // sesiones[,level[,sub[,n]]]
 const lv=LEVELS.find(l=>l[0]===p[1]);
 if(p.length===4&&lv&&lv[0]==="b1"&&p[2]==="b1-1"&&/^0?[1-8]$/.test(p[3])){const s=S8[parseInt(p[3],10)-1];
  if(s){const n=parseInt(s[0],10),prev=S8[n-2],next=S8[n];
   shell(`Sesión ${s[0]} · ${s[1]}`,`B1.1 · Sesión ${s[0]} de 8 · vista breve`,
   `<nav class="swm-crumb" aria-label="Ruta"><a href="/sesiones/">Niveles</a><span aria-hidden="true">›</span><a href="/sesiones/b1/">B1</a><span aria-hidden="true">›</span><a href="/sesiones/b1/b1-1/">B1.1</a><span aria-hidden="true">›</span><span aria-current="page">Sesión ${s[0]}</span></nav>
   <section class="card detail-card" aria-labelledby="detailTitle"><p class="sessions-kicker">B1.1 · Sesión ${s[0]} de 8</p>${lockTag}<h2 id="detailTitle">${s[1]}</h2><p><b>Al final de esta sesión:</b> ${s[3]}</p>
    <h3>Elige cómo trabajar esta sesión</h3>
    <div class="swm-modes" role="group" aria-label="Dos modos de aprendizaje">
     <a class="swm-mode swm-mode-live" href="/es/clase/${s[2]}/"><span class="swm-mode-kicker">Con tu profesor · Zoom · 120 min</span><span class="swm-mode-name">En clase</span><span class="swm-mode-why">La sesión en vivo, paso a paso: escucha, responde, habla y participa con tu grupo.</span><span class="swm-mode-go">Entrar a la clase →</span></a>
     <a class="swm-mode swm-mode-book" href="/sesiones/b1/b1-1/${s[0]}/libro/"><span class="swm-mode-kicker">Después de clase · Móvil e impreso</span><span class="swm-mode-name">Libro de estudio</span><span class="swm-mode-why">Tu libro para repasar solo: gramática, palabras, lectura y conversación, sin respuestas.</span><span class="swm-mode-go">Abrir el libro →</span></a>
    </div>
    <p class="swm-mode-pdf"><a href="/sesiones/b1/b1-1/${s[0]}/libro/libro.pdf" download>Descargar el libro en PDF (A4, para imprimir)</a> · <a href="/repaso/">Ir a Repaso</a></p>
    <h3>Tu ruta de hoy · 7 pasos en 120 minutos</h3>${journeyHtml}${METODO}
    <p id="accmsg" class="detail-status" role="status" aria-live="polite"><b>Comprobando tu acceso…</b> El contenido completo es solo para alumnos con cuenta activada por Mo.</p>
    <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, quiero acceso al curso B1.1 de Spanish with Mo")}" target="_blank" rel="noopener">Pedir acceso por WhatsApp</a>
    <a class="btn" href="/login/">Solicitar acceso</a><a class="btn" href="/login/?next=/sesiones/b1/b1-1/${s[0]}/">Ya tengo cuenta · Entrar</a></p>
    <nav class="swm-seq" aria-label="Sesión anterior y siguiente">${prev?`<a href="/sesiones/b1/b1-1/${prev[0]}/"><span aria-hidden="true">←</span> Sesión ${prev[0]} · ${prev[1]}</a>`:"<span></span>"}${next?`<a href="/sesiones/b1/b1-1/${next[0]}/">Sesión ${next[0]} · ${next[1]} <span aria-hidden="true">→</span></a>`:"<span></span>"}</nav>
    <p class="detail-back"><a href="/sesiones/b1/b1-1/"><span aria-hidden="true">←</span> Ver las 8 sesiones de B1.1</a></p></section>`,"/sesiones/");
   estadoAcceso().then(st=>{const m=document.getElementById("accmsg");if(!m)return;
    if(st==="activo"){m.innerHTML="<b>Acceso activo ✓</b> Elige: <b>En clase</b> para la sesión en vivo o <b>Libro de estudio</b> para repasar después.";marcaAbierto()}
    else if(st==="error"){marcaEstadoAcceso(st);m.innerHTML="<b>No se pudo comprobar tu acceso.</b> No significa que estés bloqueado ni pendiente: puede ser tu conexión. <button type=\"button\" id=\"accRetry\">Reintentar</button>";const b=document.getElementById("accRetry");if(b)b.onclick=()=>location.reload()}
    else{marcaEstadoAcceso(st);m.innerHTML=mensajeAcceso(st)}});
   return}}
 if(p.length===3&&lv&&Object.prototype.hasOwnProperty.call(SUBDESC,p[2])&&p[2].startsWith(lv[0]+"-")){
   const sub=p[2],label=sub.toUpperCase().replace("-",".");
   if(sub==="b1-1"){shell("Sesiones B1.1","Activo ahora · 8 sesiones en vivo por Zoom. Vista breve para todos; contenido completo solo con cuenta activada por Mo.",
     `<div class="grid sessions-grid">${S8.map(sessionCard).join("")}</div>
      <section class="card sessions-cta" aria-labelledby="entrarTitle"><p class="sessions-kicker">B1.1 · Activo ahora</p><h2 id="entrarTitle">¿Quieres entrar?</h2><p>Pide tu acceso y Mo activa tu cuenta y tu grupo. En esta página no se paga nada: el precio y el pago se hablan con Mo por WhatsApp.</p>
      <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, quiero acceso al curso B1.1 de Spanish with Mo")}" target="_blank" rel="noopener">Pedir acceso por WhatsApp</a><a class="btn" href="/login/">Solicitar acceso</a><a class="btn" href="/login/?next=/sesiones/b1/b1-1/">Ya tengo cuenta · Entrar</a></p></section>`,"/sesiones/");
     estadoAcceso().then(st=>{marcaEstadoAcceso(st);if(st==="error")avisoAccesoError()});return}
   shell("Sesiones "+label,SUBDESC[sub]||"Este subnivel se construye sesión a sesión con Mo.",
     `<section class="card detail-card" aria-labelledby="detailTitle"><p class="sessions-kicker">Nivel ${label}</p><span class="tag lock">Próximamente</span><h2 id="detailTitle">${label} · Próximamente</h2><p>${SUBDESC[sub]||""}</p>${METODO}
      <p>Ahora está activo <b>B1.1</b> con sus 8 sesiones. Si te interesa <b>${label}</b>, escríbele a Mo por WhatsApp y pregúntale cuándo se abre.</p>
      <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, me interesa "+label+" en Spanish with Mo. ¿Cuándo se abre?")}" target="_blank" rel="noopener">Preguntar por WhatsApp</a>
      <a class="btn" href="/sesiones/b1/b1-1/">Ver B1.1 activo →</a><a class="btn" href="/es/test-nivel.html">Test de nivel</a></p></section>`,"/sesiones/");return}
 if(p.length===2&&lv){shell("Nivel "+lv[1],lv[3],
   `<div class="grid">${[1,2,3].map(i=>{const id=lv[0]+"-"+i,lab=lv[1]+"."+i,on=id==="b1-1";
     return `<article class="card level-card${on?" is-active":""}"><span class="tag${on?"":" lock"}">${on?"Activo · 8 sesiones":"Próximamente"}</span><p class="session-kicker">Nivel ${lv[1]}</p><h2>${lab}</h2><p>${SUBDESC[id]||""}</p><p class="session-open"><a class="btn session-action" href="/sesiones/${lv[0]}/${id}/" aria-label="${on?"Ver las 8 sesiones":"Ver vista breve"} de ${lab}">${on?"Ver las 8 sesiones":"Ver vista breve"} <span aria-hidden="true">→</span></a></p></article>`}).join("")}</div>`,"/sesiones/");return}
 if(p.length!==1||p[0]!=="sesiones"){shell("Dirección no encontrada","Esta dirección no corresponde a una sesión.",
   `<section class="card detail-card" aria-labelledby="detailTitle"><p class="sessions-kicker">Spanish with Mo</p><span class="tag lock is-state">Estado sin confirmar</span><h2 id="detailTitle">Esta dirección no corresponde a una sesión.</h2><p>Puede estar incompleta o tener un número que no existe. Elige un nivel o entra a B1.1 activo.</p>
    <p class="row"><a class="btn navy" style="width:auto" href="/sesiones/b1/b1-1/">Ver B1.1 activo</a><a class="btn" href="/sesiones/">Ver niveles</a></p></section>`,"/sesiones/");return}
 shell("Niveles y sesiones","9 subniveles · A1.1 a B1.3. Activo ahora: B1.1 con sus 8 sesiones. Vista breve para todos; contenido completo solo con cuenta activada por Mo.",
  `<div class="grid sessions-grid">${LEVELS.filter(l=>l[0]!=="b2").map(l=>`<article class="card level-card${l[0]==="b1"?" is-active":""}"><span class="tag${l[0]==="b1"?"":" lock"}">${l[0]==="b1"?"Activo · B1.1":"Próximamente"}</span><span class="session-num" aria-hidden="true">${l[1]}</span><p class="session-kicker">Nivel ${l[1]}</p><h2>${l[2]}</h2><p>${l[3]}</p><p class="level-subs">${l[1]}.1 · ${l[1]}.2 · ${l[1]}.3</p><p class="session-open"><a class="btn session-action" href="/sesiones/${l[0]}/" aria-label="Ver nivel ${l[1]} ${l[2]}">Ver nivel <span aria-hidden="true">→</span></a></p></article>`).join("")}</div>
   <section class="card sessions-cta" aria-labelledby="entrarTitle"><p class="sessions-kicker">B1.1 · Activo ahora</p><h2 id="entrarTitle">¿Quieres entrar a B1.1?</h2><p>Pide tu acceso y Mo activa tu cuenta y tu grupo. En esta página no se paga nada.</p>
   <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, quiero acceso al curso B1.1 de Spanish with Mo")}" target="_blank" rel="noopener">Pedir acceso por WhatsApp</a><a class="btn" href="/login/">Solicitar acceso</a><a class="btn" href="/login/?next=/sesiones/b1/b1-1/">Ya tengo cuenta · Entrar</a></p></section>`,"/sesiones/");
 estadoAcceso().then(st=>{marcaEstadoAcceso(st);if(st==="error")avisoAccesoError()});
}
const CFG={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": (typeof location!=="undefined"&&location.hostname?location.hostname:"spanish-with-mo.firebaseapp.com"), "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
async function fb(){
 const [{initializeApp,getApps,getApp},A,fs]=await Promise.all([
  import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
  import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"),
  import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")]);
 const app=getApps().length?getApp():initializeApp(CFG);const auth=A.getAuth(app);
 // Sesión normal de sitio web (Mohamed, 2026-12-28): el acceso queda
 // guardado en ESTE dispositivo (browserLocalPersistence, el estándar:
 // Gmail/Facebook) hasta pulsar Salir; no hay que entrar cada hora.
 // El token de seguridad dura 1 hora y se renueva solo en silencio
 // (swm-session-keeper en swm-theme.js repone la cookie cada 50 min).
 try{await A.setPersistence(auth,A.browserLocalPersistence)}catch(e){}
 return{auth,db:fs.getFirestore(app),A,fs};
}
const $=id=>document.getElementById(id);
const OWNER_EMAILS=["mohammed.kh01093@gmail.com","spanishwithmo.egy@gmail.com"];const TEACHER_EMAILS=OWNER_EMAILS;
function msg(t,ok){const m=$("m");if(!m)return;m.textContent=t;m.className="msg "+(ok===true?"ok":ok==="info"?"info":"err")}
/* swm-login-shape-visible-20261229: destino, recuerdo local, enlace de
   correo, código SMS y solicitud guardada se validan por forma/estado.
   Un dato roto no se convierte en cuenta, nivel ni código vigente. */
const rutaSegura=v=>typeof v==="string"&&v.length<=512&&v.startsWith("/")&&!v.startsWith("//")&&!/[\\\s\u0000-\u001f\u007f]/.test(v)&&!/^\/(?:login|register|forgot-password|reset-password|mfa|api)(?:\/|\?|#|$)/.test(v)?v:null;
const next=()=>rutaSegura(new URLSearchParams(location.search).get("next"));
const conPlazo=(promesa,ms)=>{let t;return Promise.race([promesa,new Promise((_,rej)=>{t=setTimeout(()=>rej(Object.assign(new Error("timeout"),{code:"swm/timeout"})),ms)})]).finally(()=>clearTimeout(t))};
/* D81 login tabs + estados explicitos (2027-01-02): confirmar sesion
   en servidor ANTES de navegar, con estado distinguible. Nunca la
   frase ambigua como estado final: verificando / credenciales
   invalidas / sin conexion (reintento sin reenviar credenciales) /
   cuenta pendiente de activacion / servidor. Maximo un movimiento
   automatico (regla 41): pendiente no navega solo, ofrece su panel. */
async function destinoPorRol(u){
 const n=next();
 const ctl=("AbortController" in window)?new AbortController():null;
 const timer=ctl?setTimeout(()=>ctl.abort(),15000):null;
 let j=null;
 try{const t=await conPlazo(u.getIdToken(true),15000);
  const r=await fetch("/api/access-cookie",{method:"POST",signal:ctl?ctl.signal:undefined,
   headers:{Authorization:"Bearer "+t}});
  if(r.status===401||r.status===403)return{estado:"credenciales"};
  const datos=await r.json().catch(()=>null);
  // D82.1: ok+rol no basta. El Worker debe confirmar tambien un estado
  // de acceso conocido y coherente con ese rol; una respuesta parcial,
  // vieja o contradictoria nunca pinta el exito ni navega.
  const estadoAcceso=esObjetoPlano(datos)&&esObjetoPlano(datos.access)
   ?String(datos.access.state||""):"";
  const estadosValidos=datos&&datos.role==="student"
   ?["active_b11","active_other","pending","unassigned","suspended","finished","unverified"]
   :[datos&&datos.role];
  if(!r.ok||!esObjetoPlano(datos)||datos.ok!==true||
   !["owner","teacher","assistant","student"].includes(datos.role)||
   !estadosValidos.includes(estadoAcceso))
   return{estado:"servidor"};
  j=datos;
 }catch(e){
  const codigo=String(e&&e.code||"");
  if(/user-token-expired|invalid-user-token|user-disabled|user-not-found/.test(codigo))
   return{estado:"credenciales"};
  return{estado:"sin-conexion"}}finally{if(timer)clearTimeout(timer)}
 try{localStorage.setItem("swm_session","1")}catch(e){}
 const role=j.role;
 const teacher=["owner","teacher","assistant"].includes(role);
 const activeB11=esObjetoPlano(j.access)&&j.access.state==="active_b11";
 const accessState=esObjetoPlano(j.access)?String(j.access.state||""):"";
 const teacherRoute=n&&/^\/(app\/(profesor|alumnos|rendimiento|tareas|calendario|herramientas|acceso|bi)|profesor|gestion|solicitudes)(\/|$)/.test(n);
 const b11Route=n&&/^\/(es\/clase\/b11-|mis-tareas|notificaciones|comunidad|recursos|biblioteca|calendario|asistencia|directorio|historial|pagos|progreso)(\/|$)/.test(n);
 if(role==="assistant"&&n&&/^\/(app\/(profesor|rendimiento|herramientas|acceso|bi)|pagos|gestion|solicitudes)(\/|$)/.test(n))return{estado:"ok",dest:"/app/alumnos/"};
 if(teacher)return{estado:"ok",dest:(!n||n==="/panel/"||n==="/perfil/"||n==="/mis-tareas/")?(role==="owner"?"/app/profesor/":"/app/alumnos/"):n};
 if(!activeB11&&["pending","unassigned","suspended","finished","active_other","unverified"].includes(accessState)&&
  !(n&&/^\/(panel|perfil|configuracion)(\/|$)/.test(n)))
  return{estado:"pendiente",accessState,dest:"/panel/"};
 if(teacherRoute||(b11Route&&!activeB11))return{estado:"ok",dest:"/panel/"};
 const dest=rutaSegura(j.destination);
 return{estado:"ok",dest:n||(dest&&!/^\/(app\/|profesor|gestion|solicitudes)(\/|$)/.test(dest)?dest:null)||"/panel/"};
}
const MENSAJE_PENDIENTE={
 pending:"Tu cuenta está pendiente de activación. Mo activa tu nivel y tu grupo; todavía no se abren las sesiones. Cuando te active, entra otra vez y verás tu clase.",
 unassigned:"Tu cuenta aún no tiene grupo asignado. Mo te asigna nivel y grupo; todavía no se abren las sesiones.",
 suspended:"Tu cuenta está suspendida por ahora. Escríbele a Mo por WhatsApp para reactivarla; las sesiones no se abren mientras tanto.",
 finished:"Tu curso terminó. Escríbele a Mo si quieres seguir con el siguiente nivel.",
 active_other:"Tu cuenta está activa, pero no en B1.1. Las sesiones B1.1 no se abren con esta cuenta.",
 unverified:"Tu correo aún no está verificado. Entra con el enlace seguro que te enviamos a tu correo."};
let confirmacionSeq=0;
async function irDestino(u){
 const seq=++confirmacionSeq;
 const go=$("go"),google=$("google");
 const busy=on=>{[go,google].forEach(b=>{if(!b)return;b.disabled=!!on;
   if(on)b.setAttribute("aria-busy","true");else b.removeAttribute("aria-busy")})};
 let btn=$("retryConfirm");
 const accion=(texto,fn)=>{if(!btn){btn=document.createElement("button");
   btn.id="retryConfirm";btn.type="button";btn.className="retry-access";
   const m=$("m");if(m&&m.parentNode)m.parentNode.insertBefore(btn,m.nextSibling)}
  ["retryLoginLoad","retryAccess","retrySalir"].forEach(id=>{const o=$(id);if(o)o.hidden=true});
  btn.textContent=texto;btn.hidden=false;btn.disabled=false;
  btn.removeAttribute("aria-busy");btn.onclick=fn;btn.focus()};
 if(btn)btn.hidden=true;
 busy(true);msg("Verificando tu sesión…","info");
 let res=await destinoPorRol(u);
 if(seq!==confirmacionSeq)return false;
 // Un reintento silencioso ante fallo transitorio de confirmacion
 // (red/JWKS/servidor) antes de mostrar estado; nunca reenvia
 // credenciales, solo re-confirma la sesion ya abierta.
 if(res.estado==="sin-conexion"||res.estado==="servidor"){
  await new Promise(r=>setTimeout(r,800));res=await destinoPorRol(u);
  if(seq!==confirmacionSeq)return false}
 if(res.estado==="ok"){msg("Entraste ✓",1);location.href=res.dest;return true}
 busy(false);
 if(res.estado==="pendiente"){
  msg(MENSAJE_PENDIENTE[res.accessState]||MENSAJE_PENDIENTE.pending);
  accion("Ir a mi panel",()=>{location.href="/panel/"});return false}
 if(res.estado==="credenciales"){
  msg("Credenciales inválidas: tu sesión no se pudo validar. Escribe tu correo o teléfono y entra otra vez.");
  accion("Entrar otra vez",()=>{if($("email"))$("email").focus()});return false}
 msg(res.estado==="sin-conexion"
  ?"Sin conexión: no se pudo confirmar tu acceso. No significa que no tengas cuenta. Revisa tu internet y pulsa «Reintentar»."
  :"El servidor no confirmó tu acceso ahora. No significa que no tengas cuenta. Espera un momento y pulsa «Reintentar».");
 accion("Reintentar",async()=>{btn.disabled=true;btn.setAttribute("aria-busy","true");
  if(!await irDestino(u)&&btn){btn.disabled=false;btn.removeAttribute("aria-busy")}});
 return false;
}
/* swm-auth-aux-shape-visible-20261229: register/forgot/reset/mfa no
   inventan nivel, no prometen enlace sin enviarlo, no piden contraseña
   sin código y la verificación en dos pasos no usa prompt() que dejaba
   «Un momento…» para siempre al cancelar. */
export async function authPage(kind){
 if(!["login","register","forgot","reset","mfa"].includes(kind))return;
 const T={login:["Entrar","Entra con tu cuenta para ver tus sesiones, tareas y calendario."],
  register:["Solicitar acceso","Escribe tus datos. Mo revisa tu solicitud y activa tu nivel y tu grupo. Sin contraseña."],
  forgot:["Crear / recuperar contraseña","Solo profesor: escribe tu correo de profesor y te enviamos un enlace seguro para crear tu contraseña. El alumno no usa contraseña."],
  reset:["Contraseña nueva","Escribe tu contraseña nueva."],
  mfa:["Verificación en dos pasos","Protege tu cuenta con un segundo paso al entrar."]}[kind];
 const NIVELES_SOLICITUD=["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3"];
 const fields=kind==="register"?`<label for="name">Nombre</label><input id="name" name="name" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="next" maxlength="80" placeholder="Tu nombre" aria-describedby="m" required><label for="phone">Teléfono / WhatsApp</label><input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" maxlength="24" placeholder="+20 1xx xxx xxxx" aria-describedby="m" required><label for="level">Nivel</label><select id="level" name="level" aria-describedby="m" required><option value="">Elige tu nivel</option>${NIVELES_SOLICITUD.map(l=>`<option>${l}</option>`).join("")}</select>`:"";
 const mail=kind!=="reset"&&kind!=="mfa"?`<label for="email">Correo</label><input id="email" name="email" type="email" dir="ltr" autocomplete="email" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" maxlength="254" placeholder="tu@correo.com" aria-describedby="m" required>`:"";
 const eyeBtn=`<button type="button" class="pass-toggle" data-pass-toggle="pass" aria-label="Mostrar contraseña" aria-pressed="false" title="Mostrar contraseña"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
 const pass=(kind==="reset"||kind==="forgot")?`<label for="pass">${kind==="forgot"?"Contraseña nueva (opcional, solo si ya entraste con Google con este correo)":"Contraseña nueva"}</label><div class="pass-wrap"><input id="pass" name="password" type="password" dir="ltr" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="128" placeholder="••••••••" aria-describedby="capsHint m"${kind==="reset"?" required":""}>${eyeBtn}</div><p class="caps-hint" id="capsHint" hidden>Bloq Mayús está activado.</p>${kind==="forgot"?`<p class="sub">Déjala vacía y te enviamos un enlace seguro. Escríbela solo si ya estás dentro con Google con este mismo correo.</p>`:""}`:"";
 const mfaFields=kind==="mfa"?`<div id="mfaSetup" hidden><label for="mfaSecret">Clave para tu app de códigos</label><input id="mfaSecret" type="text" readonly autocomplete="off" spellcheck="false" aria-describedby="m"><label for="mfaCode">Código de 6 números</label><input id="mfaCode" name="mfaCode" type="text" dir="ltr" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="123456" aria-describedby="m"><button id="mfaCancel" class="retry-access" type="button">Cancelar</button></div>`:"";
 const btn={login:"Continuar",register:"Enviar solicitud",forgot:"Enviar enlace",reset:"Guardar contraseña",mfa:"Activar verificación"}[kind];
 const standaloneLogin=!!document.getElementById("login-form")||!!document.getElementById("auth-form");
 if(!standaloneLogin){document.body.innerHTML=`<a class="skip-link" href="#contenido">Saltar al formulario</a><main class="auth-wrap" id="contenido"><section class="auth-card" aria-labelledby="auth-title">
  <a class="auth-brand" href="/"><img src="/assets/logo-mo.png" alt="" width="120" height="120"><span>Spanish with Mo</span></a>
  <p class="auth-kicker">${kind==="register"?"Acceso con Mo":kind==="mfa"?"Seguridad de tu cuenta":"Solo profesor"}</p>
  <h1 id="auth-title">${T[0]}</h1><p class="sub">${T[1]}</p>
  <form id="auth-aux-form" novalidate>${fields}${mail}${pass}${mfaFields}
  <button id="go" type="submit">${btn}</button>
  ${kind==="register"?`<div class="or" aria-hidden="true">o</div><button id="google" class="google-btn" type="button">Continuar con Google</button>`:""}
  <p class="msg" id="m" role="status" aria-live="polite"></p></form>
  <nav class="auth-links" aria-label="Acceso">${kind!=="login"?`<a href="/login/">Ya tengo acceso · Entrar</a>`:`<a href="/forgot-password/">¿Olvidaste tu contraseña?</a>`}
  ${kind!=="register"&&kind!=="login"&&kind!=="forgot"?`<a href="/register/">Solicitar acceso</a>`:""}</nav></section></main>`;
  document.getElementById("auth-aux-form").addEventListener("submit",e=>{e.preventDefault()});}
 bindPassToggles();
 let auth,db,A,fs;
 try{({auth,db,A,fs}=await conPlazo(fb(),20000))}catch(e){msg("No se pudo conectar con el servicio de acceso. Revisa tu internet y recarga la página.");return}
 // swm-salir-param-visible-20261229: ?salir=1 solo dice «Sesión cerrada»
 // si Firebase cerró Y la cookie de acceso confirmó el borrado. Antes
 // ambos fallos se tragaban y se anunciaba un cierre que no existía.
 // swm-authmode-timeout-visible-20261229: comprobar el tipo de cuenta y
 // borrar la cookie tenían fetch sin plazo: una conexión colgada dejaba
 // «Continuar»/«Cerrando sesión…» para siempre, y un fallo de auth-mode
 // se leía como «no es staff» sin prueba.
 const fetchPlazo=async(url,opts,ms)=>{const ctl=("AbortController" in window)?new AbortController():null;
  const timer=ctl?setTimeout(()=>ctl.abort(),ms):null;
  try{return await fetch(url,{...(opts||{}),signal:ctl?ctl.signal:undefined})}
  finally{if(timer)clearTimeout(timer)}};
 // true=staff, false=no staff confirmado, null=no se pudo comprobar.
 const esStaffConfirmado=async(email)=>{try{
   const r=await fetchPlazo("/api/auth-mode?email="+encodeURIComponent(email),null,8000);
   if(!r.ok)return null;const j=await r.json();return typeof j.staff==="boolean"?j.staff:null;
  }catch(e){return null}};
 const cerrarSesionVisible=async()=>{
  msg("Cerrando sesión…","info");
  let cookieOk=false;
  for(let i=0;i<2&&!cookieOk;i++){try{const r=await fetchPlazo("/api/access-cookie",{method:"DELETE"},8000);cookieOk=!!r.ok}catch(e){}}
  /* swm-salir-timeout-visible-20261229: signOut sin plazo dejaba
     «Cerrando sesión…» para siempre; un timeout no prueba que siga dentro. */
  let signOk=false,signTimeout=false;
  try{let timer;try{await Promise.race([A.signOut(auth),new Promise((_,rej)=>{timer=setTimeout(()=>rej(Object.assign(new Error("timeout"),{swmTimeout:true})),15000)})]);signOk=true}finally{clearTimeout(timer)}}
  catch(e){signTimeout=!!(e&&e.swmTimeout)}
  let b=$("retrySalir");
  if(signOk&&cookieOk){try{localStorage.removeItem("swm_session")}catch(e){}
    if(b)b.hidden=true;msg("Sesión cerrada. Hasta pronto.",1);return true}
  if(!b){b=document.createElement("button");b.id="retrySalir";b.type="button";b.className="retry-access";b.textContent="Reintentar cerrar sesión";
    const m=$("m");if(m&&m.parentNode)m.parentNode.insertBefore(b,m.nextSibling)}
  ["retryConfirm","retryLoginLoad","retryAccess"].forEach(id=>{const o=$(id);if(o)o.hidden=true});
  b.hidden=false;b.disabled=false;b.removeAttribute("aria-busy");
  b.onclick=async()=>{if(b.disabled)return;b.disabled=true;b.setAttribute("aria-busy","true");
    if(!await cerrarSesionVisible()){b.disabled=false;b.removeAttribute("aria-busy")}};
  if(signOk){try{localStorage.removeItem("swm_session")}catch(e){}
    msg("Cierre parcial: saliste de tu cuenta, pero el sitio no confirmó el cierre completo. Si este teléfono es compartido, pulsa «Reintentar» antes de entregarlo.")}
  else if(signTimeout)msg("No se confirmó el cierre de sesión: puede haberse cerrado o seguir abierta. Revisa tu conexión y pulsa «Reintentar»; en un teléfono compartido no lo entregues hasta confirmar el cierre.");
  else msg("No se pudo cerrar sesión. Sigues dentro de tu cuenta: revisa tu conexión y pulsa «Reintentar».");
  b.focus();return false;
 };
 if(new URLSearchParams(location.search).get("salir"))await cerrarSesionVisible();
 else if(standaloneLogin)msg("","info");
 // Alumno sin contraseña: enlace seguro al correo. Profesor (owner
 // Spanish with Mo + 93) entra con correo y contraseña; 647 es alumno.
 let teacherMode=false;
 const normMail=v=>String(v||"").trim().toLowerCase().replace(/@googlemail\.com$/,"@gmail.com");
 const isOwnerMail=v=>OWNER_EMAILS.includes(normMail(v));
 // Referencia Manus: «Último uso» solo si hay registro local real de
 // este dispositivo; nunca se inventa. Cambiar cuenta limpia el
 // recuerdo y Google siempre abre el selector (select_account).
 const correoValido=v=>typeof v==="string"&&v.trim().length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
 const telefonoRecordadoValido=v=>{if(typeof v!=="string"||v.length>24)return false;const x=v.replace(/[\s\-()]/g,"");return /^\+[1-9]\d{7,14}$/.test(x)||/^01[0125]\d{8}$/.test(x)};
 const idRecordadoValido=(method,id)=>method==="google"?(id===""||correoValido(id)):method==="email"?correoValido(id):method==="phone"?telefonoRecordadoValido(id):false;
 const rememberLogin=(method,id)=>{const limpio=typeof id==="string"?id.trim():"";
   if(!idRecordadoValido(method,limpio))return;
   try{localStorage.setItem("swm_last_login",JSON.stringify({method,id:limpio}))}catch(e){}};
 const payloadSolicitudValido=(reg,user)=>{
   if(!esObjetoPlano(reg)||!user||!correoValido(user.email))return null;
   const txt=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
   const fullName=txt(reg.full_name,80)||txt(user.displayName,80);
   const phone=txt(reg.phone,24);
   if(fullName.length<3||!/^\+?\d{8,15}$/.test(phone.replace(/[\s\-()]/g,""))||!NIVELES_SOLICITUD.includes(reg.level))return null;
   return{full_name:fullName,email:normMail(user.email),phone,level:reg.level};};
 const solicitudDatosNoConfirmados=()=>{
   msg("Tu solicitud no se envió porque faltan datos confirmados. Completa tu solicitud en «Solicitar acceso» o escribe a Mo por WhatsApp.");
   let b=$("retryAccess");
   if(!b){b=document.createElement("button");b.id="retryAccess";b.type="button";b.className="retry-access";
     const m=$("m");if(m&&m.parentNode)m.parentNode.insertBefore(b,m.nextSibling)}
   ["retryConfirm","retryLoginLoad","retrySalir"].forEach(id=>{const o=$(id);if(o)o.hidden=true});
   b.textContent="Completar mi solicitud";b.hidden=false;b.disabled=false;b.removeAttribute("aria-busy");
   b.onclick=()=>{location.href="/register/"};b.focus()};
 // swm-access-request-visible-20261229: la solicitud de acceso solo
 // cuenta como enviada si el servidor responde ok. Antes un fallo de
 // red/servidor se tragaba y el alumno entraba creyendo que Mo tenía
 // su solicitud, sin que existiera en D1.
 let solicitudTimeout=false;
 const enviarSolicitudAcceso=async payload=>{
   /* swm-gate-timeout-visible-20261229 */
   solicitudTimeout=false;
   const ctl=("AbortController" in window)?new AbortController():null;
   const timer=ctl?setTimeout(()=>{solicitudTimeout=true;ctl.abort()},15000):null;
   try{const r=await fetch("/api/access-request",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload),signal:ctl?ctl.signal:undefined});
     const j=await r.json().catch(()=>({}));
     return r.ok&&esObjetoPlano(j)&&j.ok===true;
   }catch(e){return false}finally{if(timer)clearTimeout(timer)}};
 const solicitudNoEnviada=(payload,user)=>{
   msg(solicitudTimeout?"No se confirmó el envío de tu solicitud: puede haber llegado a Mo. No la reenvíes todavía; pregúntale por WhatsApp o pulsa «Reintentar» si te dice que no la tiene." :"Tu solicitud de acceso NO se envió: puede ser tu conexión. Mo todavía no la tiene. Pulsa «Reintentar» o escríbele por WhatsApp.");
   let b=$("retryAccess");
   if(!b){b=document.createElement("button");b.id="retryAccess";b.type="button";b.className="retry-access";b.textContent="Reintentar enviar mi solicitud";
     const m=$("m");if(m&&m.parentNode)m.parentNode.insertBefore(b,m.nextSibling)}
   ["retryConfirm","retryLoginLoad","retrySalir"].forEach(id=>{const o=$(id);if(o)o.hidden=true});
   b.hidden=false;b.disabled=false;b.removeAttribute("aria-busy");
   b.onclick=async()=>{if(b.disabled)return;b.disabled=true;b.setAttribute("aria-busy","true");msg("Enviando tu solicitud…","info");
     const ok=await enviarSolicitudAcceso(payload);
     if(ok){try{localStorage.removeItem("swm_email_link_reg")}catch(e){}
       b.hidden=true;msg("Solicitud enviada ✓ Mo la revisa y te activa tu nivel y tu grupo.",1);
       setTimeout(async()=>{await irDestino(user)},900);return}
     b.disabled=false;b.removeAttribute("aria-busy");
     msg("Todavía no se pudo enviar tu solicitud. Revisa tu conexión y pulsa «Reintentar», o escribe a Mo por WhatsApp.")};
   b.focus();
 };
 if(kind==="login"){
   let last=null;try{last=JSON.parse(localStorage.getItem("swm_last_login")||"null")}catch(e){}
   if(!esObjetoPlano(last)||!idRecordadoValido(last.method,typeof last.id==="string"?last.id.trim():"")){
     last=null;try{localStorage.removeItem("swm_last_login")}catch(e){}}
   else last={method:last.method,id:last.id.trim()};
   if(last&&last.method==="google"&&$("lastUsed"))$("lastUsed").hidden=false;
   if(last&&last.method!=="google"&&$("email")&&!$("email").value){
     $("email").value=last.id;
     if($("lastAccount")){$("lastAccountId").textContent=last.id;$("lastAccount").hidden=false}
   }
   if(last&&last.method!=="google"&&$("email"))$("email").addEventListener("input",()=>{
     if($("lastAccount"))$("lastAccount").hidden=$("email").value.trim()!==last.id});
   const sw=$("switchAccount");
   if(sw)sw.onclick=()=>{try{localStorage.removeItem("swm_last_login")}catch(e){}
     if($("lastAccount"))$("lastAccount").hidden=true;
     if($("lastUsed"))$("lastUsed").hidden=true;
     if($("email")){if(!last||$("email").value.trim()===last.id)$("email").value="";$("email").focus()}};
 }
 // Alumno sin contraseña: correo (enlace) o teléfono (código SMS de
 // Firebase). El código prueba que el teléfono es suyo: nadie entra
 // escribiendo el número de otro. Profesor solo con correo+contraseña.
 const normPhone=v=>{let x=String(v||"").replace(/[\s\-()]/g,"");
   if(x.startsWith("00"))x="+"+x.slice(2);
   if(/^01[0125]\d{8}$/.test(x))x="+20"+x.slice(1);
   return /^\+[1-9]\d{7,14}$/.test(x)?x:""};
 const isPhoneId=v=>!String(v||"").includes("@")&&!!normPhone(v);
 let phoneConfirm=null,phoneFor="",recaptcha=null;
 const resetPhoneCode=()=>{phoneConfirm=null;phoneFor="";
   const box=$("phoneCode");if(box)box.hidden=true;const rs=$("resendSms");if(rs)rs.hidden=true;
   if($("smsCode"))$("smsCode").value="";
   if($("go"))$("go").textContent="Continuar"};
 const setTeacherMode=on=>{
   teacherMode=!!on;
   const box=$("teacherPass");if(box)box.hidden=!teacherMode;
   if($("go"))$("go").textContent="Continuar";
 };
 // Sin botones extra: si el correo es del profesor (owner Spanish with Mo
 // o 93) aparece la contraseña sola; cualquier alumno (647 incluido)
 // entra con enlace a su correo, sin contraseña.
 if(kind==="login"&&$("email")){
   let syncTimer=null,syncSeq=0;
   const sync=()=>{const v=$("email").value,seq=++syncSeq;
     clearTimeout(syncTimer);
     // Ocultar AL INSTANTE: la contraseña solo existe para staff conocido
     // (owner/teacher/assistant). Alumno o teléfono: nunca se ve.
     if(isOwnerMail(v)){setTeacherMode(true);return}
     setTeacherMode(false);if($("pass"))$("pass").value="";
     if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normMail(v)))return;
     syncTimer=setTimeout(async()=>{
       const staff=await esStaffConfirmado(normMail(v));
       if(seq===syncSeq&&normMail($("email").value)===normMail(v))setTeacherMode(staff===true);
     },350);};
   $("email").addEventListener("input",()=>{sync();
     if(phoneConfirm&&normPhone($("email").value)!==phoneFor){resetPhoneCode();
       msg("Cambiaste el número. Pulsa Continuar para enviar un código nuevo a este teléfono.")}});
   $("email").addEventListener("change",sync);sync();
 }
 const resendSms=$("resendSms");
 if(resendSms)resendSms.onclick=()=>{if(authBusy)return;const numero=$("email")?$("email").value:"";resetPhoneCode();if($("email"))$("email").value=numero;msg("Enviando un código nuevo a este teléfono…","info");$("go").click()};
 const enviarEnlaceAlumno=async(email,reg)=>{
   const n=next();
   const url=location.origin+"/login/"+(n?"?next="+encodeURIComponent(n):"");
   await conPlazo(A.sendSignInLinkToEmail(auth,email,{url,handleCodeInApp:true}),20000);
   try{localStorage.setItem("swm_email_link",email);
     if(reg)localStorage.setItem("swm_email_link_reg",JSON.stringify(reg));
     else localStorage.removeItem("swm_email_link_reg");}catch(e){}
   rememberLogin("email",email);
   msg("Te enviamos un enlace a tu correo ✓ Ábrelo y entras directo, sin contraseña.",1);
 };
 let pendingEmailLink=false;
 if((kind==="login"||kind==="register")&&A.isSignInWithEmailLink(auth,location.href)){
   pendingEmailLink=true;
   let saved="";try{saved=localStorage.getItem("swm_email_link")||""}catch(e){}
   if(!correoValido(saved)){saved="";try{localStorage.removeItem("swm_email_link");localStorage.removeItem("swm_email_link_reg")}catch(e){}}
   else saved=normMail(saved);
   if(saved&&$("email"))$("email").value=saved;
   msg(saved?"Verificando tu sesión…":"Escribe el correo al que te llegó el enlace y pulsa Continuar.",saved?"info":undefined);
   if(saved){
     try{
       const c=await A.signInWithEmailLink(auth,saved,location.href);
       let reg=null;try{reg=JSON.parse(localStorage.getItem("swm_email_link_reg")||"null");
         localStorage.removeItem("swm_email_link")}catch(e){}
       rememberLogin("email",c.user.email||saved);
       if(reg){const payload=payloadSolicitudValido(reg,c.user);
         if(!payload){try{localStorage.removeItem("swm_email_link_reg")}catch(e){}solicitudDatosNoConfirmados();return}
         if(!await enviarSolicitudAcceso(payload)){solicitudNoEnviada(payload,c.user);return}
         try{localStorage.removeItem("swm_email_link_reg")}catch(e){}
         msg("Solicitud enviada ✓ Mo la revisa y te activa tu nivel y tu grupo.",1);
         setTimeout(async()=>{await irDestino(c.user)},900);return}
       if(await irDestino(c.user))return;pendingEmailLink=false;
     }catch(e){msg("Ese enlace ya no sirve. Escribe tu correo y te enviamos otro.");pendingEmailLink=false}
   }
 }
 /* swm-task1-closure-20261229 D19: ya dentro + abrir /login/ va a su
    destino confirmado por rol; enlace de correo, salir y errores de
    permiso/caducidad se quedan en login para cambiar de cuenta. */
 if(kind==="login"&&!pendingEmailLink&&!new URLSearchParams(location.search).get("salir")&&!new URLSearchParams(location.search).get("error")){
   const u0=await conPlazo(new Promise(r=>{const off=A.onAuthStateChanged(auth,x=>{off();r(x)})}),4000).catch(()=>null);
   if(u0){msg("Sesión encontrada. Verificando tu acceso…","info");if(await irDestino(u0))return}
 }
 let mfaSecret=null,mfaEnrolled=false;
 if(kind==="mfa"){
   A.onAuthStateChanged(auth,u=>{
     if(!u){msg("Entra primero con tu cuenta.");$("go").textContent="Entrar";$("go").onclick=()=>location.href="/login/?next=/mfa/";return}
     const factors=A.multiFactor(u).enrolledFactors;
     mfaEnrolled=factors.length>0;
     if(mfaEnrolled){$("go").disabled=true;$("go").textContent="Verificación ya activa";
       if($("mfaSetup"))$("mfaSetup").hidden=true;mfaSecret=null}
     else{$("go").disabled=false;if(!mfaSecret)$("go").textContent="Activar verificación"}
     msg(factors.length?`Verificación activa: ${factors.map(f=>f.displayName||f.factorId).join(", ")}`:"Aún no tienes un segundo paso activo en esta cuenta.",!!factors.length);
   });
 }
 if(kind==="mfa"){
   const cancel=$("mfaCancel");
   if(cancel)cancel.onclick=()=>{mfaSecret=null;if($("mfaSetup"))$("mfaSetup").hidden=true;
     if($("mfaSecret"))$("mfaSecret").value="";if($("mfaCode"))$("mfaCode").value="";
     if($("go"))$("go").textContent="Activar verificación";
     msg("Cancelado. Todavía no activaste la verificación en dos pasos.")};
 }
 if(kind==="reset"&&!new URLSearchParams(location.search).get("oobCode")){
   msg("Este enlace no trae código, así que todavía no puedes guardar una contraseña nueva. Pide un enlace nuevo en «Recuperar contraseña».");
   if($("pass"))$("pass").disabled=true;
   if($("go")){$("go").textContent="Pedir un enlace nuevo";$("go").onclick=()=>location.href="/forgot-password/"}
 }
 const syncForgotBtn=()=>{if(kind!=="forgot"||!$("go"))return;
   const u=auth.currentUser,newPass=$("pass")?$("pass").value:"";
   $("go").textContent=(u&&normMail(u.email)===normMail($("email")?$("email").value:"")&&newPass.length>=6)?"Crear contraseña":"Enviar enlace"};
 if(kind==="forgot"){["email","pass"].forEach(id=>{if($(id))$(id).addEventListener("input",syncForgotBtn)});
   A.onAuthStateChanged(auth,()=>syncForgotBtn())}
 const fieldError=(id,text)=>{const el=$(id);if(el){el.setAttribute("aria-invalid","true");el.focus();el.addEventListener("input",()=>el.removeAttribute("aria-invalid"),{once:true})}msg(text);return false};
 const validate=()=>{
  const email=$("email")?$("email").value.trim():"";
  if(kind==="login"&&phoneConfirm&&normPhone(email)!==phoneFor){resetPhoneCode();
    return fieldError("email","Cambiaste el número. Pulsa Continuar para enviar un código nuevo a este teléfono.")}
  if(kind==="login"&&phoneConfirm&&!/^\d{6}$/.test(($("smsCode")?$("smsCode").value:"").replace(/\s/g,"")))
    return fieldError("smsCode","Escribe el código de 6 números que te llegó por SMS.");
  if(kind==="login"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&!isPhoneId(email))
    return fieldError("email","Escribe tu correo o tu teléfono con código de país, por ejemplo +20 1xx xxx xxxx.");
  if(kind!=="login"&&kind!=="reset"&&kind!=="mfa"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return fieldError("email","Escribe un correo válido, por ejemplo tu@correo.com.");
  if(kind==="login"&&teacherMode&&$("pass").value.length<6)
    return fieldError("pass","Escribe tu contraseña.");
  if(kind==="forgot"&&$("pass")&&$("pass").value&&$("pass").value.length<6)
    return fieldError("pass","La contraseña debe tener al menos 6 caracteres.");
  if(kind==="reset"&&$("pass").value.length<6)
    return fieldError("pass","La contraseña debe tener al menos 6 caracteres.");
  if(kind==="register"&&$("name").value.trim().length<3)
    return fieldError("name","Escribe tu nombre completo.");
  if(kind==="register"&&!/^\+?\d{8,15}$/.test($("phone").value.trim().replace(/[\s\-()]/g,"")))
    return fieldError("phone","Escribe un teléfono/WhatsApp válido con código de país, por ejemplo +20 1xx xxx xxxx.");
  if(kind==="register"&&!NIVELES_SOLICITUD.includes($("level").value))
    return fieldError("level","Elige tu nivel. Si no lo sabes, haz primero el test de nivel.");
  if(kind==="mfa"&&mfaSecret&&!/^\d{6}$/.test(($("mfaCode")?$("mfaCode").value:"").trim()))
    return fieldError("mfaCode","Escribe el código de 6 números de tu app de códigos.");
  return true};
 const friendlyError=e=>{const c=String(e&&e.code||"");
  if(c.includes("swm/timeout"))return "Tardó demasiado y no se confirmó. Revisa tu conexión y pulsa Continuar otra vez.";
  if(c.includes("user-not-found")||c.includes("invalid-login-credentials"))return "Correo o contraseña incorrectos. Pulsa «Olvidé mi contraseña» y te llega un enlace a tu correo.";
  if(c.includes("invalid-credential")||c.includes("wrong-password"))
    return "Correo o contraseña incorrectos. Pulsa «Olvidé mi contraseña» y te llega un enlace a tu correo.";
  if(c.includes("email-already-in-use"))return "Este correo ya tiene cuenta. Entra desde «Ya tengo acceso».";
  if(c.includes("weak-password"))return "La contraseña es demasiado corta: usa al menos 6 caracteres.";
  if(c.includes("invalid-email"))return "El correo no es válido. Escríbelo como tu@correo.com.";
  if(c.includes("too-many-requests"))return "Demasiados intentos. Espera unos minutos y vuelve a probar.";
  if(c.includes("operation-not-allowed"))return "Esa forma de entrar no está activa todavía. Entra con tu correo o con Google, o escribe a Mo por WhatsApp.";
  if(c.includes("invalid-action-code")||c.includes("expired-action-code"))return "Ese enlace ya no sirve. Pide otro con tu correo.";
  if(c.includes("invalid-phone-number"))return "Ese teléfono no es válido. Escríbelo con código de país, por ejemplo +20 1xx xxx xxxx.";
  if(c.includes("invalid-verification-code"))return "Ese código no es correcto. Revisa el SMS y escríbelo otra vez.";
  if(c.includes("code-expired"))return "Ese código caducó. Pulsa Continuar y te enviamos uno nuevo a este teléfono.";
  if(c.includes("captcha"))return "No se pudo comprobar que eres tú. Recarga la página e inténtalo otra vez.";
  if(c.includes("quota"))return "Hoy no se pueden enviar más códigos SMS. Entra con tu correo: te enviamos un enlace.";
  if(c.includes("requires-recent-login"))return "Por seguridad, entra otra vez con tu cuenta y vuelve a intentarlo.";
  if(c.includes("second-factor-already-in-use")||c.includes("maximum-second-factor"))return "Esta cuenta ya tiene un segundo paso activo.";
  if(c.includes("network"))return "Sin conexión. Revisa tu internet y vuelve a intentarlo.";
  return "Algo falló. Inténtalo otra vez."};
 let authBusy=false;
 $("go").onclick=async()=>{
  if(authBusy)return;
  if(kind==="reset"&&!new URLSearchParams(location.search).get("oobCode")){location.href="/forgot-password/";return}
  if(!validate())return;
  authBusy=true;$("go").disabled=true;$("go").setAttribute("aria-busy","true");if($("google"))$("google").disabled=true;msg("Un momento…","info");
  try{
   if(kind==="login"){
     const rawId=$("email").value.trim();
     if(pendingEmailLink&&isPhoneId(rawId)){
       msg("Este enlace es para tu correo, no para un teléfono. Escribe el correo al que te llegó el enlace.");
       if($("email")){$("email").setAttribute("aria-invalid","true");$("email").focus()}return}
     if(phoneConfirm){
       try{const c=await conPlazo(phoneConfirm.confirm($("smsCode").value.replace(/\s/g,"")),20000);
         const usado=phoneFor;resetPhoneCode();rememberLogin("phone",usado);await irDestino(c.user);return}
       catch(e){const code=String(e&&e.code||"");
         if(code.includes("code-expired")){resetPhoneCode();
           msg("Ese código caducó. Pulsa Continuar y te enviamos uno nuevo a este teléfono.");return}
         if(code.includes("invalid-verification-code")){if($("smsCode")){$("smsCode").value="";$("smsCode").focus()}
           msg("Ese código no es correcto. Revisa el SMS y escríbelo otra vez.");return}
         throw e}
     }
     if(isPhoneId(rawId)){
       const phone=normPhone(rawId);
       if(!recaptcha)recaptcha=new A.RecaptchaVerifier(auth,"recaptcha",{size:"invisible"});
       phoneConfirm=await conPlazo(A.signInWithPhoneNumber(auth,phone,recaptcha),30000);
       phoneFor=phone;
       const box=$("phoneCode");if(box)box.hidden=false;const rs=$("resendSms");if(rs)rs.hidden=false;
       if($("go"))$("go").textContent="Entrar con el código";
       msg("Te enviamos un código por SMS ✓ Escríbelo aquí y pulsa Entrar.",1);
       if($("smsCode"))$("smsCode").focus();
       return;
     }
     const email=normMail(rawId);let staffCheck;
     if(pendingEmailLink){
       let c;try{c=await conPlazo(A.signInWithEmailLink(auth,email,location.href),20000)}
       catch(e){pendingEmailLink=false;
         msg("Ese enlace ya no sirve o no es para este correo. Escribe tu correo y pulsa Continuar para recibir otro.");return}
       try{localStorage.removeItem("swm_email_link")}catch(e){}
       rememberLogin("email",email);
       await irDestino(c.user);
     }else if(teacherMode&&(isOwnerMail(email)||await esStaffConfirmado(email)===true)){
       const c=await conPlazo(A.signInWithEmailAndPassword(auth,email,$("pass").value),20000);
       rememberLogin("email",email);
       await irDestino(c.user);
     }else if(isOwnerMail(email)){
       setTeacherMode(true);msg("Escribe tu contraseña y pulsa Continuar.");if($("pass"))$("pass").focus();
     }else if(await (async()=>{const st=await esStaffConfirmado(email);staffCheck=st;return st===null})()){
       msg("No se pudo comprobar tu tipo de cuenta. No significa que no tengas acceso: revisa tu conexión y pulsa Continuar otra vez.");return;
     }else if(staffCheck===true){
       setTeacherMode(true);msg("Escribe tu contraseña y pulsa Continuar.");if($("pass"))$("pass").focus();
     }else{
       await enviarEnlaceAlumno(email,null);
     }
   }
   else if(kind==="register"){
     const email=normMail($("email").value);
     if(isOwnerMail(email)){msg("Este correo ya tiene cuenta. Entra con tu contraseña.");return}
     await enviarEnlaceAlumno(email,{full_name:$("name").value.trim(),phone:$("phone").value.trim(),level:$("level").value});
   }
   else if(kind==="forgot"){
     const email=normMail($("email").value),u=auth.currentUser,newPass=$("pass")?$("pass").value:"";
     if(u&&normMail(u.email)===email&&newPass.length>=6){
       await A.updatePassword(u,newPass);
       msg("Contraseña creada ✓ Ya puedes entrar con tu correo y esta contraseña.",1);
       setTimeout(()=>location.href="/login/",900);
     }else if(u&&newPass.length>=6&&normMail(u.email)!==email){
       msg("Estás dentro con otro correo, así que no se creó ninguna contraseña ni se envió ningún enlace. Cierra sesión, o borra la contraseña escrita y pulsa «Enviar enlace».");return;
     }else{
       // Firebase responde "ok" incluso si el correo no existe
       // (protección anti-enumeración): sin este control, "Enlace
       // enviado" sería falso. Solo staff conocido (owner o
       // teacher/assistant activo en D1) pide enlace; otro correo
       // recibe el error honesto y no se llama a Firebase.
       const staffCheck=isOwnerMail(email)?true:await esStaffConfirmado(email);
       if(staffCheck===null){msg("No se pudo comprobar si este correo es de profesor, así que todavía no se envió ningún enlace. Revisa tu conexión e inténtalo otra vez.");return}
       if(!staffCheck){msg("Este correo no es de profesor, así que no se envió ningún enlace. El alumno entra sin contraseña desde «Entrar» con su correo o su teléfono.");return}
       await A.sendPasswordResetEmail(auth,email,{url:location.origin+"/login/"});
       msg("Enlace enviado ✓ Se envió a tu correo de profesor. Ábrelo (mira también spam), pulsa el enlace y escribe tu contraseña nueva.",1);
     }
   }
   else if(kind==="reset"){
     const code=new URLSearchParams(location.search).get("oobCode");
     if(!code){msg("Este enlace no trae código. Pide uno nuevo en «Recuperar contraseña».");return}
     await A.confirmPasswordReset(auth,code,$("pass").value);msg("Contraseña guardada ✓ Ya puedes entrar.",1);
     setTimeout(()=>location.href="/login/",900);
   }
   else if(kind==="mfa"){
     const u=auth.currentUser;if(!u){location.href="/login/?next=/mfa/";return}
     if(mfaEnrolled){msg("Esta cuenta ya tiene un segundo paso activo.",1);return}
     if(!mfaSecret){
       const session=await A.multiFactor(u).getSession();
       mfaSecret=await A.TotpMultiFactorGenerator.generateSecret(session);
       if($("mfaSecret"))$("mfaSecret").value=mfaSecret.secretKey;
       if($("mfaSetup"))$("mfaSetup").hidden=false;
       $("go").textContent="Confirmar código";
       msg("Añade la clave en tu app de códigos, escribe el código de 6 números y pulsa «Confirmar código». Todavía no está activada.",1);
       if($("mfaCode"))$("mfaCode").focus();
       return;
     }
     await A.multiFactor(u).enroll(A.TotpMultiFactorGenerator.assertionForEnrollment(mfaSecret,$("mfaCode").value.trim()),"App de códigos");
     mfaSecret=null;mfaEnrolled=true;
     if($("mfaSetup"))$("mfaSetup").hidden=true;
     $("go").disabled=true;$("go").textContent="Verificación ya activa";
     msg("Verificación en dos pasos activada ✓",1);
   }
  }catch(e){msg(friendlyError(e));
   const code=String(e&&e.code||"");
   if((code.includes("invalid-credential")||code.includes("wrong-password"))&&$("pass")){$("pass").setAttribute("aria-invalid","true");$("pass").focus();try{$("pass").select()}catch(_){}}
   if(recaptcha){try{recaptcha.clear()}catch(_){}recaptcha=null}}
  finally{authBusy=false;$("go").disabled=false;$("go").removeAttribute("aria-busy");if($("google"))$("google").disabled=false}
 };
 if(standaloneLogin){
   const estado=new URLSearchParams(location.search).get("error");
   if(estado==="unauthorized")msg("Tu cuenta no tiene permiso para esa página. Entra con la cuenta correcta o pide acceso a Mo.");
   else if(estado==="expired"||estado==="session-expired")msg("Tu sesión caducó. Entra otra vez para continuar; no perdiste tu acceso.");
   const f=document.getElementById("login-form")||document.getElementById("auth-form");
   if(f)f.addEventListener("submit",e=>{e.preventDefault()});
 }
 const googleError=e=>{
   const c=e&&e.code||"";
   if(c.includes("popup-blocked")||c.includes("popup-closed")||c.includes("cancelled-popup"))
     return "Google no se abrió. Entra con tu correo: te enviamos un enlace.";
   if(c.includes("unauthorized-domain"))
     return "Google no está disponible aquí. Entra con tu correo: te enviamos un enlace.";
   if(c.includes("network"))return "Sin conexión. Revisa tu internet.";
   if(c.includes("redirect-uri")||c.includes("redirect_uri"))return "Google no está disponible ahora. Entra con tu correo: te enviamos un enlace.";
   return "No se pudo entrar con Google. Entra con tu correo: te enviamos un enlace.";
 };
 const afterGoogle=async(user,reg)=>{
   rememberLogin("google",user.email||"");
   if(kind==="register"||reg){
     const datos=esObjetoPlano(reg)?reg:{full_name:$("name")?$("name").value:"",phone:$("phone")?$("phone").value:"",level:$("level")?$("level").value:""};
     const payload=payloadSolicitudValido(datos,user);
     if(!payload){solicitudDatosNoConfirmados();return}
     if(!await enviarSolicitudAcceso(payload)){solicitudNoEnviada(payload,user);return}
     msg("Solicitud enviada ✓ Mo la revisa y te activa tu nivel y tu grupo.",1);
     setTimeout(async()=>{await irDestino(user)},900);return}
   return await irDestino(user);
 };
 // Resultado del redirect: si la ventana emergente quedó en blanco, este
 // camino entra en la misma pestaña y vuelve aquí con la sesión.
 try{
   const red=await conPlazo(A.getRedirectResult(auth),12000);
   if(!red||!red.user){
     let pend=0;try{pend=Number(sessionStorage.getItem("swm_google_pending"));sessionStorage.removeItem("swm_google_pending");sessionStorage.removeItem("swm_google_reg")}catch(e){}
     const edad=Date.now()-pend;
     if(Number.isFinite(pend)&&pend>0&&edad>=0&&edad<10*60*1000&&!new URLSearchParams(location.search).get("error"))
       msg("Google no terminó. Entra con tu correo: te enviamos un enlace.");
   }
   if(red&&red.user){
     let reg=null;try{reg=JSON.parse(sessionStorage.getItem("swm_google_reg")||"null");sessionStorage.removeItem("swm_google_reg");sessionStorage.removeItem("swm_google_pending")}catch(e){}
     if(await afterGoogle(red.user,reg))return;
   }
 }catch(e){msg(googleError(e))}
 // Google siempre muestra la lista de cuentas del teléfono/navegador:
 // prompt=select_account. En móvil, redirect en la misma pestaña (sin
 // popup que el navegador pueda bloquear); en escritorio, popup.
 const googleProvider=()=>{
   const prov=new A.GoogleAuthProvider();
   prov.setCustomParameters({prompt:"select_account",include_granted_scopes:"false"});
   return prov;
 };
 const esMovil=()=>matchMedia("(max-width:820px)").matches||
   /Android|iPhone|iPad|iPod/i.test(navigator.userAgent||"");
 const irGoogle=async(btn)=>{
   if(kind==="register"){
     if($("name").value.trim().length<3){fieldError("name","Escribe tu nombre completo antes de entrar con Google.");return}
     if(!/^\+?\d{8,15}$/.test($("phone").value.trim().replace(/[\s\-()]/g,""))){fieldError("phone","Escribe un teléfono/WhatsApp válido con código de país antes de entrar con Google.");return}
     if(!NIVELES_SOLICITUD.includes($("level").value)){fieldError("level","Elige tu nivel antes de entrar con Google. Si no lo sabes, haz primero el test de nivel.");return}
   }
   if(authBusy)return;authBusy=true;
   btn.disabled=true;btn.setAttribute("aria-busy","true");if($("go"))$("go").disabled=true;
   msg("Abriendo Google… elige tu cuenta.","info");
   try{
     if(kind==="register")try{sessionStorage.setItem("swm_google_reg",JSON.stringify({full_name:$("name")?$("name").value.trim():"",phone:$("phone")?$("phone").value.trim():"",level:$("level").value}))}catch(e){}
     if(esMovil()){
       try{sessionStorage.setItem("swm_google_pending",String(Date.now()))}catch(e){}
       await A.signInWithRedirect(auth,googleProvider());
     }else{
       const c=await conPlazo(A.signInWithPopup(auth,googleProvider()),60000);
       await afterGoogle(c.user);
     }
   }catch(e){msg(googleError(e))}
   finally{authBusy=false;btn.disabled=false;btn.removeAttribute("aria-busy");if($("go"))$("go").disabled=false}
 };
 const g=$("google");if(g)g.onclick=()=>irGoogle(g);
 const gr=$("googleRedirect");if(gr)gr.onclick=()=>irGoogle(gr);
 if(standaloneLogin){window.__swmLoginReady=true;window.__swmAuthReady=true}
}

/* swm-teacher-plain-visible-20261229 */
