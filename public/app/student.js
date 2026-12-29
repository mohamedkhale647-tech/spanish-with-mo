const __previewUser={uid:"preview-student",email:"preview@spanishwithmo.local",displayName:"Alumno de prueba",emailVerified:true,providerData:[],getIdToken:async()=>"preview-synthetic"};
const auth={}; const db={};
const onAuthStateChanged=(a,cb)=>setTimeout(()=>cb(__previewUser),0);
const signOut=async()=>{}; const updateProfile=async()=>{}; const sendPasswordResetEmail=async()=>{};
const collection=(db,name)=>({name}); const query=(c,...x)=>c; const where=(...x)=>({});
const getDocs=async()=>({docs:[]}); const doc=(...x)=>({}); const getDoc=async()=>({exists:()=>false,data:()=>({})});
const setDoc=async()=>{}; const addDoc=async()=>({id:"preview"}); const updateDoc=async()=>{}; const serverTimestamp=()=>new Date().toISOString();
const $=id=>document.getElementById(id);
export const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean=v=>String(v??"").replace(/�/g,"").replace(/«ل\/ل»/g,"");
export const SESSIONS=[{n:1,t:"Anécdotas: ¡qué me pasó!",d:"2026-11-11",slug:"b11-s01-anecdotas"},{n:2,t:"Antes y ahora",d:"2026-11-18",slug:"b11-s02-antes-y-ahora"},{n:3,t:"Metas y sueños",d:"2026-11-25",slug:"b11-s03-metas-y-suenos"},{n:4,t:"¿Qué harías tú?",d:"2026-12-02",slug:"b11-s04-harias-tu"},{n:5,t:"Una oportunidad inesperada",d:"2026-12-09",slug:"b11-s05-oportunidad"},{n:6,t:"Quiero que…",d:"2026-12-16",slug:"b11-s06-quiero-que"},{n:7,t:"Te recomiendo que…",d:"2026-12-23",slug:"b11-s07-te-recomiendo-que"},{n:8,t:"Mi evaluación B1.1",d:"2026-12-30",slug:"b11-s08-evaluacion"}];
const NAV=[["Inicio","/","<svg viewBox=\"0 0 24 24\"><path d=\"M3 11l9-8 9 8\"/><path d=\"M5 10v10h14V10\"/></svg>"],["Mi panel","/panel/","<svg viewBox=\"0 0 24 24\"><rect x=\"4\" y=\"5\" width=\"16\" height=\"14\" rx=\"2\"/><path d=\"M4 10h16\"/></svg>"],["Sesiones","/sesiones/","<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>"],["Mi perfil","/perfil/","<svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1-4 4-6 8-6s7 2 8 6\"/></svg>"],["Mis tareas","/mis-tareas/","<svg viewBox=\"0 0 24 24\"><rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 11h6M9 15h4\"/></svg>"],["Notificaciones","/notificaciones/","<svg viewBox=\"0 0 24 24\"><path d=\"M6 16v-5a6 6 0 0 1 12 0v5l2 3H4z\"/><path d=\"M10 21a2 2 0 0 0 4 0\"/></svg>"],["Configuración","/configuracion/","<svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>"]];
const ts=v=>{if(!v)return null;if(v.toDate)return v.toDate();const d=new Date(v);return isNaN(d)?null:d};
const fmt=v=>{const d=ts(v);return d?d.toLocaleDateString("es-ES",{timeZone:"Africa/Cairo",day:"2-digit",month:"2-digit",year:"numeric"}):"—"};
const mine=(x,u)=>{const e=String(u&&u.email||"").trim().toLowerCase(),uid=String(u&&u.uid||"");
 return (!!e&&[x.student_email,x.email,x.studentEmail].some(v=>String(v||"").trim().toLowerCase()===e))||
 (!!uid&&[x.student_id,x.studentId,x.uid,x.created_by_id].some(v=>String(v||"")===uid))};
async function apiD1(u,method,path,body){try{const t=await u.getIdToken();
 const r=await fetch(path,{method,headers:{Authorization:"Bearer "+t,"content-type":"application/json"},
 body:body===undefined?undefined:JSON.stringify(body)});
 const j=await r.json().catch(()=>({}));return r.ok&&j.ok!==false?{ok:true,...j}:{...j,ok:false,error:j.error||("Error "+r.status)}}
 catch(e){return{ok:false,error:"Sin conexión con D1"}}}
async function all(name){try{const s=await getDocs(collection(db,name));return s.docs.map(d=>({id:d.id,...d.data()}))}catch(e){return[]}}
const OWNER_EMAILS=["mohammed.kh01093@gmail.com","spanishwithmo.egy@gmail.com"];const TEACHER_EMAILS=OWNER_EMAILS;
export const isTeacherUser=u=>!!u&&(u.emailVerified||
 (u.providerData||[]).some(x=>x.providerId==="google.com"))&&
 TEACHER_EMAILS.includes(String(u.email||"").toLowerCase().replace(/@googlemail\.com$/,"@gmail.com"));
// Consultas propias SIEMPRE: ni el profesor en vista alumno lee
// entregas/notas de otros desde páginas de estudiante. Las páginas
// de gestión del profesor piden la colección explícitamente con all().
async function ownAll(name,u,fields=["student_email","email","student_id","uid","created_by_id"]){
 const seen=new Map(),email=String(u.email||"").toLowerCase();
 for(const f of fields){
  for(const v of (f==="student_id"||f==="uid"||f==="created_by_id")?[u.uid]:[email,u.email]){
   try{const s=await getDocs(query(collection(db,name),where(f,"==",v)));
    s.docs.forEach(d=>seen.set(d.id,{id:d.id,...d.data()}))}catch(e){}
  }
 }
 return [...seen.values()].filter(x=>mine(x,u));
}
async function groupAll(name,u,group){
 // Sin grupo no se lee toda la colección: eso exponía avisos/contenido de
 // otros grupos. Solo se consulta el grupo propio ya asignado.
 if(!group)return[];
 const seen=new Map();
 for(const f of ["group","grupo"]){
  try{const s=await getDocs(query(collection(db,name),where(f,"==",String(group))));
   s.docs.forEach(d=>seen.set(d.id,{id:d.id,...d.data()}))}catch(e){}
 }
 return [...seen.values()];
}
async function me(u){
 // D1 es la fuente de verdad; Firebase solo identifica (login).
 if(isTeacherUser(u)&&
   new URLSearchParams(location.search).get("preview")!=="alumno")
  return{name:u.displayName||"Mo",level:"B1.1",group:"",status:"active",_teacher:true};
 const r=await apiD1(u,"GET","/api/me");
 if(r.ok&&r.student)return{name:r.student.full_name||u.displayName||"",
  email:r.student.email,level:r.access&&r.access.level||r.student.level,
  group:r.student.grupo||"",group_id:r.student.group_id,
  status:r.student.status,access:r.access,phone:r.profile&&r.profile.phone||"",_d1:true};
 return{name:u.displayName||"",status:"pending",access:r.access||{state:"unassigned"}};
}

let bellTimer=null;
async function bellRefresh(u){
 const r=await apiD1(u,"GET","/api/my-notifications");
 const badge=$("bellBadge"),list=$("bellList");if(!badge||!list)return;
 if(!r.ok){badge.hidden=true;list.innerHTML="<p>Tus notificaciones aparecen aquí cuando Mo te avise.</p>";return}
 const unread=Number(r.unread||0);
 badge.hidden=!unread;badge.textContent=unread>9?"9+":String(unread);
 const items=r.items||[];
 list.innerHTML=items.length?items.map(n=>`<div class="bellitem${n.read_at?"":" unread"}"><b>${esc(n.title)}</b>${n.body?`<p>${esc(n.body)}</p>`:""}<small>${fmt(n.created_at)}</small>${n.link?` <a href="${esc(n.link)}" data-bellread="${n.id}">Abrir</a>`:""}</div>`).join(""):"<p>Sin notificaciones todavía.</p>";
 list.querySelectorAll("[data-bellread]").forEach(a=>a.onclick=()=>{apiD1(u,"PATCH","/api/my-notifications/"+a.dataset.bellread+"/read",{})});
}
function bellInit(u){
 const btn=$("bellBtn"),panel=$("bellPanel");if(!btn||!panel)return;
 const setBell=open=>{panel.hidden=!open;btn.setAttribute("aria-expanded",String(open));if(open)bellRefresh(u)};
 btn.onclick=e=>{e.stopPropagation();setBell(panel.hidden)};
 document.addEventListener("click",e=>{if(!panel.hidden&&!panel.contains(e.target))setBell(false)});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){setBell(false);btn.focus()}});
 $("bellReadAll").onclick=async()=>{await apiD1(u,"POST","/api/my-notifications/read-all",{});bellRefresh(u)};
 bellRefresh(u);
 if(bellTimer)clearInterval(bellTimer);
 bellTimer=setInterval(()=>{if(!document.hidden)bellRefresh(u)},60000);
}

// Ningun placeholder tecnico visible: si una capa vieja inyecta un
// elemento tecnico en el menu, se quita al momento.
function cleanPlaceholders(){
 document.querySelectorAll(".nav a,.sidebar a,.side a,nav a").forEach(a=>{
  if(/^__[A-Z][A-Z_]*__$/.test(a.textContent.trim()))a.remove()});
}
export function init(page,title,sub){
 document.title="Spanish with Mo · "+title;
 document.body.innerHTML=`<a class="skip-link" href="#contenido">Saltar al contenido</a><div class="shell" id="shell"><aside class="side" id="sideNav"><div class="side-top">
 <a class="brand" href="/"><img src="/favicon.svg" alt="" width="120" height="120"><span><b>Spanish with Mo</b><br><small style="color:#C9D4E2">Panel del estudiante</small></span></a>
 <nav class="nav" aria-label="Principal">${NAV.map(n=>{const on=n[1]==="/" + page + "/";return `<a href="${n[1]}" class="${on?"on":""}"${on?' aria-current="page"':""}>${n[2]}${n[0]}</a>`}).join("")}</nav></div>
 <div class="foot"><button type="button" class="logout" id="logout">⏻ Salir · Cerrar sesión</button>Spanish with Mo</div></aside>
 <div class="main"><header class="top"><button type="button" class="btn" id="burger" aria-label="Abrir menú" aria-expanded="false" aria-controls="sideNav"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><a class="btn" href="/sesiones/">Sesiones</a><a class="btn" href="/calendario/">Calendario</a><span id="teacherSlot"></span><span class="sp"></span><span id="nextLbl" class="tag"></span><span class="bellwrap"><button class="btn bell" id="bellBtn" type="button" aria-label="Notificaciones" aria-haspopup="true" aria-expanded="false" aria-controls="bellPanel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 3H4zM10 21a2 2 0 0 0 4 0"/></svg><span class="bellbadge" id="bellBadge" hidden>0</span></button><div class="bellpanel" id="bellPanel" hidden><div class="bellhead"><b>Notificaciones</b><button class="btn" id="bellReadAll" type="button">Marcar leídas</button></div><div id="bellList"><p>Sin notificaciones todavía.</p></div><p><a href="/notificaciones/">Ver todas</a></p></div></span><div class="ava" id="ava">?</div><div><b id="uName">…</b><div style="color:#5B7186;font-size:12px" id="uMeta">Estudiante</div></div></header>
 <main class="content" id="contenido"><div class="crumb">Panel del estudiante › ${esc(title)}</div><div class="head"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div id="body"><div class="msg">Cargando tus datos reales…</div></div></main></div></div>`;
 cleanPlaceholders();
 const _burger=$("burger"),_shell=$("shell");
 const _setMenu=open=>{_shell.classList.toggle("open",open);_burger.setAttribute("aria-expanded",String(open));_burger.setAttribute("aria-label",open?"Cerrar menú":"Abrir menú")};
 _burger.onclick=()=>_setMenu(!_shell.classList.contains("open"));
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&_shell.classList.contains("open")){_setMenu(false);_burger.focus()}});
 document.querySelectorAll(".side .nav a").forEach(a=>a.addEventListener("click",()=>_setMenu(false)));
 $("logout").onclick=async()=>{await fetch("/api/access-cookie",{method:"DELETE"}).catch(()=>{});await signOut(auth);try{localStorage.removeItem("swm_session")}catch(e){}location.href="/"};
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const nx=SESSIONS.find(s=>s.d>=today);$("nextLbl").textContent=nx?`Próxima: Sesión 0${nx.n} · ${nx.t} · ${nx.d.slice(8)}/${nx.d.slice(5,7)}`:"";
 const _hang=setTimeout(()=>{const b=$("body");if(b&&b.textContent.includes("Cargando"))b.innerHTML=`<div class="msg">La carga tarda demasiado. Revisa tu conexión y recarga la página. <a class="btn navy" href="/login/">Entrar</a></div>`},12000);
 onAuthStateChanged(auth,async u=>{clearTimeout(_hang);
  if(!u&&["preguntas","metodo"].includes(page)){
    $("uName").textContent="Visitante";$("ava").textContent="?";
    $("uMeta").textContent="Spanish with Mo";
    try{await PAGES[page]({email:"",displayName:"Visitante"},{});cleanPlaceholders()}catch(e){}
    return}
  if(!u){$("body").innerHTML=`<div class="msg"><b>Contenido para alumnos.</b> Entra con tu cuenta activada para ver tu panel. <a class="btn navy" href="/login/">Entrar</a> <a class="btn" href="/register/">Crear cuenta</a> <a class="btn" href="https://wa.me/201093486391" target="_blank" rel="noopener">Pedir acceso por WhatsApp</a></div>`;return}
  // Un solo panel por rol: el profesor nunca cae en el panel del estudiante.
  const teacher=isTeacherUser(u);
  const previewAlumno=teacher&&new URLSearchParams(location.search).get("preview")==="alumno";
  if(teacher&&!previewAlumno){
    const dest={solicitudes:"/app/alumnos/",gestion:"/app/alumnos/"}[page]||"/app/profesor/";
    // Anti-bucle: si el panel de profesor nos devuelve aquí en segundos,
    // no rebotar otra vez; quedarse con un botón claro.
    let last={};try{last=JSON.parse(sessionStorage.getItem("swm_gate_auto")||"{}")}catch(e){}
    if(last.destino===dest&&Date.now()-Number(last.at||0)<8000){
      $("body").innerHTML=`<div class="msg"><b>Eres el profesor.</b> El navegador no guardó la cookie de sesión. <a class="btn navy" href="/login/?next=${encodeURIComponent(dest)}">Entrar otra vez</a> <a class="btn" href="${dest}">Abrir mi panel</a></div>`;return}
    try{sessionStorage.setItem("swm_gate_auto",JSON.stringify({destino:dest,at:Date.now()}))}catch(e){}
    $("body").innerHTML=`<div class="msg">Eres el profesor: te llevo a tu panel…</div>`;location.replace(dest);return}
  if(previewAlumno){
    $("teacherSlot").innerHTML=`<a class="btn navy" href="/app/profesor/">← Volver al panel del profesor</a>`;
    document.querySelector(".side .brand small").textContent="Vista previa de alumno";
    const b=document.createElement("div");b.className="msg";b.setAttribute("role","status");
    b.innerHTML="<b>Vista previa de alumno.</b> Estás viendo la pantalla del estudiante con tu cuenta de profesor; no se cambia ningún dato de alumnos.";
    document.querySelector(".content").prepend(b);
  }
  const prof=await me(u);
  const ownOnly=["panel","perfil","configuracion","preguntas","contacto","metodo"].includes(page);
  if(!teacher&&!ownOnly&&!(prof.access&&prof.access.state==="active_b11")){
    $("body").innerHTML=`<div class="msg"><b>Esta parte es para alumnos B1.1 activos con grupo.</b> Tu cuenta está ${esc(prof.status||"pendiente")} y tu nivel asignado es ${esc(prof.level||"sin asignar")}. Mo activa tu nivel y tu grupo. <a class="btn navy" href="/panel/">Mi panel</a> <a class="btn" href="/sesiones/">Ver niveles</a></div>`;
    $("uMeta").textContent="Cuenta sin acceso B1.1";return}
  if(page==="panel"){
    let st=String(prof.status||"");
    if(teacher&&previewAlumno)st="active";
    if(st!=="active"){$("body").innerHTML=`<div class="msg"><b>Tu cuenta está pendiente de activación.</b> Mo activa tu nivel y tu grupo; cuando esté activa, aquí verás tus sesiones, tu calendario y tus tareas. <a class="btn navy" href="https://wa.me/201093486391" target="_blank" rel="noopener">Hablar con Mo por WhatsApp</a> <a class="btn" href="/sesiones/">Ver los niveles</a></div>`;$("uMeta").textContent="Cuenta pendiente de activación";return}
  }const name=clean(prof.name||prof.nombre||u.displayName||u.email);
  $("uName").textContent=name;$("ava").textContent=(name||"?").trim()[0].toUpperCase();
  $("uMeta").textContent=teacher?"Profesor":`${prof.level||prof.nivel||"B1.1"} · ${prof.group||prof.grupo||"Sin grupo"}`;
  bellInit(u);
  try{await PAGES[page](u,prof);cleanPlaceholders()}catch(e){$("body").innerHTML=`<div class="msg">No se pudieron cargar los datos (${esc(e.code||e.message)}). Si es un permiso de Firestore, avisa a Mo.</div>`}
 });
}
const kpi=(v,l,bar)=>`<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span>${bar!=null?`<div class="bar"><i style="width:${Math.min(100,bar)}%"></i></div>`:""}</div>`;

