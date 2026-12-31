import { swmMediaResponse } from "./media-data.js";
// swm-student-repair-20261230 · PREVIEW WORKER (fuente canónica).
// En la rama preview este archivo se publica como src/worker.js.
// Aislamiento: solo binding ASSETS, datos sintéticos, sin D1/Firebase/
// secretos/rutas de producción. Cloudflare Access (PIN del propietario)
// protege el hostname; esta API sintética NO es autenticación real.
const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" },
});
const STUDENT = {
  id: "preview-student", full_name: "Alumno de prueba", name: "Alumno de prueba",
  email: "alumno@preview.invalid", level: "B1.1", grupo: "B1.1 mañana",
  group: "B1.1 mañana", group_id: "preview-b11", status: "active",
};
const API = {
  "/api/me": () => json({
    ok: true, teacher: false, student: STUDENT,
    profile: { name: STUDENT.name, phone: "", prefs: { lang: "es", notif: "si", goal: "" } },
    access: { state: "active_b11", sessions: "b1-1", level: "B1.1" },
  }),
  "/api/my-notifications": () => json({ ok: true, unread: 0, items: [] }),
  "/api/my-activity": () => json({ ok: true, resumen: { hoy: 0, respuestas: 0, aciertos: 0, total: 0 }, por_sesion: [], errores_repetidos: [] }),
  "/api/my-sessions": () => { const d=new Date(Date.now()+2*864e5).toISOString().slice(0,10); return json({ ok: true, preview: true, items: [{id:"preview-1",group_id:"preview-b11",starts_at:d+"T18:30:00",ends_at:d+"T20:30:00",title:"Sesión 06 · Quiero que… (prueba)",topic:"Sesión 06 · Quiero que… (prueba)",status:"scheduled",group:"B1.1 mañana",grupo:"B1.1 mañana",session_num:6,zoom_available:false,zoom_url1:"",zoom_url:""}],zoom_url1:"",zoom_url2:"" }); }, // D36 synthetic class so calendario/panel verifiable
  "/api/my-attendance": () => json({ ok:true, preview:true, source:"D1", items:[{id:1,session_id:103,student_id:1,status:"present",topic:"Sesión 04 · de prueba",session_num:4,date:new Date(Date.now()-2*864e5).toISOString().slice(0,10),starts_at:new Date(Date.now()-2*864e5).toISOString().slice(0,10)+"T18:30:00",source:"D1"}], summary:{present:1,absent:0,registered:1,pct:100} }),
  "/api/my-tasks": () => { const d=o=>new Date(Date.now()+o*864e5).toISOString(); return json({ ok:true,preview:true,tasks:[{id:902,title:"Tarea escrita de prueba · más tarde",category:"escrita",due_at:d(3)},{id:901,title:"Tarea de prueba · entregar primero",category:"escrita",due_at:d(1)}],submissions:[],audio_limits:{used_today:0,daily:5} }); },
  "/api/my-payments": () => json({ ok: true, payment: null, payments: [] }),
  "/api/community/posts": () => json({ ok: true, posts: [], comments: [] }),
  "/api/chat/rooms": () => json({ ok: true, rooms: [], disabled: true }),
  "/api/chat/messages": () => json({ ok: true, messages: [], disabled: true }),
  "/api/search": () => json({ ok: true, results: [{ title: "Resultado de prueba (Preview)", url: "/sesiones/b1/b1-1/06/", snippet: "Datos de prueba: la búsqueda real vive en producción." }] }),
  "/api/ai/usage": () => json({ ok: true, disabled: true, used: 0, limit: 0 }),
  "/api/settings/contact": () => json({ ok: true, whatsapp: "", email: "" }),
  "/api/auth-mode": () => json({ ok: true, mode: "student" }),
};

// critical2-20261230 D28 · Teacher platform in Preview (synthetic only).
// Root cause: app/* teacher pages were absent from public/ (404) and no
// synthetic teacher API existed, so Mohamed never saw the teacher rebuild.
// Owner-only Access + synthetic "de prueba" data; writes never persist.
const T_STUDENTS=[
 {id:1,d1_id:1,full_name:"Alumno de prueba",name:"Alumno de prueba",email:"alumno@preview.invalid",level:"B1.1",group_id:1,grupo:"B1.1 mañana",status:"active"},
 {id:2,d1_id:2,full_name:"Solicitud de prueba",name:"Solicitud de prueba",email:"solicitud@preview.invalid",level:"B1.1",group_id:null,grupo:"",status:"pending"}];
