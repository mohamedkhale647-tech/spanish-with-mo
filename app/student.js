import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getAuth,onAuthStateChanged,signOut,updateProfile}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{getFirestore,collection,getDocs,doc,getDoc,setDoc,addDoc,updateDoc,serverTimestamp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const cfg={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": "spanish-with-mo.firebaseapp.com", "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
const app=initializeApp(cfg),auth=getAuth(app),db=getFirestore(app);
const $=id=>document.getElementById(id);
export const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean=v=>String(v??"").replace(/�/g,"").replace(/«ل\/ل»/g,"");
export const SESSIONS=[{n:1,t:"Anécdotas: ¡qué me pasó!",d:"2026-11-11",slug:"b11-s01-anecdotas"},{n:2,t:"Antes y ahora",d:"2026-11-18",slug:"b11-s02-antes-y-ahora"},{n:3,t:"Metas y sueños",d:"2026-11-25",slug:"b11-s03-metas-y-suenos"},{n:4,t:"¿Qué harías tú?",d:"2026-12-02",slug:"b11-s04-harias-tu"},{n:5,t:"Una oportunidad inesperada",d:"2026-12-09",slug:"b11-s05-oportunidad"},{n:6,t:"Quiero que…",d:"2026-12-16",slug:"b11-s06-quiero-que"},{n:7,t:"Te recomiendo que…",d:"2026-12-23",slug:"b11-s07-te-recomiendo-que"},{n:8,t:"Mi evaluación B1.1",d:"2026-12-30",slug:"b11-s08-evaluacion"}];
const NAV=[["Inicio","/","<svg viewBox=\"0 0 24 24\"><path d=\"M3 11l9-8 9 8\"/><path d=\"M5 10v10h14V10\"/></svg>"],["Mi panel","/panel/","<svg viewBox=\"0 0 24 24\"><rect x=\"4\" y=\"5\" width=\"16\" height=\"14\" rx=\"2\"/><path d=\"M4 10h16\"/></svg>"],["Sesiones","/sesiones/","<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>"],["Mi perfil","/perfil/","<svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1-4 4-6 8-6s7 2 8 6\"/></svg>"],["Mis tareas","/mis-tareas/","<svg viewBox=\"0 0 24 24\"><rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 11h6M9 15h4\"/></svg>"],["Calendario","/calendario/","<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>"],["Asistencia","/asistencia/","<svg viewBox=\"0 0 24 24\"><path d=\"M4 12l5 5L20 6\"/></svg>"],["Comunidad","/comunidad/","<svg viewBox=\"0 0 24 24\"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5\"/></svg>"],["Recursos","/recursos/","<svg viewBox=\"0 0 24 24\"><path d=\"M5 4h14v16H5zM9 4v16\"/></svg>"],["Historial","/historial/","<svg viewBox=\"0 0 24 24\"><path d=\"M4 5h16M4 12h16M4 19h16\"/></svg>"],["Directorio","/directorio/","<svg viewBox=\"0 0 24 24\"><rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><path d=\"M8 8h8M8 12h8M8 16h5\"/></svg>"],["Progreso","/progreso/","<svg viewBox=\"0 0 24 24\"><path d=\"M4 19V5M4 19h16M8 15l4-5 3 3 5-7\"/></svg>"],["Biblioteca","/biblioteca/","<svg viewBox=\"0 0 24 24\"><path d=\"M5 4h4v16H5zM11 4h4v16h-4zM17 5l3 1-4 15-3-1z\"/></svg>"],["Notificaciones","/notificaciones/","<svg viewBox=\"0 0 24 24\"><path d=\"M6 16v-5a6 6 0 0 1 12 0v5l2 3H4zM10 21a2 2 0 0 0 4 0\"/></svg>"],["Solicitudes","/solicitudes/","<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"6\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M3 8l9 6 9-6\"/></svg>"],["Gestión","/gestion/","<svg viewBox=\"0 0 24 24\"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5M16 11l2 2 4-4\"/></svg>"],["Expresiones","/es/expresiones/","<svg viewBox=\"0 0 24 24\"><path d=\"M4 5h16M4 12h16M4 19h10\"/></svg>"],["Vídeos","/es/videos/","<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M10 9l5 3-5 3z\"/></svg>"]];
const ts=v=>{if(!v)return null;if(v.toDate)return v.toDate();const d=new Date(v);return isNaN(d)?null:d};
const fmt=v=>{const d=ts(v);return d?d.toLocaleDateString("es-ES",{timeZone:"Africa/Cairo",day:"2-digit",month:"2-digit",year:"numeric"}):"—"};
const mine=(x,u)=>{const e=(u.email||"").toLowerCase();return [x.student_email,x.email,x.studentEmail].some(v=>String(v||"").toLowerCase()===e)||x.student_id===u.uid||x.studentId===u.uid||x.uid===u.uid};
async function all(name){try{const s=await getDocs(collection(db,name));return s.docs.map(d=>({id:d.id,...d.data()}))}catch(e){return[]}}
async function me(u){for(const c of["students","allowed_students"]){const rows=await all(c);const r=rows.find(x=>mine(x,u));if(r)return{...r,_col:c}}return{}}
export function init(page,title,sub){
 document.title="Spanish with Mo · "+title;
 document.body.innerHTML=`<div class="shell" id="shell"><aside class="side"><div class="side-top">
 <a class="brand" href="/"><img src="/favicon.svg" alt="Spanish with Mo"><span><b>Spanish with Mo</b><br><small style="color:#cbd5e1">Panel del estudiante</small></span></a>
 <nav class="nav">${NAV.map(n=>`<a href="${n[1]}" class="${n[1]==="/"+page+"/"?"on":""}">${n[2]}${n[0]}</a>`).join("")}</nav></div>
 <div class="foot"><button class="logout" id="logout">⏻ Salir · Cerrar sesión</button>Spanish with Mo</div></aside>
 <div class="main"><header class="top"><button class="btn" id="burger">☰</button><a class="btn" href="/sesiones/">Sesiones</a><a class="btn" href="/calendario/">📅 Calendario</a><span class="sp"></span><span id="nextLbl" class="tag"></span><div class="ava" id="ava">?</div><div><b id="uName">…</b><div style="color:#64748b;font-size:12px" id="uMeta">Estudiante</div></div></header>
 <main class="content"><div class="crumb">Panel del estudiante › ${esc(title)}</div><div class="head"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div id="body"><div class="msg">Cargando tus datos reales…</div></div></main></div></div>`;
 $("burger").onclick=()=>$("shell").classList.toggle("open");
 $("logout").onclick=async()=>{await signOut(auth);location.href="/"};
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const nx=SESSIONS.find(s=>s.d>=today);$("nextLbl").textContent=nx?`🔔 Próxima: Sesión 0${nx.n} · ${nx.t} · ${nx.d.slice(8)}/${nx.d.slice(5,7)}`:"";
 onAuthStateChanged(auth,async u=>{
  if(!u){$("body").innerHTML=`<div class="msg">Entra con tu cuenta para ver esta página. <a class="btn navy" href="/login/">Entrar</a></div>`;return}
  const prof=await me(u);const name=clean(prof.name||prof.nombre||u.displayName||u.email);
  $("uName").textContent=name;$("ava").textContent=(name||"?").trim()[0].toUpperCase();
  $("uMeta").textContent=`${prof.level||prof.nivel||"B1.1"} · ${prof.group||prof.grupo||"Sin grupo"}`;
  try{await PAGES[page](u,prof)}catch(e){$("body").innerHTML=`<div class="msg">No se pudieron cargar los datos (${esc(e.code||e.message)}). Si es un permiso de Firestore, avisa a Mo.</div>`}
 });
}
const kpi=(v,l,bar)=>`<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span>${bar!=null?`<div class="bar"><i style="width:${Math.min(100,bar)}%"></i></div>`:""}</div>`;
const PAGES={
async perfil(u,p){
 const subs=(await all("ent_Submission")).filter(x=>mine(x,u));
 const scores=subs.map(x=>Number(x.score)).filter(x=>!isNaN(x));
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const prefs=p.prefs||{};
 $("body").innerHTML=`<section class="kpis">${kpi(p.level||p.nivel||"B1.1","Nivel actual asignado")}${kpi(p.group||p.grupo||"—","Grupo")}${kpi(subs.length,"Entregas")}${kpi(avg+" / 10","Nota media")}</section>
 <div class="grid"><section class="card"><h2>Mis datos</h2>
 <label>Nombre</label><input id="fName" value="${esc(clean(p.name||p.nombre||u.displayName||""))}">
 <label>Correo</label><input value="${esc(u.email)}" disabled>
 <label>WhatsApp</label><input id="fPhone" value="${esc(p.phone||p.telefono||p.whatsapp||"")}" placeholder="+20…">
 <label>Nivel asignado (lo cambia Mo)</label><input value="${esc(p.level||p.nivel||"B1.1")}" disabled>
 <p><button class="btn navy" id="save">Guardar datos</button></p><p id="m"></p></section>
 <section class="card"><h2>Preferencias</h2>
 <label>Idioma de apoyo</label><select id="pLang"><option value="ar">العربية (بالعربي)</option><option value="es">Español</option><option value="en">English</option></select>
 <label>Avisos de clase y tareas</label><select id="pNotif"><option value="si">Sí, avísame</option><option value="no">No</option></select>
 <label>Meta personal</label><textarea id="pGoal" placeholder="Quiero hablar de…">${esc(clean(prefs.goal||""))}</textarea>
 <p><button class="btn gold" id="saveP">Guardar preferencias</button></p><p id="mp"></p></section></div>`;
 $("pLang").value=prefs.lang||"ar";$("pNotif").value=prefs.notif||"si";
 const save=async(data,el)=>{try{
   if(p.id)await updateDoc(doc(db,p._col,p.id),data);
   else await setDoc(doc(db,"students",u.uid),{email:u.email,uid:u.uid,...data},{merge:true});
   el.textContent="Guardado ✓"}catch(e){el.textContent="No se pudo guardar (reglas de Firestore): "+(e.code||e.message)}};
 $("save").onclick=async()=>{await updateProfile(u,{displayName:$("fName").value}).catch(()=>{});save({name:$("fName").value,phone:$("fPhone").value,updated_at:serverTimestamp()},$("m"))};
 $("saveP").onclick=()=>save({prefs:{lang:$("pLang").value,notif:$("pNotif").value,goal:$("pGoal").value}},$("mp"));
},
async "mis-tareas"(u,p){
 const subs=(await all("ent_Submission")).filter(x=>mine(x,u));
 const done=new Set(subs.map(x=>`${x.session||x.sesion||""}-${x.tarea||x.task||""}`));
 const tasks=SESSIONS.flatMap(s=>[1,2].map(t=>({s,t,title:t===1?"Vocabulario en voz alta":"Gramática en voz alta",done:done.has(`${s.n}-${t}`)})));
 const pend=tasks.filter(t=>!t.done);
 $("body").innerHTML=`<section class="kpis">${kpi(pend.length,"Tareas pendientes")}${kpi(tasks.length-pend.length,"Entregadas")}${kpi(Math.round((tasks.length-pend.length)/tasks.length*100)+"%","Progreso",(tasks.length-pend.length)/tasks.length*100)}</section>
 <div class="grid">${pend.map((t,i)=>`<section class="card"><span class="tag">Sesión 0${t.s.n} · Tarea ${t.t}</span><h2 style="margin:10px 0">${esc(t.title)}</h2>
 <p style="color:#64748b">${esc(t.s.t)} — escribe tu respuesta y envíala para revisión, o grábala en la app.</p>
 <textarea id="a${i}" placeholder="Escribe aquí en español…"></textarea>
 <p class="row"><button class="btn navy" data-send="${i}">Enviar para revisión</button><a class="btn" href="/app/#/tasks?sesion=${t.s.n}&tarea=${t.t}">🎙 Grabar en la app</a><a class="btn" href="/es/clase/${t.s.slug}/">Abrir sesión</a></p><p id="m${i}"></p></section>`).join("")||'<div class="msg">No tienes tareas pendientes 🎉</div>'}</div>
 <section class="card" style="margin-top:18px"><h2>Mis entregas</h2>${subs.length?`<table><tr><th>Sesión</th><th>Tarea</th><th>Fecha</th><th>Nota</th><th>Feedback de Mo</th></tr>${subs.slice().sort((a,b)=>(ts(b.created_at||b.submitted_at)||0)-(ts(a.created_at||a.submitted_at)||0)).map(x=>`<tr><td>${esc(x.session||x.sesion||"—")}</td><td>${esc(x.task_title||x.title||x.tarea||"—")}</td><td>${fmt(x.created_at||x.submitted_at)}</td><td>${x.score!=null?esc(x.score)+" / 10":"—"}</td><td>${esc(clean(x.teacher_feedback||x.auto_feedback||"Esperando revisión"))}</td></tr>`).join("")}</table>`:"<p>Aún no hay entregas.</p>"}</section>`;
 document.querySelectorAll("[data-send]").forEach(b=>b.onclick=async()=>{const t=pend[+b.dataset.send],txt=$("a"+b.dataset.send).value.trim(),m=$("m"+b.dataset.send);
  if(!txt){m.textContent="Escribe tu respuesta primero.";return}b.disabled=true;
  try{await addDoc(collection(db,"ent_Submission"),{student_email:u.email,student_id:u.uid,session:t.s.n,tarea:t.t,task_title:t.title,type:"escrita",response:txt,reviewed:false,created_at:serverTimestamp(),submitted_at:new Date().toISOString(),expires_at:new Date(Date.now()+40*864e5).toISOString()});
  m.textContent="Enviada ✓ Mo la revisará.";setTimeout(()=>location.reload(),900)}
  catch(e){b.disabled=false;m.textContent="No se pudo enviar (reglas de Firestore): "+(e.code||e.message)}});
},
async calendario(u,p){
 const slots=(await all("ent_ClassSlot")).filter(x=>!x.group&&!x.grupo||String(x.group||x.grupo)===String(p.group||p.grupo||""));
 let cur=new Date();cur.setDate(1);
 const draw=()=>{const y=cur.getFullYear(),mo=cur.getMonth(),first=(new Date(y,mo,1).getDay()+6)%7,days=new Date(y,mo+1,0).getDate();
  const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
  let cells="";for(let i=0;i<first;i++)cells+='<div class="day out"></div>';
  for(let d=1;d<=days;d++){const key=`${y}-${String(mo+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
   const evs=SESSIONS.filter(s=>s.d===key).map(s=>`<a class="ev ${key<today?"done":""}" href="/es/clase/${s.slug}/">Sesión 0${s.n} · ${esc(s.t)}</a>`).join("")
   +slots.filter(x=>String(x.date||x.fecha||x.start_at||"").slice(0,10)===key).map(x=>`<span class="ev slot">${esc(x.time||x.hora||"")} ${esc(clean(x.title||x.titulo||"Clase Zoom"))}</span>`).join("");
   cells+=`<div class="day ${key===today?"today":""}"><b>${d}</b>${evs}</div>`}
  $("body").innerHTML=`<section class="card"><div class="row" style="justify-content:space-between"><button class="btn" id="prev">‹ Mes anterior</button><h2>${cur.toLocaleDateString("es-ES",{month:"long",year:"numeric"})}</h2><span class="row"><button class="btn gold" id="hoy">Hoy</button><button class="btn" id="next">Mes siguiente ›</button></span></div>
  <div class="cal" style="margin-top:14px">${["LUN","MAR","MIÉ","JUE","VIE","SÁB","DOM"].map(d=>`<div class="dow">${d}</div>`).join("")}${cells}</div>
  <p style="color:#64748b">Tus sesiones B1.1 por Zoom (120 min) y las clases programadas de tu grupo ${esc(p.group||p.grupo||"")}. El enlace de Zoom aparece en tu panel antes de la clase.</p></section>
  <section class="card" style="margin-top:18px"><h2>Sesiones programadas</h2>${SESSIONS.map(s=>`<p class="row" style="justify-content:space-between;border-bottom:1px solid #F1EDE4;padding:8px 0"><span><b>Sesión 0${s.n} · ${esc(s.t)}</b><br><small style="color:#64748b">${s.d}</small></span><span class="tag ${s.d<today?"ok":""}">${s.d<today?"Vista ✓":"Próxima"}</span></p>`).join("")}</section>`;
  $("prev").onclick=()=>{cur.setMonth(cur.getMonth()-1);draw()};$("next").onclick=()=>{cur.setMonth(cur.getMonth()+1);draw()};$("hoy").onclick=()=>{cur=new Date();cur.setDate(1);draw()}};
 draw();
},
async asistencia(u,p){
 const att=(await all("ent_Attendance")).filter(x=>mine(x,u));
 const abs=(await all("absences")).filter(x=>mine(x,u));
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const rows=SESSIONS.map(s=>{const a=att.find(x=>Number(x.session||x.sesion)===s.n||String(x.date||x.fecha||"").slice(0,10)===s.d);
  const ab=abs.find(x=>Number(x.session||x.sesion)===s.n||String(x.date||x.fecha||"").slice(0,10)===s.d);
  const st=ab?"Ausente":a?(a.status||a.estado||"Presente"):s.d<today?"Sin registro":"Próxima";
  return{...s,st,when:a?fmt(a.created_at||a.date||a.fecha):ab?fmt(ab.created_at||ab.date||ab.fecha):s.d}});
 const pres=rows.filter(r=>/presente|tarde/i.test(r.st)).length,aus=rows.filter(r=>r.st==="Ausente").length;
 $("body").innerHTML=`<section class="kpis">${kpi(pres,"Sesiones presente")}${kpi(aus,"Ausencias")}${kpi(rows.filter(r=>r.d<today).length?Math.round(pres/Math.max(1,rows.filter(r=>r.d<today).length)*100)+"%":"—","Asistencia",pres/8*100)}${kpi("7 / 8","Sesiones hechas del grupo")}</section>
 <section class="card"><h2>Registro detallado</h2><table><tr><th>Sesión</th><th>Fecha</th><th>Estado</th><th>Registro</th></tr>
 ${rows.map(r=>`<tr><td><b>0${r.n} · ${esc(r.t)}</b></td><td>${r.d}</td><td><span class="tag ${/presente/i.test(r.st)?"ok":r.st==="Ausente"?"bad":""}">${esc(r.st)}</span></td><td>${esc(r.when)}</td></tr>`).join("")}</table>
 <p style="color:#64748b">Si falta un registro o hay un error, avisa a Mo por WhatsApp.</p></section>`;
},
async comunidad(u,p){
 const [students,subs,posts]=await Promise.all([all("students"),all("ent_Submission"),all("comunidad_posts")]);
 const byEmail={};subs.forEach(x=>{const e=String(x.student_email||x.email||"").toLowerCase();byEmail[e]=(byEmail[e]||0)+1});
 const mates=students.filter(x=>!/test|prueba|example/i.test(x.email||""));
 $("body").innerHTML=`<section class="kpis">${kpi(mates.length,"Estudiantes")}${kpi(p.group||p.grupo||"—","Tu grupo")}${kpi(subs.filter(x=>mine(x,u)).length,"Tus entregas")}</section>
 <section class="card"><h2>Comparte tu avance</h2><textarea id="post" placeholder="Hoy aprendí a decir…"></textarea>
 <p><button class="btn navy" id="send">Publicar para la comunidad</button></p><p id="m"></p></section>
 <div class="grid" style="margin-top:18px">${posts.slice().sort((a,b)=>(ts(b.created_at)||0)-(ts(a.created_at)||0)).slice(0,20).map(x=>`<section class="card"><span class="tag">${esc(clean(x.group||""))} · ${fmt(x.created_at)}</span><p><b>${esc(clean(x.name||"Estudiante"))}</b></p><p>${esc(clean(x.text))}</p></section>`).join("")||'<div class="msg">Aún no hay avances publicados. ¡Sé el primero!</div>'}</div>
 <section class="card" style="margin-top:18px"><h2>Compañeros</h2><div class="grid">${mates.map(x=>`<div><div class="ava">${esc((clean(x.name||x.nombre||x.email||"?")[0]||"?").toUpperCase())}</div><p><b>${esc(clean(x.name||x.nombre||"Estudiante"))}</b><br><small style="color:#64748b">${esc(x.level||x.nivel||"B1.1")} · ${esc(x.group||x.grupo||"Sin grupo")} · ${byEmail[String(x.email||"").toLowerCase()]||0} entregas</small></p></div>`).join("")||"<p>Aún no hay estudiantes registrados.</p>"}</div></section>`;
 $("send").onclick=async()=>{const t=$("post").value.trim();if(!t){$("m").textContent="Escribe tu avance primero.";return}
  try{await addDoc(collection(db,"comunidad_posts"),{name:clean(p.name||p.nombre||u.displayName||"Estudiante"),email:u.email,group:p.group||p.grupo||"",text:t,created_at:serverTimestamp()});location.reload()}
  catch(e){$("m").textContent="No se pudo publicar (reglas de Firestore para comunidad_posts): "+(e.code||e.message)}};
},
async panel(u,p){
 const [subs,gc]=await Promise.all([all("ent_Submission"),all("group_content")]);
 const mineSubs=subs.filter(x=>mine(x,u));
 const scores=mineSubs.map(x=>Number(x.score)).filter(x=>!isNaN(x));
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const nx=SESSIONS.find(x=>x.d>=today);
 const grp=String(p.group||p.grupo||"");
 const open=new Set(gc.filter(x=>String(x.group||x.grupo||"")===grp&&(x.visible!==false)).map(x=>Number(x.session||x.sesion)));
 $("body").innerHTML=`<section class="kpis">${kpi(p.level||p.nivel||"B1.1","Nivel actual")}${kpi(grp||"—","Tu grupo")}${kpi(mineSubs.length,"Entregas")}${kpi(avg+" / 10","Nota media")}</section>
 ${nx?`<section class="card" style="margin-bottom:18px"><span class="tag">Próxima sesión · ${nx.d.slice(8)}/${nx.d.slice(5,7)}</span><h2>Sesión 0${nx.n} · ${esc(nx.t)}</h2><p class="row"><a class="btn navy" href="/sesiones/b1/b1-1/0${nx.n}/">Abrir sesión</a><a class="btn" href="/calendario/">Calendario</a><a class="btn" href="/mis-tareas/">Mis tareas</a></p></section>`:""}
 <div class="grid">${SESSIONS.map(x=>`<section class="card"><span class="tag${open.size&&!open.has(x.n)?"":" ok"}">Sesión 0${x.n}${open.size?(open.has(x.n)?" · Abierta para tu grupo":" · 🔒 Aún no"):""}</span><h2>${esc(x.t)}</h2><p><a href="/sesiones/b1/b1-1/0${x.n}/">Abrir sesión →</a></p></section>`).join("")}</div>`;
},
async recursos(u,p){
 const gc=await all("group_content");const grp=String(p.group||p.grupo||"");
 const open=new Set(gc.filter(x=>String(x.group||x.grupo||"")===grp&&(x.visible!==false)).map(x=>Number(x.session||x.sesion)));
 $("body").innerHTML=`<div class="grid">
 <section class="card"><span class="tag">Sesiones</span><h2>Tus sesiones B1.1</h2><p>Las 8 sesiones con escucha, gramática, vídeo, vocabulario, conversación, práctica y cierre.</p><p><a href="/sesiones/b1/b1-1/">Ver sesiones →</a></p></section>
 <section class="card"><span class="tag">Habla real</span><h2>Expresiones</h2><p>Expresiones de la vida diaria para sonar natural.</p><p><a href="/es/expresiones/">Abrir expresiones →</a></p></section>
 <section class="card"><span class="tag">Escucha</span><h2>Vídeos</h2><p>Entrevistas y conversaciones reales en español.</p><p><a href="/es/videos/">Ver vídeos →</a></p></section>
 <section class="card"><span class="tag">Tu nivel</span><h2>Test de nivel</h2><p>Comprueba tu nivel cuando quieras.</p><p><a href="/es/test-nivel.html">Hacer el test →</a></p></section></div>
 <h2 style="margin:28px 0 14px">Material de tus sesiones</h2>
 <div class="grid">${SESSIONS.map(x=>`<section class="card"><span class="tag${open.size&&!open.has(x.n)?"":" ok"}">Sesión 0${x.n}${open.size?(open.has(x.n)?" · Abierta":" · 🔒 Aún no"):""}</span><h2>${esc(x.t)}</h2><p class="row"><a class="btn" href="/sesiones/b1/b1-1/0${x.n}/">Abrir sesión</a><a class="btn" href="/mis-tareas/">Tareas</a></p></section>`).join("")}</div>`;
},
async historial(u,p){
 const [subs,att,abs]=await Promise.all([all("ent_Submission"),all("ent_Attendance"),all("absences")]);
 const mineSubs=subs.filter(x=>mine(x,u)).sort((a,b)=>(ts(b.created_at||b.submitted_at)||0)-(ts(a.created_at||a.submitted_at)||0));
 const scores=mineSubs.map(x=>Number(x.score)).filter(x=>!isNaN(x));
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const present=att.filter(x=>mine(x,u)).length,absent=abs.filter(x=>mine(x,u)).length;
 $("body").innerHTML=`<section class="kpis">${kpi(avg+" / 10","Nota media")}${kpi(mineSubs.length,"Entregas")}${kpi(scores.length,"Con nota")}${kpi(present+" ✓ · "+absent+" ✗","Asistencia")}</section>
 <section class="card"><h2>Calificaciones y entregas</h2>
 ${mineSubs.length?`<table><tr><th>Fecha</th><th>Sesión</th><th>Tarea</th><th>Nota</th><th>Comentarios de Mo</th></tr>${mineSubs.map(x=>`<tr><td>${fmt(x.created_at||x.submitted_at)}</td><td>${esc(x.session||x.sesion||"—")}</td><td>${esc(x.task_title||x.title||x.tarea||"—")}</td><td>${x.score!=null?esc(x.score)+" / 10":"—"}</td><td>${esc(clean(x.teacher_feedback||x.auto_feedback||"Esperando revisión"))}</td></tr>`).join("")}</table>`:"<p>Aún no hay entregas. Cuando entregues una tarea, tu nota aparece aquí.</p>"}
 <p class="row"><a class="btn navy" href="/mis-tareas/">Ir a mis tareas</a><a class="btn" href="/asistencia/">Ver asistencia</a></p></section>`;
}
,async directorio(u,p){
 const students=(await all("students")).filter(x=>!/test|prueba|example/i.test(x.email||""));
 const card=x=>`<section class="card"><div class="ava">${esc((clean(x.name||x.nombre||x.email||"?")[0]||"?").toUpperCase())}</div><h2>${esc(clean(x.name||x.nombre||"Estudiante"))}</h2><p><span class="tag">${esc(x.level||x.nivel||"B1.1")}</span> <span class="tag">${esc(x.group||x.grupo||"Sin grupo")}</span></p><p><a href="/comunidad/">Ver comunidad →</a></p></section>`;
 $("body").innerHTML=`<section class="kpis">${kpi(students.length,"Estudiantes egipcios")}${kpi(p.group||p.grupo||"—","Tu grupo")}${kpi(p.level||p.nivel||"B1.1","Tu nivel")}</section>
 <section class="card" style="margin-bottom:18px"><label>Buscar compañero</label><input id="q" placeholder="Nombre, nivel o grupo…"></section>
 <div class="grid" id="list">${students.map(card).join("")||'<div class="msg">Aún no hay estudiantes registrados.</div>'}</div>`;
 $("q").oninput=e=>{const q=e.target.value.toLowerCase();$("list").innerHTML=students.filter(x=>JSON.stringify([x.name,x.nombre,x.level,x.nivel,x.group,x.grupo]).toLowerCase().includes(q)).map(card).join("")||'<div class="msg">Sin resultados.</div>'};
}
,async progreso(u,p){
 const [subs,att,abs,gc]=await Promise.all([all("ent_Submission"),all("ent_Attendance"),all("absences"),all("group_content")]);
 const my=subs.filter(x=>mine(x,u));const scores=my.map(x=>Number(x.score)).filter(x=>!isNaN(x));
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const pres=att.filter(x=>mine(x,u)).length,aus=abs.filter(x=>mine(x,u)).length;
 const attPct=(pres+aus)?Math.round(100*pres/(pres+aus)):0;
 const grp=String(p.group||p.grupo||"");
 const open=new Set(gc.filter(x=>String(x.group||x.grupo||"")===grp&&x.visible!==false).map(x=>Number(x.session||x.sesion)));
 const done=new Set(my.map(x=>Number(x.session||x.sesion)).filter(Boolean));
 $("body").innerHTML=`<section class="kpis">${kpi(p.level||p.nivel||"B1.1","Nivel alcanzado")}${kpi(avg+" / 10","Nota media",scores.length?avg*10:0)}${kpi(my.length,"Entregas")}${kpi(attPct+"%","Asistencia",attPct)}</section>
 <section class="card"><h2>Logros por sesión</h2><div class="grid">${SESSIONS.map(x=>`<div><span class="tag${done.has(x.n)?" ok":""}">Sesión 0${x.n}${done.has(x.n)?" · Entregada":open.has(x.n)?" · Abierta":""}</span><p><b>${esc(x.t)}</b></p><div class="bar"><i style="width:${done.has(x.n)?100:open.has(x.n)?40:0}%"></i></div><p><a href="/sesiones/b1/b1-1/0${x.n}/">Abrir sesión →</a></p></div>`).join("")}</div>
 <p class="row"><a class="btn navy" href="/historial/">Historial de calificaciones</a><a class="btn" href="/mis-tareas/">Mis tareas</a></p></section>`;
}
,async biblioteca(u,p){
 const gc=await all("group_content");const grp=String(p.group||p.grupo||"");
 const open=new Set(gc.filter(x=>String(x.group||x.grupo||"")===grp&&x.visible!==false).map(x=>Number(x.session||x.sesion)));
 $("body").innerHTML=`<div class="grid">
 <section class="card"><span class="tag">Documentos</span><h2>Sesiones B1.1</h2><p>Material de las 8 sesiones: escucha, gramática, vídeo, vocabulario, conversación, práctica y cierre.</p><p><a href="/sesiones/b1/b1-1/">Abrir sesiones →</a></p></section>
 <section class="card"><span class="tag">Descargable</span><h2>Centro de Recursos</h2><p>Materiales didácticos y guías adicionales de tus sesiones.</p><p><a href="/recursos/">Abrir recursos →</a></p></section>
 <section class="card"><span class="tag">Habla real</span><h2>Expresiones</h2><p>Expresiones de la vida diaria para sonar natural.</p><p><a href="/es/expresiones/">Abrir expresiones →</a></p></section>
 <section class="card"><span class="tag">Escucha</span><h2>Vídeos</h2><p>Entrevistas y conversaciones reales en español.</p><p><a href="/es/videos/">Ver vídeos →</a></p></section></div>
 <h2 style="margin:28px 0 14px">Material por sesión</h2>
 <div class="grid">${SESSIONS.map(x=>`<section class="card"><span class="tag${open.size&&!open.has(x.n)?"":" ok"}">Sesión 0${x.n}${open.size?(open.has(x.n)?" · Abierta para tu grupo":" · 🔒 Aún no"):""}</span><h2>${esc(x.t)}</h2><p class="row"><a class="btn" href="/sesiones/b1/b1-1/0${x.n}/">Abrir material</a><a class="btn" href="/mis-tareas/">Tareas</a></p></section>`).join("")}</div>`;
}
,async notificaciones(u,p){
 const [sig,subs]=await Promise.all([all("ent_Signal"),all("ent_Submission")]);
 const grp=String(p.group||p.grupo||"");
 const avisos=sig.filter(x=>!x.group&&!x.grupo||String(x.group||x.grupo)===grp||mine(x,u))
  .sort((a,b)=>(ts(b.created_at)||0)-(ts(a.created_at)||0)).slice(0,20);
 const graded=subs.filter(x=>mine(x,u)&&x.score!=null).sort((a,b)=>(ts(b.created_at||b.submitted_at)||0)-(ts(a.created_at||a.submitted_at)||0)).slice(0,10);
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const nx=SESSIONS.find(x=>x.d>=today);
 $("body").innerHTML=`<section class="kpis">${kpi(avisos.length,"Avisos de clase")}${kpi(graded.length,"Tareas con nota")}${kpi(nx?"Sesión 0"+nx.n:"—","Próxima sesión")}</section>
 ${nx?`<section class="card" style="margin-bottom:18px"><span class="tag">Sesión nueva · ${nx.d.slice(8)}/${nx.d.slice(5,7)}</span><h2>Sesión 0${nx.n} · ${esc(nx.t)}</h2><p class="row"><a class="btn navy" href="/sesiones/b1/b1-1/0${nx.n}/">Abrir sesión</a><a class="btn" href="/calendario/">Calendario</a></p></section>`:""}
 <section class="card" style="margin-bottom:18px"><h2>Alertas sobre tareas y sesiones</h2>
 ${avisos.length?avisos.map(x=>`<p><span class="tag">${fmt(x.created_at)}</span> ${esc(clean(x.message||x.mensaje||x.text||x.type||"Aviso de clase"))}</p>`).join(""):"<p>Aún no hay avisos. Cuando Mo asigne una sesión o una tarea, aparece aquí.</p>"}</section>
 <section class="card"><h2>Tus tareas revisadas</h2>
 ${graded.length?graded.map(x=>`<p><span class="tag ok">${esc(x.score)} / 10</span> <b>${esc(x.task_title||x.title||x.tarea||"Tarea")}</b> · ${fmt(x.created_at||x.submitted_at)}<br><small>${esc(clean(x.teacher_feedback||x.auto_feedback||""))}</small></p>`).join(""):"<p>Aún no tienes tareas con nota.</p>"}
 <p class="row"><a class="btn navy" href="/mis-tareas/">Ir a mis tareas</a><a class="btn" href="/historial/">Historial</a></p></section>`;
}
,async solicitudes(u,p){
 const students=(await all("students")).filter(x=>!/test|prueba|example/i.test(x.email||""));
 const pend=students.filter(x=>/pend/i.test(x.status||x.estado||"")||!(x.level||x.nivel)||!(x.group||x.grupo));
 $("body").innerHTML=`<section class="kpis">${kpi(pend.length,"Solicitudes pendientes")}${kpi(students.length,"Estudiantes registrados")}</section>
 <section class="card"><h2>Nuevos estudiantes interesados</h2><p id="m"></p>
 ${pend.length?pend.map((x,i)=>`<div style="border-top:1px solid #e5e1d8;padding:14px 0"><p><b>${esc(clean(x.name||x.nombre||"Estudiante"))}</b> · ${esc(x.email||"")} · <span class="tag">${esc(x.status||x.estado||"pendiente")}</span></p>
 <p class="row"><input id="lv${i}" value="${esc(x.level||x.nivel||"B1.1")}" style="max-width:110px" aria-label="Nivel"><input id="gr${i}" value="${esc(x.group||x.grupo||"")}" placeholder="Grupo" style="max-width:140px" aria-label="Grupo"><button class="btn navy" data-act="${i}">Activar estudiante</button></p></div>`).join(""):"<p>No hay solicitudes pendientes. 🎉</p>"}
 <p class="row"><a class="btn" href="/app/profesor/">Panel del profesor</a><a class="btn" href="/gestion/">Gestión de estudiantes</a></p></section>`;
 pend.forEach((x,i)=>{const b=document.querySelector(`[data-act="${i}"]`);if(!b)return;b.onclick=async()=>{
  try{await updateDoc(doc(db,"students",x.id),{level:$("lv"+i).value,group:$("gr"+i).value,status:"activo",updated_at:serverTimestamp()});$("m").textContent="Estudiante activado ✓";setTimeout(()=>location.reload(),700)}
  catch(e){$("m").textContent="No se pudo activar (reglas de Firestore para students): "+(e.code||e.message)}}});
}
,async gestion(u,p){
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
};
