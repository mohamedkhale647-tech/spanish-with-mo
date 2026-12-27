// Spanish with Mo · Guard de rol del profesor (fail-closed).
// Oculta TODO el panel hasta confirmar con /api/me que la cuenta es
// profesor. Alumno -> /panel/ sin ver datos del profesor. Sin sesión ->
// /login/. La cuenta 647 es profesor en TEACHER_EMAILS: entra aquí solo
// cuando pulsa «Cambiar a profesor» desde su vista de alumno.
(function(){
 var css=document.createElement("style");
 css.textContent="body{visibility:hidden!important}"+
  "#swm-role-guard{visibility:visible!important;position:fixed;inset:0;z-index:2147483000;"+
  "background:#FAF8F3;color:#0F2744;display:flex;align-items:center;justify-content:center;"+
  "font-family:Inter,system-ui,sans-serif;padding:24px;text-align:center}"+
  "#swm-role-guard .box{max-width:420px;background:#fff;border:1px solid #E5DFD3;"+
  "border-radius:20px;padding:32px 28px;box-shadow:0 18px 50px rgba(15,39,68,.12)}"+
  "#swm-role-guard b{font-size:20px;display:block;margin-bottom:10px}"+
  "#swm-role-guard p{margin:0;color:#5b6b7f;line-height:1.6}"+
  "#swm-role-guard a{display:inline-block;margin-top:18px;background:#0F2744;color:#fff;"+
  "padding:13px 26px;border-radius:999px;text-decoration:none;font-weight:700;min-height:44px}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard{background:#000;color:#fff}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard .box{background:#111;border-color:#2b2b2b}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard p{color:#c9d4e2}";
 document.head.appendChild(css);
 var lang="es";try{lang=localStorage.getItem("swm_lang")||localStorage.getItem("swm-lang")||"es"}catch(e){}
 var T={es:["Comprobando tu cuenta…","Este panel es solo para el profesor."],
        en:["Checking your account…","This dashboard is for the teacher only."],
        ar:["بنفحص حسابك…","البانل ده للمدرس بس."]}[lang]||null;
 if(!T)T=["Comprobando tu cuenta…","Este panel es solo para el profesor."];
 function overlay(msg,link){
  var o=document.getElementById("swm-role-guard");
  if(!o){o=document.createElement("div");o.id="swm-role-guard";o.setAttribute("role","status");
   document.body.appendChild(o)}
  o.innerHTML='<div class="box"><b>Spanish with Mo</b><p>'+msg+"</p>"+
   (link?'<a href="'+link[0]+'">'+link[1]+"</a>":"")+"</div>";
 }
 function reveal(){var o=document.getElementById("swm-role-guard");if(o)o.remove();
  css.remove();document.documentElement.dataset.swmRole="teacher"}
 window.SWMCheckTeacher=async function(u){
  try{var t=await u.getIdToken();
   var r=await fetch("/api/me",{headers:{Authorization:"Bearer "+t}});
   var j=await r.json().catch(function(){return{}});
   return r.ok&&j.role==="teacher"}catch(e){return false}};
 async function run(){
  overlay(T[0]);
  try{
   var appMod=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
   var authMod=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
   var cfg={"apiKey":"AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8","authDomain":"spanish-with-mo.firebaseapp.com",
    "projectId":"spanish-with-mo","storageBucket":"spanish-with-mo.firebasestorage.app",
    "messagingSenderId":"85190649792","appId":"1:85190649792:web:e94c558f052ca5ef8bca25"};
   var app;try{app=appMod.initializeApp(cfg)}catch(e){app=appMod.getApp()}
   var auth=authMod.getAuth(app);
   var u=await new Promise(function(res){var un=authMod.onAuthStateChanged(auth,function(x){un();res(x)})});
   if(!u){overlay(T[1],["/login/","Entrar"]);location.replace("/login/");return}
   if(await window.SWMCheckTeacher(u)){reveal();return}
   overlay(T[1],["/panel/","Mi panel"]);location.replace("/panel/");
  }catch(e){overlay(T[1],["/login/","Entrar"])}
 }
 if(document.body)run();else document.addEventListener("DOMContentLoaded",run);
})();
