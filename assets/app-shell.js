/* Unified sidebar for SPA app pages (sessions/dashboard/tasks/progress) — same banner as teacher/student pages */
(function(){
var I={home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',clip:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 11h6M9 15h4"/>',key:'<circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5L20 3M16 7l3 3"/>',tool:'<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18v3h3l5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3z"/>',video:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',trend:'<path d="M3 20h18M6 16l4-6 4 3 5-8"/>'};
function svg(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
var css='#swm-app-side{position:fixed;inset-inline-start:0;top:0;width:264px;height:100dvh;z-index:60;background:linear-gradient(180deg,#0B3D6E,#082F55);color:#fff;display:flex;flex-direction:column;justify-content:space-between;overflow-y:auto;font-family:Archivo,system-ui,sans-serif}'
+'#swm-app-side .top{padding:22px 16px}#swm-app-side .brand{display:flex;gap:12px;align-items:center;color:#fff;text-decoration:none;font-weight:700;font-size:17px;margin-bottom:24px}'
+'#swm-app-side nav{display:flex;flex-direction:column;gap:4px}#swm-app-side nav a{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;color:#D7E4F2;text-decoration:none;font-size:14.5px;font-weight:600;line-height:1.25}'
+'#swm-app-side nav a:hover{background:rgba(255,255,255,.10);color:#fff}#swm-app-side nav a.on{background:rgba(255,255,255,.16);color:#fff}'
+'#swm-app-side svg{width:19px;height:19px;flex:0 0 19px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
+'#swm-app-side .foot{padding:16px;border-top:1px solid rgba(255,255,255,.18)}#swm-app-side .out{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;border-radius:12px;background:#fff;color:#0B3D6E;font-weight:700;font-size:14px;text-decoration:none}'
+'body.swm-has-side{padding-inline-start:264px}body.swm-has-side #root{min-width:0}'
+'@media(max-width:900px){#swm-app-side{display:none}body.swm-has-side{padding-inline-start:0}}';
function teacher(){return !!document.querySelector('[data-testid="left-sidebar"]')||/Profesor\s*·|Panel del Profesor/.test(document.body.innerText.slice(0,3000))}
function items(){var h=location.hash;
 if(teacher())return [['/','Inicio','home'],['/app/profesor/','Panel del profesor','chart'],['/app/alumnos/','Gestión de Alumnos','users'],['/app/rendimiento/','Rendimiento y Notas','trend'],['/app/tareas/','Tareas y Entregas','clip'],['/app/calendario/','Calendario y Clases','cal'],['/app/#/sessions','Sesiones','cal'],['/es/videos/','Contenido Multimedia','video'],['/app/acceso/','Acceso y Zoom','key'],['/app/herramientas/','Configuración','tool'],['/comunidad/','Comunidad','users']];
 return [['/','Inicio','home'],['/app/#/sessions','Sesiones','cal'],['/perfil/','Mi perfil','users'],['/mis-tareas/','Mis tareas','clip'],['/calendario/','Calendario','cal'],['/asistencia/','Asistencia','trend'],['/comunidad/','Comunidad','users'],['/es/expresiones/','Expresiones','clip'],['/es/videos/','Vídeos','video']]}
function mount(){
 var h=location.hash||'';
 var show=/^#\/(sessions|dashboard|progress|tasks)/.test(h);
 var old=document.getElementById('swm-app-side');
 if(!show){if(old)old.remove();document.body.classList.remove('swm-has-side');return}
 if(!document.getElementById('swm-app-side-css')){var s=document.createElement('style');s.id='swm-app-side-css';s.textContent=css;document.head.appendChild(s)}
 var html='<div class="top"><a class="brand" href="/">Spanish with Mo</a><nav>'+items().map(function(x){var on=(x[0]==='/app/'+h||x[0]===location.pathname)?' class="on" aria-current="page"':'';return '<a href="'+x[0]+'"'+on+'>'+svg(I[x[2]])+'<span>'+x[1]+'</span></a>'}).join('')+'</nav></div><div class="foot"><a class="out" href="/">'+svg('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>')+' Salir · Cerrar sesión</a></div>';
 if(old){if(old.dataset.h!==h+teacher()){old.innerHTML=html;old.dataset.h=h+teacher()}}
 else{var a=document.createElement('aside');a.id='swm-app-side';a.innerHTML=html;a.dataset.h=h+teacher();document.body.appendChild(a)}
 document.body.classList.add('swm-has-side');
}
addEventListener('hashchange',mount);
setInterval(mount,1200);
if(document.readyState==='loading')addEventListener('DOMContentLoaded',mount);else mount();
})();
