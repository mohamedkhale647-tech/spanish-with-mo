
const NAV=[["Inicio","/","M3 11l9-8 9 8M5 10v10h14V10"],["Mi panel","/panel/","M4 5h16v14H4zM4 10h16"],["Sesiones","/sesiones/","M4 6h16M4 12h16M4 18h10"],["Mi perfil","/perfil/","M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c1-4 4-6 8-6s7 2 8 6"],["Mis tareas","/mis-tareas/","M6 3h12v18H6zM9 11h6M9 15h4"],["Calendario","/calendario/","M3 5h18v16H3zM3 10h18M8 3v4M16 3v4"],["Asistencia","/asistencia/","M4 12l5 5L20 6"],["Comunidad","/comunidad/","M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"],["Recursos","/recursos/","M5 4h14v16H5zM9 4v16"],["Historial","/historial/","M4 5h16M4 12h16M4 19h16"],["Directorio","/directorio/","M4 3h16v18H4zM8 8h8M8 12h8"],["Progreso","/progreso/","M4 19V5M4 19h16M8 15l4-5 3 3 5-7"],["Biblioteca","/biblioteca/","M5 4h4v16H5zM11 4h4v16h-4z"],["Notificaciones","/notificaciones/","M6 16v-5a6 6 0 0 1 12 0v5l2 3H4z"],["Expresiones","/es/expresiones/","M4 5h16M4 12h16M4 19h10"],["Vídeos","/es/videos/","M3 5h18v14H3zM10 9l5 3-5 3z"]];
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
 <nav class="nav">${NAV.map(n=>`<a href="${n[1]}" class="${n[1]===active?"on":""}"><svg viewBox="0 0 24 24"><path d="${n[2]}"/></svg>${n[0]}</a>`).join("")}</nav></div>
 <div class="foot"><a class="logout" href="/login/">Entrar</a>© 2026 Spanish with Mo</div></aside>
 <main class="main"><div class="content"><button class="btn" id="burger" type="button">☰ Menú</button>
 <div class="crumb">Spanish with Mo</div><h1>${title}</h1><p class="sub">${sub}</p>${html}</div></main></div>`;
 const b=document.getElementById("burger");if(b)b.onclick=()=>document.getElementById("shell").classList.toggle("open");
}
const WA=t=>`https://wa.me/201093486391?text=${encodeURIComponent(t)}`;
const METODO=`<p><b>Cómo es la clase:</b> 120 minutos en vivo por Zoom · escucha, gramática simple, vídeo real, vocabulario y lectura, conversación y práctica. Hablas desde la primera sesión y repasas después con tu material.</p>`;
const lockTag=`<span class="tag lock" data-lock>🔒 Bloqueado · solo alumnos</span>`;
function sessionCard(s){return `<section class="card">${lockTag}<div class="num">${s[0]}</div><h2>${s[1]}</h2><p>${s[3]}</p><p><a href="/sesiones/b1/b1-1/${s[0]}/">Ver la sesión →</a></p></section>`}
// Candado de interfaz: el contenido completo solo se abre desde aquí con cuenta
// activada por Mo (D1 /api/me o Firestore students). Visitante o pendiente ve
// la vista breve. Ojo: en sitio estático una URL directa a /es/clase/… sigue
// abriendo; la protección total exige servir el contenido tras verificación.
async function estadoAcceso(){
 try{
  let auth,db,A,fs;
 try{({auth,db,A,fs}=await fb())}catch(e){msg("No se pudo conectar con el servicio de acceso. Revisa tu internet y recarga la página.");return}
  const u=await new Promise(r=>{const off=A.onAuthStateChanged(auth,x=>{off();r(x)});setTimeout(()=>r(auth.currentUser),4000)});
  if(!u)return"visitante";
  if(TEACHER_EMAILS.includes((u.email||"").toLowerCase()))return"activo";
  try{const t=await u.getIdToken();const j=await(await fetch("/api/me",{headers:{Authorization:"Bearer "+t}})).json();
   if(j.student&&/activ/i.test(j.student.status||""))return"activo";
   if(j.student)return"pendiente";}catch(e){}
  try{const d=await fs.getDoc(fs.doc(db,"students",u.uid));
   if(d.exists())return/activ/i.test(d.data().status||d.data().estado||"")?"activo":"pendiente";}catch(e){}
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
     `<div class="grid">${S8.map(sessionCard).join("")}</div>
      <section class="card" style="margin-top:18px"><h2>¿Quieres entrar?</h2><p>Pide tu acceso y Mo activa tu cuenta y tu grupo. En esta página no se paga nada: el precio y el pago se hablan con Mo por WhatsApp.</p>
      <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, quiero acceso al curso B1.1 de Spanish with Mo")}" target="_blank" rel="noopener">Pedir acceso por WhatsApp</a><a class="btn" href="/register/">Crear cuenta</a><a class="btn" href="/login/?next=/sesiones/b1/b1-1/">Ya tengo cuenta · Entrar</a></p></section>`,"/sesiones/");
     estadoAcceso().then(st=>{if(st==="activo")marcaAbierto()});return}
   shell("Sesiones "+label,SUBDESC[sub]||"Este subnivel se construye sesión a sesión con Mo.",
     `<section class="card" style="max-width:760px"><span class="tag lock">Próximamente</span><h2>${label} · Próximamente</h2><p>${SUBDESC[sub]||""}</p>${METODO}
      <p>Ahora está activo <b>B1.1</b> con sus 8 sesiones. Déjanos tu interés y te avisamos cuando ${label} se abra.</p>
      <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, quiero que me avises cuando se abra "+label+" en Spanish with Mo")}" target="_blank" rel="noopener">Avísame por WhatsApp</a>
      <a class="btn" href="/sesiones/b1/b1-1/">Ver B1.1 activo →</a><a class="btn" href="/es/test-nivel.html">Test de nivel</a></p></section>`,"/sesiones/");return}
 if(lv){shell("Nivel "+lv[1],lv[3],
   `<div class="grid">${[1,2,3].map(i=>{const id=lv[0]+"-"+i,lab=lv[1]+"."+i,on=id==="b1-1";
     return `<section class="card"><span class="tag${on?"":" lock"}">${on?"Activo · 8 sesiones":"Próximamente"}</span><h2>${lab}</h2><p>${SUBDESC[id]||""}</p><p><a href="/sesiones/${lv[0]}/${id}/">${on?"Ver las 8 sesiones":"Ver vista breve"} →</a></p></section>`}).join("")}</div>`,"/sesiones/");return}
 shell("Niveles y sesiones","12 subniveles · A1.1 a B2.3. Activo ahora: B1.1 con sus 8 sesiones. Vista breve para todos; contenido completo solo con cuenta activada por Mo.",
  `<div class="grid">${LEVELS.map(l=>`<section class="card"><span class="tag${l[0]==="b1"?"":" lock"}">${l[0]==="b1"?"Activo · B1.1":"Próximamente"}</span><div class="num">${l[1]}</div><h2>${l[2]}</h2><p>${l[3]}</p><p>${l[1]}.1 · ${l[1]}.2 · ${l[1]}.3</p><p><a href="/sesiones/${l[0]}/">Ver nivel →</a></p></section>`).join("")}</div>
   <h2 style="margin:32px 0 14px">B1.1 · Las 8 sesiones</h2>
   <div class="grid">${S8.map(sessionCard).join("")}</div>
   <section class="card" style="margin-top:18px"><h2>¿Quieres entrar a B1.1?</h2><p>Pide tu acceso y Mo activa tu cuenta y tu grupo. En esta página no se paga nada.</p>
   <p class="row"><a class="btn navy" style="width:auto" href="${WA("Hola Mo, quiero acceso al curso B1.1 de Spanish with Mo")}" target="_blank" rel="noopener">Pedir acceso por WhatsApp</a><a class="btn" href="/register/">Crear cuenta</a><a class="btn" href="/login/?next=/sesiones/b1/b1-1/">Ya tengo cuenta · Entrar</a></p></section>`,"/sesiones/");
 estadoAcceso().then(st=>{if(st==="activo")marcaAbierto()});
}
const CFG={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": "spanish-with-mo.firebaseapp.com", "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
async function fb(){
 const [{initializeApp},{getAuth},fs]=await Promise.all([
  import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
  import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"),
  import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")]);
 const app=initializeApp(CFG);return{auth:getAuth(app),db:fs.getFirestore(app),A:await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"),fs};
}
const $=id=>document.getElementById(id);
const TEACHER_EMAILS=["mohamedkhale647@gmail.com","mohammed.kh01093@gmail.com","spanishwithmo.egy@gmail.com"];
const STUDENT_FIRST_EMAIL="mohamedkhale647@gmail.com";
function msg(t,ok){const m=$("m");m.textContent=t;m.className="msg "+(ok?"ok":"err")}
const next=()=>{const n=new URLSearchParams(location.search).get("next");return n&&n.startsWith("/")?n:null};
async function destinoPorRol(u){
 const n=next();
 let teacher=TEACHER_EMAILS.includes(String(u&&u.email||"").toLowerCase());
 try{const t=await u.getIdToken();
  const j=await(await fetch("/api/me",{headers:{Authorization:"Bearer "+t}})).json();
  if(j&&typeof j.teacher==="boolean")teacher=j.teacher;}catch(e){}
 if(String(u&&u.email||"").toLowerCase()===STUDENT_FIRST_EMAIL)return n||"/panel/";
 if(teacher)return(!n||n==="/panel/"||n==="/perfil/")?"/app/profesor/":n;
 return n||"/panel/";
}
export async function authPage(kind){
 const T={login:["Entrar","Entra con tu cuenta para ver tus sesiones, tareas y calendario."],
  register:["Crear cuenta","Crea tu cuenta de estudiante. Mo activa tu nivel y tu grupo."],
  forgot:["Recuperar contraseña","Escribe tu correo y te enviamos un enlace para crear una contraseña nueva."],
  reset:["Contraseña nueva","Escribe tu contraseña nueva."],
  mfa:["Verificación en dos pasos","Protege tu cuenta con un segundo paso al entrar."]}[kind];
 const fields=kind==="register"?`<label>Nombre</label><input id="name" autocomplete="name" placeholder="Tu nombre"><label>Teléfono / WhatsApp</label><input id="phone" type="tel" autocomplete="tel" placeholder="+20 1xx xxx xxxx"><label>Nivel</label><select id="level">${["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"].map(l=>`<option ${l==="B1.1"?"selected":""}>${l}</option>`).join("")}</select>`:"";
 const mail=kind!=="reset"&&kind!=="mfa"?`<label>Correo</label><input id="email" type="email" autocomplete="email" placeholder="tu@correo.com">`:"";
 const pass=kind==="login"||kind==="register"||kind==="reset"?`<label>${kind==="reset"?"Contraseña nueva":"Contraseña"}</label><input id="pass" type="password" autocomplete="${kind==="login"?"current-password":"new-password"}" placeholder="••••••••">`:"";
 const btn={login:"Entrar",register:"Crear mi cuenta",forgot:"Enviar enlace",reset:"Guardar contraseña",mfa:"Activar verificación"}[kind];
 const standaloneLogin=kind==="login"&&document.getElementById("login-form");
 if(!standaloneLogin)shell(T[0],T[1],`<section class="card auth">${fields}${mail}${pass}
  <p style="margin-top:20px"><button class="btn navy" id="go">${btn}</button></p>
  ${kind==="login"||kind==="register"?`<div class="row"><button class="btn" id="google">Entrar con Google</button></div>`:""}
  <p class="msg" id="m"></p>
  <div class="links">${kind!=="login"?`<a href="/login/">Ya tengo cuenta · Entrar</a>`:`<a href="/forgot-password/">¿Olvidaste tu contraseña?</a>`}
  ${kind!=="register"?`<a href="/register/">Crear cuenta</a>`:""}</div></section>`,"");
 let auth,db,A,fs;
 try{({auth,db,A,fs}=await fb())}catch(e){msg("No se pudo conectar con el servicio de acceso. Revisa tu internet y recarga la página.");return}
 if(new URLSearchParams(location.search).get("salir")){await A.signOut(auth).catch(()=>{});msg("Sesión cerrada. Hasta pronto.",1)}
 else if(standaloneLogin)msg("");
 if(kind==="mfa"){
   A.onAuthStateChanged(auth,u=>{
     if(!u){msg("Entra primero con tu cuenta.");$("go").textContent="Entrar";$("go").onclick=()=>location.href="/login/?next=/mfa/";return}
     const factors=A.multiFactor(u).enrolledFactors;
     msg(factors.length?`Verificación activa: ${factors.map(f=>f.displayName||f.factorId).join(", ")}`:"Aún no tienes un segundo paso activo en esta cuenta.",!!factors.length);
   });
 }
 $("go").onclick=async()=>{
  $("go").disabled=true;
  try{
   if(kind==="login"){const c=await A.signInWithEmailAndPassword(auth,$("email").value.trim(),$("pass").value);msg("Entraste como "+(c.user.email||"")+". Abriendo tu panel…",1);location.href=await destinoPorRol(c.user)}
   else if(kind==="register"){
     const c=await A.createUserWithEmailAndPassword(auth,$("email").value.trim(),$("pass").value);
     await A.updateProfile(c.user,{displayName:$("name").value.trim()}).catch(()=>{});
     try{await fs.setDoc(fs.doc(db,"students",c.user.uid),{name:$("name").value.trim(),email:c.user.email,uid:c.user.uid,level:"B1.1",status:"pendiente",created_at:fs.serverTimestamp()},{merge:true})}catch(e){}
     try{const r=await fetch("/api/access-request",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({full_name:$("name").value.trim(),email:c.user.email,phone:$("phone").value.trim(),level:$("level").value})});const j=await r.json().catch(()=>({}));msg(r.ok?"Cuenta creada ✓ Solicitud guardada en D1: Mo activa tu nivel y tu grupo.":"Cuenta creada ✓ Mo activa tu nivel y tu grupo. ("+(j.error||"solicitud no guardada")+")",1)}catch(e){msg("Cuenta creada ✓ Mo activa tu nivel y tu grupo.",1)}
     setTimeout(()=>location.href="/panel/",1400);
   }
   else if(kind==="forgot"){await A.sendPasswordResetEmail(auth,$("email").value.trim(),{url:location.origin+"/login/"});msg("Enlace enviado ✓ Revisa tu correo.",1)}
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
  }catch(e){msg("No se pudo: "+(e.code||e.message))}
  finally{$("go").disabled=false}
 };
 if(standaloneLogin){
   window.__swmLoginReady=true;
   document.getElementById("login-form").addEventListener("submit",e=>{e.preventDefault();$("go").click()});
 }
 const g=$("google");if(g)g.onclick=async()=>{try{const c=await A.signInWithPopup(auth,new A.GoogleAuthProvider());
     if(kind==="register"){try{await fetch("/api/access-request",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({full_name:$("name").value.trim()||c.user.displayName||"",email:c.user.email,phone:$("phone").value.trim(),level:$("level").value})})}catch(e){}}
     msg("Entraste como "+(c.user.email||"")+". Abriendo tu panel…",1);location.href=await destinoPorRol(c.user)}catch(e){msg("No se pudo entrar con Google: "+(e.code||e.message))}};
}
