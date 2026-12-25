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

// Link to the teacher panel (Resumen) in every teacher sidebar
(function(){var nav=document.querySelector(".nav");if(!nav||nav.querySelector('a[href="/app/profesor/"]'))return;
var a=document.createElement("a");a.href="/app/profesor/";a.textContent="🎓 Panel del profesor";
nav.insertBefore(a,nav.firstChild);})();
