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
  location.href="/app/#/login";
}
document.querySelectorAll(".logout-btn,.logout-top").forEach(b=>b.addEventListener("click",salir));
// Close mobile sidebar after choosing a section
document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>{const s=document.getElementById("shell");if(s)s.classList.remove("open","closed")}));

// Sesiones in sidebar (safety if a page renders nav without it) + next-session notice
(function(){
 const nav=document.querySelector(".nav");
 if(nav&&![...nav.querySelectorAll("a")].some(a=>a.textContent.trim().endsWith("Sesiones")||a.textContent.trim().endsWith("Sessions")||a.textContent.includes("الجلسات"))){
  const a=document.createElement("a");a.href="/app/#/sessions";a.innerHTML="<span>▦</span><span class=\"lbl\">Sesiones</span>";
  const cal=[...nav.querySelectorAll("a")].find(x=>x.getAttribute("href")==="/app/calendario/");
  if(cal&&cal.nextSibling)nav.insertBefore(a,cal.nextSibling);else nav.appendChild(a);
 }
 const NX=[[1,"Anécdotas: ¡qué me pasó!","2026-11-11"],[2,"Antes y ahora","2026-11-18"],[3,"Metas y sueños","2026-11-25"],[4,"¿Qué harías tú?","2026-12-02"],[5,"Una oportunidad inesperada","2026-12-09"],[6,"Quiero que…","2026-12-16"],[7,"Te recomiendo que…","2026-12-23"],[8,"Mi evaluación B1.1","2026-12-30"]];
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const nx=NX.find(x=>x[2]>=today);
 if(nx){
  const label="🔔 Próxima: Sesión "+String(nx[0]).padStart(2,"0")+" · "+nx[1]+" · "+nx[2].slice(8)+"/"+nx[2].slice(5,7);
  const top=document.querySelector(".top");
  if(top&&!document.getElementById("nextSessNotice")){
   const a=document.createElement("a");a.id="nextSessNotice";a.className="btn next-sess";a.href="/app/calendario/";a.textContent=label;a.title="Ver en el calendario";
   const out=top.querySelector(".logout-top");if(out)top.insertBefore(a,out);else top.appendChild(a);
  }
  document.querySelectorAll('a[href="/app/bi/"]').forEach(a=>{if(/Avisos|Pendientes/.test(a.textContent))a.title=label});
  const bell=document.getElementById("bellBtn");if(bell)bell.title=label;
 }
})();