const T_GROUPS=[{id:1,name:"B1.1 mañana",level:"B1.1"}];
const T_SUBS=[{id:1,d1_id:1,student_id:1,full_name:"Alumno de prueba",email:"alumno@preview.invalid",level:"B1.1",grupo:"B1.1 mañana",task_title:"Tarea de prueba",title:"Tarea de prueba",answer_text:"Texto de prueba para revisar.",body:"Texto de prueba para revisar.",type:"texto",session:1,score:null,feedback:null,reviewed_at:null,submitted_at:"2026-12-30 10:00:00",status:"submitted"}];
function teacherApi(path,method){
  const days=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(6-i)*864e5);return{day:d.toISOString().slice(0,10),actividad:i===6?1:0,entregas:i===6?1:0,nuevos:i===6?1:0}});
  const GET={
   "/api/teacher-summary":()=>json({ok:true,preview:true,counts:{active:1,pending:1},days,levels:[{level:"B1.1",n:2,activos:1}],pending:[T_STUDENTS[1]],subs:T_SUBS,review_queue:{total:1,oldest:{id:1,student_id:1,full_name:"Alumno de prueba",task_title:"Tarea de prueba",submitted_at:"2026-12-30 10:00:00"}},attention:[{full_name:"Alumno de prueba",level:"B1.1",grupo:"B1.1 mañana",errores:0,sin_corregir:1}]}),
   "/api/groups":()=>json({ok:true,preview:true,items:T_GROUPS}),
   "/api/students":()=>json({ok:true,preview:true,items:T_STUDENTS}),
   "/api/notifications":()=>json({ok:true,preview:true,items:[{id:1,type:"solicitud",title:"Solicitud de prueba",body:"Alumno de prueba quiere entrar (prueba).",unread:true,created_at:new Date().toISOString()}],unread:1,pending_students:1}),
   "/api/attendance":()=>json({ok:true,preview:true,items:[{id:1,session_id:103,student_id:1,status:"present"}]}),
   "/api/settings/whatsapp":()=>json({ok:true,preview:true,whatsapp_business:"",whatsapp_templates:{}}),
   "/api/settings/zoom":()=>json({ok:true,preview:true,zoom_url1:"",zoom_url2:""}),
   "/api/sessions":()=>{const d=o=>new Date(Date.now()+o*864e5).toISOString().slice(0,10);const mk=(id,o,st,n)=>({id,group_id:1,grupo:"B1.1 mañana",topic:"Sesión 0"+n+" · de prueba",starts_at:d(o)+"T18:30:00",ends_at:d(o)+"T20:30:00",status:st,zoom_url:"https://example.invalid/zoom-prueba"});return json({ok:true,preview:true,items:[mk(101,2,"scheduled",6),mk(102,0,"live",5),mk(103,-2,"done",4),mk(104,4,"postponed",7),mk(105,-4,"cancelled",3)]})}, // D40 one synthetic per status filter
   "/api/tasks":()=>json({ok:true,preview:true,items:[]}),
   "/api/submissions":()=>json({ok:true,preview:true,items:T_SUBS}),
   "/api/staff-roles":()=>json({ok:true,preview:true,items:[]}),
   "/api/group-content":()=>json({ok:true,preview:true,items:[{group_id:1,session:1,session_num:1,visible:true,assigned:true,locked:false}]}),
   "/api/placement":()=>json({ok:true,preview:true,items:[]}),
  };
  if(method==="GET"&&GET[path])return GET[path]();
  if(method==="GET"&&/^\/api\/students\/\d+\/profile$/.test(path))return json({ok:true,preview:true,student:T_STUDENTS[0],summary:{eventos:1,aciertos:0,respuestas:1,errores_abiertos:0},submissions:T_SUBS,mistakes:[],feedback:[]});
  if(method==="GET"&&/^\/api\/groups\/\d+\/previous-session$/.test(path))return json({ok:true,preview:true,group:T_GROUPS[0],summary:{},top_mistakes:[],students:T_STUDENTS,mistakes:[]});
  if(method==="GET"&&/^\/api\/(submissions|placement)\/\d+\/audio$/.test(path))
    return json({ok:false,preview:true,error:"Sin audio de prueba en esta vista previa."},404);
  if(["POST","PATCH","PUT","DELETE"].includes(method))
    return json({ok:false,preview:true,saved:false,error:"Vista previa: no se guardó nada real."},403);
  return null;
}