async function actividadHTML(u){
 const r=await apiD1(u,"GET","/api/my-activity");
 if(!r.ok)return "";
 const s=r.resumen||{},resp=Number(s.respuestas||0),ok=Number(s.aciertos||0);
 const pct=resp?Math.round(100*ok/resp):0;
 const by={};(r.por_sesion||[]).forEach(x=>by[x.session_num]=x);
 const err=(r.errores_repetidos||[]).map(x=>`<p><span class="tag">Sesión 0${x.session_num}${x.section?" · paso "+x.section:""}</span> Una pregunta se te resiste: ${x.veces} intentos. Repásala con calma y habla la respuesta en voz alta.</p>`).join("");
 return `<section class="kpis progress-kpis" aria-label="Resumen de tu actividad">${kpi(Number(s.hoy||0),"Tu actividad de hoy")}${kpi(resp,"Preguntas resueltas")}${kpi(resp?pct+"%":"—","Aciertos",pct)}${kpi(Number(s.total||0),"Actividad total")}</section>
 <section class="card progress-card" aria-labelledby="activityTitle"><p class="progress-kicker">Hablar y practicar</p><h2 id="activityTitle">Tu avance en cada sesión</h2><div class="grid progress-grid">${SESSIONS.map(x=>{const a=by[x.n]||{};const sec=Number(a.secciones||0);const done=Number(a.completada||0)>0;const w=done?100:Math.min(100,Math.round(100*sec/7));return `<article class="progress-session${done?" is-done":sec?" is-open":""}"><span class="progress-num" aria-hidden="true">0${x.n}</span><span class="tag${done?" ok":""}">Sesión 0${x.n}${done?" · Completada":sec?" · "+sec+"/7 pasos":" · Pendiente"}</span><h3>${esc(x.t)}</h3><div class="bar progress-bar" role="progressbar" aria-label="Avance de la sesión 0${x.n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${w}"><i style="width:${w}%"></i></div><p class="progress-meta">${Number(a.respuestas||0)} preguntas · ${Number(a.aciertos||0)} aciertos</p><p class="progress-open"><a class="btn progress-action" href="/sesiones/b1/b1-1/0${x.n}/" aria-label="Abrir sesión 0${x.n}: ${esc(x.t)}">Abrir sesión <span aria-hidden="true">→</span></a></p></article>`}).join("")}</div>
 ${err?`<div class="progress-review"><h3>Para repasar</h3>${err}</div>`:""}
 ${resp?"":`<p class="progress-empty">Entra a una sesión y responde: tu actividad aparece aquí al momento.</p>`}</section>`;
}

// Grabaciones de tareas: audio privado en D1 (sin R2). Solo se escucha
// con token: el alumno dueño o Mo. Se borra a los 40 días.
async function playPrivateAudio(u,id,btn,slot){
 btn.disabled=true;btn.textContent="Cargando audio…";
 try{const t=await u.getIdToken();
  const r=await fetch("/api/submissions/"+id+"/audio",{headers:{Authorization:"Bearer "+t}});
  if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(j.error||("Error "+r.status))}
  const blob=await r.blob();const a=document.createElement("audio");
  a.controls=true;a.style.width="100%";a.src=URL.createObjectURL(blob);
  slot.innerHTML="";slot.appendChild(a);btn.textContent="Escuchar mi grabación";
  a.play().catch(()=>{});
 }catch(e){btn.textContent="Audio no disponible";slot.textContent=e.message}
 btn.disabled=false;
}
function blobToBase64(blob){return blob.arrayBuffer().then(buf=>{
 const bytes=new Uint8Array(buf);let bin="";
 for(let i=0;i<bytes.length;i+=32768)
  bin+=String.fromCharCode(...bytes.subarray(i,i+32768));
 return btoa(bin)})}
