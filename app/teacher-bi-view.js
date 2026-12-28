// teacher-bi-view.js — modular render, real Firebase

import{initializeApp,getApps,getApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getAuth,onAuthStateChanged}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{esc as _esc,clean,ts,dayKey,nameOf,emailOf,levelOf,groupOf,isTest,normGroup,groupKey,store,setData}from"../teacher-bi-state.js";
const esc=v=>_esc(clean(v));
import{getFirestore,collection,getDocs,doc,updateDoc,addDoc,serverTimestamp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const cfg={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": "spanish-with-mo.firebaseapp.com", "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};const app=getApps().length?getApp():initializeApp(cfg),auth=getAuth(app),db=getFirestore(app);
const $=id=>document.getElementById(id);
let toastTimer;function toast(m){const el=$("toast");el.textContent=m;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),4500)}
function openModal(t,h){$("modalTitle").textContent=t;$("modalBody").innerHTML=h;$("modal").classList.add("open")}
function closeModal(){$("modal").classList.remove("open")}
let students=[],subs=[],att=[],abs=[],studentCol="students";
let selGroup=localStorage.getItem("swm_alumnos_group")||"";let extraGroups=[];try{extraGroups=JSON.parse(localStorage.getItem("swm_alumnos_extra_groups")||"[]")}catch(e){}
const NAV=[["Inicio","/"],["Panel del profesor","/app/profesor/"],["Gestión de alumnos","/app/alumnos/"],["Rendimiento y notas","/app/rendimiento/"],["Tareas y entregas","/app/tareas/"],["Calendario y clases","/app/calendario/"],["Sesiones","/sesiones/"],["Contenido multimedia","/es/videos/"],["Acceso y Zoom","/app/acceso/"],["Configuración","/app/herramientas/"],["Comunidad","/comunidad/"]];
$("nav").innerHTML=NAV.map((n,i)=>`<a href="${n[1]}" class="${i===2?"on":""}"><span>▦</span><span class="lbl">${n[0]}</span></a>`).join("");
$("waBtn").href="https://wa.me/201093486391?text="+encodeURIComponent("Hola grupo B1.1, ");
async function load(){
 const grab=async n=>{try{const s=await getDocs(collection(db,n));return s.docs.map(d=>({id:d.id,...d.data()}))}catch(e){return[]}};
 [students,subs,att,abs]=await Promise.all([grab("students"),grab("ent_Submission"),grab("ent_Attendance"),grab("absences")]);
 studentCol="students";
 if(!students.length){students=await grab("allowed_students");studentCol="allowed_students"}
 setData({students,submissions:subs,attendance:att,absences:abs,studentCol});students=store.students;
 render();
}
const subsOf=s=>subs.filter(x=>{const e=(x.email||x.student_email||x.studentEmail||"").toLowerCase();return (e&&e===emailOf(s))||x.student_id===s.id||x.studentId===s.id}).sort((a,b)=>ts(b.created_at||b.creado_en||b.timestamp||b.submitted_at)-ts(a.created_at||a.creado_en||a.timestamp||a.submitted_at));
const attOf=s=>att.filter(x=>{const e=(x.email||x.student_email||"").toLowerCase();return (e&&e===emailOf(s))||x.student_id===s.id||x.studentId===s.id});
function presence(s){
 const today=dayKey(Date.now());
 const a=attOf(s).filter(x=>dayKey(ts(x.created_at||x.timestamp||x.date||x.fecha))===today);
 const ab=abs.filter(x=>{const e=(x.email||x.student_email||"").toLowerCase();return ((e&&e===emailOf(s))||x.student_id===s.id)&&dayKey(ts(x.created_at||x.timestamp||x.date||x.fecha))===today});
 if(ab.length)return["abs","Ausente hoy"];
 if(a.some(x=>/tarde|late/i.test(String(x.status||x.estado||""))))return["late","Tarde"];
 if(a.length)return["ok","Presente"];
 const last=ts(s.last_login||s.ultimo_acceso||s.updated_at);
 if(last&&dayKey(last)===today)return["ok","Activo hoy"];
 return["unk","Sin registro hoy"];
}
function ago(t){if(!t)return"—";const d=Math.floor((Date.now()-t)/864e5);if(d<=0)return"hoy";if(d===1)return"hace 1 día";return"hace "+d+" días"}
async function signal(s,type,text){
 await addDoc(collection(db,"ent_Signal"),{type,student_id:s.id,student_email:emailOf(s),student_name:nameOf(s),text:text||"",from:"profesor",created_at:serverTimestamp()});
}
function render(){
 const q=$("q").value.trim().toLowerCase();
 const today=new Date().toLocaleDateString("es-ES",{timeZone:"Africa/Cairo",weekday:"long",day:"numeric",month:"long",year:"numeric"});
 const realGroups=[...new Set(students.map(groupKey).filter(Boolean))];
 const allGroups=[...new Set(["A","B","C","D",...realGroups,...extraGroups.map(normGroup).filter(Boolean)])].sort();
 if(selGroup&&selGroup!=="__none"&&!allGroups.includes(selGroup))selGroup="";
 const countG=g=>students.filter(s=>groupKey(s)===g).length;
 const levelG=g=>{const ls=[...new Set(students.filter(s=>groupKey(s)===g).map(levelOf))];return ls.length===1?ls[0]:(ls.length?"varios niveles":"sin alumnos")};
 $("swm-group-tabs").innerHTML=`<button class="chip ${!selGroup?"on":""}" data-g="">Todos (${students.length} alumnos)</button>`+allGroups.map(g=>`<button class="chip ${selGroup===g?"on":""}" data-g="${esc(g)}">${countG(g)?"● ":""}Grupo ${esc(g)} · ${esc(levelG(g))} (${countG(g)} alumno${countG(g)===1?"":"s"})</button>`).join("")+(students.some(s=>!groupKey(s))?`<button class="chip ${selGroup==="__none"?"on":""}" data-g="__none">Sin grupo (${students.filter(s=>!groupKey(s)).length})</button>`:"");
 document.querySelectorAll("#swm-group-tabs .chip").forEach(c=>c.onclick=()=>{selGroup=c.dataset.g;localStorage.setItem("swm_alumnos_group",selGroup);render()});
 const levels=[...new Set(students.map(levelOf).filter(Boolean))].sort();
 const curLvl=$("swm-filter-level").value;
 $("swm-filter-level").innerHTML=`<option value="">Todos</option>`+levels.map(l=>`<option ${l===curLvl?"selected":""}>${esc(l)}</option>`).join("");
 const inGroup=s=>!selGroup||(selGroup==="__none"?!groupKey(s):groupKey(s)===selGroup);
 const scoped=students.filter(inGroup);
 const fLvl=$("swm-filter-level").value,fSt=$("swm-filter-status").value,fMode=$("fMode").value;
 const rows=scoped.filter(s=>{
  if(q&&!JSON.stringify(s).toLowerCase().includes(q))return false;
  if(fLvl&&levelOf(s)!==fLvl)return false;
  if(fSt&&presence(s)[0]!==fSt)return false;
  if(fMode==="activos"&&/inactivo|inactive|baja/i.test(String(s.status||s.estado||"")))return false;
  if(fMode==="pendientes"&&!subsOf(s).some(x=>!(x.reviewed||x.revisado||x.feedback||x.teacher_feedback)))return false;
  if(fMode==="sinentregas"&&subsOf(s).length)return false;
  return true});
 const gLabel=selGroup==="__none"?"Sin grupo":(selGroup?("Grupo "+selGroup+" ("+levelG(selGroup)+")"):"Todos los grupos");
 $("title").textContent="Control de Estudiantes por Grupo";
 $("crumbGroup").textContent=gLabel;
 $("swm-active-group-name").textContent=selGroup&&selGroup!=="__none"?("Grupo "+selGroup):gLabel.toLowerCase();
 $("subtitle").textContent=today+" · "+gLabel+" · "+scoped.length+" estudiante(s) reales en el grupo · Gestión flexible por grupo y controles individuales";
 const pres=scoped.filter(s=>["ok","late"].includes(presence(s)[0])).length;
 const allSubs=scoped.flatMap(subsOf);
 const pending=allSubs.filter(x=>!(x.reviewed||x.revisado||x.feedback||x.teacher_feedback)).length;
 const scores=allSubs.map(x=>Number(x.score)).filter(n=>!isNaN(n));
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length):null;
 const attPct=scoped.length?Math.round(pres/scoped.length*100):0;
 $("kpis").innerHTML=`
 <div class="swm-kpi-card kpi"><div class="t"><span>◉ Clase en vivo · ${esc(gLabel)}</span><button class="btn sm" data-act="zoom">Conectar Zoom</button></div><div class="v">${esc(gLabel)}</div><div class="s ok-t">● En directo</div></div>
 <div class="swm-kpi-card kpi"><div class="t"><span>Asistencia ${esc(gLabel)}</span><button class="btn sm" id="kAtt">Pasar lista</button></div><div class="v">${pres} / ${scoped.length} Presentes</div><div class="s ${attPct>=75?"ok-t":"warn-t"}">${attPct}% asistencia (registro real de hoy)</div></div>
 <div class="swm-kpi-card kpi"><div class="t"><span>Entregas ${esc(gLabel)}</span><a class="btn sm" href="/app/tareas/">Revisar todo</a></div><div class="v">${allSubs.length} Entregados | ${pending} Pendiente${pending===1?"":"s"}</div><div class="s">de revisar por el profesor</div></div>
 <div class="swm-kpi-card kpi"><div class="t"><span>Nota Media ${esc(gLabel)}</span><a class="btn sm" href="/app/profesor/">Ver informe BI</a></div><div class="v">${avg===null?"—":avg.toFixed(1)+" / 10"}</div><div class="s">${scores.length?scores.length+" envío(s) con nota":"sin notas todavía"}</div></div>`;
 $("kAtt").onclick=()=>$("attAll").click();
 $("swm-students-grid").innerHTML=rows.length?rows.map(s=>{
  const my=subsOf(s),last=my[0],a=attOf(s);
  const attOk=a.filter(x=>!/ausente|absent/i.test(String(x.status||x.estado||""))).length;
  const attTxt=a.length?Math.round(attOk/a.length*100)+"% ("+attOk+"/"+a.length+")":"sin registro";
  const myScores=my.map(x=>Number(x.score)).filter(n=>!isNaN(n));
  const myAvg=myScores.length?(myScores.reduce((x,y)=>x+y,0)/myScores.length).toFixed(1)+" / 10":"—";
  const lastT=last?ts(last.created_at||last.creado_en||last.timestamp||last.submitted_at):0;
  const taskName=last?(last.task_title||last.title||last.tarea||("Sesión "+(last.session||last.sesion||""))):"Sin entregas";
  const taskState=last?((last.reviewed||last.feedback||last.teacher_feedback)?"Corregido":"Entregado · Pendiente corregir"):"Sin entregar";
  const focus=(s.auto_summary&&(s.auto_summary.top||s.auto_summary.focus))||s.focus||s.foco||"";
  const ini=nameOf(s).split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();
  const pr=presence(s);
  return`<article class="stu" data-id="${esc(s.id)}">
   <div class="stu-h"><div class="stu-ava">${esc(ini)}</div><div><b>${esc(nameOf(s))}</b><div class="em">${esc(emailOf(s)||"sin email")}${groupOf(s)?" · Grupo "+esc(groupOf(s)):""}</div></div><span class="badge ${pr[0]}">● ${pr[1]}</span></div>
   <div class="row">
    <button class="btn sm act" data-a="chat">Chat</button>
    <button class="btn sm act" data-a="note">✎ Enviar nota</button>
    <button class="btn sm act" data-a="alert">⚠ Alerta</button>
    <button class="btn sm act" data-a="absence">✕ Registrar Ausencia</button>
   </div>
   <div class="stats"><span>Asistencia: <b>${attTxt}</b></span><span>Nota media: <b>${myAvg}</b></span><span>Última entrega: <b>${ago(lastT)}</b></span></div>
   <div class="task"><span><b>Tarea:</b> ${esc(taskName)} <span class="sub">(${taskState})</span></span><a class="btn sm" href="/app/tareas/">${last?"Corregir Tarea":"Reclamar Tarea"}</a></div>
   <div class="ctl"><label class="sub">Grupo: <select class="grp"><option value="">Sin grupo</option>${allGroups.map(g=>`<option value="${esc(g)}" ${g===groupKey(s)?"selected":""}>Grupo ${esc(g)}</option>`).join("")}</select></label><label class="sub">Nivel: <select class="lvl">${["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"].map(l=>`<option ${l===levelOf(s)?"selected":""}>${l}</option>`).join("")}</select></label>
    <button class="btn sm act" data-a="mic">Permitir micrófono</button>
    <button class="btn sm act" data-a="turn">✋ Dar turno</button>
    <button class="btn sm act" data-a="share">Compartir pantalla</button>
   </div>
   ${focus?`<div class="focus">Foco: ${esc(typeof focus==="string"?focus:JSON.stringify(focus))}</div>`:""}
  </article>`}).join(""):`<div class="msg">Sin estudiantes con este grupo/filtro. Cambia el grupo o los filtros; los conteos son reales.</div>`;
 document.querySelectorAll(".stu").forEach(card=>{
  const s=students.find(x=>x.id===card.dataset.id);if(!s)return;
  card.querySelector(".grp").onchange=async e=>{const v=e.target.value;try{await updateDoc(doc(db,studentCol,s.id),{group:v,grupo:v});s.group=v;toast(nameOf(s)+" → "+(v?"Grupo "+v:"Sin grupo"));render()}catch(err){toast("No se pudo guardar el grupo. Revisa permisos de Firestore.");e.target.value=groupKey(s)}};
  card.querySelector(".lvl").onchange=async e=>{const v=e.target.value;try{await updateDoc(doc(db,studentCol,s.id),{level:v,nivel:v});s.level=v;toast("Nivel de "+nameOf(s)+" → "+v)}catch(err){toast("No se pudo guardar el nivel. Revisa permisos de Firestore.");e.target.value=levelOf(s)}};
  card.querySelectorAll(".act").forEach(b=>b.onclick=async()=>{
   const a=b.dataset.a;
   if(a==="chat"){const ph=String(s.phone||s.telefono||s.whatsapp||"").replace(/\D/g,"");if(ph)window.open("https://wa.me/"+ph,"_blank");else if(emailOf(s))location.href="mailto:"+emailOf(s);else toast("Sin teléfono ni email registrado para "+nameOf(s));return}
   if(a==="note"||a==="alert"){
    openModal((a==="note"?"Enviar nota a ":"Alerta para ")+nameOf(s),`<textarea id="noteTxt" placeholder="Escribe aquí…"></textarea><div class="row"><button class="btn navy" id="noteSend">Enviar</button></div>`);
    $("noteSend").onclick=async()=>{const txt=$("noteTxt").value.trim();if(!txt){toast("Escribe el texto primero.");return}try{await signal(s,a,txt);closeModal();toast((a==="note"?"Nota":"Alerta")+" enviada a "+nameOf(s))}catch(e){toast("No se pudo enviar. Revisa permisos de Firestore.")}};
    return}
   if(a==="absence"){
    if(!confirm("¿Registrar ausencia hoy para "+nameOf(s)+"?"))return;
    try{await addDoc(collection(db,"absences"),{student_id:s.id,student_email:emailOf(s),student_name:nameOf(s),date:dayKey(Date.now()),created_at:serverTimestamp()});abs.push({student_id:s.id,student_email:emailOf(s),created_at:Date.now()});render();toast("Ausencia registrada: "+nameOf(s))}catch(e){toast("No se pudo registrar. Revisa permisos de Firestore.")}return}
   const labels={mic:"Micrófono permitido",turn:"Turno dado",share:"Compartir pantalla solicitado"};
   try{await signal(s,a,labels[a]);toast(labels[a]+": "+nameOf(s)+" (aviso guardado)")}catch(e){toast("No se pudo guardar el aviso. Revisa permisos de Firestore.")}
  });
 });
 $("footNote").textContent="Viendo: "+gLabel+" · "+rows.length+" de "+scoped.length+" alumno(s) mostrados · Nivel: "+(fLvl||"todos")+" · Estado: "+($("swm-filter-status").selectedOptions[0]?.textContent||"Todos")+" · Filtrar: "+($("fMode").selectedOptions[0]?.textContent||"Activos")+" · Acciones individuales habilitadas · Última actualización: "+new Date().toLocaleTimeString("es-ES",{timeZone:"Africa/Cairo"})+" · Datos reales de Firebase";
 $("msg").style.display=auth.currentUser?"none":"block";
 if(!auth.currentUser)$("msg").innerHTML=`Entra primero con tu cuenta de profesor para ver los datos. <a class="btn navy" href="/login/">Entrar</a>`;
}
$("q").oninput=render;
["fLevel","swm-filter-status","fMode"].forEach(id=>$(id).onchange=render);
const scopedNow=()=>students.filter(s=>!selGroup||(selGroup==="__none"?!groupKey(s):groupKey(s)===selGroup));
$("newGroup").onclick=()=>{const name=prompt("Nombre del nuevo grupo (ej.: E):");if(!name)return;const g=normGroup(name);if(!g)return;if(!extraGroups.map(normGroup).includes(g)){extraGroups.push(g);localStorage.setItem("swm_alumnos_extra_groups",JSON.stringify(extraGroups))}selGroup=g;localStorage.setItem("swm_alumnos_group",g);render();toast("Grupo "+g+" creado. Asigna alumnos con el selector Grupo de cada tarjeta.")};
$("waGroup").onclick=()=>{const list=scopedNow();const phones=list.map(s=>String(s.phone||s.telefono||s.whatsapp||"").replace(/\D/g,"")).filter(Boolean);openModal("Aviso WhatsApp · "+(selGroup&&selGroup!=="__none"?"Grupo "+selGroup:"todos"),`<p>${list.length} alumno(s) en el grupo · ${phones.length} con teléfono registrado.</p><textarea id="waTxt" placeholder="Aviso para el grupo…"></textarea><div class="row"><button class="btn navy" id="waSend">Guardar aviso para el grupo</button></div>`);$("waSend").onclick=async()=>{const txt=$("waTxt").value.trim();if(!txt){toast("Escribe el aviso primero.");return}let ok=0,fail=0;for(const s of list){try{await signal(s,"aviso_whatsapp",txt);ok++}catch(e){fail++}}closeModal();toast("Aviso guardado: "+ok+" · Falló: "+fail);if(phones.length===1)window.open("https://wa.me/"+phones[0]+"?text="+encodeURIComponent(txt),"_blank")}};
$("attAll").onclick=async()=>{
 const list=scopedNow();
 if(!list.length){toast("Sin estudiantes en este grupo para pasar lista.");return}
 if(!confirm("¿Marcar presentes hoy a los "+list.length+" estudiantes del grupo seleccionado?"))return;
 let ok=0,fail=0;
 for(const s of list){try{await addDoc(collection(db,"ent_Attendance"),{student_id:s.id,student_email:emailOf(s),student_name:nameOf(s),status:"presente",date:dayKey(Date.now()),created_at:serverTimestamp()});att.push({student_id:s.id,student_email:emailOf(s),status:"presente",created_at:Date.now()});ok++}catch(e){fail++}}
 render();toast("Asistencia guardada: "+ok+" · Falló: "+fail);
};
$("taskGroup").onclick=()=>{
 openModal("Enviar Tarea Grupal",`<textarea id="taskTxt" placeholder="Tarea para todo el grupo…"></textarea><div class="row"><button class="btn navy" id="taskSend">Enviar a ${scopedNow().length} estudiante(s) del grupo</button></div>`);
 $("taskSend").onclick=async()=>{const txt=$("taskTxt").value.trim();if(!txt){toast("Escribe la tarea primero.");return}let ok=0,fail=0;for(const s of scopedNow()){try{await signal(s,"tarea_grupal",txt);ok++}catch(e){fail++}}closeModal();toast("Tarea enviada: "+ok+" · Falló: "+fail)};
};
$("bellBtn").onclick=()=>{const pend=students.flatMap(s=>subsOf(s).filter(x=>!(x.reviewed||x.feedback)).map(x=>nameOf(s)));openModal("Avisos",pend.length?`<p>${pend.length} envío(s) pendiente(s) de corregir.</p><div class="row"><a class="btn navy" href="/app/tareas/">Revisar envíos</a></div>`:"<p>Sin avisos: no hay envíos pendientes.</p>")};
$("startClassBtn").onclick=async()=>{try{await addDoc(collection(db,"ent_Signal"),{type:"iniciar_clase",group:activeGroup,created_at:serverTimestamp()});toast("Clase iniciada: aviso enviado al grupo")}catch(e){toast("No se pudo enviar el aviso (reglas Firestore)")} $("zoomBtn").click()};
$("zoomBtn").onclick=async()=>{let st={};try{const r=await fetch("/assets/class-settings.json",{cache:"no-store"});if(r.ok)st=await r.json()}catch(e){}
 const u1=String(st.zoom_url1||st.zoom_url||"").trim(),u2=String(st.zoom_url2||"").trim();
 const link=(u,l)=>/^https:\/\//.test(u)?`<a class="btn navy" href="${esc(u)}" target="_blank" rel="noopener">${l}</a>`:"";
 openModal("Clase en directo (Zoom)",(u1||u2)?`<div class="row">${link(u1,"Zoom · Parte 1")}${link(u2,"Zoom · Parte 2")}</div>`:`<p>Sin enlace de Zoom configurado. Añádelo en el panel del profesor o inicia la clase desde ahí.</p><div class="row"><a class="btn navy" href="/app/herramientas/">Herramientas del profesor</a></div>`)};
$("collapse").onclick=()=>$("shell").classList.toggle("closed");$("burger").onclick=()=>$("shell").classList.toggle("closed");
$("modalClose").onclick=closeModal;$("modal").onclick=e=>{if(e.target.id==="modal")closeModal()};document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
onAuthStateChanged(auth,u=>{if(u)load();else render()});render();