// critical-20261230 · Independent lesson sections (Preview).
// Root cause fixed: sections were one document hidden by hash router.
// Now /sesiones/b1/b1-1/0N/ = overview with 7 real links and
// /sesiones/b1/b1-1/0N/0M-slug/ renders ONLY that section, extracted
// server-side from the single authoritative es/clase/ source. No
// duplicated content, no placeholder, teacher guide never included.
// <generated:lesson-shell D56 tools/sync-lesson-shell.mjs — do not edit by hand>
const LESSONS=[["b11-s01-anecdotas","Anécdotas"],["b11-s02-antes-y-ahora","Antes y ahora"],["b11-s03-metas-y-suenos","Metas y sueños"],["b11-s04-harias-tu","¿Qué harías tú?"],["b11-s05-oportunidad","Una oportunidad inesperada"],["b11-s06-quiero-que","Quiero que…"],["b11-s07-te-recomiendo-que","Te recomiendo que…"],["b11-s08-evaluacion","Mi evaluación B1.1"]];
const SECTIONS=[["01-escucha","Escucha","Escucha primero, sin leer. Después lee y habla."],["02-gramatica","Gramática","La estructura de hoy, paso a paso, con ejemplos."],["03-video","Vídeo","Personas reales hablando. Mira, escucha y responde."],["04-vocabulario","Vocabulario y lectura","Lee el texto y guarda las palabras útiles."],["05-conversacion","Conversación","Preguntar, escuchar y resumir, responder."],["06-practica","Práctica","Practica y comprueba lo que aprendiste."],["07-cierre","Cierre","Tu tarea y tu reto para la semana."]];
function stepsNav(sn,cur){
  return `<nav class="ls-steps" aria-label="Secciones de la sesión">${SECTIONS.map((s,i)=>`<a href="/sesiones/b1/b1-1/0${sn}/${s[0]}/"${i===cur?' aria-current="step"':""}>0${i+1} ${s[1]}</a>`).join("")}</nav><script>document.querySelector(".ls-steps [aria-current]")?.scrollIntoView({block:"nearest",inline:"center"})</script>`;
}
function goalStrip(sec){const g={"1":"Escucha sin leer. Después di en voz alta lo que entendiste.","2":"Nota la estructura en los ejemplos. Después crea tu frase y dila.","3":"Mira a la persona real. Después responde hablando, no solo eligiendo.","4":"Lee el texto completo, responde las preguntas y usa 3 palabras del banco en frases tuyas en voz alta.","5":"Pregunta, escucha y resume, responde. Escribe tus 3 frases antes de hablar.","6":"Intenta primero sin mirar la respuesta. Corrige después y repite en voz alta.","7":"Di tu reto de la semana en voz alta y déjalo listo para la próxima sesión."}[sec];return `<aside class="ls-goal" aria-label="Meta de esta sección"><b>Tu meta aquí:</b> ${g}</aside>`}
// </generated:lesson-shell>
const escH=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
function extractSection(html,n){
  const re=new RegExp('<section[^>]*\\bid="s'+n+'"[^>]*>');const m=html.match(re);if(!m)return null;
  let i=m.index,depth=0;const tag=/<\/?section\b[^>]*>/g;tag.lastIndex=i;let t;
  while((t=tag.exec(html))){if(t[0].startsWith("</")){depth--;if(depth===0)return html.slice(i,tag.lastIndex)}else if(!t[0].endsWith("/>"))depth++}
  return null;
}

function extractPaso0(html){
  const m=html.match(/<section[^>]*\bid="esc0"[^>]*>/)||html.match(/<div class="reto"><h2>Paso 0[\s\S]*?<\/h2>/);
  if(!m)return "";
  const tagName=m[0].startsWith("<section")?"section":"div";
  let i=m.index,depth=0;const tag=new RegExp("<\\/?"+tagName+"\\b[^>]*>","g");tag.lastIndex=i;let t;
  while((t=tag.exec(html))){if(t[0].startsWith("</")){depth--;if(depth===0)return html.slice(i,tag.lastIndex)}else if(!t[0].endsWith("/>"))depth++}
  return "";
}

