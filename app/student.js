import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getAuth,onAuthStateChanged,signOut,updateProfile}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{getFirestore,collection,getDocs,doc,getDoc,setDoc,addDoc,updateDoc,serverTimestamp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const cfg={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": "spanish-with-mo.firebaseapp.com", "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
const app=initializeApp(cfg),auth=getAuth(app),db=getFirestore(app);
const $=id=>document.getElementById(id);
export const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean=v=>String(v??"").replace(/�/g,"").replace(/«ل\/ل»/g,"");
export const SESSIONS=[{n:1,t:"Anécdotas: ¡qué me pasó!",d:"2026-11-11",slug:"b11-s01-anecdotas"},{n:2,t:"Antes y ahora",d:"2026-11-18",slug:"b11-s02-antes-y-ahora"},{n:3,t:"Metas y sueños",d:"2026-11-25",slug:"b11-s03-metas-y-suenos"},{n:4,t:"¿Qué harías tú?",d:"2026-12-02",slug:"b11-s04-harias-tu"},{n:5,t:"Una oportunidad inesperada",d:"2026-12-09",slug:"b11-s05-oportunidad"},{n:6,t:"Quiero que…",d:"2026-12-16",slug:"b11-s06-quiero-que"},{n:7,t:"Te recomiendo que…",d:"2026-12-23",slug:"b11-s07-te-recomiendo-que"},{n:8,t:"Mi evaluación B1.1",d:"2026-12-30",slug:"b11-s08-evaluacion"}];
const NAV=[["Inicio","/app/","<svg viewBox=\"0 0 24 24\"><path d=\"M3 11l9-8 9 8\"/><path d=\"M5 10v10h14V10\"/></svg>"],["Sesiones","/app/#/sessions","<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>"],["Mi perfil","/perfil/","<svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1-4 4-6 8-6s7 2 8 6\"/></svg>"],["Mis tareas","/mis-tareas/","<svg viewBox=\"0 0 24 24\"><rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 11h6M9 15h4\"/></svg>"],["Calendario","/calendario/","<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>"],["Asistencia","/asistencia/","<svg viewBox=\"0 0 24 24\"><path d=\"M4 12l5 5L20 6\"/></svg>"],["Comunidad","/comunidad/","<svg viewBox=\"0 0 24 24\"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5\"/></svg>"],["Expresiones","/es/expresiones/","<svg viewBox=\"0 0 24 24\"><path d=\"M4 5h16M4 12h16M4 19h10\"/></svg>"],["Vídeos","/es/videos/","<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M10 9l5 3-5 3z\"/></svg>"]];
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
 <div class="main"><header class="top"><button class="btn" id="burger">☰</button><a class="btn" href="/app/#/sessions">Sesiones</a><a class="btn" href="/calendario/">📅 Calendario</a><span class="sp"></span><span id="nextLbl" class="tag"></span><div class="ava" id="ava">?</div><div><b id="uName">…</b><div style="color:#64748b;font-size:12px" id="uMeta">Estudiante</div></div></header>
 <main class="content"><div class="crumb">Panel del estudiante › ${esc(title)}</div><div class="head"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div id="body"><div class="msg">Cargando tus datos reales…</div></div></main></div></div>`;
 $("burger").onclick=()=>$("shell").classList.toggle("open");
 $("logout").onclick=async()=>{await signOut(auth);location.href="/"};
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const nx=SESSIONS.find(s=>s.d>=today);$("nextLbl").textContent=nx?`🔔 Próxima: Sesión 0${nx.n} · ${nx.t} · ${nx.d.slice(8)}/${nx.d.slice(5,7)}`:"";
 onAuthStateChanged(auth,async u=>{
  if(!u){$("body").innerHTML=`<div class="msg">Entra con tu cuenta para ver esta página. <a class="btn navy" href="/app/#/login">Entrar</a></div>`;return}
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
}
};
