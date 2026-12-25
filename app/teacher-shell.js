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
document.querySelectorAll(".logout-btn,.logout-top").forEach(b=>b.addEventListener("click",salir));
// Close mobile sidebar after choosing a section
document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>{const s=document.getElementById("shell");if(s)s.classList.remove("open","closed")}));

// Link to the teacher panel (Resumen) in every teacher sidebar
(function(){var nav=document.querySelector(".nav");if(!nav||nav.querySelector('a[href="/app/profesor/"]'))return;
var a=document.createElement("a");a.href="/app/profesor/";a.innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/></svg> Panel del profesor';
nav.insertBefore(a,nav.firstChild);})();

// Line icons in sidebar (screenshot design), replace leading glyphs
(function(){var I={'/':'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>','/app/':'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>','/app/#/sessions':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>','/app/bi/':'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>','/comunidad/':'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/>','/app/profesor/':'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>','/app/alumnos/':'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/>','/app/rendimiento/':'<path d="M3 20h18M6 16l4-6 4 3 5-8"/>','/app/tareas/':'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 11h6M9 15h4"/>','/app/calendario/':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>','/app/acceso/':'<circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5L20 3M16 7l3 3"/>','/app/herramientas/':'<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18v3h3l5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3z"/>'};
document.querySelectorAll('.nav a').forEach(function(a){var h=a.getAttribute('href')||'';var d=I[h];if(!d||a.querySelector('svg'))return;a.innerHTML='<svg viewBox="0 0 24 24">'+d+'</svg>'+a.textContent.replace(/^[^A-Za-zÁÉÍÓÚáéíóú]+/,'')});})();