// D47 educational addendum: presentation layer only. Original lesson
// content/method/video/questions/conversation below are preserved.
function educationStrip(sec,sn){
 if(sec===3)return `<aside class="ls-goal ls-edu" aria-label="Cómo trabajar el vídeo"><b>Vídeo real · tu tarea:</b> mira a la persona, responde las preguntas del clip y después di en voz alta qué entendiste. Usa «↺ Repetir el fragmento» cuando lo necesites; no cambies de actividad hasta hablar 1 minuto.</aside>`;
 if(sec===5)return `<aside class="ls-goal ls-edu" aria-label="Conversación interactiva"><b>Habla de verdad · preguntar · escuchar y resumir · responder.</b><p>1) Escribe tus 3 frases. 2) Habla 2 minutos. 3) Tu compañero pregunta 2 veces y resume. 4) Cambiad. Corrección después, nunca dentro del turno.</p><label> Tus 3 frases antes de hablar<textarea id="d47Conv" rows="3" style="width:100%;box-sizing:border-box" placeholder="1. … 2. … 3. …"></textarea></label><p><button type="button" id="d47Timer">▶ Turno de 2 minutos</button> <span id="d47Clock" role="status" aria-live="polite">02:00</span> <button type="button" id="d47Reset">↺ Repetir turno</button></p><p><label><input type="checkbox" class="d47check"> Pregunté 2 veces</label> <label><input type="checkbox" class="d47check"> Escuché y resumí</label> <label><input type="checkbox" class="d47check"> Respondí hablando</label></p><p>Salida: 3 frases corregidas + grabación de 1 minuto. Sin nota automática inventada.</p><script>(function(){var k="swm_d47_conv_"+${sn};var t=document.getElementById("d47Conv");try{t.value=localStorage.getItem(k)||""}catch(e){}t.addEventListener("input",function(){try{localStorage.setItem(k,t.value)}catch(e){}});var left=120,id=null,c=document.getElementById("d47Clock"),b=document.getElementById("d47Timer");function paint(){c.textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0")}b.onclick=function(){if(id){clearInterval(id);id=null;b.textContent="▶ Seguir turno";return}b.textContent="⏸ Pausar";id=setInterval(function(){left--;paint();if(left<=0){clearInterval(id);id=null;b.textContent="▶ Turno de 2 minutos";c.textContent="00:00 · Cambiad de turno"}},1000)};document.getElementById("d47Reset").onclick=function(){clearInterval(id);id=null;left=120;paint();b.textContent="▶ Turno de 2 minutos"}})();</script></aside>`;
 return "";
}
function imageFallbackScript(){
 return `<script>document.querySelectorAll("img").forEach(function(im){function fb(){if(im.dataset.d47fb)return;im.dataset.d47fb="1";var d=document.createElement("div");d.className="ls-img-fallback";d.setAttribute("role","img");d.setAttribute("aria-label",im.alt||"Imagen no disponible");d.textContent="Foto no disponible · "+(im.alt||"sigue con el texto de la tarjeta");im.replaceWith(d)}im.addEventListener("error",fb);if(im.complete&&im.naturalWidth===0&&im.src)fb()});</script>`;
}
function lessonShell(title,body,headExtra=""){
  return `<!doctype html><html lang="es" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escH(title)} — Spanish with Mo</title><meta name="robots" content="noindex,nofollow">${headExtra}<style>
:root{--navy:#0F2744;--cream:#FAF8F3;--gold:#C99A2E;--ink:#24344a}
body{margin:0;background:var(--cream);color:var(--ink);font-family:Archivo,system-ui,sans-serif}
.ls-top{background:#0F2744;color:#fff;padding:6px 14px;display:flex;gap:10px;align-items:center;flex-wrap:nowrap}.ls-top .ctx{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}.ls-wrap section h1,.ls-wrap .paso-seccion h1{font-size:clamp(21px,5.5vw,27px)!important;line-height:1.2}.ls-wrap section h2{font-size:clamp(18px,5vw,22px)}
.ls-top a{color:#fff;text-decoration:none;font-weight:800;display:inline-flex;align-items:center;min-height:44px}.ls-top .ctx{opacity:.85;font-weight:600}
.ls-wrap{max-width:1080px;margin:0 auto;padding:16px 14px 40px;font-size:16px;line-height:1.6}.ls-wrap>h1{font-size:clamp(23px,6vw,30px);line-height:1.2;margin:10px 0}.ls-goal{background:#fff;border:1px solid #e3ddcf;border-inline-start:4px solid var(--gold);border-radius:12px;padding:12px 14px;margin:12px 0}.ls-goal b{color:var(--navy)}.ls-goal ol{margin:6px 0 0;padding-inline-start:20px}html[data-swm-theme=dark] .ls-goal{background:#111}html[data-swm-theme=dark] .ls-goal b{color:#E3C565}/*d31-lesson-density*/ .libro-lectura,.carta.lectura{max-width:68ch;margin-inline:auto}.parrafo-lectura{font-size:16px;line-height:1.75}.hl-vocab{background:rgba(201,154,46,.28);border-radius:4px;padding:0 2px}@media(max-width:640px){.ls-card{padding:16px}.ls-card .num{font-size:22px}.ls-steps a{padding:8px 10px;font-size:14px}}
.ls-crumb{font-size:14px;margin:0 0 8px}.ls-crumb a{color:var(--navy);font-weight:700;display:inline-flex;align-items:center;min-height:44px;padding:0 4px}
.ls-steps{display:flex;gap:8px;overflow-x:auto;padding:10px 2px;scrollbar-width:thin}
.ls-steps a{flex:0 0 auto;min-height:44px;display:inline-flex;align-items:center;padding:8px 14px;border:2px solid var(--navy);border-radius:999px;color:var(--navy);text-decoration:none;font-weight:700;background:#fff}
.ls-steps a[aria-current]{background:var(--navy);color:#fff;border-color:var(--gold)}
.ls-cards{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:14px}.ls-card h2{font-size:20px;margin:4px 0}.ls-card p{margin:6px 0 10px}
.ls-flow{list-style:none;margin:18px 0;padding:0;display:grid;gap:10px}.ls-flow a{display:grid;grid-template-columns:52px 1fr auto;gap:12px;align-items:center;background:#fff;border:1px solid #e3ddcf;border-inline-start:4px solid #C99A2E;border-radius:14px;padding:14px 16px;color:#24344a;text-decoration:none;min-height:64px}.ls-flow .num{font-size:22px;font-weight:900;color:#8A6A1F}.ls-flow b{color:#0F2744}.ls-flow small{display:block;color:#52657A;margin-top:2px}.ls-flow-time{background:#EAF1F8;color:#0F2744;border-radius:999px;padding:4px 9px;font-size:12px;font-weight:800;white-space:nowrap}.session-material{display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:#fff;border:1px solid #e3ddcf;border-radius:14px;padding:14px 16px;margin:18px 0}.session-material a{min-height:48px;display:inline-flex;align-items:center;border-radius:12px;background:#0F2744;color:#fff;padding:11px 18px;font-weight:800;text-decoration:none}.session-material button{min-height:48px;border:0;border-radius:12px;background:#0F2744;color:#fff;padding:11px 18px;font-weight:800;cursor:pointer}.session-material button:disabled{opacity:.58;cursor:progress}.session-material [role=status]{flex:1 1 240px;color:#52657A;font-size:14px}html[data-swm-theme=dark] .ls-flow a,html[data-swm-theme=dark] .session-material{background:#111;color:#fff}html[data-swm-theme=dark] .ls-flow b{color:#E3C565}@media(max-width:560px){.ls-flow a{grid-template-columns:40px 1fr}.ls-flow-time{grid-column:2;justify-self:start}}
.ls-card{background:#fff;border:1px solid #e3ddcf;border-radius:16px;padding:20px}
.ls-card .num{font-size:24px;font-weight:900;color:#8A6A1F}
.ls-card a{display:inline-flex;min-height:44px;align-items:center;background:var(--navy);color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:800}
.ls-nav{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;margin-top:36px}
.ls-nav a{min-height:48px;display:inline-flex;align-items:center;padding:10px 20px;border-radius:999px;background:var(--navy);color:#fff;text-decoration:none;font-weight:800;border:2px solid var(--gold)}
.ls-nav a.ghost{background:#fff;color:var(--navy)}
a:focus-visible{outline:3px solid var(--navy);outline-offset:3px}
[dir=rtl] .ls-arrow{display:inline-block;transform:scaleX(-1)}
.paso-seccion{display:block!important;visibility:visible!important}
.ls-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}.ls-tools button,.ls-tools a{min-height:44px;display:inline-flex;align-items:center;padding:8px 14px;border-radius:999px;border:2px solid #0F2744;background:#fff;color:#0F2744;font-weight:800;text-decoration:none;cursor:pointer;font:inherit}.ls-tools button[aria-pressed=true]{background:#C99A2E;border-color:#C99A2E;color:#0F2744}.ls-tools [role=status]{font-size:13px;color:#52657A}body.presentando .ls-crumb,body.presentando .ls-steps,body.presentando .ls-goal,body.presentando .ls-top,body.presentando .ls-tools>*:not(#lsPresentar):not(#lsToolsEstado){display:none}body.ls-arabe-on .arabe,body.ls-arabe-on .apoyo-arabe,body.ls-arabe-on .modo-arabe{display:block!important}.ls-panel{flex:1 1 100%;border:2px solid #0F2744;border-radius:14px;background:#FAF8F3;padding:0 14px}.ls-panel summary{min-height:44px;display:flex;align-items:center;font-weight:800;cursor:pointer}.ls-panel ul{margin:0 0 14px;padding-inline-start:20px}.ls-panel a{color:#0F2744;font-weight:800}@media(max-width:640px){.ls-top{flex-wrap:wrap}.ls-top .ctx{order:3;flex:1 1 100%}.ls-tools button,.ls-tools a{flex:1 1 auto;justify-content:center}}@media(max-width:640px){.ls-nav a{flex:1 1 0;justify-content:center;text-align:center}}
</style><link rel="stylesheet" href="/assets/swm-design-system.css?v=20261230-pass3"></head><body>${body}<script src="/assets/swm-session-catalog.js?v=20261230-d51"></script><script src="/assets/swm-activity.js" defer></script>${imageFallbackScript()}</body></html>`;
}

