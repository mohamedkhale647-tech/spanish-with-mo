// Spanish with Mo · Guard de rol del profesor (fail-closed).
// Oculta TODO el panel hasta confirmar con /api/me que la cuenta es
// profesor. Alumno -> /panel/ sin ver datos del profesor. Sin sesión ->
// /login/. OWNER: Spanish with Mo + 93. La cuenta 647 es STUDENT y no entra aquí.
// Vista alumno solo con ?preview=alumno explícito.
(function(){
 var css=document.createElement("style");
 css.textContent="body{visibility:hidden!important}"+
  "/* swm-teacher-guard-visible-20261229: canonical navy/cream/gold, RTL-safe, true-black night */"+
  "#swm-role-guard{visibility:visible!important;position:fixed;inset:0;z-index:2147483000;"+
  "background:#FAF8F3;color:#0F2744;display:flex;align-items:center;justify-content:center;"+
  "font-family:Archivo,system-ui,sans-serif;padding:max(24px,env(safe-area-inset-top)) max(24px,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(24px,env(safe-area-inset-left));text-align:center;box-sizing:border-box}"+
  "#swm-role-guard .box{width:min(440px,100%);background:#fff;border:1px solid #E5DFD3;border-top:5px solid #C99A2E;"+
  "border-radius:22px;padding:30px 26px;box-shadow:0 18px 50px rgba(15,39,68,.14);box-sizing:border-box;text-align:left}"+
  "#swm-role-guard .brandrow{display:flex!important;align-items:center;gap:12px;margin-bottom:18px;text-align:left}"+
  "#swm-role-guard .brandrow img{width:46px!important;height:46px!important;flex:0 0 46px;object-fit:contain;border-radius:10px}"+
  "#swm-role-guard .brandrow>div{min-width:0;text-align:left}"+
  "#swm-role-guard .brand{margin:0!important;text-align:left}"+
  "#swm-role-guard .dest{margin:2px 0 0!important;text-align:left}"+
  "#swm-role-guard .sub{text-align:left}"+
  "#swm-role-guard .brand{font-family:Newsreader,Georgia,serif;font-size:24px;line-height:1.15;color:#0F2744;display:block}"+
  "#swm-role-guard .dest{color:#8A6A1F;font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;margin:2px 0 0}"+
  "#swm-role-guard .sub{color:#8A6A1F;font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin:0 0 16px}"+
  "#swm-role-guard .spin{width:34px;height:34px;margin:0 0 16px;border:4px solid #E5DFD3;border-top-color:#C99A2E;border-radius:50%;animation:swm-guard-spin .8s linear infinite}"+
  "@keyframes swm-guard-spin{to{transform:rotate(360deg)}}"+
  "#swm-role-guard p.msg{margin:0;color:#33404F;font-size:16px;line-height:1.65}"+
  "#swm-role-guard .actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-start;margin-top:4px}"+
  "#swm-role-guard a.home{display:inline-flex!important;align-items:center;min-height:44px;margin-top:10px;padding:8px 4px;background:transparent!important;color:#0F2744!important;font-weight:700;text-decoration:underline}"+
  "#swm-role-guard a,#swm-role-guard button{font:inherit;cursor:pointer;border:0;display:inline-flex;align-items:center;justify-content:center;margin-top:20px;background:#0F2744;color:#fff;"+
  "padding:12px 28px;border-radius:14px;text-decoration:none;font-weight:800;min-height:52px;box-sizing:border-box}"+
  "#swm-role-guard a.secondary{background:#fff;color:#0F2744;border:2px solid #C99A2E}"+
  "#swm-role-guard button[disabled]{opacity:.65;cursor:wait}"+
  "#swm-role-guard a:hover,#swm-role-guard button:hover{background:#C99A2E;color:#0F2744}"+
  "#swm-role-guard a:focus-visible,#swm-role-guard button:focus-visible{outline:3px solid #C99A2E;outline-offset:3px}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard{background:#000;color:#fff}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard .box{background:#000;border-color:#3a3324;border-top-color:#C99A2E;box-shadow:none}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard .brand{color:#fff}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard p.msg{color:#E8EDF3}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard a,html[data-swm-theme=\"dark\"] #swm-role-guard button{background:#C99A2E;color:#0F2744}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard a.secondary{background:#000;color:#fff}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard a.home{color:#E3C565!important}"+
  "html[data-swm-theme=\"dark\"] #swm-role-guard :where(.dest,.sub){color:#E3C565}"+
  "@media(max-width:430px){#swm-role-guard .box{padding:28px 20px}#swm-role-guard .actions{flex-direction:column}#swm-role-guard a,#swm-role-guard button{width:100%}}"+
  "@media(prefers-reduced-motion:reduce){#swm-role-guard .spin{animation:none}}";
 document.head.appendChild(css);
 var lang="es";try{lang=localStorage.getItem("swm_lang")||localStorage.getItem("swm-lang")||"es"}catch(e){}
 /* swm-teacher-guard-retry-visible-20261229: check failure is not non-teacher. */
 var T={es:["Comprobando tu cuenta…","Este panel es solo para el profesor.","No se pudo comprobar tu cuenta de profesor. No significa que no seas profesor ni que hayas perdido el acceso: puede ser tu conexión.","Reintentar comprobación","Entrar otra vez","No hay sesión abierta. Entra con tu correo de profesor.","Entrar","Tu correo no está verificado todavía: abre el enlace de verificación que te enviamos por correo o entra con Google con el mismo correo de profesor.","Esta cuenta no es de profesor. Tu panel está en el botón de abajo.","Ir a mi panel"],
        en:["Checking your account…","This dashboard is for the teacher only.","Your teacher account could not be checked. It does not mean you are not a teacher or that you lost access: it may be your connection.","Retry the check","Sign in again","No session is open. Sign in with your teacher email.","Sign in","Your email is not verified yet: open the verification link we emailed you or sign in with Google using the same teacher email.","This account is not a teacher account. Your dashboard is in the button below.","Go to my dashboard"],
        ar:["بنفحص حسابك…","البانل ده للمدرس بس.","ما قدرناش نفحص حساب المدرس. ده مش معناه إنك مش مدرس ولا إنك فقدت الوصول: ممكن تكون المشكلة في الاتصال.","حاول الفحص تاني","ادخل تاني","مفيش جلسة مفتوحة. ادخل بإيميل المدرس.","ادخل","إيميلك لسه مش متأكد: افتح رابط التأكيد اللي اتبعت على إيميلك أو ادخل بـGoogle بنفس إيميل المدرس.","الحساب ده مش حساب مدرس. البانل بتاعك في الزرار اللي تحت.","روح للبانل بتاعي"]}[lang]||null;
 if(!T)T=["Comprobando tu cuenta…","Este panel es solo para el profesor.","No se pudo comprobar tu cuenta de profesor. No significa que no seas profesor ni que hayas perdido el acceso: puede ser tu conexión.","Reintentar comprobación","Entrar otra vez","No hay sesión abierta. Entra con tu correo de profesor.","Entrar","Tu correo no está verificado todavía: abre el enlace de verificación que te enviamos por correo o entra con Google con el mismo correo de profesor.","Esta cuenta no es de profesor. Tu panel está en el botón de abajo.","Ir a mi panel"];
 function overlay(msg,link,opts){
  opts=opts||{};
  var o=document.getElementById("swm-role-guard");
  if(!o){o=document.createElement("div");o.id="swm-role-guard";
   o.setAttribute("aria-live","polite");o.setAttribute("aria-atomic","true");
   o.setAttribute("aria-labelledby","swm-role-guard-title");
   document.body.appendChild(o)}
  o.setAttribute("role",opts.alert?"alert":"status");
  o.setAttribute("aria-busy",opts.busy?"true":"false");
  o.lang=lang;o.dir=lang==="ar"?"rtl":"ltr";
  var actions="";
  if(opts.retry)actions+='<button type="button" id="swm-role-guard-retry">'+T[3]+"</button>";
  if(link)actions+='<a'+(opts.retry?' class="secondary"':"")+' href="'+link[0]+'">'+link[1]+"</a>";
  var dest=(document.title||"").replace(/^Spanish with Mo\s*·\s*/,"").replace(/\s*·\s*Spanish with Mo$/,"");
  o.innerHTML='<div class="box"><div class="brandrow"><img src="/assets/logo-mo.png" alt="" width="46" height="46">'+
   '<div><b class="brand" id="swm-role-guard-title">Spanish with Mo</b>'+
   (dest?'<p class="dest">'+dest.replace(/</g,"&lt;")+"</p>":"")+"</div></div>"+
   '<p class="sub">'+T[1]+"</p>"+(link||opts.retry?"":'<div class="spin" aria-hidden="true"></div>')+
   '<p class="msg" tabindex="-1">'+msg+"</p>"+
   (actions?'<div class="actions">'+actions+"</div>":"")+
   '<a class="home" href="/">Ir al inicio</a></div>';
  if(opts.retry){var b=o.querySelector("#swm-role-guard-retry");
   if(b){b.addEventListener("click",function(){
     if(b.disabled||running)return;b.disabled=true;b.setAttribute("aria-busy","true");
     run(true)});b.focus({preventScroll:true})}}
  else if(link){var a=o.querySelector("a");if(a)a.focus({preventScroll:true})}
  else if(opts.focusMsg){var m=o.querySelector(".msg");if(m)m.focus({preventScroll:true})}
 }
 function reveal(){var o=document.getElementById("swm-role-guard");if(o)o.remove();
  css.remove();document.documentElement.dataset.swmRole=window.SWMRole||"teacher";document.dispatchEvent(new CustomEvent("swm-role",{detail:{role:window.SWMRole||"teacher",identity:window.SWMTeacherIdentity||null}}))}
 var deadline=Date.now()+3500,running=false;
 function plazo(p){return Promise.race([p,new Promise(function(_,rej){
  setTimeout(function(){rej(new Error("plazo"))},
   Math.max(1,deadline-Date.now()))})])}
 window.SWMCheckTeacher=async function(u){
  try{var t=await plazo(u.getIdToken());
   var ctl=new AbortController();var corte=setTimeout(function(){ctl.abort()},Math.max(1,deadline-Date.now()));
   var r=await fetch("/api/me",{signal:ctl.signal,
    headers:{Authorization:"Bearer "+t}}).finally(function(){clearTimeout(corte)});
   var j=await r.json().catch(function(){return{}});
   if(!j||typeof j!=="object")j={};
   var role=j.role,state=j.access&&j.access.state;
   if(r.ok&&(role==="owner"||role==="teacher"||role==="assistant")){
    window.SWMTeacherState=state||role;window.SWMRole=role;window.SWMTeacherIdentity={name:(j.profile&&j.profile.name)||(j.student&&j.student.full_name)||String(j.email||"").split("@")[0]||"Tu cuenta",role:role,email:j.email||null};return true}
   if(state){window.SWMTeacherState=state;return false}
   if(r.ok&&role==="student"){window.SWMTeacherState="student";return false}
   window.SWMTeacherState="error";return false}catch(e){
   window.SWMTeacherState="error";return false}};
 async function run(retrying){
  if(running)return;running=true;deadline=Date.now()+3500;
  overlay(T[0],null,{busy:true,focusMsg:!!retrying});
  try{
   var mods=await plazo(Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js")]));
   var appMod=mods[0],authMod=mods[1];
   var cfg={"apiKey":"AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8","authDomain":location.hostname,
    "projectId":"spanish-with-mo","storageBucket":"spanish-with-mo.firebasestorage.app",
    "messagingSenderId":"85190649792","appId":"1:85190649792:web:e94c558f052ca5ef8bca25"};
   var app;try{app=appMod.initializeApp(cfg)}catch(e){app=appMod.getApp()}
   var auth=authMod.getAuth(app);
   var u=await plazo(new Promise(function(res){
    var un=authMod.onAuthStateChanged(auth,function(x){un();res(x)})}));
   var next=encodeURIComponent(location.pathname+location.search);
   running=false;
   if(!u){overlay(T[5],["/login/?next="+next,T[6]],{alert:true});return}
   if(await window.SWMCheckTeacher(u)){reveal();return}
   var st=window.SWMTeacherState;
   if(st==="unverified")overlay(T[7],["/login/?next="+next,T[4]],{alert:true});
   else if(st==="timeout"||st==="error")overlay(T[2],
    ["/login/?next="+next,T[4]],{alert:true,retry:true});
   else overlay(T[8],["/panel/",T[9]],{alert:true});
  }catch(e){running=false;overlay(T[2],
   ["/login/?next="+encodeURIComponent(location.pathname+location.search),T[4]],
   {alert:true,retry:true})}
 }
 if(document.body)run();else document.addEventListener("DOMContentLoaded",run);
})();

/* swm-teacher-plain-visible-20261229 */
