
const NAV=[["Inicio","/","M3 11l9-8 9 8M5 10v10h14V10"],["Mi panel","/panel/","M4 5h16v14H4zM4 10h16"],["Sesiones","/sesiones/","M4 6h16M4 12h16M4 18h10"],["Mi perfil","/perfil/","M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c1-4 4-6 8-6s7 2 8 6"],["Mis tareas","/mis-tareas/","M6 3h12v18H6zM9 11h6M9 15h4"],["Notificaciones","/notificaciones/","M6 16v-5a6 6 0 0 1 12 0v5l2 3H4z"]];
const S8=[["01","Anécdotas: ¡qué me pasó!","b11-s01-anecdotas","Cuenta una anécdota real en pasado: qué te pasó, en qué orden y cómo terminó. Escucha, gramática, vídeo real y conversación para contarlo con tus palabras."],
["02","Antes y ahora","b11-s02-antes-y-ahora","Compara tu vida de antes con la de ahora: hábitos, barrio, trabajo y cambios. Habla de cómo era todo y de cómo es hoy."],
["03","Metas y sueños","b11-s03-metas-y-suenos","Habla de tus metas y sueños: qué quieres conseguir, qué piensas hacer y qué te gustaría lograr en español."],
["04","¿Qué harías tú?","b11-s04-harias-tu","Situaciones imaginarias y decisiones: qué harías tú, qué aconsejarías y por qué. Condicional para opinar y decidir hablando."],
["05","Una oportunidad inesperada","b11-s05-oportunidad","Una oportunidad llega de repente: aceptarla o no, ventajas, riesgos y tu decisión final, contada y defendida en voz alta."],
["06","Quiero que…","b11-s06-quiero-que","Pide, desea y aconseja a otros: quiero que…, te pido que…, es importante que…. El subjuntivo de influencia, paso a paso y hablando."],
["07","Te recomiendo que…","b11-s07-te-recomiendo-que","Recomienda y aconseja como en la vida real: te recomiendo que…, es mejor que…. Consejos para estudiar, trabajar y vivir en español."],
["08","Mi evaluación B1.1","b11-s08-evaluacion","Cierre del nivel: compruebas todo lo aprendido en B1.1 hablando, escuchando, leyendo y escribiendo, con tu nota y tus próximos pasos."]];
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
 document.body.innerHTML=`<div class="shell" id="shell"><aside class="side"><div class="side-top">
 <a class="brand" href="/"><img src="/favicon.svg" alt="Spanish with Mo"><span><b>Spanish with Mo</b><br><small>Habla desde la primera sesión</small></span></a>
 <nav class="nav" aria-label="Principal" id="sideNav">${NAV.map(n=>`<a href="${n[1]}" class="${n[1]===active?"on":""}"${n[1]===active?' aria-current="page"':""}><svg viewBox="0 0 24 24"><path d="${n[2]}"/></svg>${n[0]}</a>`).join("")}</nav></div>
 <div class="foot"><a class="logout" href="/login/">Entrar</a></div></aside>
 <a class="skip-link" href="#contenido">Saltar al contenido</a><main class="main"><div class="content" id="contenido"><button class="btn" id="burger" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="sideNav">☰ Menú</button>
 <div class="crumb">Spanish with Mo</div><h1>${title}</h1><p class="sub">${sub}</p>${html}</div></main></div>`;
 const b=document.getElementById("burger");if(b){b.onclick=()=>{const o=document.getElementById("shell").classList.toggle("open");b.setAttribute("aria-expanded",String(o));b.setAttribute("aria-label",o?"Cerrar menú":"Abrir menú")};document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("shell").classList.contains("open")){document.getElementById("shell").classList.remove("open");b.setAttribute("aria-expanded","false");b.setAttribute("aria-label","Abrir menú");b.focus()}})}
}
const WA=t=>`https://wa.me/201093486391?text=${encodeURIComponent(t)}`;
const METODO=`<p><b>Cómo es la clase:</b> 120 minutos en vivo por Zoom · escucha, gramática simple, vídeo real, vocabulario y lectura, conversación y práctica. Hablas desde la primera sesión y repasas después con tu material.</p>`;
const lockTag=`<span class="tag lock" data-lock>🔒 Bloqueado · solo alumnos</span>`;
function sessionCard(s){return `<article class="card session-card">${lockTag}<span class="session-num" aria-hidden="true">${s[0]}</span><p class="session-kicker">B1.1 · Sesión ${s[0]} de 8</p><h2>${s[1]}</h2><p>${s[3]}</p><p class="session-open"><a class="btn session-action" href="/sesiones/b1/b1-1/${s[0]}/" aria-label="Ver la sesión ${s[0]}: ${s[1]}">Ver la sesión <span aria-hidden="true">→</span></a></p></article>`}
// Candado de interfaz: el contenido completo solo se abre desde aquí con cuenta
// activada por Mo (D1 /api/me o Firestore students). Visitante o pendiente ve
// la vista breve. Ojo: en sitio estático una URL directa a /es/clase/… sigue
// abriendo; la protección total exige servir el contenido tras verificación.
async function estadoAcceso(){
 try{
  // Ojo mostrar/ocultar contraseña (patrón estándar): botón type=button,
 // aria-pressed + aria-label, SVG ojo/ojo tachado, foco vuelve al campo
 // sin perder la posición del cursor; aviso de Bloq Mayús.
 const bindPassToggles=()=>{document.querySelectorAll("[data-pass-toggle]").forEach(btn=>{
   if(btn.dataset.bound)return;btn.dataset.bound="1";
   const input=document.getElementById(btn.dataset.passToggle);if(!input)return;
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
 bindPassToggles();
 let auth,db,A,fs;
 try{({auth,db,A,fs}=await fb())}catch(e){msg("No se pudo conectar con el servicio de acceso. Revisa tu internet y recarga la página.");return}
  const u=await new Promise(r=>{const off=A.onAuthStateChanged(auth,x=>{off();r(x)});setTimeout(()=>r(auth.currentUser),4000)});
  if(!u)return"visitante";
  if((u.emailVerified||(u.providerData||[]).some(x=>x.providerId==="google.com"||x.providerId==="phone"))&&
   TEACHER_EMAILS.includes((u.email||"").toLowerCase()))return"activo";
  try{const t=await u.getIdToken();const j=await(await fetch("/api/me",{headers:{Authorization:"Bearer "+t}})).json();
   if(j.teacher||(j.access&&j.access.sessions==="b1-1"))return"activo";
   if(j.student)return"pendiente";}catch(e){}
  return"pendiente";
 }catch(e){return"visitante"}
}
function marcaAbierto(){document.querySelectorAll("[data-lock]").forEach(el=>{el.className="tag";el.textContent="Abierta para ti ✓"})}
export function sesiones(){
 const p=location.pathname.replace(/\/+$/,"").split("/").filter(Boolean); // sesiones[,level[,sub[,n]]]
 const lv=LEVELS.find(l=>l[0]===p[1]);
 if(p.length>=4&&lv&&p[2]==="b1-1"){const s=S8[parseInt(p[3],10)-1];
  if(s){shell(`Sesión ${s[0]} · ${s[1]}`,`B1.1 · Sesión ${s[0]} de 8 · vista breve`,
   `<section class="card" style="max-width:760px">${lockTag}<h2>${s[1]}</h2><p>${s[3]}</p>${METODO}
    <p id="accmsg"><b>Comprobando tu acceso…</b> El contenido completo es solo para alumnos con cuenta activada por Mo.</p>
    <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, quiero acceso al curso B1.1 de Spanish with Mo")}" target="_blank" rel="noopener">Pedir acceso por WhatsApp</a>
    <a class="btn" href="/register/">Crear cuenta</a><a class="btn" href="/login/?next=/sesiones/b1/b1-1/${s[0]}/">Ya tengo cuenta · Entrar</a></p>
    <p><a href="/sesiones/b1/b1-1/">← Ver las 8 sesiones de B1.1</a></p></section>`,"/sesiones/");
   estadoAcceso().then(st=>{const m=document.getElementById("accmsg");if(!m)return;
    if(st==="activo"){m.innerHTML="<b>Acceso activo ✓</b> Abriendo tu sesión…";marcaAbierto();location.replace("/es/clase/"+s[2]+"/")}
    else if(st==="pendiente")m.innerHTML="<b>Tu cuenta está pendiente de activación.</b> Mo activa tu nivel y tu grupo; mientras tanto ves esta vista breve. Si ya pagaste o hablaste con Mo, escríbele por WhatsApp.";
    else m.innerHTML="<b>Contenido bloqueado.</b> Esto es una vista breve: la sesión completa (escucha, gramática, vídeo, conversación y práctica) es solo para alumnos con cuenta activada por Mo."});
   return}}
 if(p.length>=3&&lv){
   const sub=p[2],label=sub.toUpperCase().replace("-",".");
   if(sub==="b1-1"){shell("Sesiones B1.1","Activo ahora · 8 sesiones en vivo por Zoom. Vista breve para todos; contenido completo solo con cuenta activada por Mo.",
     `<div class="grid sessions-grid">${S8.map(sessionCard).join("")}</div>
      <section class="card sessions-cta" aria-labelledby="entrarTitle"><p class="sessions-kicker">B1.1 · Activo ahora</p><h2 id="entrarTitle">¿Quieres entrar?</h2><p>Pide tu acceso y Mo activa tu cuenta y tu grupo. En esta página no se paga nada: el precio y el pago se hablan con Mo por WhatsApp.</p>
      <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, quiero acceso al curso B1.1 de Spanish with Mo")}" target="_blank" rel="noopener">Pedir acceso por WhatsApp</a><a class="btn" href="/register/">Crear cuenta</a><a class="btn" href="/login/?next=/sesiones/b1/b1-1/">Ya tengo cuenta · Entrar</a></p></section>`,"/sesiones/");
     estadoAcceso().then(st=>{if(st==="activo")marcaAbierto()});return}
   shell("Sesiones "+label,SUBDESC[sub]||"Este subnivel se construye sesión a sesión con Mo.",
     `<section class="card" style="max-width:760px"><span class="tag lock">Próximamente</span><h2>${label} · Próximamente</h2><p>${SUBDESC[sub]||""}</p>${METODO}
      <p>Ahora está activo <b>B1.1</b> con sus 8 sesiones. Déjanos tu interés y te avisamos cuando ${label} se abra.</p>
      <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, quiero que me avises cuando se abra "+label+" en Spanish with Mo")}" target="_blank" rel="noopener">Avísame por WhatsApp</a>
      <a class="btn" href="/sesiones/b1/b1-1/">Ver B1.1 activo →</a><a class="btn" href="/es/test-nivel.html">Test de nivel</a></p></section>`,"/sesiones/");return}
 if(lv){shell("Nivel "+lv[1],lv[3],
   `<div class="grid">${[1,2,3].map(i=>{const id=lv[0]+"-"+i,lab=lv[1]+"."+i,on=id==="b1-1";
     return `<article class="card level-card${on?" is-active":""}"><span class="tag${on?"":" lock"}">${on?"Activo · 8 sesiones":"Próximamente"}</span><p class="session-kicker">Nivel ${lv[1]}</p><h2>${lab}</h2><p>${SUBDESC[id]||""}</p><p class="session-open"><a class="btn session-action" href="/sesiones/${lv[0]}/${id}/" aria-label="${on?"Ver las 8 sesiones":"Ver vista breve"} de ${lab}">${on?"Ver las 8 sesiones":"Ver vista breve"} <span aria-hidden="true">→</span></a></p></article>`}).join("")}</div>`,"/sesiones/");return}
 shell("Niveles y sesiones","9 subniveles · A1.1 a B1.3. Activo ahora: B1.1 con sus 8 sesiones. Vista breve para todos; contenido completo solo con cuenta activada por Mo.",
  `<div class="grid sessions-grid">${LEVELS.filter(l=>l[0]!=="b2").map(l=>`<article class="card level-card${l[0]==="b1"?" is-active":""}"><span class="tag${l[0]==="b1"?"":" lock"}">${l[0]==="b1"?"Activo · B1.1":"Próximamente"}</span><span class="session-num" aria-hidden="true">${l[1]}</span><p class="session-kicker">Nivel ${l[1]}</p><h2>${l[2]}</h2><p>${l[3]}</p><p class="level-subs">${l[1]}.1 · ${l[1]}.2 · ${l[1]}.3</p><p class="session-open"><a class="btn session-action" href="/sesiones/${l[0]}/" aria-label="Ver nivel ${l[1]} ${l[2]}">Ver nivel <span aria-hidden="true">→</span></a></p></article>`).join("")}</div>
   <p class="sessions-kicker sessions-section-kicker">Activo ahora · Zoom en vivo</p><h2 class="sessions-section-title">B1.1 · Las 8 sesiones</h2>
   <div class="grid">${S8.map(sessionCard).join("")}</div>
   <section class="card sessions-cta" aria-labelledby="entrarTitle"><p class="sessions-kicker">B1.1 · Activo ahora</p><h2 id="entrarTitle">¿Quieres entrar a B1.1?</h2><p>Pide tu acceso y Mo activa tu cuenta y tu grupo. En esta página no se paga nada.</p>
   <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, quiero acceso al curso B1.1 de Spanish with Mo")}" target="_blank" rel="noopener">Pedir acceso por WhatsApp</a><a class="btn" href="/register/">Crear cuenta</a><a class="btn" href="/login/?next=/sesiones/b1/b1-1/">Ya tengo cuenta · Entrar</a></p></section>`,"/sesiones/");
 estadoAcceso().then(st=>{if(st==="activo")marcaAbierto()});
}
const CFG={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": (typeof location!=="undefined"&&location.hostname?location.hostname:"spanish-with-mo.firebaseapp.com"), "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
async function fb(){
 const [{initializeApp,getApps,getApp},A,fs]=await Promise.all([
  import("/assets/preview-firebase-stub.js"),
  import("/assets/preview-firebase-stub.js"),
  import("/assets/preview-firebase-stub.js")]);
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
function msg(t,ok){const m=$("m");m.textContent=t;m.className="msg "+(ok?"ok":"err")}
const next=()=>{const n=new URLSearchParams(location.search).get("next");
 return n&&n.startsWith("/")&&!n.startsWith("//")&&!n.includes("\\")?n:null};
async function destinoPorRol(u){
 const n=next();
 const t=await u.getIdToken(true);
 const j=await(await fetch("/api/access-cookie",{method:"POST",
  headers:{Authorization:"Bearer "+t}})).json().catch(()=>({}));
 try{localStorage.setItem("swm_session","1")}catch(e){}
 const teacher=["owner","teacher","assistant"].includes(j.role);
 const activeB11=j.access&&j.access.state==="active_b11";
 const teacherRoute=n&&/^\/(app\/(profesor|alumnos|rendimiento|tareas|calendario|herramientas|acceso|bi)|profesor|gestion|solicitudes)(\/|$)/.test(n);
 const b11Route=n&&/^\/(es\/clase\/b11-|mis-tareas|notificaciones|comunidad|recursos|biblioteca|calendario|asistencia|directorio|historial|pagos|progreso)(\/|$)/.test(n);
 if(teacher)return(!n||n==="/panel/"||n==="/perfil/"||n==="/mis-tareas/")?(j.role==="owner"?"/app/profesor/":"/app/alumnos/"):n;
 if(teacherRoute||(b11Route&&!activeB11))return"/panel/";
 return n||j.destination||"/panel/";
}
export async function authPage(kind){
 const T={login:["Entrar","Entra con tu cuenta para ver tus sesiones, tareas y calendario."],
  register:["Crear cuenta","Escribe tus datos y te enviamos un enlace a tu correo. Sin contraseña."],
  forgot:["Crear / recuperar contraseña","Solo profesor: escribe tu correo de profesor y te enviamos un enlace seguro para crear tu contraseña. El alumno no usa contraseña."],
  reset:["Contraseña nueva","Escribe tu contraseña nueva."],
  mfa:["Verificación en dos pasos","Protege tu cuenta con un segundo paso al entrar."]}[kind];
 const fields=kind==="register"?`<label for="name">Nombre</label><input id="name" name="name" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="next" placeholder="Tu nombre"><label for="phone">Teléfono / WhatsApp</label><input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="+20 1xx xxx xxxx"><label for="level">Nivel</label><select id="level" name="level">${["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"].map(l=>`<option ${l==="B1.1"?"selected":""}>${l}</option>`).join("")}</select>`:"";
 const mail=kind!=="reset"&&kind!=="mfa"?`<label for="email">Correo</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="tu@correo.com">`:"";
 const eyeBtn=`<button type="button" class="pass-toggle" data-pass-toggle="pass" aria-label="Mostrar contraseña" aria-pressed="false" title="Mostrar contraseña"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
 const pass=(kind==="reset"||kind==="forgot")?`<label for="pass">${kind==="forgot"?"Contraseña nueva (solo si ya entraste con Google con este correo)":"Contraseña nueva"}</label><div class="pass-wrap"><input id="pass" name="password" type="password" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="••••••••" aria-describedby="capsHint">${eyeBtn}</div><p class="caps-hint" id="capsHint" hidden>Bloq Mayús está activado.</p>`:"";
 const btn={login:"Continuar",register:"Crear cuenta",forgot:"Enviar enlace",reset:"Guardar contraseña",mfa:"Activar verificación"}[kind];
 const standaloneLogin=!!document.getElementById("login-form")||!!document.getElementById("auth-form");
 if(!standaloneLogin)shell(T[0],T[1],`<section class="card auth">${fields}${mail}${pass}
  <p style="margin-top:20px"><button class="btn navy" id="go">${btn}</button></p>
  ${kind==="register"?`<div class="row"><button class="btn" id="google" type="button">Continuar con Google</button></div>`:""}
  
  <p class="msg" id="m"></p>
  <div class="links">${kind!=="login"?`<a href="/login/">Ya tengo cuenta · Entrar</a>`:`<a href="/forgot-password/">¿Olvidaste tu contraseña?</a>`}
  ${kind!=="register"&&kind!=="login"&&kind!=="forgot"?`<a href="/register/">Crear cuenta</a>`:""}</div></section>`,"");
 let auth,db,A,fs;
 try{({auth,db,A,fs}=await fb())}catch(e){msg("No se pudo conectar con el servicio de acceso. Revisa tu internet y recarga la página.");return}
 if(new URLSearchParams(location.search).get("salir")){await fetch("/api/access-cookie",{method:"DELETE"}).catch(()=>{});await A.signOut(auth).catch(()=>{});try{localStorage.removeItem("swm_session")}catch(e){}msg("Sesión cerrada. Hasta pronto.",1)}
 else if(standaloneLogin)msg("");
 // Alumno sin contraseña: enlace seguro al correo. Profesor (owner
 // Spanish with Mo + 93) entra con correo y contraseña; 647 es alumno.
 let teacherMode=false;
 const normMail=v=>String(v||"").trim().toLowerCase().replace(/@googlemail\.com$/,"@gmail.com");
 const isOwnerMail=v=>OWNER_EMAILS.includes(normMail(v));
 // Referencia Manus: «Último uso» solo si hay registro local real de
 // este dispositivo; nunca se inventa. Cambiar cuenta limpia el
 // recuerdo y Google siempre abre el selector (select_account).
 const rememberLogin=(method,id)=>{try{localStorage.setItem("swm_last_login",JSON.stringify({method,id:id||""}))}catch(e){}};
 if(kind==="login"){
   let last=null;try{last=JSON.parse(localStorage.getItem("swm_last_login")||"null")}catch(e){}
   if(last&&last.method==="google"&&$("lastUsed"))$("lastUsed").hidden=false;
   if(last&&last.method!=="google"&&last.id&&$("email")&&!$("email").value){
     $("email").value=last.id;
     if($("lastAccount")){$("lastAccountId").textContent=last.id;$("lastAccount").hidden=false}
   }
   const sw=$("switchAccount");
   if(sw)sw.onclick=()=>{try{localStorage.removeItem("swm_last_login")}catch(e){}
     if($("lastAccount"))$("lastAccount").hidden=true;
     if($("lastUsed"))$("lastUsed").hidden=true;
     if($("email")){$("email").value="";$("email").focus()}};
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
     syncTimer=setTimeout(async()=>{try{
       const j=await(await fetch("/api/auth-mode?email="+encodeURIComponent(normMail(v)))).json();
       if(seq===syncSeq&&normMail($("email").value)===normMail(v))setTeacherMode(!!j.staff);
     }catch(e){if(seq===syncSeq)setTeacherMode(false)}},350);};
   $("email").addEventListener("input",sync);
   $("email").addEventListener("change",sync);sync();
 }
 const enviarEnlaceAlumno=async(email,reg)=>{
   const n=next();
   const url=location.origin+"/login/"+(n?"?next="+encodeURIComponent(n):"");
   await A.sendSignInLinkToEmail(auth,email,{url,handleCodeInApp:true});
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
   if(saved&&$("email"))$("email").value=saved;
   msg(saved?"Entrando…":"Escribe tu correo o tu teléfono y pulsa Entrar.",1);
   if(saved){
     try{
       const c=await A.signInWithEmailLink(auth,saved,location.href);
       let reg=null;try{reg=JSON.parse(localStorage.getItem("swm_email_link_reg")||"null");
         localStorage.removeItem("swm_email_link");localStorage.removeItem("swm_email_link_reg")}catch(e){}
       if(reg){try{await fetch("/api/access-request",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({full_name:reg.full_name||c.user.displayName||"",email:c.user.email,phone:reg.phone||"",level:reg.level||"B1.1"})})}catch(e){}}
       rememberLogin("email",c.user.email||saved);
       msg("Entraste ✓",1);
       location.href=await destinoPorRol(c.user);return;
     }catch(e){msg("Ese enlace ya no sirve. Escribe tu correo y te enviamos otro.");pendingEmailLink=false}
   }
 }
 if(kind==="mfa"){
   A.onAuthStateChanged(auth,u=>{
     if(!u){msg("Entra primero con tu cuenta.");$("go").textContent="Entrar";$("go").onclick=()=>location.href="/login/?next=/mfa/";return}
     const factors=A.multiFactor(u).enrolledFactors;
     msg(factors.length?`Verificación activa: ${factors.map(f=>f.displayName||f.factorId).join(", ")}`:"Aún no tienes un segundo paso activo en esta cuenta.",!!factors.length);
   });
 }
 const fieldError=(id,text)=>{const el=$(id);if(el){el.setAttribute("aria-invalid","true");el.focus();el.addEventListener("input",()=>el.removeAttribute("aria-invalid"),{once:true})}msg(text);return false};
 const validate=()=>{
  const email=$("email")?$("email").value.trim():"";
  if(kind==="login"&&phoneConfirm&&!/^\d{6}$/.test(($("smsCode")?$("smsCode").value:"").trim()))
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
  if(kind==="register"&&!/^[+0-9][0-9\s-]{7,}$/.test($("phone").value.trim()))
    return fieldError("phone","Escribe un teléfono/WhatsApp válido con código de país.");
  return true};
 const friendlyError=e=>{const c=String(e&&e.code||"");
  if(c.includes("user-not-found"))return "No hay cuenta con este correo. Revisa que sea tu correo de profesor.";
  if(c.includes("invalid-credential")||c.includes("wrong-password"))
    return "Correo o contraseña incorrectos. Pulsa «Olvidé mi contraseña» y te llega un enlace a tu correo.";
  if(c.includes("email-already-in-use"))return "Este correo ya tiene cuenta. Entra desde «Ya tengo cuenta».";
  if(c.includes("weak-password"))return "La contraseña es demasiado corta: usa al menos 6 caracteres.";
  if(c.includes("invalid-email"))return "El correo no es válido. Escríbelo como tu@correo.com.";
  if(c.includes("too-many-requests"))return "Demasiados intentos. Espera unos minutos y vuelve a probar.";
  if(c.includes("operation-not-allowed"))return "Esa forma de entrar no está activa todavía. Entra con tu correo o con Google, o escribe a Mo por WhatsApp.";
  if(c.includes("invalid-action-code")||c.includes("expired-action-code"))return "Ese enlace ya no sirve. Pide otro con tu correo.";
  if(c.includes("invalid-phone-number"))return "Ese teléfono no es válido. Escríbelo con código de país, por ejemplo +20 1xx xxx xxxx.";
  if(c.includes("invalid-verification-code"))return "Ese código no es correcto. Revisa el SMS y escríbelo otra vez.";
  if(c.includes("code-expired"))return "Ese código caducó. Pulsa Entrar otra vez y te enviamos uno nuevo.";
  if(c.includes("captcha"))return "No se pudo comprobar que eres tú. Recarga la página e inténtalo otra vez.";
  if(c.includes("quota"))return "Hoy no se pueden enviar más códigos SMS. Entra con tu correo: te enviamos un enlace.";
  if(c.includes("operation-not-allowed"))return "Esa forma de entrar no está activa todavía. Entra con tu correo o con Google, o escribe a Mo por WhatsApp.";
  if(c.includes("network"))return "Sin conexión. Revisa tu internet y vuelve a intentarlo.";
  return "Algo falló. Inténtalo otra vez."};
 $("go").onclick=async()=>{
  if(!validate())return;
  $("go").disabled=true;msg("Un momento…",1);
  try{
   if(kind==="login"){
     const rawId=$("email").value.trim();
     if(phoneConfirm){
       const c=await phoneConfirm.confirm($("smsCode").value.trim());
       phoneConfirm=null;rememberLogin("phone",phoneFor);msg("Entraste ✓",1);location.href=await destinoPorRol(c.user);return;
     }
     if(isPhoneId(rawId)){
       const phone=normPhone(rawId);
       if(!recaptcha)recaptcha=new A.RecaptchaVerifier(auth,"recaptcha",{size:"invisible"});
       phoneConfirm=await A.signInWithPhoneNumber(auth,phone,recaptcha);
       phoneFor=phone;
       const box=$("phoneCode");if(box)box.hidden=false;
       if($("go"))$("go").textContent="Entrar con el código";
       msg("Te enviamos un código por SMS ✓ Escríbelo aquí y pulsa Entrar.",1);
       if($("smsCode"))$("smsCode").focus();
       return;
     }
     const email=normMail(rawId);
     if(pendingEmailLink){
       const c=await A.signInWithEmailLink(auth,email,location.href);
       try{localStorage.removeItem("swm_email_link")}catch(e){}
       rememberLogin("email",email);
       msg("Entraste ✓",1);location.href=await destinoPorRol(c.user);
     }else if(teacherMode&&(isOwnerMail(email)||await fetch("/api/auth-mode?email="+encodeURIComponent(email)).then(r=>r.json()).then(j=>!!j.staff).catch(()=>false))){
       const c=await A.signInWithEmailAndPassword(auth,email,$("pass").value);
       rememberLogin("email",email);
       msg("Entraste ✓",1);location.href=await destinoPorRol(c.user);
     }else if(isOwnerMail(email)||await fetch("/api/auth-mode?email="+encodeURIComponent(email)).then(r=>r.json()).then(j=>!!j.staff).catch(()=>false)){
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
     }else{
       // Firebase responde "ok" incluso si el correo no existe
       // (protección anti-enumeración): sin este control, "Enlace
       // enviado" sería falso. Solo staff conocido (owner o
       // teacher/assistant activo en D1) pide enlace; otro correo
       // recibe el error honesto y no se llama a Firebase.
       const staff=isOwnerMail(email)||await fetch("/api/auth-mode?email="+encodeURIComponent(email)).then(r=>r.json()).then(j=>!!j.staff).catch(()=>false);
       if(!staff){msg("Este correo no es de profesor, así que no se envió ningún enlace. El alumno entra sin contraseña desde «Entrar» con su correo o su teléfono.");return}
       await A.sendPasswordResetEmail(auth,email,{url:location.origin+"/login/"});
       msg("Enlace enviado ✓ Firebase aceptó el envío a tu correo de profesor. Ábrelo (mira también spam), pulsa el enlace y escribe tu contraseña nueva.",1);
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
     const session=await A.multiFactor(u).getSession();
     const secret=await A.TotpMultiFactorGenerator.generateSecret(session);
     const code=prompt("Añade esta clave en tu app de códigos y escribe el código de 6 números:\n\n"+secret.secretKey);
     if(!code)return;
     await A.multiFactor(u).enroll(A.TotpMultiFactorGenerator.assertionForEnrollment(secret,code.trim()),"App de códigos");
     msg("Verificación en dos pasos activada ✓",1);
   }
  }catch(e){msg(friendlyError(e));
   if(recaptcha){try{recaptcha.clear()}catch(_){}recaptcha=null}}
  finally{$("go").disabled=false}
 };
 if(standaloneLogin){
   window.__swmLoginReady=true;window.__swmAuthReady=true;
   const f=document.getElementById("login-form")||document.getElementById("auth-form");
   if(f)f.addEventListener("submit",e=>{e.preventDefault();$("go").click()});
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
   if(kind==="register"||reg){const r=reg||{};try{await fetch("/api/access-request",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({full_name:r.full_name||($("name")?$("name").value.trim():"")||user.displayName||"",email:user.email,phone:r.phone||($("phone")?$("phone").value.trim():""),level:r.level||($("level")?$("level").value:"B1.1")})})}catch(e){}}
   rememberLogin("google",user.email||"");
   msg("Entraste ✓",1);
   location.href=await destinoPorRol(user);
 };
 // Resultado del redirect: si la ventana emergente quedó en blanco, este
 // camino entra en la misma pestaña y vuelve aquí con la sesión.
 try{
   const red=await A.getRedirectResult(auth);
   if(!red||!red.user){
     let pend=0;try{pend=+sessionStorage.getItem("swm_google_pending")||0;sessionStorage.removeItem("swm_google_pending")}catch(e){}
     if(pend&&Date.now()-pend<10*60*1000)
       msg("Google no terminó. Entra con tu correo: te enviamos un enlace.");
   }
   if(red&&red.user){
     let reg=null;try{reg=JSON.parse(sessionStorage.getItem("swm_google_reg")||"null");sessionStorage.removeItem("swm_google_reg")}catch(e){}
     await afterGoogle(red.user,reg);return;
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
   btn.disabled=true;
   msg("Abriendo Google… elige tu cuenta.",1);
   try{
     if(kind==="register")try{sessionStorage.setItem("swm_google_reg",JSON.stringify({full_name:$("name")?$("name").value.trim():"",phone:$("phone")?$("phone").value.trim():"",level:$("level")?$("level").value:"B1.1"}))}catch(e){}
     if(esMovil()){
       try{sessionStorage.setItem("swm_google_pending",String(Date.now()))}catch(e){}
       await A.signInWithRedirect(auth,googleProvider());
     }else{
       const c=await A.signInWithPopup(auth,googleProvider());
       await afterGoogle(c.user);
     }
   }catch(e){msg(googleError(e))}
   finally{btn.disabled=false}
 };
 const g=$("google");if(g)g.onclick=()=>irGoogle(g);
 const gr=$("googleRedirect");if(gr)gr.onclick=()=>irGoogle(gr);
}