// D49 closure: extraction controls restored in the lesson shell itself.
// Presentar/Panel/بالعربي/Libro were in the original header/theme layer
// stripped during section extraction; this reuses existing destinations
// and the single session-material PDF owner, no parallel system.
function lessonTools(sn,slug,name,sec){
 return `<nav class="ls-tools" aria-label="Herramientas de la sesión"><button type="button" id="lsPresentar" aria-pressed="false">Presentar</button><button type="button" id="lsArabe" aria-pressed="false" lang="ar">بالعربي</button><a href="/sesiones/b1/b1-1/0${sn}/libro/">Libro de estudio</a><a href="/sesiones/b1/b1-1/0${sn}/libro/libro.pdf" download>Descargar libro PDF</a><span role="status" aria-live="polite" id="lsToolsEstado"></span><details class="ls-panel" id="lsPanel"><summary>Panel · Tu sesión</summary><ul><li>Sesión actual: <b>B1.1 · Sesión ${sn} · ${escH(name)}</b></li><li>Paso actual: <b>0${sec} · ${SECTIONS[sec-1][1]}</b></li><li><a href="/sesiones/b1/b1-1/0${sn}/">Ver la ruta completa de la sesión</a></li><li><a href="/sesiones/">Volver a Mis sesiones</a></li></ul></details></nav><script src="/assets/swm-lesson-tools.js?v=20261230-d60" defer></script>`;
}

