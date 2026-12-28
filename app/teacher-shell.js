// Canonical sidebar: identical banner/nav/icons on every teacher page
(function buildShell(){var nav=document.querySelector(".side .nav");if(!nav)return;
var I={'/':'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>','/app/profesor/':'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>','/app/alumnos/':'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/>','/app/rendimiento/':'<path d="M3 20h18M6 16l4-6 4 3 5-8"/>','/app/tareas/':'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 11h6M9 15h4"/>','/app/calendario/':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>','/sesiones/':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>','/es/videos/':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>','/app/acceso/':'<circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5L20 3M16 7l3 3"/>','/app/herramientas/':'<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18v3h3l5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3z"/>','/sesiones/':'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>','/recursos/':'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>','/historial/':'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>','/comunidad/':'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/>'};
var items=[['/','Inicio'],['/app/profesor/?v=20261226-botones','Panel del profesor'],['/app/alumnos/?v=20261226-alumnos','Gestión de alumnos'],['/app/rendimiento/','Rendimiento y notas'],['/app/tareas/','Tareas y entregas'],['/app/calendario/','Calendario y clases'],['/sesiones/','Sesiones'],['/recursos/','Recursos'],['/historial/','Historial'],['/es/videos/','Contenido multimedia'],['/app/acceso/','Acceso y Zoom'],['/app/herramientas/','Configuración'],['/comunidad/','Comunidad']];
nav.innerHTML=items.map(function(x){var on=location.pathname===x[0].split('?')[0]?' class="on" aria-current="page"':'';
return '<a href="'+x[0]+'"'+on+'><svg viewBox="0 0 24 24" aria-hidden="true">'+(I[x[0]]||'<circle cx="12" cy="12" r="9"/>')+'</svg><span>'+x[1]+'</span></a>'}).join('');
var foot=document.querySelector(".side .foot");
if(foot&&!foot.querySelector(".logout-btn,.logout")){var b=document.createElement("button");b.type="button";b.className="logout-btn";
b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/></svg> Salir · Cerrar sesión';foot.appendChild(b)}
var tries=0;new MutationObserver(function(){if(tries++>20)return;var f=nav.querySelector('a');if(!f||f.textContent.indexOf('Inicio')<0)buildShell()}).observe(nav,{childList:true})})();
// Unified teacher shell: logout (real Firebase sign-out) on every teacher page
const cfg={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": "spanish-with-mo.firebaseapp.com", "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
async function salir(){
  try{
    const {initializeApp,getApp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const {getAuth,signOut}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
    let app; try{app=initializeApp(cfg)}catch(e){app=getApp()}
    await signOut(getAuth(app));
  }catch(e){}
  try{localStorage.removeItem("swm_alumnos_group")}catch(e){}
  location.href="/";
}
document.querySelectorAll(".logout-btn,.logout-top,.side .logout").forEach(b=>b.addEventListener("click",salir));
// Close mobile sidebar after choosing a section
document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>{const s=document.getElementById("shell");if(s)s.classList.remove("open","closed")}));



// Menu movil 2026-12-28: velo para cerrar, aria-expanded y Escape.
// El velo queda bajo el menu (z70<80) y el toast bajo ambos (z20).
(function(){var shell=document.getElementById("shell");if(!shell)return;
var scrim=document.createElement("button");scrim.type="button";scrim.className="swm-scrim";
scrim.setAttribute("aria-label","Cerrar menú");document.body.appendChild(scrim);
function sync(){var open=shell.classList.contains("open");
document.body.classList.toggle("swm-menu-open",open);
var b=document.getElementById("burger");if(b)b.setAttribute("aria-expanded",open?"true":"false")}
scrim.addEventListener("click",function(){shell.classList.remove("open");sync()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){shell.classList.remove("open");sync()}});
new MutationObserver(sync).observe(shell,{attributes:true,attributeFilter:["class"]});sync()})();