const isAudioTask=t=>["audio","oral","grabación","grabacion"].includes(String(t.task_type||"").toLowerCase())||String(t.category||"").toLowerCase()==="conversación";
function d1SubmissionsHTML(subs){
 if(!subs.length)return "<p class=\"tasks-empty\">Aún no hay entregas en D1.</p>";
 return `<div class="submission-list">${subs.map(x=>`<article class="submission-card">
 <p class="submission-head"><b>${esc(x.tarea||x.task_title||"Tarea")}</b>${x.session_num?" · Sesión "+esc(x.session_num):x.session?" · Sesión "+esc(x.session):""} · ${fmt(x.submitted_at)} · ${x.status==="reviewed"?"Corregida ✓":"Esperando revisión"}${x.score!=null?" · Nota "+esc(x.score)+" / 10":""}</p>
 ${x.answer_text?`<p>${esc(x.answer_text)}</p>`:""}
 ${x.feedback?`<p><b>Comentarios de Mo:</b> ${esc(x.feedback)}</p>`:""}
 ${Number(x.audio_available)?`<p class="row"><button class="btn navy" type="button" data-play-audio="${x.id}">Escuchar mi grabación</button><span>${esc(x.audio_duration||"")} s · se borra el ${fmt(x.audio_expires_at)} (40 días)</span></p><div data-audio-slot="${x.id}"></div>`
  :x.type==="audio"?`<p>Audio borrado a los 40 días; quedan tu nota y los comentarios.</p>`:""}
 <p><button class="btn" type="button" data-del-sub="${x.id}">Eliminar entrega</button></p>
 </article>`).join("")}</div>`;
}
function bindD1Submissions(u){
 document.querySelectorAll("[data-play-audio]").forEach(b=>b.onclick=()=>
  playPrivateAudio(u,b.dataset.playAudio,b,document.querySelector(`[data-audio-slot="${b.dataset.playAudio}"]`)));
 document.querySelectorAll("[data-del-sub]").forEach(b=>b.onclick=async()=>{
  if(!confirm("¿Eliminar esta entrega y su grabación?"))return;
  b.disabled=true;const r=await apiD1(u,"DELETE","/api/my-submissions/"+b.dataset.delSub);
  if(r.ok)location.reload();else{b.disabled=false;alert(r.error)}});
}
const PAGES={
async perfil(u,p){
 const subs=(await ownAll("ent_Submission",u)).filter(x=>mine(x,u));
 const d1=await apiD1(u,"GET","/api/my-tasks");
 const d1Subs=d1.ok?(d1.submissions||[]):[];
 const scores=subs.map(x=>Number(x.score)).filter(x=>!isNaN(x));
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const meD1=await apiD1(u,"GET","/api/me");
 const dp=(meD1.ok&&meD1.profile)||{};
 if(dp.name)p.name=dp.name;
 if(dp.phone)p.phone=dp.phone;
 const prefs={...(p.prefs||{}),...(dp.prefs||{})};
 const displayName=clean(p.name||p.nombre||u.displayName||"");
 const initial=(displayName||u.email||"E").trim().charAt(0).toUpperCase();
 $("body").innerHTML=`<section class="profile-hero" aria-labelledby="profileTitle"><div class="profile-avatar" aria-hidden="true">${esc(initial)}</div><div><p class="profile-kicker">Mi perfil · Spanish with Mo</p><h2 id="profileTitle">${esc(displayName||"Tu perfil")}</h2><p>${esc(p.level||p.nivel||"B1.1")} · ${esc(p.group||p.grupo||"Grupo por asignar")}</p></div><a class="btn gold profile-hero-action" href="/mis-tareas/">Mis tareas</a></section>
 <section class="kpis profile-kpis" aria-label="Resumen de tu perfil">${kpi(p.level||p.nivel||"B1.1","Nivel actual asignado")}${kpi(p.group||p.grupo||"—","Grupo")}${kpi(subs.length,"Entregas")}${kpi(avg+" / 10","Nota media")}</section>
 <div class="grid profile-grid"><section class="card profile-card" aria-labelledby="profileDataTitle"><p class="profile-kicker">Cuenta</p><h2 id="profileDataTitle">Mis datos</h2>
 <label for="fName">Nombre</label><input id="fName" autocomplete="name" value="${esc(displayName)}">
 <label for="fEmail">Correo</label><input id="fEmail" type="email" autocomplete="email" value="${esc(u.email)}" disabled>
 <label for="fPhone">WhatsApp</label><input id="fPhone" type="tel" autocomplete="tel" inputmode="tel" value="${esc(p.phone||p.telefono||p.whatsapp||"")}" placeholder="+20…">
 <label for="fLevel">Nivel asignado (lo cambia Mo)</label><input id="fLevel" value="${esc(p.level||p.nivel||"B1.1")}" disabled>
 <p><button type="button" class="btn navy profile-action" id="save">Guardar datos</button></p><p id="m" role="status" aria-live="polite"></p></section>
 <section class="card profile-card" aria-labelledby="profilePrefsTitle"><p class="profile-kicker">Aprendizaje</p><h2 id="profilePrefsTitle">Preferencias</h2>
 <label for="pLang">Idioma de apoyo</label><select id="pLang"><option value="ar">Árabe (بالعربي)</option><option value="es">Español</option><option value="en">English</option></select>
 <label for="pNotif">Avisos de clase y tareas</label><select id="pNotif"><option value="si">Sí, avísame</option><option value="no">No</option></select>
 <label for="pGoal">Meta personal</label><textarea id="pGoal" placeholder="Quiero hablar de…">${esc(clean(prefs.goal||""))}</textarea>
 <p><button type="button" class="btn gold profile-action" id="saveP">Guardar preferencias</button></p><p id="mp" role="status" aria-live="polite"></p></section></div>
 <section class="card profile-card profile-access" aria-labelledby="profileAccessTitle"><p class="profile-kicker">Acceso</p><h2 id="profileAccessTitle">Tu acceso</h2>
 ${isTeacherUser(u)?`<p><b>Cuenta de profesor ✓</b> Este correo está en la lista de profesores.</p><p class="row"><a class="btn navy profile-action" href="/app/profesor/">Panel del profesor</a><a class="btn profile-action" href="/app/alumnos/">Gestión de alumnos</a></p>`
 :`<p><b>Cuenta de estudiante.</b> Entraste con <b>${esc(u.email||"")}</b> y ese correo no está en la lista de profesores, por eso ves el panel del estudiante. Si eres Mo, entra con tu correo de profesor o pide que se añada este correo a la lista.</p>`}</section>
 <section class="card profile-card profile-submissions" aria-labelledby="profileSubsTitle"><p class="profile-kicker">Progreso</p><h2 id="profileSubsTitle">Mis grabaciones y entregas</h2>
 <p class="profile-note">Tu audio es privado: solo tú y Mo. Se guarda 40 días; después quedan tu nota y los comentarios.</p>
 ${d1.ok?d1SubmissionsHTML(d1Subs):`<p class="profile-empty" role="status">${esc(d1.error||"Tus entregas aparecen cuando Mo activa tu grupo.")}</p>`}
 <p class="row"><a class="btn navy profile-action" href="/mis-tareas/">Ir a Mis tareas</a></p></section>`;
 bindD1Submissions(u);
 $("pLang").value=prefs.lang||"ar";$("pNotif").value=prefs.notif||"si";
 // Guardado en D1 via Worker con token Firebase: sin reglas de Firestore.
 const save=async(data,el,btn)=>{btn.disabled=true;el.textContent="Guardando en D1…";
  const r=await apiD1(u,"PATCH","/api/me/profile",data);btn.disabled=false;
  el.textContent=r.ok?"Guardado en D1 ✓":"No se pudo guardar: "+(r.error||"inténtalo otra vez")};
 $("save").onclick=async()=>{await updateProfile(u,{displayName:$("fName").value}).catch(()=>{});
  save({name:$("fName").value,phone:$("fPhone").value},$("m"),$("save"))};
 $("saveP").onclick=()=>save({prefs:{lang:$("pLang").value,notif:$("pNotif").value,goal:$("pGoal").value}},$("mp"),$("saveP"));
},
async "mis-tareas"(u,p){
 const subs=(await ownAll("ent_Submission",u)).filter(x=>mine(x,u));
 const done=new Set(subs.map(x=>`${x.session||x.sesion||""}-${x.tarea||x.task||""}`));
 const legacy=SESSIONS.flatMap(s=>[1,2].map(t=>({s,t,title:t===1?"Vocabulario en voz alta":"Gramática en voz alta",done:done.has(`${s.n}-${t}`)})));
 const pendLegacy=legacy.filter(t=>!t.done);
 const d1=await apiD1(u,"GET","/api/my-tasks");
 const d1Tasks=d1.ok?(d1.tasks||[]):[],d1Subs=d1.ok?(d1.submissions||[]):[];
 const subByTask={};d1Subs.forEach(x=>{if(x.task_id&&!subByTask[x.task_id])subByTask[x.task_id]=x});
 const audioTasks=d1Tasks.filter(isAudioTask);
 const otherTasks=d1Tasks.filter(t=>!isAudioTask(t));
 const pendAudio=audioTasks.filter(t=>!subByTask[t.id]);
 const lim=d1.audio_limits||{};
 $("body").innerHTML=`<section class="kpis tasks-kpis" aria-label="Resumen de tus tareas">${kpi(pendAudio.length+pendLegacy.length,"Tareas pendientes")}${kpi(d1Subs.length,"Entregas en tu perfil")}${kpi((lim.used_today||0)+" / "+(lim.daily||5),"Grabaciones hoy")}${kpi("40 días","Audio guardado")}</section>
 ${d1.ok?"":`<div class="msg"><b>Tareas de tu grupo en D1:</b> ${esc(d1.error||"no disponibles todavía")}</div>`}
 <section class="card tasks-section tasks-audio" aria-labelledby="tasksAudioTitle"><div class="tasks-section-head"><span class="tasks-kicker">Habla · 1 minuto</span><h2 id="tasksAudioTitle">Grabaciones para Mo</h2></div>
 <p class="tasks-intro">Graba máximo 1 minuto desde el móvil. Tu audio es privado, aparece en tu perfil y Mo lo escucha en Tareas para comentarlo y poner nota. Se borra a los 40 días.</p>
 <div class="grid tasks-grid">${audioTasks.map(t=>{const sub=subByTask[t.id];return `<article class="card task-card task-card-audio${sub?" is-done":" is-pending"}">
 <span class="tag task-status${sub?" ok":""}">${t.session_num?"Sesión "+esc(t.session_num)+" · ":""}${esc(t.category||"audio")} · ${sub?"Entregada ✓":"Pendiente"}</span>
 <h3>${esc(t.title)}</h3>
 ${t.description?`<p class="task-desc">${esc(t.description)}</p>`:""}
 ${t.due_at?`<p class="task-due">Entrega: ${fmt(t.due_at)}</p>`:""}
 <label for="note-${t.id}">Nota corta (opcional)</label><textarea id="note-${t.id}" maxlength="2000" placeholder="Escribe una frase si quieres…"></textarea>
 <p class="row task-actions"><button class="btn navy task-record" type="button" data-rec="${t.id}" aria-pressed="false">● Grabar 1 minuto</button>
 <button class="btn task-send" type="button" data-send-audio="${t.id}" disabled>Enviar grabación</button></p>
 <div class="task-preview" id="preview-${t.id}"></div><p class="task-msg" id="msg-${t.id}" role="status" aria-live="polite"></p>
 </article>`}).join("")||"<p class=\"tasks-empty\">Aún no tienes tareas de grabación de tu grupo. Cuando Mo publique una, aparece aquí.</p>"}</div></section>
 ${otherTasks.length?`<section class="card tasks-section" aria-labelledby="tasksWrittenTitle"><div class="tasks-section-head"><span class="tasks-kicker">Escribe en español</span><h2 id="tasksWrittenTitle">Otras tareas de tu grupo</h2></div><div class="grid tasks-grid">${otherTasks.map(t=>{const sub=subByTask[t.id];return `<article class="card task-card${sub?" is-done":" is-pending"}"><span class="tag task-status${sub?" ok":""}">${t.session_num?"Sesión "+esc(t.session_num)+" · ":""}${esc(t.category||"escrita")} · ${sub?"Entregada ✓":"Pendiente"}</span><h3>${esc(t.title)}</h3>${t.description?`<p class="task-desc">${esc(t.description)}</p>`:""}<label for="written-${t.id}">Tu respuesta</label><textarea id="written-${t.id}" maxlength="8000" placeholder="Escribe tu respuesta en español…">${sub?esc(sub.answer_text||""):""}</textarea><p class="row task-actions"><button class="btn navy task-send" type="button" data-send-written="${t.id}">Enviar tarea</button></p><p class="task-msg" id="wmsg-${t.id}" role="status" aria-live="polite"></p></article>`}).join("")}</div></section>`:""}
 <section class="card tasks-section tasks-submissions" aria-labelledby="tasksSubsTitle"><div class="tasks-section-head"><span class="tasks-kicker">Tu avance</span><h2 id="tasksSubsTitle">Mis entregas y grabaciones</h2></div>${d1SubmissionsHTML(d1Subs)}</section>
 <section class="card tasks-section" aria-labelledby="tasksSessionTitle"><div class="tasks-section-head"><span class="tasks-kicker">Después de cada sesión</span><h2 id="tasksSessionTitle">Tareas de sesión</h2></div><div class="grid tasks-grid">${pendLegacy.map((t,i)=>`<article class="card task-card is-pending"><span class="tag task-status">Sesión 0${t.s.n} · Tarea ${t.t}</span><h3>${esc(t.title)}</h3>
 <p class="task-desc">${esc(t.s.t)} — escribe tu respuesta y envíala para revisión.</p>
 <label for="a${i}">Tu respuesta</label><textarea id="a${i}" placeholder="Escribe aquí en español…"></textarea>
 <p class="row task-actions"><button class="btn navy task-send" type="button" data-send="${i}">Enviar para revisión</button><a class="btn task-open" href="/es/clase/${t.s.slug}/">Abrir sesión</a></p><p class="task-msg" id="m${i}" role="status" aria-live="polite"></p></article>`).join("")||"<p class=\"tasks-empty\">No tienes tareas de sesión pendientes.</p>"}</div>
 ${subs.length?`<h3 class="tasks-history-title">Entregas anteriores</h3><div class="tasks-table-wrap" tabindex="0" aria-label="Entregas anteriores"><table><caption class="sr-only">Entregas anteriores y comentarios de Mo</caption><thead><tr><th scope="col">Sesión</th><th scope="col">Tarea</th><th scope="col">Fecha</th><th scope="col">Nota</th><th scope="col">Comentarios de Mo</th></tr></thead><tbody>${subs.slice().sort((a,b)=>(ts(b.created_at||b.submitted_at)||0)-(ts(a.created_at||a.submitted_at)||0)).map(x=>`<tr><td>${esc(x.session||x.sesion||"—")}</td><td>${esc(x.task_title||x.title||x.tarea||"—")}</td><td>${fmt(x.created_at||x.submitted_at)}</td><td>${x.score!=null?esc(x.score)+" / 10":"—"}</td><td>${esc(clean(x.teacher_feedback||x.auto_feedback||"Esperando revisión"))}</td></tr>`).join("")}</tbody></table></div>`:""}</section>`;
 bindD1Submissions(u);
 const recorders={};
 document.querySelectorAll("[data-rec]").forEach(btn=>btn.onclick=async()=>{
  const id=btn.dataset.rec,msg=$("msg-"+id),send=document.querySelector(`[data-send-audio="${id}"]`);
  if(recorders[id]&&recorders[id].mr.state==="recording"){recorders[id].mr.stop();return}
  try{
   if(!navigator.mediaDevices||typeof MediaRecorder==="undefined")
    throw new Error("este navegador no graba; usa Chrome o Safari actualizado");
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});
   const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"]
    .find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}});
   let mr;try{mr=new MediaRecorder(stream,{audioBitsPerSecond:24000,...(mime?{mimeType:mime}:{})})}
   catch(e){mr=new MediaRecorder(stream)}
   const chunks=[],started=Date.now();let sec=0;
   recorders[id]={mr,stream,chunks,started};
   mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
   mr.onstop=()=>{
    clearInterval(mr._timer);stream.getTracks().forEach(t=>t.stop());
    const duration=Math.max(1,Math.min(60,Math.round((Date.now()-started)/1000)));
    const blob=new Blob(chunks,{type:mr.mimeType||mime||"audio/webm"});
    recorders[id]={blob,duration,mime:(mr.mimeType||mime||"audio/webm").split(";")[0]};
    btn.textContent="● Grabar otra vez";btn.setAttribute("aria-pressed","false");btn.classList.remove("is-recording");send.disabled=false;
    msg.textContent="Grabación lista ("+duration+" s · "+Math.round(blob.size/1024)+" KB). Escúchala y pulsa Enviar.";
    const a=document.createElement("audio");a.controls=true;a.style.width="100%";
    a.src=URL.createObjectURL(blob);$("preview-"+id).innerHTML="";$("preview-"+id).appendChild(a)};
   mr.start(250);btn.textContent="■ Detener";btn.setAttribute("aria-pressed","true");btn.classList.add("is-recording");send.disabled=true;
   msg.textContent="Grabando… 0 s / 60 s";
   mr._timer=setInterval(()=>{sec++;msg.textContent="Grabando… "+sec+" s / 60 s";
    if(sec>=60&&mr.state==="recording")mr.stop()},1000);
  }catch(e){btn.setAttribute("aria-pressed","false");btn.classList.remove("is-recording");msg.textContent="No se pudo usar el micrófono: "+e.message}});
 document.querySelectorAll("[data-send-audio]").forEach(btn=>btn.onclick=async()=>{
  const id=btn.dataset.sendAudio,rec=recorders[id],msg=$("msg-"+id);
  if(!rec||!rec.blob){msg.textContent="Graba primero.";return}
  if(rec.blob.size>512*1024){msg.textContent="Audio demasiado grande: graba más corto (máximo 60 s).";return}
  btn.disabled=true;msg.textContent="Subiendo tu grabación a tu perfil…";
  const r=await apiD1(u,"POST","/api/my-tasks/"+id+"/audio-submission",
   {audio_base64:await blobToBase64(rec.blob),mime:rec.mime,
    duration_seconds:rec.duration,answer_text:$("note-"+id).value.trim()});
  if(!r.ok){btn.disabled=false;msg.textContent="No se pudo enviar: "+r.error;return}
  msg.textContent="Enviada ✓ "+(r.message||"Mo la revisará.");
  setTimeout(()=>location.reload(),1000)});
 document.querySelectorAll("[data-send-written]").forEach(btn=>btn.onclick=async()=>{
  const id=btn.dataset.sendWritten,msg=$("wmsg-"+id),txt=$("written-"+id).value.trim();
  if(!txt){msg.textContent="Escribe tu respuesta primero.";return}
  btn.disabled=true;msg.textContent="Enviando tu tarea a D1…";
  const r=await apiD1(u,"POST","/api/my-tasks/"+id+"/submission",{answer_text:txt});
  if(!r.ok){btn.disabled=false;msg.textContent="No se pudo enviar: "+r.error;return}
  msg.textContent="Enviada ✓ Mo recibió el aviso.";setTimeout(()=>location.reload(),900)});
 document.querySelectorAll("[data-send]").forEach(b=>b.onclick=async()=>{const t=pendLegacy[+b.dataset.send],txt=$("a"+b.dataset.send).value.trim(),m=$("m"+b.dataset.send);
  if(!txt){m.textContent="Escribe tu respuesta primero.";return}b.disabled=true;
  const r=await apiD1(u,"POST","/api/my-session-submission",
   {session_num:t.s.n,task_num:t.t,task_title:t.title,answer_text:txt});
  if(!r.ok){b.disabled=false;m.textContent="No se pudo enviar: "+r.error;return}
  m.textContent="Enviada ✓ Mo recibió el aviso.";setTimeout(()=>location.reload(),900)});
},
async calendario(u,p){
 const slots=(await groupAll("ent_ClassSlot",u,p.group||p.grupo)).filter(x=>!x.group&&!x.grupo||String(x.group||x.grupo)===String(p.group||p.grupo||""));
 let cur=new Date();cur.setDate(1);
 const draw=()=>{const y=cur.getFullYear(),mo=cur.getMonth(),first=(new Date(y,mo,1).getDay()+6)%7,days=new Date(y,mo+1,0).getDate();
  const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
  let cells="";for(let i=0;i<first;i++)cells+='<div class="day out"></div>';
  for(let d=1;d<=days;d++){const key=`${y}-${String(mo+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
   const evs=SESSIONS.filter(s=>s.d===key).map(s=>`<a class="ev ${key<today?"done":""}" href="/es/clase/${s.slug}/" aria-label="Sesión 0${s.n}: ${esc(s.t)}, ${key}"><span class="ev-num">0${s.n}</span><span class="ev-title">${esc(s.t)}</span></a>`).join("")
   +slots.filter(x=>String(x.date||x.fecha||x.start_at||"").slice(0,10)===key).map(x=>`<span class="ev slot">${esc(x.time||x.hora||"")} ${esc(clean(x.title||x.titulo||"Clase Zoom"))}</span>`).join("");
   cells+=`<div class="day ${key===today?"today":""} ${evs?"has-ev":""}" ${key===today?'aria-current="date"':""}><b class="day-num">${d}</b>${key===today?'<span class="today-tag">Hoy</span>':""}${evs}</div>`}
  const monthLabel=cur.toLocaleDateString("es-ES",{month:"long",year:"numeric"});
  $("body").innerHTML=`<section class="card cal-card" aria-labelledby="calMonth"><div class="cal-head"><div><span class="cal-kicker">Zoom · 120 min · El Cairo</span><h2 id="calMonth">${monthLabel}</h2></div><div class="cal-nav" role="group" aria-label="Cambiar de mes"><button type="button" class="btn cal-nav-btn" id="prev" aria-label="Mes anterior"><span aria-hidden="true">‹</span> Anterior</button><button type="button" class="btn gold cal-nav-btn" id="hoy">Hoy</button><button type="button" class="btn cal-nav-btn" id="next" aria-label="Mes siguiente">Siguiente <span aria-hidden="true">›</span></button></div></div>
  <div class="cal-scroll" tabindex="0" role="region" aria-label="Calendario de ${monthLabel}"><div class="cal">${["LUN","MAR","MIÉ","JUE","VIE","SÁB","DOM"].map(d=>`<div class="dow" aria-hidden="true">${d}</div>`).join("")}${cells}</div></div>
  <p class="cal-note">Tus sesiones B1.1 por Zoom (120 min) y las clases programadas de tu grupo ${esc(p.group||p.grupo||"")}. El enlace de Zoom aparece en tu panel antes de la clase.</p></section>
  <section class="card cal-list-card" aria-labelledby="calListTitle"><span class="cal-kicker">B1.1</span><h2 id="calListTitle">Sesiones programadas</h2><div class="cal-list">${SESSIONS.map(s=>`<article class="cal-session ${s.d<today?"is-done":s.d===today?"is-today":""}"><span class="cal-session-num">0${s.n}</span><div class="cal-session-main"><h3>Sesión 0${s.n} · ${esc(s.t)}</h3><time datetime="${s.d}">${s.d}</time></div><span class="tag cal-status ${s.d<today?"ok":""}">${s.d<today?"Vista ✓":s.d===today?"Hoy":"Próxima"}</span><a class="btn cal-open" href="/es/clase/${s.slug}/">Abrir <span aria-hidden="true">→</span></a></article>`).join("")}</div></section>`;
  const live=document.createElement("p");live.className="sr-only";live.setAttribute("role","status");live.setAttribute("aria-live","polite");live.textContent=monthLabel;$("body").appendChild(live);
  $("prev").onclick=()=>{cur.setMonth(cur.getMonth()-1);draw()};$("next").onclick=()=>{cur.setMonth(cur.getMonth()+1);draw()};$("hoy").onclick=()=>{cur=new Date();cur.setDate(1);draw()}};
 draw();
},
async asistencia(u,p){
 const att=(await ownAll("ent_Attendance",u)).filter(x=>mine(x,u));
 const abs=(await ownAll("absences",u)).filter(x=>mine(x,u));
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const rows=SESSIONS.map(s=>{const a=att.find(x=>Number(x.session||x.sesion)===s.n||String(x.date||x.fecha||"").slice(0,10)===s.d);
  const ab=abs.find(x=>Number(x.session||x.sesion)===s.n||String(x.date||x.fecha||"").slice(0,10)===s.d);
  const st=ab?"Ausente":a?(a.status||a.estado||"Presente"):s.d<today?"Sin registro":"Próxima";
  return{...s,st,when:a?fmt(a.created_at||a.date||a.fecha):ab?fmt(ab.created_at||ab.date||ab.fecha):s.d}});
 const pres=rows.filter(r=>/presente|tarde/i.test(r.st)).length,aus=rows.filter(r=>r.st==="Ausente").length;
 const past=rows.filter(r=>r.d<today).length,pct=past?Math.round(pres/past*100):0;
 $("body").innerHTML=`<section class="kpis attendance-kpis" aria-label="Resumen de tu asistencia">${kpi(pres,"Sesiones a las que asististe")}${kpi(aus,"Ausencias")}${kpi(past?pct+"%":"—","Asistencia",pct)}${kpi(past+" / 8","Sesiones ya realizadas")}</section>
 <section class="card attendance-card" aria-labelledby="attendanceTitle"><p class="attendance-kicker">B1.1 · Zoom</p><h2 id="attendanceTitle">Registro detallado</h2>
 <div class="attendance-list">${rows.map(r=>`<article class="attendance-row ${/presente|tarde/i.test(r.st)?"is-present":r.st==="Ausente"?"is-absent":r.st==="Próxima"?"is-next":""}"><span class="attendance-num" aria-hidden="true">0${r.n}</span><div class="attendance-main"><h3>Sesión 0${r.n} · ${esc(r.t)}</h3><p><time datetime="${r.d}">${r.d}</time>${r.when&&r.when!==r.d?` · Registro: ${esc(r.when)}`:""}</p></div><span class="tag attendance-status ${/presente/i.test(r.st)?"ok":r.st==="Ausente"?"bad":""}">${esc(r.st)}</span><a class="btn attendance-open" href="/sesiones/b1/b1-1/0${r.n}/" aria-label="Abrir sesión 0${r.n}: ${esc(r.t)}">Abrir <span aria-hidden="true">→</span></a></article>`).join("")}</div>
 <p class="attendance-note">Si falta un registro o hay un error, avisa a Mo por WhatsApp.</p>
 <p class="row attendance-actions"><a class="btn navy attendance-action" href="/calendario/">Ver calendario</a><a class="btn attendance-action" href="https://wa.me/201093486391" target="_blank" rel="noopener">Avisar a Mo</a></p></section>`;
},
async comunidad(u,p){
 const r=await apiD1(u,"GET","/api/community/posts");
 if(!r.ok){$("body").innerHTML=`<div class="msg community-error" role="alert"><b>Comunidad en Cloudflare D1.</b> ${esc(r.error)}. Si tu cuenta aún no está activa, Mo la activa y podrás publicar aquí. <a class="btn navy" href="https://wa.me/201093486391" target="_blank" rel="noopener">Hablar con Mo</a></div>`;return}
 const posts=r.items||[],comments=r.comments||[];
 const byPost={};comments.forEach(c=>{(byPost[c.post_id]=byPost[c.post_id]||[]).push(c)});
 $("body").innerHTML=`<section class="kpis community-kpis" aria-label="Resumen de tu comunidad">${kpi(posts.length,"Avances publicados")}${kpi(p.group||p.grupo||"—","Tu grupo")}${kpi("D1","Guardado en Cloudflare")}</section>
 <section class="wa" aria-label="Chat de tu grupo">
  <header class="wa-head">
   <div class="wa-avatar" id="chatAvatar" aria-hidden="true">M</div>
   <div class="wa-title"><h2 id="chatTitle">Chat de tu grupo</h2>
    <p id="chatPresence">Vista previa visual · pendiente de política</p></div>
   <label class="wa-room"><span>Sala</span><select id="chatRoom" aria-label="Sala" disabled><option>Chat de tu grupo</option></select></label>
   <span class="wa-state" id="chatState">Desactivado</span>
  </header>
  <div class="wa-msgs" id="chatMsgs"><p class="conversation-disabled-note">La conversación está desactivada por ahora. No se envían ni se reciben mensajes, no se guardan archivos y no se piden permisos hasta definir la política.</p></div>
  <div class="wa-preview" id="chatPreview" hidden>
   <img id="chatPreviewImg" alt="Foto lista para enviar">
   <div><b id="chatPreviewName"></b><small id="chatPreviewSize"></small></div>
   <button type="button" class="wa-icon" id="chatPreviewX" aria-label="Quitar foto">×</button>
  </div>
  <form class="wa-composer" id="chatForm">
   <label class="wa-icon wa-attach is-disabled" aria-label="Adjuntar foto desactivado" title="Adjuntos desactivados" aria-disabled="true">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.5l-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8L13 5a3.7 3.7 0 0 1 5.2 5.2l-8.2 8.2a1.8 1.8 0 0 1-2.6-2.6L15 8.3"/></svg>
   </label>
   <input id="chatFile" type="file" accept="image/jpeg,image/png,image/webp" hidden disabled>
   <textarea id="chatInput" maxlength="1000" rows="1" placeholder="Conversación desactivada por ahora" aria-label="Tu mensaje, desactivado" disabled></textarea>
   <button class="wa-send" id="chatSend" type="submit" aria-label="Enviar, desactivado" disabled>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
   </button>
  </form>
  <p class="wa-note">Envío, recepción, almacenamiento, adjuntos y permisos están desactivados hasta definir la política.</p>
  <p id="chatErr" class="wa-err" role="status"></p>
 </section>
 <section class="card community-share" aria-labelledby="communityShareTitle"><p class="community-kicker">Tu grupo · B1.1</p><h2 id="communityShareTitle">Comparte tu avance</h2><label class="community-label" for="post">Tu avance de hoy</label><textarea id="post" maxlength="1000" placeholder="Publicación desactivada por ahora" disabled></textarea>
 <p><button class="btn navy community-publish" id="send" type="button" disabled aria-disabled="true">Publicación desactivada</button></p><p id="m" role="status" aria-live="polite"></p></section>
 <div class="grid community-posts">${posts.map(x=>`<article class="card community-post"><span class="tag community-date">${fmt(x.created_at)}</span><h3>${esc(clean(x.author_name||"Estudiante"))}</h3><p class="community-body">${esc(clean(x.body))}</p>
 ${(byPost[x.id]||[]).map(c=>`<p class="community-comment"><b>${esc(clean(c.author_name||"Estudiante"))}</b> · ${esc(clean(c.body))}</p>`).join("")}
 <p class="row community-comment-row"><input id="cm${x.id}" maxlength="500" placeholder="Comentarios desactivados" aria-label="Tu comentario, desactivado" disabled><button class="btn community-comment-btn" type="button" data-comment="${x.id}" disabled aria-disabled="true">Desactivado</button></p><p id="mm${x.id}" role="status" aria-live="polite"></p></article>`).join("")||'<div class="msg community-empty">Aún no hay avances publicados. ¡Sé el primero!</div>'}</div>`;

 // Chat tipo WhatsApp: historial/fotos en D1, presencia y aviso en vivo
 // por Durable Objects. Solo profesor o alumno activo de su grupo.
 (async()=>{return;const state=$("chatState"),box=$("chatMsgs"),sel=$("chatRoom"),
  pres=$("chatPresence"),inp=$("chatInput"),err=$("chatErr"),form=$("chatForm"),
  file=$("chatFile"),preview=$("chatPreview"),previewImg=$("chatPreviewImg");
  const rr=await apiD1(u,"GET","/api/chat/rooms");
  if(!rr.ok||!(rr.rooms||[]).length){state.textContent="Sin sala";
   pres.textContent=(rr&&rr.message)||("No se pudo abrir tu sala: "+(rr.error||""));
   inp.disabled=true;$("chatSend").disabled=true;file.disabled=true;return}
  sel.innerHTML=rr.rooms.map(g=>`<option value="${g.id}">${esc(g.name)}${g.level?" · "+esc(g.level):""}</option>`).join("");
  const myEmail=String(u.email||"").toLowerCase();
  let ws=null,gen=0,wait=1000,pendingImage=null,typingTimer=null,oldest=null,hasMore=false;
  const seen=new Set();
  const setRoomTitle=()=>{const g=rr.rooms.find(x=>x.id===Number(sel.value));
   $("chatTitle").textContent=g?g.name:"Chat de tu grupo";
   $("chatAvatar").textContent=(g&&g.name||"M").trim().charAt(0).toUpperCase()};
  const linkify=text=>{
   const parts=String(text||"").split(/(https?:\/\/[^\s<]+)/gi);
   return parts.map(part=>{
    if(!/^https?:\/\//i.test(part))return esc(part).replace(/\n/g,"<br>");
    let host=part;try{host=new URL(part).hostname.replace(/^www\./,"")}catch(_){}
    const yt=part.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    const thumb=yt?`<img class="wa-link-thumb" src="https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg" alt="" loading="lazy">`:"";
    return `<a class="wa-link" href="${esc(part)}" target="_blank" rel="noopener noreferrer">${thumb}<span><b>${esc(host)}</b><small>${esc(part)}</small></span></a>`;
   }).join("")};
  const dayLabel=d=>{const now=new Date(),x=new Date(d);
   const same=(a,b)=>a.toDateString()===b.toDateString();
   if(same(x,now))return"Hoy";
   const y=new Date(now);y.setDate(now.getDate()-1);
   if(same(x,y))return"Ayer";
   return x.toLocaleDateString("es-ES",{timeZone:"Africa/Cairo",day:"numeric",month:"long",year:"numeric"})};
  let lastDay="";
  const addDay=m=>{const d=m.created_at?new Date(m.created_at.replace(" ","T")+"Z"):new Date();
   const label=dayLabel(d);if(label===lastDay)return;lastDay=label;
   const div=document.createElement("div");div.className="wa-day";div.textContent=label;box.appendChild(div)};
  const loadImage=async(img,id)=>{
   try{const t=await u.getIdToken();
    const r=await fetch("/api/chat/messages/"+id+"/image",{headers:{Authorization:"Bearer "+t}});
    if(!r.ok)throw new Error("foto");
    img.src=URL.createObjectURL(await r.blob());
   }catch(_){img.alt="No se pudo cargar la foto";img.classList.add("wa-img-broken")}};
  const line=(m,prepend=false)=>{
   if(!m||seen.has(m.id))return;seen.add(m.id);
   if(!prepend)addDay(m);
   const mine=String(m.author_email||"").toLowerCase()===myEmail;
   const d=document.createElement("article");
   d.className="wa-row "+(mine?"mine":"other");d.dataset.mid=m.id;
   const when=m.created_at?new Date(m.created_at.replace(" ","T")+"Z"):new Date();
   const hora=when.toLocaleTimeString("es-ES",{timeZone:"Africa/Cairo",hour:"2-digit",minute:"2-digit"});
   const canDelete=rr.teacher||mine;
   d.innerHTML=`<div class="wa-bubble">
     ${mine?"":`<b class="wa-name">${esc(m.name||"Estudiante")}${m.teacher?" · Profesor":""}</b>`}
     ${m.image_mime?`<img class="wa-photo" alt="${esc(m.image_name||"Foto del chat")}" loading="lazy">`:""}
     ${m.text?`<div class="wa-text">${linkify(m.text)}</div>`:""}
     <span class="wa-meta">${hora}${mine?" ✓✓":""}</span>
     ${canDelete?`<button type="button" class="wa-delete" data-del="${m.id}" aria-label="Borrar mensaje" title="Borrar mensaje">Borrar</button>`:""}
    </div>`;
   if(prepend)box.prepend(d);else box.appendChild(d);
   const img=d.querySelector(".wa-photo");if(img)loadImage(img,m.id);
   const del=d.querySelector("[data-del]");
   if(del)del.onclick=async()=>{if(!confirm("¿Borrar este mensaje para todo el grupo?"))return;
    del.disabled=true;err.textContent="Borrando…";
    const r=await apiD1(u,"DELETE","/api/chat/messages/"+m.id);
    if(!r.ok){del.disabled=false;err.textContent="No se pudo borrar: "+r.error;return}
    d.remove();seen.delete(m.id);err.textContent="Mensaje borrado ✓";
    if(ws&&ws.readyState===1)ws.send(JSON.stringify({type:"deleted",id:m.id}))};
   if(!prepend)box.scrollTop=box.scrollHeight;
  };
  const loadHistory=async(before)=>{
   const q="/api/chat/messages?group_id="+encodeURIComponent(sel.value)+(before?"&before="+before:"");
   const r=await apiD1(u,"GET",q);
   if(!r.ok){err.textContent="No se pudo cargar el chat: "+r.error;return}
   hasMore=!!r.has_more;
   if(before){const oldH=box.scrollHeight;
    [...(r.messages||[])].reverse().forEach(m=>line(m,true));
    box.scrollTop=box.scrollHeight-oldH;
   }else{box.innerHTML="";seen.clear();lastDay="";
    if(hasMore){const b=document.createElement("button");b.type="button";
     b.className="wa-older";b.textContent="Ver mensajes anteriores";
     b.onclick=()=>{b.disabled=true;b.textContent="Cargando…";loadHistory(oldest)};
     box.appendChild(b)}
    (r.messages||[]).forEach(m=>line(m));
    if(!(r.messages||[]).length)
     box.innerHTML='<div class="wa-empty">Saluda a tu grupo en español. Puedes enviar texto, enlaces y fotos.</div>';
    box.scrollTop=box.scrollHeight}
   if((r.messages||[]).length)oldest=r.messages[0].id;
  };
  const connect=async()=>{const my=++gen;state.textContent="Conectando…";setRoomTitle();
   await loadHistory();
   const t=await apiD1(u,"POST","/api/chat/ticket",{group_id:Number(sel.value)});
   if(my!==gen)return;
   if(!t.ok){state.textContent="Sin acceso";err.textContent=t.error;return}
   ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host+
     "/api/chat/ws?ticket="+encodeURIComponent(t.ticket));
   ws.onopen=()=>{if(my!==gen)return;wait=1000;state.textContent="En línea ●";err.textContent=""};
   ws.onmessage=e=>{if(my!==gen)return;let d;try{d=JSON.parse(e.data)}catch(_){return}
    if(d.type==="history"||d.type==="presence")
     pres.textContent="En la sala: "+((d.users||[]).join(", ")||"—");
    else if(d.type==="saved")line(d.message);
    else if(d.type==="deleted"){const el=box.querySelector('[data-mid="'+d.id+'"]');
     if(el)el.remove();seen.delete(d.id)}
    else if(d.type==="typing"){pres.textContent=d.name+" está escribiendo…";
     clearTimeout(typingTimer);typingTimer=setTimeout(()=>pres.textContent="En la sala",2500)}
    else if(d.type==="error")err.textContent=d.error};
   ws.onclose=()=>{if(my!==gen)return;state.textContent="Reconectando…";
    setTimeout(()=>{if(my===gen)connect()},wait);wait=Math.min(15000,wait*2)}};
  sel.onchange=()=>{gen++;if(ws)try{ws.close()}catch(_){}connect()};
  const compress=async f=>{
   const bmp=await createImageBitmap(f);
   let w=bmp.width,h=bmp.height;const max=1280;
   if(Math.max(w,h)>max){const k=max/Math.max(w,h);w=Math.round(w*k);h=Math.round(h*k)}
   const c=document.createElement("canvas");c.width=w;c.height=h;
   c.getContext("2d").drawImage(bmp,0,0,w,h);
   for(const q of[.82,.72,.62,.5,.4]){
    const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",q));
    if(blob&&blob.size<=256*1024)return blob;
   }
   throw new Error("La foto sigue mayor de 256 KB; prueba otra más pequeña")};
  const blobToData=blob=>new Promise((resolve,reject)=>{
   const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)});
  file.onchange=async()=>{const f=file.files&&file.files[0];if(!f)return;
   err.textContent="Comprimiendo foto…";
   try{if(!["image/jpeg","image/png","image/webp"].includes(f.type))
     throw new Error("La foto debe ser JPG, PNG o WebP");
    const blob=await compress(f);
    pendingImage={data:await blobToData(blob),mime:"image/jpeg",name:f.name,size:blob.size};
    previewImg.src=pendingImage.data;$("chatPreviewName").textContent=f.name;
    $("chatPreviewSize").textContent=Math.max(1,Math.round(blob.size/1024))+" KB · lista para enviar";
    preview.hidden=false;err.textContent="Foto lista ✓";inp.focus();
   }catch(e){pendingImage=null;preview.hidden=true;err.textContent=e.message}
   file.value=""};
  $("chatPreviewX").onclick=()=>{pendingImage=null;preview.hidden=true;err.textContent="Foto quitada"};
  inp.addEventListener("input",()=>{inp.style.height="auto";
   inp.style.height=Math.min(120,inp.scrollHeight)+"px";
   if(ws&&ws.readyState===1)ws.send(JSON.stringify({type:"typing"}))});
  inp.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit()}};
  form.onsubmit=async e=>{e.preventDefault();
   const text=inp.value.trim();
   if(!text&&!pendingImage){err.textContent="Escribe un mensaje o adjunta una foto.";return}
   const btn=$("chatSend");btn.disabled=true;err.textContent="Enviando y guardando en D1…";
   const body={group_id:Number(sel.value),text};
   if(pendingImage){body.image_data=pendingImage.data;body.image_mime=pendingImage.mime;
    body.image_name=pendingImage.name}
   const r=await apiD1(u,"POST","/api/chat/messages",body);
   btn.disabled=false;
   if(!r.ok){err.textContent="No se pudo enviar: "+r.error;return}
   inp.value="";inp.style.height="auto";pendingImage=null;preview.hidden=true;
   line(r.message);err.textContent="Guardado en D1 ✓";
   if(ws&&ws.readyState===1)ws.send(JSON.stringify({type:"saved",message:r.message}));
  };
  connect()})();
 $("send").onclick=async()=>{const t=$("post").value.trim();if(!t){$("m").textContent="Escribe tu avance primero.";return}
  $("m").textContent="Publicando en D1…";$("send").disabled=true;$("send").setAttribute("aria-busy","true");const rr=await apiD1(u,"POST","/api/community/posts",{body:t});
  if(!rr.ok){$("m").textContent="No se pudo publicar: "+rr.error;$("send").disabled=false;$("send").removeAttribute("aria-busy");return}location.reload()};
 document.querySelectorAll("[data-comment]").forEach(b=>b.onclick=async()=>{
  const id=b.dataset.comment,t=$("cm"+id).value.trim();
  if(!t){$("mm"+id).textContent="Escribe tu comentario primero.";return}
  b.disabled=true;b.setAttribute("aria-busy","true");$("mm"+id).textContent="Publicando comentario…";const rr=await apiD1(u,"POST","/api/community/posts/"+id+"/comments",{body:t});
  if(!rr.ok){$("mm"+id).textContent="No se pudo comentar: "+rr.error;b.disabled=false;b.removeAttribute("aria-busy");return}location.reload()});
},
async panel(u,p){
 const [subs,gc]=await Promise.all([ownAll("ent_Submission",u),groupAll("group_content",u,p.group||p.grupo)]);
 const mineSubs=subs.filter(x=>mine(x,u));
 const scores=mineSubs.map(x=>Number(x.score)).filter(x=>!isNaN(x));
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const nx=SESSIONS.find(x=>x.d>=today);
 const grp=String(p.group||p.grupo||"");
 const open=new Set(gc.filter(x=>String(x.group||x.grupo||"")===grp&&(x.visible!==false)).map(x=>Number(x.session||x.sesion)));
 const act=await actividadHTML(u);
 $("body").innerHTML=`<section class="kpis panel-home-kpis" aria-label="Resumen de tu cuenta">${kpi(p.level||p.nivel||"B1.1","Nivel actual")}${kpi(grp||"—","Tu grupo")}${kpi(mineSubs.length,"Entregas")}${kpi(avg+" / 10","Nota media")}</section>${act}
 ${nx?`<section class="card panel-next" aria-labelledby="panelNextTitle"><span class="tag panel-next-tag">Próxima sesión · ${nx.d.slice(8)}/${nx.d.slice(5,7)}</span><h2 id="panelNextTitle">Sesión 0${nx.n} · ${esc(nx.t)}</h2><p class="row panel-next-actions"><a class="btn panel-next-primary" href="/sesiones/b1/b1-1/0${nx.n}/">Abrir sesión</a><a class="btn panel-next-ghost" href="/calendario/">Calendario</a><a class="btn panel-next-ghost" href="/mis-tareas/">Mis tareas</a></p></section>`:""}
 <h2 class="panel-sessions-title">Tus sesiones B1.1</h2>
 <div class="grid panel-sessions">${SESSIONS.map(x=>`<section class="card panel-session${open.size&&!open.has(x.n)?" is-locked":""}"><span class="panel-session-num" aria-hidden="true">0${x.n}</span><span class="tag${open.size&&!open.has(x.n)?"":" ok"}">Sesión 0${x.n}${open.size?(open.has(x.n)?" · Abierta para tu grupo":" · Aún no"):""}</span><h3>${esc(x.t)}</h3><p><a class="btn panel-session-link" href="/sesiones/b1/b1-1/0${x.n}/">Abrir sesión <span aria-hidden="true">→</span></a></p></section>`).join("")}</div>`;
},
async recursos(u,p){
 const gc=await groupAll("group_content",u,p.group||p.grupo);const grp=String(p.group||p.grupo||"");
 const open=new Set(gc.filter(x=>String(x.group||x.grupo||"")===grp&&(x.visible!==false)).map(x=>Number(x.session||x.sesion)));
 $("body").innerHTML=`<section class="card resources-search" aria-labelledby="resourcesSearchTitle"><p class="resources-kicker">Spanish with Mo · B1.1</p><span class="tag">Busca por significado</span><h2 id="resourcesSearchTitle">¿Qué quieres practicar hoy?</h2>
 <p>Escribe en árabe o español, por ejemplo «نصيحة» o «quiero que», y te llevo a la sesión o expresión adecuada.</p>
 <p class="row resources-form"><input id="srchQ" maxlength="200" placeholder="نصيحة · entrevista de trabajo · quiero que…" aria-label="Buscar en sesiones y recursos"><button class="btn navy resources-action" id="srchBtn" type="button">Buscar</button></p>
 <p id="srchMsg" class="resources-status" role="status" aria-live="polite"></p><div id="srchOut" class="resources-results"></div></section>
 <section class="card resources-ask" aria-labelledby="resourcesAskTitle"><span class="tag">AI Search · plan gratuito</span><h2 id="resourcesAskTitle">Pregunta a Spanish with Mo</h2>
 <p>Pregunta en árabe o español por una sesión, una expresión o una regla general. La respuesta sale del contenido seguro del sitio, con fuentes.</p>
 <p class="row resources-form"><input id="askQ" maxlength="300" placeholder="¿Dónde practico consejos? · فين أتدرب على النصيحة؟" aria-label="Pregunta a Spanish with Mo"><button class="btn navy resources-action" id="askBtn" type="button">Preguntar</button></p>
 <p id="askMsg" class="resources-status" role="status" aria-live="polite"></p><div id="askOut" class="resources-results"></div></section>
 <div class="grid">
 <section class="card resources-card"><span class="tag">Sesiones</span><h2>Tus sesiones B1.1</h2><p>Las 8 sesiones con escucha, gramática, vídeo, vocabulario, conversación, práctica y cierre.</p><p><a class="btn resources-action" href="/sesiones/b1/b1-1/">Ver sesiones <span aria-hidden="true">→</span></a></p></section>
 <section class="card resources-card"><span class="tag">Habla real</span><h2>Expresiones</h2><p>Expresiones de la vida diaria para sonar natural.</p><p><a class="btn resources-action" href="/es/expresiones/">Abrir expresiones <span aria-hidden="true">→</span></a></p></section>
 <section class="card resources-card"><span class="tag">Escucha</span><h2>Vídeos</h2><p>Entrevistas y conversaciones reales en español.</p><p><a class="btn resources-action" href="/es/videos/">Ver vídeos <span aria-hidden="true">→</span></a></p></section>
 <section class="card resources-card"><span class="tag">Método</span><h2>Método y repaso</h2><p>Qué puedes hacer en cada sesión y cómo repasarlo en días separados.</p><p><a class="btn resources-action" href="/metodo/">Abrir el método <span aria-hidden="true">→</span></a></p></section>
 <section class="card resources-card"><span class="tag">Tu nivel</span><h2>Test de nivel</h2><p>Comprueba tu nivel cuando quieras.</p><p><a class="btn resources-action" href="/es/test-nivel.html">Hacer el test <span aria-hidden="true">→</span></a></p></section></div>
 <section class="card resources-sessions" aria-labelledby="resourcesSessionsTitle"><p class="resources-kicker">Tu material</p><h2 id="resourcesSessionsTitle">Material de tus sesiones</h2>
 <div class="grid resources-session-grid">${SESSIONS.map(x=>`<article class="resources-session"><span class="tag${open.size&&!open.has(x.n)?"":" ok"}">Sesión 0${x.n}${open.size?(open.has(x.n)?" · Abierta":" · Aún no"):""}</span><h3>${esc(x.t)}</h3><p class="row resources-session-actions"><a class="btn resources-action" href="/sesiones/b1/b1-1/0${x.n}/" aria-label="Abrir sesión 0${x.n}: ${esc(x.t)}">Abrir sesión</a><a class="btn resources-action" href="/mis-tareas/">Tareas</a></p></article>`).join("")}</div></section>
 <section class="resources-ai" aria-labelledby="resourcesAiTitle"><p class="resources-kicker">Habla y escucha</p><h2 id="resourcesAiTitle">Práctica con IA · plan gratuito</h2>
 <p id="aiUso" class="resources-usage" role="status" aria-live="polite">Cargando tu uso de hoy…</p>
 <div class="grid">
 <section class="card resources-card resources-ai-card"><span class="tag">Escucha</span><h2>Oír una frase en español</h2>
 <label class="resources-label" for="aiTtsTxt">Frase</label><textarea id="aiTtsTxt" rows="2" maxlength="300">Quiero que me digas qué tomamos.</textarea>
 <p class="row"><button class="btn navy resources-action" id="aiTtsBtn" type="button">Escuchar</button></p>
 <audio id="aiTtsAudio" class="resources-audio" controls preload="none"></audio><p id="aiTtsMsg" class="resources-status" role="status" aria-live="polite"></p>
 <p><small>Voz automática temporal para practicar: no sustituye la voz de Mo.</small></p></section>
 <section class="card resources-card resources-ai-card"><span class="tag">Habla</span><h2>Graba y compara</h2>
 <label class="resources-label" for="aiSpkTxt">Frase objetivo</label><textarea id="aiSpkTxt" rows="2" maxlength="300">Te recomiendo que descanses hoy.</textarea>
 <p class="row"><button class="btn navy resources-action" id="aiRecBtn" type="button" aria-pressed="false">Grabar</button><button class="btn resources-action" id="aiStopBtn" type="button" disabled>Parar y comparar</button></p>
 <p id="aiSpkMsg" class="resources-status" role="status" aria-live="polite"></p><div id="aiSpkOut"></div>
 <p><small>Ayuda de práctica, sin nota final: Mo corrige en clase.</small></p></section>
 <section class="card resources-card resources-ai-card"><span class="tag">Ayuda</span><h2>Traducción corta</h2>
 <label class="resources-label" for="aiTrTxt">Texto</label><textarea id="aiTrTxt" rows="2" maxlength="500" placeholder="Palabra o frase corta…"></textarea>
 <p class="row"><select id="aiTrDir" aria-label="Dirección"><option value="es-ar">Español → عربي</option><option value="ar-es">عربي → Español</option></select>
 <button class="btn navy resources-action" id="aiTrBtn" type="button">بالعربي · Traducir</button></p>
 <div id="aiTrOut" class="resources-translation" hidden></div><p id="aiTrMsg" class="resources-status" role="status" aria-live="polite"></p>
 <p><small>Traducción de ayuda: el contenido de la clase lo revisa Mo.</small></p></section></div></section>`;
 const uso=async()=>{const r=await apiD1(u,"GET","/api/ai/usage");
  $("aiUso").textContent=r.ok?`Hoy: búsqueda ${r.used.search||0}/${r.limits.search} · preguntas ${r.used.ask||0}/${r.limits.ask} · voz ${r.used.tts||0}/${r.limits.tts} · habla ${r.used.speak||0}/${r.limits.speak} · traducción ${r.used.translate||0}/${r.limits.translate} · comentarios IA ${r.used.feedback||0}/${r.limits.feedback}. Las respuestas repetidas salen de caché y no consumen cuota. Al llegar al límite, vuelve mañana.`:"Uso IA no disponible ahora."};
 uso();
 const doSearch=async()=>{const q=$("srchQ").value.trim(),m=$("srchMsg"),out=$("srchOut");
  if(q.length<2){m.textContent="Escribe una palabra en árabe o español.";return}
  m.textContent="Buscando…";out.innerHTML="";$("srchBtn").disabled=true;$("srchBtn").setAttribute("aria-busy","true");
  try{const r=await apiD1(u,"GET","/api/search?q="+encodeURIComponent(q));
   if(!r.ok){m.textContent=r.error||"No se pudo buscar ahora.";uso();return}
   m.textContent=r.aviso+" Hoy "+r.used+"/"+r.limit+" · te quedan "+r.remaining+" búsquedas.";uso();
   out.innerHTML=r.results.length?r.results.map(x=>`<p style="margin:10px 0"><span class="tag">${esc(x.type)}</span> <a href="${esc(x.url)}"><b>${esc(x.title)}</b></a><br><small>${esc(x.desc)}</small></p>`).join(""):"<p>Sin resultados: prueba otra palabra, por ejemplo «consejo» o «حلم».</p>";
  }catch(e){m.textContent="No se pudo buscar ahora: revisa tu conexión e inténtalo otra vez."}finally{$("srchBtn").disabled=false;$("srchBtn").removeAttribute("aria-busy")}};
 const doAsk=async()=>{const q=$("askQ").value.trim(),m=$("askMsg"),out=$("askOut");
  if(q.length<3){m.textContent="Escribe tu pregunta en árabe o español.";return}
  m.textContent="Buscando en el contenido del sitio…";out.innerHTML="";$("askBtn").disabled=true;$("askBtn").setAttribute("aria-busy","true");
  const r=await apiD1(u,"POST","/api/ai/ask",{question:q});$("askBtn").disabled=false;$("askBtn").removeAttribute("aria-busy");
  if(!r.ok){m.textContent=r.error;return}
  out.innerHTML=`<p dir="auto" style="white-space:pre-wrap"><b>${esc(r.answer)}</b></p>`+
   (r.sources&&r.sources.length?`<p><b>Fuentes:</b></p>`+r.sources.map(x=>`<p style="margin:8px 0"><span class="tag">${esc(x.type)}</span> <a href="${esc(x.url)}"><b>${esc(x.title)}</b></a><br><small>${esc(x.desc)}</small></p>`).join(""):"");
  m.textContent=r.aviso+" Te quedan "+r.remaining+" preguntas hoy.";uso()};
 $("askBtn").onclick=doAsk;
 $("askQ").addEventListener("keydown",e=>{if(e.key==="Enter")doAsk()});
 $("srchBtn").onclick=doSearch;
 $("srchQ").addEventListener("keydown",e=>{if(e.key==="Enter")doSearch()});
 $("aiTtsBtn").onclick=async()=>{const m=$("aiTtsMsg"),b=$("aiTtsBtn");b.disabled=true;b.setAttribute("aria-busy","true");m.textContent="Creando la voz…";
  const r=await apiD1(u,"POST","/api/ai/tts",{text:$("aiTtsTxt").value});
  if(!r.ok){m.textContent=r.error;b.disabled=false;b.removeAttribute("aria-busy");return}
  $("aiTtsAudio").src="data:"+(r.mime||"audio/mpeg")+";base64,"+r.audio_base64;
  $("aiTtsAudio").play().catch(()=>{});m.textContent=r.aviso+" Te quedan "+r.remaining+" hoy.";b.disabled=false;b.removeAttribute("aria-busy");uso()};
 let rec=null,chunks=[],recStarted=0,recTimer=null;
 $("aiRecBtn").onclick=async()=>{const m=$("aiSpkMsg");
  try{const st=await navigator.mediaDevices.getUserMedia({audio:true});
   const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"].find(x=>{try{return MediaRecorder.isTypeSupported(x)}catch(e){return false}});
   try{rec=new MediaRecorder(st,{audioBitsPerSecond:24000,...(mime?{mimeType:mime}:{})})}catch(e){rec=new MediaRecorder(st)}
   chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
   rec.onstop=async()=>{clearTimeout(recTimer);st.getTracks().forEach(t=>t.stop());
    $("aiRecBtn").disabled=false;$("aiRecBtn").setAttribute("aria-pressed","false");$("aiStopBtn").disabled=true;
    const duration=Math.max(1,Math.min(60,Math.round((Date.now()-recStarted)/1000)));
    const blob=new Blob(chunks,{type:rec.mimeType||mime||"audio/webm"});
    if(!blob.size){m.textContent="Audio vacío: graba de nuevo cerca del micrófono.";return}
    const b64=await new Promise(res=>{const fr=new FileReader();
     fr.onload=()=>res(String(fr.result).split(",")[1]||"");fr.readAsDataURL(blob)});
    m.textContent="Escuchando tu grabación…";
    const r=await apiD1(u,"POST","/api/ai/speak-check",{target:$("aiSpkTxt").value,audio_base64:b64,mime:blob.type,duration_seconds:duration});
    if(!r.ok){m.textContent=r.error;uso();return}
    $("aiSpkOut").innerHTML=`<p><b>Se oyó:</b> ${esc(r.transcript)}</p>
     <p>Palabras que coinciden: <b>${r.matched}/${r.total}</b></p>
     ${r.missing.length?`<p>Faltan o suenan distinto: <b>${esc(r.missing.join(", "))}</b></p>`:"<p>Se oyó completa. Repítela otra vez con ritmo.</p>"}
     ${r.extra.length?`<p>Palabras de más: ${esc(r.extra.join(", "))}</p>`:""}`;
    m.textContent=r.aviso+" Te quedan "+r.remaining+" hoy.";uso()};
   recStarted=Date.now();rec.start(250);$("aiRecBtn").disabled=true;$("aiRecBtn").setAttribute("aria-pressed","true");$("aiStopBtn").disabled=false;
   recTimer=setTimeout(()=>{if(rec&&rec.state==="recording")rec.stop()},60000);
   m.textContent="Grabando… di la frase y pulsa Parar (máx. 1 minuto)."}
  catch(e){m.textContent="No se pudo usar el micrófono: permite el acceso e inténtalo otra vez."}};
 $("aiStopBtn").onclick=()=>{if(rec&&rec.state!=="inactive")rec.stop()};
 $("aiTrBtn").onclick=async()=>{const m=$("aiTrMsg"),out=$("aiTrOut"),b=$("aiTrBtn");b.disabled=true;b.setAttribute("aria-busy","true");
  m.textContent="Traduciendo…";
  const r=await apiD1(u,"POST","/api/ai/translate",{text:$("aiTrTxt").value,direction:$("aiTrDir").value});
  if(!r.ok){m.textContent=r.error;b.disabled=false;b.removeAttribute("aria-busy");return}
  out.hidden=false;out.innerHTML=`<p dir="${r.direction==="es-ar"?"rtl":"ltr"}"><b>${esc(r.translation)}</b></p>`;
  m.textContent=r.aviso+" Te quedan "+r.remaining+" hoy.";b.disabled=false;b.removeAttribute("aria-busy");uso()};
},
async historial(u,p){
 const [subs,att,abs]=await Promise.all([ownAll("ent_Submission",u),ownAll("ent_Attendance",u),ownAll("absences",u)]);
 const mineSubs=subs.filter(x=>mine(x,u)).sort((a,b)=>(ts(b.created_at||b.submitted_at)||0)-(ts(a.created_at||a.submitted_at)||0));
 const scores=mineSubs.map(x=>Number(x.score)).filter(x=>!isNaN(x));
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const present=att.filter(x=>mine(x,u)).length,absent=abs.filter(x=>mine(x,u)).length;
 $("body").innerHTML=`<section class="kpis history-kpis" aria-label="Resumen de tu historial">${kpi(avg+" / 10","Nota media",scores.length?Number(avg)*10:0)}${kpi(mineSubs.length,"Entregas")}${kpi(scores.length,"Con nota")}${kpi(present+" ✓ · "+absent+" ✗","Asistencia")}</section>
 <section class="card history-card" aria-labelledby="historyTitle"><p class="history-kicker">Tu recorrido B1.1</p><h2 id="historyTitle">Calificaciones y entregas</h2>
 ${mineSubs.length?`<div class="history-scroll" tabindex="0" role="region" aria-label="Tabla de calificaciones y entregas"><table class="history-table"><caption>Notas, entregas y comentarios de Mo, de la más reciente a la más antigua.</caption><thead><tr><th scope="col">Fecha</th><th scope="col">Sesión</th><th scope="col">Tarea</th><th scope="col">Nota</th><th scope="col">Comentarios de Mo</th></tr></thead><tbody>${mineSubs.map(x=>`<tr><td><time>${fmt(x.created_at||x.submitted_at)}</time></td><td>${esc(x.session||x.sesion||"—")}</td><td><b>${esc(x.task_title||x.title||x.tarea||"—")}</b></td><td>${x.score!=null?`<span class="history-score">${esc(x.score)} / 10</span>`:`<span class="history-pending">Sin nota</span>`}</td><td>${esc(clean(x.teacher_feedback||x.auto_feedback||"Esperando revisión"))}</td></tr>`).join("")}</tbody></table></div>`:`<p class="history-empty">Aún no hay entregas. Cuando entregues una tarea, tu nota aparece aquí.</p>`}
 <p class="row history-actions"><a class="btn navy history-action" href="/mis-tareas/">Ir a mis tareas</a><a class="btn history-action" href="/asistencia/">Ver asistencia</a><a class="btn history-action" href="/progreso/">Ver mi progreso</a></p></section>`;
}
,async directorio(u,p){
 const grp=String(p.group||p.grupo||"");
 const teacherView=isTeacherUser(u)&&
  new URLSearchParams(location.search).get("preview")!=="alumno";
 const rows=teacherView?await all("students"):await ownAll("students",u,["email","uid"]);
 const students=rows.filter(x=>!/test|prueba|example/i.test(x.email||"")&&(teacherView||mine(x,u)));
 const card=x=>`<section class="card"><div class="ava">${esc((clean(x.name||x.nombre||x.email||"?")[0]||"?").toUpperCase())}</div><h2>${esc(clean(x.name||x.nombre||"Estudiante"))}</h2><p><span class="tag">${esc(x.level||x.nivel||"B1.1")}</span> <span class="tag">${esc(x.group||x.grupo||"Sin grupo")}</span></p><p><a href="/comunidad/">Ver comunidad →</a></p></section>`;
 $("body").innerHTML=`<section class="kpis">${kpi(students.length,teacherView?"Estudiantes egipcios":"Tu tarjeta")}${kpi(p.group||p.grupo||"—","Tu grupo")}${kpi(p.level||p.nivel||"B1.1","Tu nivel")}</section>
 <section class="card" style="margin-bottom:18px"><label>Buscar compañero</label><input id="q" placeholder="Nombre, nivel o grupo…"></section>
 <div class="grid" id="list">${students.map(card).join("")||'<div class="msg">Aún no hay estudiantes registrados.</div>'}</div>`;
 $("q").oninput=e=>{const q=e.target.value.toLowerCase();$("list").innerHTML=students.filter(x=>JSON.stringify([x.name,x.nombre,x.level,x.nivel,x.group,x.grupo]).toLowerCase().includes(q)).map(card).join("")||'<div class="msg">Sin resultados.</div>'};
}
,async progreso(u,p){
 const [subs,att,abs,gc]=await Promise.all([ownAll("ent_Submission",u),ownAll("ent_Attendance",u),ownAll("absences",u),groupAll("group_content",u,p.group||p.grupo)]);
 const my=subs.filter(x=>mine(x,u));const scores=my.map(x=>Number(x.score)).filter(x=>!isNaN(x));
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const pres=att.filter(x=>mine(x,u)).length,aus=abs.filter(x=>mine(x,u)).length;
 const attPct=(pres+aus)?Math.round(100*pres/(pres+aus)):0;
 const grp=String(p.group||p.grupo||"");
 const open=new Set(gc.filter(x=>String(x.group||x.grupo||"")===grp&&x.visible!==false).map(x=>Number(x.session||x.sesion)));
 const done=new Set(my.map(x=>Number(x.session||x.sesion)).filter(Boolean));
 const act=await actividadHTML(u);
 $("body").innerHTML=`<section class="kpis progress-kpis" aria-label="Resumen de tu progreso">${kpi(p.level||p.nivel||"B1.1","Nivel alcanzado")}${kpi(avg+" / 10","Nota media",scores.length?avg*10:0)}${kpi(my.length,"Entregas")}${kpi(attPct+"%","Asistencia",attPct)}</section>${act}
 <section class="card progress-card" aria-labelledby="progressTitle"><p class="progress-kicker">Spanish with Mo · B1.1</p><h2 id="progressTitle">Logros por sesión</h2><div class="grid progress-grid">${SESSIONS.map(x=>{const pct=done.has(x.n)?100:open.has(x.n)?40:0;const estado=done.has(x.n)?"Entregada":open.has(x.n)?"Abierta":"Pendiente";return `<article class="progress-session${done.has(x.n)?" is-done":open.has(x.n)?" is-open":""}"><span class="progress-num" aria-hidden="true">0${x.n}</span><span class="tag${done.has(x.n)?" ok":""}">Sesión 0${x.n} · ${estado}</span><h3>${esc(x.t)}</h3><div class="bar progress-bar" role="progressbar" aria-label="Avance de la sesión 0${x.n}: ${estado}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div><p class="progress-open"><a class="btn progress-action" href="/sesiones/b1/b1-1/0${x.n}/" aria-label="Abrir sesión 0${x.n}: ${esc(x.t)}">Abrir sesión <span aria-hidden="true">→</span></a></p></article>`}).join("")}</div>
 <p class="row progress-actions"><a class="btn navy progress-action" href="/historial/">Historial de calificaciones</a><a class="btn progress-action" href="/mis-tareas/">Mis tareas</a></p></section>`;
}
,async biblioteca(u,p){
 const gc=await groupAll("group_content",u,p.group||p.grupo);const grp=String(p.group||p.grupo||"");
 const open=new Set(gc.filter(x=>String(x.group||x.grupo||"")===grp&&x.visible!==false).map(x=>Number(x.session||x.sesion)));
 $("body").innerHTML=`<section class="library-hero" aria-labelledby="libraryTitle"><div><p class="library-kicker">Spanish with Mo · B1.1</p><h2 id="libraryTitle">Tu biblioteca para hablar</h2><p>Todo tu material en un solo lugar: sesiones, recursos, expresiones y vídeos reales.</p></div><div class="library-hero-stat" aria-label="${open.size} de 8 sesiones abiertas para tu grupo"><b>${open.size} / 8</b><span>sesiones abiertas</span></div></section>
 <div class="grid library-grid">
 <section class="card library-card"><span class="tag">Documentos</span><h2>Sesiones B1.1</h2><p>Material de las 8 sesiones: escucha, gramática, vídeo, vocabulario, conversación, práctica y cierre.</p><p><a class="btn navy library-action" href="/sesiones/b1/b1-1/">Abrir sesiones <span aria-hidden="true">→</span></a></p></section>
 <section class="card library-card"><span class="tag">Descargable</span><h2>Centro de Recursos</h2><p>Materiales didácticos y guías adicionales de tus sesiones.</p><p><a class="btn library-action" href="/recursos/">Abrir recursos <span aria-hidden="true">→</span></a></p></section>
 <section class="card library-card"><span class="tag">Habla real</span><h2>Expresiones</h2><p>Expresiones de la vida diaria para sonar natural.</p><p><a class="btn library-action" href="/es/expresiones/">Abrir expresiones <span aria-hidden="true">→</span></a></p></section>
 <section class="card library-card"><span class="tag">Escucha</span><h2>Vídeos</h2><p>Entrevistas y conversaciones reales en español.</p><p><a class="btn library-action" href="/es/videos/">Ver vídeos <span aria-hidden="true">→</span></a></p></section></div>
 <section class="card library-sessions" aria-labelledby="librarySessionsTitle"><p class="library-kicker">Material por sesión</p><h2 id="librarySessionsTitle">Elige y repasa</h2>
 <div class="grid library-session-grid">${SESSIONS.map(x=>`<article class="library-session ${open.has(x.n)?"is-open":""}"><span class="library-num" aria-hidden="true">0${x.n}</span><span class="tag${open.size&&!open.has(x.n)?"":" ok"}">Sesión 0${x.n}${open.size?(open.has(x.n)?" · Abierta para tu grupo":" · Aún no"):""}</span><h3>${esc(x.t)}</h3><p class="row library-session-actions"><a class="btn navy library-action" href="/sesiones/b1/b1-1/0${x.n}/" aria-label="Abrir material de la sesión 0${x.n}: ${esc(x.t)}">Abrir material</a><a class="btn library-action" href="/mis-tareas/">Tareas</a></p></article>`).join("")}</div></section>`;
}
,async notificaciones(u,p){
 const d1n=await apiD1(u,"GET","/api/my-notifications");
 const d1items=d1n.ok?(d1n.items||[]):[];
 const [sig,subs]=await Promise.all([groupAll("ent_Signal",u,p.group||p.grupo),ownAll("ent_Submission",u)]);
 const grp=String(p.group||p.grupo||"");
 const avisos=sig.filter(x=>!x.group&&!x.grupo||String(x.group||x.grupo)===grp||mine(x,u))
  .sort((a,b)=>(ts(b.created_at)||0)-(ts(a.created_at)||0)).slice(0,20);
 const graded=subs.filter(x=>mine(x,u)&&x.score!=null).sort((a,b)=>(ts(b.created_at||b.submitted_at)||0)-(ts(a.created_at||a.submitted_at)||0)).slice(0,10);
 const cat=n=>/^clase/i.test(n.type||"")?"clases":/^tarea/i.test(n.type||"")?"tareas":/feedback|comentario/i.test(n.type||"")?"comentarios":"avisos";
 const catLabel={clases:"Clase",tareas:"Tarea",comentarios:"Comentario",avisos:"Aviso"};
 const unreadCount=d1items.filter(n=>!n.read_at).length;
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const nx=SESSIONS.find(x=>x.d>=today);
 $("body").innerHTML=`<section class="card notify-card" aria-labelledby="notifyMoTitle"><p class="notify-kicker">Spanish with Mo</p><h2 id="notifyMoTitle">Avisos de Mo</h2>
 ${!d1n.ok?`<p class="notify-empty" role="alert">No pudimos cargar tus avisos ahora. No significa que no tengas avisos; inténtalo otra vez.</p>`:d1items.length?`<div class="notify-filters" role="group" aria-label="Filtrar notificaciones">${[["todas","Todas",d1items.length],["sin-leer","Sin leer",unreadCount],["leidas","Leídas",d1items.length-unreadCount],["clases","Clases",d1items.filter(n=>cat(n)==="clases").length],["tareas","Tareas",d1items.filter(n=>cat(n)==="tareas").length],["comentarios","Comentarios",d1items.filter(n=>cat(n)==="comentarios").length]].map((f,i)=>`<button class="btn notify-filter" type="button" data-notify-filter="${f[0]}" aria-pressed="${i===0}">${f[1]} <span>${f[2]}</span></button>`).join("")}</div><div class="notify-list" id="notifyList">${d1items.map(n=>`<article class="notify-item${n.read_at?"":" is-unread"}" data-notify-category="${cat(n)}" data-notify-read="${n.read_at?"leidas":"sin-leer"}"><span class="tag${n.read_at?"":" ok"}">${n.read_at?"Leída":"Nuevo"} · ${catLabel[cat(n)]}</span><div><h3>${esc(n.title)}</h3>${n.body?`<p>${esc(n.body)}</p>`:""}<p><time>${fmt(n.created_at)}</time></p></div><div class="notify-item-actions">${n.link?`<a class="btn notify-open" href="${esc(n.link)}">Abrir <span aria-hidden="true">→</span></a>`:""}${n.read_at?"":`<button class="btn notify-read-one" type="button" data-notify-read-one="${n.id}">Marcar leída</button>`}</div></article>`).join("")}</div><p class="notify-empty" id="notifyFilterEmpty" hidden>No hay notificaciones en este filtro.</p>`:`<p class="notify-empty">Aún no hay avisos de Mo. Cuando te avise de una clase o tarea, aparece aquí y en la campana.</p>`}
 ${d1n.ok&&d1n.unread?`<p class="notify-actions"><button class="btn navy notify-action" id="nReadAll" type="button">Marcar todo como leído</button></p>`:""}<p class="notify-status" id="nStatus" role="status" aria-live="polite"></p></section>
 <section class="kpis notify-kpis" aria-label="Resumen de notificaciones">${kpi(avisos.length,"Avisos de clase")}${kpi(graded.length,"Tareas con nota")}${kpi(nx?"Sesión 0"+nx.n:"—","Próxima sesión")}</section>
 ${nx?`<section class="card notify-next" aria-labelledby="notifyNextTitle"><span class="tag">Sesión nueva · ${nx.d.slice(8)}/${nx.d.slice(5,7)}</span><h2 id="notifyNextTitle">Sesión 0${nx.n} · ${esc(nx.t)}</h2><p class="row notify-actions"><a class="btn navy notify-action" href="/sesiones/b1/b1-1/0${nx.n}/">Abrir sesión</a><a class="btn notify-action" href="/calendario/">Calendario</a></p></section>`:""}
 <section class="card notify-card" aria-labelledby="notifyAlertsTitle"><p class="notify-kicker">Clase y tareas</p><h2 id="notifyAlertsTitle">Alertas sobre tareas y sesiones</h2>
 ${avisos.length?`<div class="notify-list">${avisos.map(x=>`<article class="notify-item"><span class="tag">${fmt(x.created_at)}</span><p>${esc(clean(x.message||x.mensaje||x.text||x.type||"Aviso de clase"))}</p></article>`).join("")}</div>`:`<p class="notify-empty">Aún no hay avisos. Cuando Mo asigne una sesión o una tarea, aparece aquí.</p>`}</section>
 <section class="card notify-card" aria-labelledby="notifyGradedTitle"><p class="notify-kicker">Tu progreso</p><h2 id="notifyGradedTitle">Tus tareas revisadas</h2>
 ${graded.length?`<div class="notify-list">${graded.map(x=>`<article class="notify-item notify-graded"><span class="tag ok">${esc(x.score)} / 10</span><div><h3>${esc(x.task_title||x.title||x.tarea||"Tarea")}</h3><p><time>${fmt(x.created_at||x.submitted_at)}</time></p>${clean(x.teacher_feedback||x.auto_feedback||"")?`<p>${esc(clean(x.teacher_feedback||x.auto_feedback||""))}</p>`:""}</div></article>`).join("")}</div>`:`<p class="notify-empty">Aún no tienes tareas con nota.</p>`}
 <p class="row notify-actions"><a class="btn navy notify-action" href="/mis-tareas/">Ir a mis tareas</a><a class="btn notify-action" href="/historial/">Historial</a></p></section>`;
 const rb=$("nReadAll");if(rb)rb.onclick=async()=>{rb.disabled=true;rb.setAttribute("aria-busy","true");$("nStatus").textContent="Marcando como leído…";try{const r=await apiD1(u,"POST","/api/my-notifications/read-all",{});if(!r.ok)throw new Error(r.error||"No se pudo completar");$("nStatus").textContent="Todo marcado como leído ✓";setTimeout(()=>location.reload(),500)}catch(e){rb.disabled=false;rb.removeAttribute("aria-busy");$("nStatus").textContent="No se pudo marcar como leído. Inténtalo otra vez."}};
 document.querySelectorAll("[data-notify-filter]").forEach(btn=>btn.onclick=()=>{const f=btn.dataset.notifyFilter;document.querySelectorAll("[data-notify-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));let shown=0;document.querySelectorAll("#notifyList .notify-item").forEach(item=>{const ok=f==="todas"||item.dataset.notifyCategory===f||item.dataset.notifyRead===f;item.hidden=!ok;if(ok)shown++});const empty=$("notifyFilterEmpty");if(empty)empty.hidden=shown>0;$("nStatus").textContent=shown?shown+" notificación"+(shown===1?"":"es")+" en este filtro.":"No hay notificaciones en este filtro."});
 document.querySelectorAll("[data-notify-read-one]").forEach(btn=>btn.onclick=async()=>{btn.disabled=true;btn.setAttribute("aria-busy","true");$("nStatus").textContent="Marcando como leída…";try{const r=await apiD1(u,"POST","/api/my-notifications/"+btn.dataset.notifyReadOne+"/read",{});if(!r.ok)throw new Error(r.error||"No se pudo completar");$("nStatus").textContent="Notificación marcada como leída ✓";setTimeout(()=>location.reload(),500)}catch(e){btn.disabled=false;btn.removeAttribute("aria-busy");$("nStatus").textContent="No se pudo marcar como leída. Inténtalo otra vez."}});
}
,async metodo(u,p){
 const puedo=["Contar una anécdota con sorpresa y final.","Comparar antes y ahora.","Hablar de mis metas y mi primer paso.","Dar un consejo suave: Yo que tú…","Contar una oportunidad y mi decisión.","Pedir que otra persona haga algo: Quiero que…","Recomendar: Te recomiendo que…","Usar todo B1.1 hablando 3 minutos."];
 let done={};try{done=JSON.parse(localStorage.getItem("swm_puedo_b11")||"{}")}catch(e){}
 $("body").innerHTML=`<section class="kpis">${kpi("120 min","Clase en vivo")}${kpi("10 min","Repaso el mismo día")}${kpi("5 min","Mañana y en 3 días")}${kpi("1 min","Tu grabación de salida")}</section>
 <section class="card" style="margin-bottom:18px"><span class="tag">La ruta de cada sesión</span><h2>Escuchar → notar → hablar → corregir → repasar</h2>
 <p>Primero escuchas español real. Después miras la forma nueva dentro de frases vivas. Hablas con un compañero: <b>preguntar · escuchar y resumir · responder</b>. La corrección llega después de tu turno, nunca en medio. Al final escribes 3 frases y grabas 1 minuto.</p>
 <p>Las palabras se aprenden en bloques que van juntos — <b>de repente, ya no, dentro de un año, yo que tú, te recomiendo que</b> — no palabra por palabra.</p></section>
 <section class="card" style="margin-bottom:18px"><span class="tag">Repaso en días separados</span><h2>El plan que sí se queda</h2>
 <table><tr><th>Cuándo</th><th>Qué haces</th><th>Tiempo</th></tr>
 <tr><td>Hoy</td><td>Habla sin mirar tus notas. Escribe tus 3 frases.</td><td>10 min</td></tr>
 <tr><td>Mañana</td><td>Repite tus 3 frases en voz alta, imitando el ritmo.</td><td>5 min</td></tr>
 <tr><td>En 3 días</td><td>Mezcla esta sesión con la anterior en una sola historia.</td><td>5 min</td></tr>
 <tr><td>En 7 días</td><td>Graba otra vez 1 minuto y compáralo con el primero.</td><td>10 min</td></tr></table>
 <p>En cada sesión tienes el bloque <b>«Método completo»</b> con tus casillas de repaso.</p></section>
 <section class="card"><span class="tag">B1.1 · Puedo hacerlo</span><h2>Marca lo que ya puedes hacer sin ayuda</h2>
 ${SESSIONS.map((x,i)=>`<p><label><input type="checkbox" data-puedo="${x.n}" ${done[x.n]?"checked":""} style="width:18px;height:18px;vertical-align:-3px"> <b>Sesión 0${x.n} · ${esc(x.t)}</b> — ${puedo[i]}</label> · <a href="/sesiones/b1/b1-1/0${x.n}/">Abrir sesión</a></p>`).join("")}
 <p class="row"><a class="btn navy" href="/sesiones/b1/b1-1/">Ir a mis sesiones</a><a class="btn" href="/es/test-nivel.html">Test de nivel</a></p>
 <p><small>Contenido original de Spanish with Mo. Base: Documento Maestro de Mo · CEFR/PCIC · modalidad de Gramática de uso y Viva el Vocabulario, sin copiar sus textos.</small></p></section>`;
 document.querySelectorAll("[data-puedo]").forEach(c=>c.onchange=()=>{done[c.dataset.puedo]=c.checked;try{localStorage.setItem("swm_puedo_b11",JSON.stringify(done))}catch(e){}});
}

,async solicitudes(u,p){
 if(!isTeacherUser(u)){$("body").innerHTML=`<div class="msg"><b>Solo para el profesor.</b> Entraste con <b>${esc(u.email||"")}</b> y ese correo no está en la lista de profesores.</div>`;return}
 const students=(await all("students")).filter(x=>!/test|prueba|example/i.test(x.email||""));
 const pend=students.filter(x=>/pend/i.test(x.status||x.estado||"")||!(x.level||x.nivel)||!(x.group||x.grupo));
 $("body").innerHTML=`<section class="kpis">${kpi(pend.length,"Solicitudes pendientes")}${kpi(students.length,"Estudiantes registrados")}</section>
 <section class="card"><h2>Nuevos estudiantes interesados</h2><p id="m"></p>
 ${pend.length?pend.map((x,i)=>`<div style="border-top:1px solid #e5e1d8;padding:14px 0"><p><b>${esc(clean(x.name||x.nombre||"Estudiante"))}</b> · ${esc(x.email||"")} · <span class="tag">${esc(x.status||x.estado||"pendiente")}</span></p>
 <p class="row"><input id="lv${i}" value="${esc(x.level||x.nivel||"B1.1")}" style="max-width:110px" aria-label="Nivel"><input id="gr${i}" value="${esc(x.group||x.grupo||"")}" placeholder="Grupo" style="max-width:140px" aria-label="Grupo"><button class="btn navy" data-act="${i}">Activar estudiante</button></p></div>`).join(""):"<p>No hay solicitudes pendientes. </p>"}
 <p class="row"><a class="btn" href="/app/profesor/">Panel del profesor</a><a class="btn" href="/gestion/">Gestión de estudiantes</a></p></section>`;
 pend.forEach((x,i)=>{const b=document.querySelector(`[data-act="${i}"]`);if(!b)return;b.onclick=async()=>{
  try{await updateDoc(doc(db,"students",x.id),{level:$("lv"+i).value,group:$("gr"+i).value,status:"activo",updated_at:serverTimestamp()});$("m").textContent="Estudiante activado ✓";setTimeout(()=>location.reload(),700)}
  catch(e){$("m").textContent="No se pudo activar (reglas de Firestore para students): "+(e.code||e.message)}}});
}
,async gestion(u,p){
 if(!isTeacherUser(u)){$("body").innerHTML=`<div class="msg"><b>Solo para el profesor.</b> Entraste con <b>${esc(u.email||"")}</b> y ese correo no está en la lista de profesores.</div>`;return}
 const [students,subs]=await Promise.all([all("students"),all("ent_Submission")]);
 const list=students.filter(x=>!/test|prueba|example/i.test(x.email||""));
 const byEmail={};subs.forEach(x=>{const e=String(x.student_email||x.email||"").toLowerCase();byEmail[e]=(byEmail[e]||0)+1});
 $("body").innerHTML=`<section class="kpis">${kpi(list.length,"Estudiantes")}${kpi(list.filter(x=>/pend/i.test(x.status||x.estado||"")).length,"Pendientes")}${kpi(subs.length,"Entregas totales")}</section>
 <section class="card"><h2>Seguimiento individual</h2><p id="m"></p>
 ${list.length?`<table><tr><th>Estudiante</th><th>Nivel</th><th>Grupo</th><th>Estado</th><th>Entregas</th><th></th></tr>${list.map((x,i)=>`<tr><td><b>${esc(clean(x.name||x.nombre||"Estudiante"))}</b><br><small>${esc(x.email||"")}</small></td>
 <td><input id="lv${i}" value="${esc(x.level||x.nivel||"B1.1")}" style="max-width:90px"></td>
 <td><input id="gr${i}" value="${esc(x.group||x.grupo||"")}" placeholder="Grupo" style="max-width:110px"></td>
 <td><input id="st${i}" value="${esc(x.status||x.estado||"activo")}" style="max-width:110px"></td>
 <td>${byEmail[String(x.email||"").toLowerCase()]||0}</td>
 <td><button class="btn navy" data-save="${i}">Guardar</button></td></tr>`).join("")}</table>`:"<p>Aún no hay estudiantes registrados.</p>"}
 <p class="row"><a class="btn" href="/app/profesor/">Panel del profesor</a><a class="btn" href="/solicitudes/">Solicitudes</a><a class="btn" href="/directorio/">Directorio</a></p></section>`;
 list.forEach((x,i)=>{const b=document.querySelector(`[data-save="${i}"]`);if(!b)return;b.onclick=async()=>{
  try{await updateDoc(doc(db,"students",x.id),{level:$("lv"+i).value,group:$("gr"+i).value,status:$("st"+i).value,updated_at:serverTimestamp()});$("m").textContent="Guardado ✓"}
  catch(e){$("m").textContent="No se pudo guardar (reglas de Firestore para students): "+(e.code||e.message)}}});
}
,async configuracion(u,p){
 const prefs=p.prefs||{};
 $("body").innerHTML=`<section class="kpis settings-kpis" aria-label="Resumen de tu cuenta">${kpi(p.level||p.nivel||"B1.1","Nivel actual asignado")}${kpi(p.group||p.grupo||"—","Grupo")}${kpi(p.status||p.estado||"activo","Estado de la cuenta")}</section>
 <div class="grid settings-grid"><section class="card settings-card" aria-labelledby="settingsSecurityTitle"><p class="settings-kicker">Cuenta</p><h2 id="settingsSecurityTitle">Seguridad de la cuenta</h2>
 <label for="settingsEmail">Correo</label><input id="settingsEmail" type="email" autocomplete="email" value="${esc(u.email)}" disabled>
 <p class="settings-note">Para cambiar tu contraseña te enviamos un enlace seguro a tu correo. Nunca compartas tu contraseña con nadie.</p>
 <p class="row settings-actions"><button class="btn navy settings-action" id="reset" type="button">Enviar enlace para cambiar la contraseña</button><a class="btn settings-action" href="/mfa/">Verificación en dos pasos</a></p><p class="settings-status" id="m" role="status" aria-live="polite"></p></section>
 <section class="card settings-card" aria-labelledby="settingsPrefsTitle"><p class="settings-kicker">Tu experiencia</p><h2 id="settingsPrefsTitle">Preferencias personales</h2>
 <label for="pLang">Idioma de apoyo</label><select id="pLang"><option value="ar">Árabe (بالعربي)</option><option value="es">Español</option><option value="en">English</option></select>
 <label for="pNotif">Avisos de clase y tareas</label><select id="pNotif"><option value="si">Sí, avísame</option><option value="no">No</option></select>
 <label for="pGoal">Meta personal</label><textarea id="pGoal" placeholder="Quiero hablar de…">${esc(clean(prefs.goal||""))}</textarea>
 <p class="settings-actions"><button class="btn navy settings-action" id="saveP" type="button">Guardar preferencias</button></p><p class="settings-status" id="mp" role="status" aria-live="polite"></p>
 <p class="settings-note">El modo día / noche se cambia con el botón «Modo noche» de la esquina y se queda guardado en este navegador.</p></section></div>
 <section class="card settings-card settings-account" aria-labelledby="settingsAccountTitle"><p class="settings-kicker">Accesos</p><h2 id="settingsAccountTitle">Tu cuenta</h2><nav class="row settings-actions" aria-label="Accesos de tu cuenta"><a class="btn settings-action" href="/perfil/">Mi perfil</a><a class="btn settings-action" href="/notificaciones/">Notificaciones</a><a class="btn settings-action" href="/pagos/">Resumen de pagos</a><a class="btn settings-action" href="/contacto/">Contacto administrativo</a></nav></section>`;
 $("pLang").value=prefs.lang||"ar";$("pNotif").value=prefs.notif||"si";
 $("reset").onclick=async()=>{const b=$("reset");b.disabled=true;b.setAttribute("aria-busy","true");$("m").textContent="Enviando enlace seguro…";try{await sendPasswordResetEmail(auth,u.email);$("m").textContent="Enlace enviado a tu correo ✓ Revisa también la carpeta de spam."}catch(e){$("m").textContent="No se pudo enviar: "+(e.code||e.message)}finally{b.disabled=false;b.removeAttribute("aria-busy")}};
 $("saveP").onclick=async()=>{const b=$("saveP");b.disabled=true;b.setAttribute("aria-busy","true");$("mp").textContent="Guardando preferencias…";const data={prefs:{lang:$("pLang").value,notif:$("pNotif").value,goal:$("pGoal").value}};
  try{if(p.id)await updateDoc(doc(db,p._col,p.id),data);else await setDoc(doc(db,"students",u.uid),{email:u.email,uid:u.uid,...data},{merge:true});$("mp").textContent="Guardado ✓"}
  catch(e){$("mp").textContent="No se pudo guardar (reglas de Firestore): "+(e.code||e.message)}finally{b.disabled=false;b.removeAttribute("aria-busy")}};
}
,async preguntas(u,p){
 const faqs=[
 ["¿Cómo son las clases?","Clases en vivo por Zoom, en grupos pequeños, de 120 minutos. La página de cada sesión es tu guía en clase y tu material para estudiar después."],
 ["¿Dónde veo mi próxima sesión?","En tu panel y en el calendario. El enlace de Zoom aparece en tu panel antes de la clase."],
 ["¿Por qué una sesión sale con candado?","Mo abre las sesiones para tu grupo paso a paso. Cuando la asigne a tu grupo, se abre sola y te llega el aviso en Notificaciones."],
 ["¿Cómo entrego mis tareas?","En Mis tareas: escribe tu respuesta o grábala en la app y envíala para revisión. Mo te deja sus comentarios en audio o texto y tu nota queda en el Historial."],
 ["¿Cuánto tiempo se guardan mis entregas?","Las tareas se guardan 40 días y después se borran; tu nota y el resumen de tus errores se quedan en tu perfil."],
 ["¿Qué pasa si falto a una clase?","Tu asistencia queda registrada en Asistencia. Avisa a Mo por WhatsApp y revisa la sesión en tu panel para ponerte al día."],
 ["¿Cómo cambio mi contraseña?","En Configuración de cuenta te enviamos un enlace seguro a tu correo. Nunca compartas tu contraseña."],
 ["¿Dónde pago?","En esta página no se paga nada. Los precios y el pago se hablan directamente con Mo por WhatsApp; tu estado queda en Resumen de pagos."]];
 $("body").innerHTML=`<section class="card"><h2>Dudas sobre las clases</h2>
 ${faqs.map(f=>`<details style="border-top:1px solid #E3E7EC;padding:14px 0"><summary style="cursor:pointer;font-weight:700;color:#0B3D6E">${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join("")}
 <p class="row"><a class="btn navy" href="/contacto/">Preguntar a Mo</a><a class="btn" href="https://wa.me/201093486391" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="/calendario/">Calendario</a></p></section>`;
}
,async pagos(u,p){
 const d1pay=await apiD1(u,"GET","/api/my-payments");
 const pay=d1pay.ok?d1pay.payment:null;
 const rows=(await ownAll("pagos",u)).filter(x=>mine(x,u)).sort((a,b)=>(ts(b.created_at||b.fecha)||0)-(ts(a.created_at||a.fecha)||0));
 const estado=p.estado_pago||p.payment_status||p.pago||(rows.length?"Registrado":"Sin registro todavía");
 $("body").innerHTML=`<section class="kpis">${kpi(estado,"Estado de pago")}${kpi(p.plan||p.nivel||p.level||"B1.1","Plan / nivel")}${kpi(p.group||p.grupo||"—","Grupo")}${kpi(rows.length,"Pagos registrados")}</section>
 ${pay&&pay.payment_total!=null?`<section class="card" style="margin-bottom:18px"><h2>Tu plan en 2 cuotas</h2>
 <p>Total acordado con Mo: <b>${esc(pay.payment_total)} ${esc(pay.payment_currency||"")}</b></p>
 <p>1ª cuota · mitad ahora: <b>${esc(pay.cuota)} ${esc(pay.payment_currency||"")}</b> · ${esc(pay.payment_first_status||"pendiente")}<br>
 2ª cuota · mitad al final del curso: <b>${esc(pay.cuota)} ${esc(pay.payment_currency||"")}</b> · ${esc(pay.payment_second_status||"pendiente")}</p>
 <p style="color:#64748b">Guardado en Cloudflare D1. Aquí no se paga nada en línea.</p></section>`:""}
 <section class="card"><h2>Historial y estado de facturación académica</h2>
 ${rows.length?`<table><tr><th>Fecha</th><th>Concepto</th><th>Estado</th></tr>${rows.map(x=>`<tr><td>${fmt(x.created_at||x.fecha)}</td><td>${esc(clean(x.concepto||x.concept||x.plan||"Clases de español"))}</td><td><span class="tag ok">${esc(x.estado||x.status||"Registrado")}</span></td></tr>`).join("")}</table>`
 :"<p>Aún no hay pagos registrados en tu cuenta.</p>"}
 <p>En esta página no se paga nada: los precios y el pago se hablan directamente con Mo. Si ya pagaste y no aparece aquí, escríbele.</p>
 <p class="row"><a class="btn navy" href="https://wa.me/201093486391" target="_blank" rel="noopener">Hablar con Mo por WhatsApp</a><a class="btn" href="/contacto/">Contacto administrativo</a><a class="btn" href="/perfil/">Mi perfil</a></p></section>`;
}
,async contacto(u,p){
 $("body").innerHTML=`<div class="grid"><section class="card"><h2>Consulta directa al profesor</h2>
 <label>Asunto</label><select id="cSub"><option>Clases y sesiones</option><option>Tareas y notas</option><option>Pagos e inscripción</option><option>Mi cuenta</option><option>Otro tema</option></select>
 <label>Tu mensaje</label><textarea id="cTxt" placeholder="Hola Mo, quiero preguntar…"></textarea>
 <p><button class="btn navy" id="cSend">Enviar consulta</button></p><p id="m"></p></section>
 <section class="card"><h2>Respuesta rápida</h2>
 <p>Para algo urgente de tu clase, escríbele a Mo por WhatsApp. Para dudas comunes, mira primero las preguntas frecuentes.</p>
 <p class="row"><a class="btn navy" href="https://wa.me/201093486391" target="_blank" rel="noopener">WhatsApp de Mo</a><a class="btn" href="/preguntas/">Preguntas frecuentes</a><a class="btn" href="/notificaciones/">Notificaciones</a></p>
 <p>Tu nivel: <b>${esc(p.level||p.nivel||"B1.1")}</b> · Tu grupo: <b>${esc(p.group||p.grupo||"—")}</b></p></section></div>`;
 $("cSend").onclick=async()=>{const t=$("cTxt").value.trim();if(!t){$("m").textContent="Escribe tu mensaje primero.";return}
  try{await addDoc(collection(db,"contacto_mensajes"),{name:clean(p.name||p.nombre||u.displayName||"Estudiante"),email:u.email,group:p.group||p.grupo||"",subject:$("cSub").value,text:t,created_at:serverTimestamp()});
  $("m").textContent="Consulta enviada ✓ Mo la verá en su panel.";$("cTxt").value=""}
  catch(e){$("m").textContent="No se pudo enviar (reglas de Firestore para contacto_mensajes): "+(e.code||e.message)+". Escríbele por WhatsApp."}};
}

};