function stripAssessmentAnswers(html){
  // D60: Arabic helps (details.ar-det, summary بالعربي) are NOT answer
  // keys; the old .resp sweep deleted all 111 of them in S08. Protect
  // them verbatim while keys/models/retro/data-* are stripped below.
  const arabicHelps=[];
  let out=String(html||"").replace(/<details\b[^>]*class="[^"]*\bar-det\b[^"]*"[^>]*>[\s\S]*?<\/details\s*>/gi,(m)=>{arabicHelps.push(m);return `<!--swm-ar-det-${arabicHelps.length-1}-->`;}),prev;
  do{prev=out;
    out=out.replace(/<details\b[^>]*class="[^"]*\bresp\b[^"]*"[^>]*>[\s\S]*?<\/details\s*>/gi," ");
    out=out.replace(/<details\b[^>]*>\s*<summary\b[^>]*>\s*Ver opciones[\s\S]*?<\/summary>([\s\S]*?)<\/details\s*>/gi,(m,inner)=>inner.replace(/<([a-z][\w-]*)\b[^>]*class="[^"]*\bretro\b[^"]*"[^>]*>[\s\S]*?<\/\1\s*>/gi," "));
    out=out.replace(/<details\b[^>]*>\s*<summary\b[^>]*>\s*(?:Ver respuesta|Ver la forma|Ver la frase)[\s\S]*?<\/details\s*>/gi," ");
    out=out.replace(/<([a-z][\w-]*)\b[^>]*class="[^"]*\bpv-respuesta\b[^"]*"[^>]*>[\s\S]*?<\/\1\s*>/gi," ");
  }while(out!==prev);
  out=out.replace(/\sdata-(?:ok|opcion)="[^"]*"/gi,"");
  return out.replace(/<!--swm-ar-det-(\d+)-->/g,(m,i)=>arabicHelps[+i]||" ");
}
async function lessonPage(request,env,path){
  const m=path.match(new RegExp("^/sesiones/b1/b1-1/0([1-8])/(?:("+SECTIONS.map(x=>x[0]).join("|")+")/)?$"));
  if(!m)return null;
  const sn=+m[1],[slug,name]=LESSONS[sn-1];
  const crumb=`<p class="ls-crumb"><a href="/niveles/">Niveles</a> › <a href="/unidades/">B1.1</a> › <a href="/sesiones/b1/b1-1/">Sesiones</a> › Sesión ${sn}</p>`;
  const top=`<header class="ls-top" style="background:#0F2744;color:#fff"><a href="/">Spanish with Mo</a><span class="ctx">B1.1 · Sesión ${sn} · ${escH(name)}</span><a href="/sesiones/" style="margin-inline-start:auto">Salir a Mis sesiones</a></header>`;
  if(!m[2]){
    const minutes=[15,30,15,20,25,10,5];
    const cards=SECTIONS.map((s,i)=>`<li><a href="/sesiones/b1/b1-1/0${sn}/${s[0]}/" aria-label="Abrir 0${i+1} ${s[1]}, ${minutes[i]} minutos"><span class="num">0${i+1}</span><span><b>${s[1]}</b><small>${s[2]}</small></span><span class="ls-flow-time">${minutes[i]} min</span></a></li>`).join("");
    const body=`${top}<main class="ls-wrap">${crumb}<h1>Sesión ${sn} · ${escH(name)}</h1><p>Tu ruta de hoy: 7 pasos en 120 minutos, de la escucha a hablar. Cada sección es su propia página.</p><ol class="ls-flow" aria-label="Ruta de aprendizaje de la sesión, 120 minutos">${cards}</ol><div class="session-material"><a class="ls-mode-book" href="/es/clase/${slug}/">En clase · sesión en vivo</a><a class="ls-mode-book" href="/sesiones/b1/b1-1/0${sn}/libro/">Libro de estudio · repasar después de clase</a><a href="/sesiones/b1/b1-1/0${sn}/libro/libro.pdf" download>Descargar libro PDF (A4)</a><span role="status">En clase = sesión en vivo con tu profesor. Libro = tu libro para estudiar solo, en el móvil o impreso, sin respuestas.</span></div></main>`;
    return new Response(lessonShell(`Sesión ${sn} · ${name}`,body),{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-robots-tag":"noindex, nofollow"}});
  }
  const sec=SECTIONS.findIndex(x=>x[0]===m[2])+1;
  const src=await env.ASSETS.fetch(new Request(new URL(`/es/clase/${slug}/`,request.url)));
  if(!src.ok)return null;
  const html=await src.text();
  let section=extractSection(html,sec);
  if(sec===1&&section)section=extractPaso0(html)+section;
  if(!section)return new Response(lessonShell("Sección pendiente",`${top}<main class="ls-wrap">${crumb}<h1>0${sec} ${SECTIONS[sec-1][1]}</h1><p>Esta sección está pendiente de contenido aprobado. No hay contenido inventado.</p><p><a href="/sesiones/b1/b1-1/0${sn}/">← Volver a la sesión</a></p></main>`),{status:503,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
  // D56: relative media must resolve to the source dir (parity with src worker)
  section=section.replace(/(src|href)="(?!https?:|\/|#|data:|mailto:)([^"]+)"/g,`$1="/es/clase/${slug}/$2"`);
  let head=(html.match(/<head[^>]*>([\s\S]*?)<\/head>/i)||[])[1]||"";
  head=head.replace(/<title>[\s\S]*?<\/title>/i,"").replace(/<script[^>]*(?:session-router|swm-session-shell|swm-theme)[^>]*><\/script>/gi,"");
  let scripts=[...html.matchAll(/<script(?![^>]*(?:session-router|swm-session-shell|swm-theme))[^>]*>[\s\S]*?<\/script>/gi)].map(x=>x[0]).join("\n");
  if(sn===8){section=stripAssessmentAnswers(section);if(sec===5||sec===6)scripts="";}
  const prev=sec>1?`<a href="/sesiones/b1/b1-1/0${sn}/${SECTIONS[sec-2][0]}/"><span class="ls-arrow" aria-hidden="true">←</span> Anterior: 0${sec-1} ${SECTIONS[sec-2][1]}</a>`:`<a class="ghost" href="/sesiones/b1/b1-1/0${sn}/"><span class="ls-arrow" aria-hidden="true">←</span> Volver a la sesión</a>`;
  const next=sec<7?`<a href="/sesiones/b1/b1-1/0${sn}/${SECTIONS[sec][0]}/">Siguiente: 0${sec+1} ${SECTIONS[sec][1]} <span class="ls-arrow" aria-hidden="true">→</span></a>`:`<a href="/sesiones/b1/b1-1/0${sn}/">Fin de la sesión · Volver <span class="ls-arrow" aria-hidden="true">→</span></a>`;
  const rewrite=`<script>(function(){var base="/sesiones/b1/b1-1/0${sn}/";var routes=${JSON.stringify(SECTIONS.map(s=>s[0]))};document.querySelectorAll('a[href^="#"]').forEach(function(a){var h=a.getAttribute("href");var m=h.match(/^#s([1-7])$/)||h.match(/^#\\/0([1-7])-/);if(m)a.setAttribute("href",base+routes[+m[1]-1]+"/")})})();</script>`;
  const guard=`<script>/* critical2 D28: lesson scripts build all 7 sections; on an independent section page other containers are absent and crashed (appendChild null). Missing ids get a hidden sink, never visible content. */(function(){var g=document.getElementById.bind(document);document.getElementById=function(id){var e=g(id);if(e)return e;var d=document.createElement(/pizarra|board|canvas/i.test(id)?"canvas":"div");d.id=id;d.hidden=true;d.setAttribute("aria-hidden","true");(document.body||document.documentElement).appendChild(d);return d}})();</script>`;
  const body=`${top}<main class="ls-wrap">${crumb}${stepsNav(sn,sec-1)}${lessonTools(sn,slug,name,sec)}<h1>0${sec} · ${SECTIONS[sec-1][1]}</h1>${sec===4?"":goalStrip(sec)+educationStrip(sec,sn)}${section}<nav class="ls-nav" aria-label="Anterior y siguiente">${prev}${next}</nav></main>${guard}${scripts}${rewrite}`;
  return new Response(lessonShell(`Sesión ${sn} · 0${sec} ${SECTIONS[sec-1][1]}`,body,head),{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-robots-tag":"noindex, nofollow"}});
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path.startsWith("/api/")) {
      if (path === "/api/access-cookie") {
        if (request.method === "DELETE") { const r=json({ ok:true, preview:true, cleared:true }); r.headers.append("set-cookie","swm_access=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax"); return r; }
        if (request.method === "POST") { const r=json({ ok:true, preview:true, role:"owner", teacher:true, access:{state:"owner",sessions:"b1-1",level:"B1.1"}, destination:"/app/profesor/" }); r.headers.append("set-cookie","swm_access=preview; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Lax"); return r; }
        return json({ ok: false, error: "Método no permitido." }, 405);
      }
      if (path.startsWith("/api/my-notifications/")) {
        if (request.method === "POST" || request.method === "PATCH") return json({ ok: true, preview: true });
        return json({ ok: false, error: "Método no permitido." }, 405);
      }
      if (path.startsWith("/api/ai/")) return json({ ok: false, error: "La IA está desactivada en esta vista previa." }, 503);
      if (path.startsWith("/api/chat/")) return json({ ok: false, error: "Los mensajes están desactivados por ahora.", disabled: true }, 403);
      if (path === "/api/me" && request.method === "GET") {
        const ref = request.headers.get("referer") || "";
        if (ref.includes("/app/")) return json({ ok: true, preview: true, role: "owner", teacher: true,
          student: STUDENT, profile: { name: "Profesor de prueba" },
          access: { state: "owner", sessions: "b1-1", level: "B1.1" } });
        return API[path]();
      }
      const tApi = teacherApi(path, request.method);
      if (tApi) return tApi;
      const handler = API[path];
      if (handler && request.method === "GET") return handler();
      if (request.method !== "GET") return json({ ok: false, error: "Vista previa: no se guarda nada." }, 403);
      return json({ ok: false, error: "No disponible en esta vista previa." }, 404);
    }
    // D67: libro.pdf binario no sube por el conector GitHub (solo UTF-8);
    // si el asset no existe, la ruta abre el libro imprimible (Guardar como
    // PDF en el móvil) en vez de un 404. Con el PDF presente se sirve tal cual.
    if (/^\/sesiones\/b1\/b1-1\/0[1-8]\/libro\/libro\.pdf$/.test(path)) {
      const pdf = await env.ASSETS.fetch(request);
      if (pdf.ok) return pdf;
      return Response.redirect(new URL(path.replace(/libro\.pdf$/, "?print=1"), request.url), 302);
    }
    const media = (request.method==="GET"||request.method==="HEAD") ? swmMediaResponse(path) : null;
    if (media) return media;
    const lesson = await lessonPage(request, env, path);
    if (lesson) return lesson;
    const res = await env.ASSETS.fetch(request);
    // critical2 D28: synthetic data must never read as real in Preview.
    if (res.ok && (path.startsWith("/app/") || path.startsWith("/panel/")) &&
        (res.headers.get("content-type") || "").includes("text/html")) {
      const html = await res.text();
      const banner = '<div role="status" style="background:#C99A2E;color:#0F2744;font:700 14px Archivo,system-ui,sans-serif;padding:10px 16px;text-align:center">Vista previa de Mohamed · datos de prueba, no son alumnos reales · nada se guarda</div>';
      return new Response(html.replace(/<body([^>]*)>/i, "<body$1>" + banner),
        { status: res.status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } });
    }
    const headers = new Headers(res.headers);
    headers.set("x-robots-tag", "noindex, nofollow");
    headers.set("cache-control", "no-store");
    return new Response(res.body, { status: res.status, headers });
  },
};
