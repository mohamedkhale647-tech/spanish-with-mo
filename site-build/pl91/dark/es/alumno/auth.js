import{initializeApp}from"https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import{getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,sendSignInLinkToEmail,isSignInWithEmailLink,signInWithEmailLink}from"https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import{getFirestore,doc,getDoc,getDocs,setDoc,updateDoc,query,where,collection,serverTimestamp}from"https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
var app=initializeApp({apiKey:"AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8",authDomain:"spanish-with-mo.firebaseapp.com",projectId:"spanish-with-mo",storageBucket:"spanish-with-mo.firebasestorage.app",messagingSenderId:"85190649792",appId:"1:85190649792:web:e94c558f052ca5ef8bca25"});
export var auth=getAuth(app),db=getFirestore(app);
export var TEACHERS=["spanishwithmo.egy@gmail.com","mohamedkhale647@gmail.com","mohammed.kh01093@gmail.com"];export var TEACHER=TEACHERS[0];
export function isTeacher(u){return !!u&&u.emailVerified&&TEACHERS.indexOf((u.email||"").toLowerCase())>-1}
var _busy=null;
export function signInGoogle(){
 if(_busy)return _busy;
 var pr=new GoogleAuthProvider();pr.setCustomParameters({prompt:"select_account"});
 _busy=signInWithPopup(auth,pr).finally(function(){_busy=null});
 return _busy}
export async function findCodeByEmail(u){
 var em=(u.email||"").toLowerCase();if(!em)return"";
 var s=await getDocs(query(collection(db,"codes"),where("email","==",em))),best="";
 s.forEach(function(d){var c=d.data();if(!best||c.uid==u.uid)if(!c.uid||c.uid==u.uid)best=d.id});
 return best}
export function signOutNow(){return signOut(auth)}
var $=function(i){return document.getElementById(i)};
function msg(x){var c=x&&x.code||"";if(c=="auth/popup-blocked")return"Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes para este sitio y pulsa otra vez.";if(c=="auth/popup-closed-by-user"||c=="auth/cancelled-popup-request")return"Cerraste la ventana de Google. Pulsa una sola vez e inténtalo otra vez.";if(c=="permission-denied")return"Permiso denegado por la base de datos (reglas).";if(c=="unavailable"||c=="failed-precondition"||c=="not-found")return"La base de datos todavía no está activada. Inténtalo más tarde.";return"No se pudo completar ("+(c||x&&x.message||"error")+")."}
export async function claimCode(code,u){
 var ref=doc(db,"codes",code),s=await getDoc(ref);if(!s.exists())throw{code:"nocode"};var d=s.data();
 if(d.uid&&d.uid!==u.uid)throw{code:"used"};
 if(!d.uid)await updateDoc(ref,{uid:u.uid});
 var sr=doc(db,"students",u.uid),p=await getDoc(sr);
 if(!p.exists())await setDoc(sr,{code:code,level:d.level,group:d.group,name:d.name,email:u.email||"",progress:{speak:0,listen:0,write:0,grammar:0},updatedAt:serverTimestamp()});
 return(await getDoc(sr)).data()}
export function saveProfile(p){if(!p){localStorage.removeItem("swm_progress");return}var r=p.progress||{};localStorage.setItem("swm_progress",JSON.stringify({real:true,speak:r.speak||0,listen:r.listen||0,write:r.write||0,grammar:r.grammar||0,level:p.level,group:p.group,name:p.name}))}
function show(u){var s=$("gst");if(!s)return;if(u){s.innerHTML="Sesión iniciada con Google: <b></b> <button type=\"button\" id=\"gout\" class=\"btn w1\" style=\"margin-top:10px\">Cerrar sesión</button>";s.querySelector("b").textContent=u.email||u.displayName;$("gout").onclick=function(){signOut(auth)};s.hidden=false}else{s.hidden=true}}
onAuthStateChanged(auth,function(u){
 var cur;try{cur=JSON.parse(localStorage.getItem("swm_demo_user"))}catch(e){}
 if(u){localStorage.setItem("swm_demo_user",JSON.stringify({name:u.displayName||u.email,email:u.email,role:isTeacher(u)?"p":"a",real:true}))}
 else if(cur&&cur.real){localStorage.removeItem("swm_demo_user");localStorage.removeItem("swm_progress")}
 show(u)});
async function afterSignIn(u,code){var e=$("gerr");
 try{
  if(code){await claimCode(code,u);var p=await getDoc(doc(db,"students",u.uid));saveProfile(p.data());sessionStorage.removeItem("swm_code");location.href="/app/#/dashboard";return}
  if(isTeacher(u)){location.href="/dark/en/studio/students.html";return}
  var p2=await getDoc(doc(db,"students",u.uid));
  if(!p2.exists()){var fc="";try{fc=await findCodeByEmail(u)}catch(e){}
   if(fc){await claimCode(fc,u);p2=await getDoc(doc(db,"students",u.uid))}}
  if(p2.exists()){saveProfile(p2.data());location.href="/app/#/dashboard"}
  else{e.textContent="Entraste con Google. Falta tu código personal para vincular tu perfil: escríbelo arriba.";$("code").focus()}
 }catch(x){e.textContent=x.code=="nocode"?"Código no reconocido.":x.code=="used"?"Ese código ya está vinculado a otra cuenta.":(x.code=="permission-denied"&&code)?"Este código no es de esta cuenta de Google o no existe. Entra con el correo que le diste a Mo.":msg(x)}}

var cf=$("cf");if(cf)cf.onsubmit=function(ev){ev.preventDefault();var er=$("er"),c=$("code").value.trim().toUpperCase();er.textContent="";
 if(DEMO[c]){localStorage.setItem("swm_demo_user",JSON.stringify({name:DEMO[c][0],role:DEMO[c][1]}));location.href=DEMO[c][1]=="p"?"/dark/es/profesor/":"/dark/es/panel/";return}
 if(!/^([A-Z0-9]{1,4}(-[A-Z0-9]{2,8}){1,3}|[0-9]{4,8})$/.test(c)){er.textContent="Ese código no tiene el formato correcto (ejemplo: 73001).";return}
 if(auth.currentUser){afterSignIn(auth.currentUser,c)}else{sessionStorage.setItem("swm_code",c);$("gerr").textContent="Ahora entra con Google para vincular tu código.";signInGoogle().then(function(r){afterSignIn(r.user,c)}).catch(function(x){$("gerr").textContent=msg(x)})}};
var b=$("gbtn");if(b)b.onclick=function(){$("gerr").textContent="";var c=$("code").value.trim().toUpperCase();if(c)sessionStorage.setItem("swm_code",c);signInGoogle().then(function(r){afterSignIn(r.user,/^([A-Z0-9]{1,4}(-[A-Z0-9]{2,8}){1,3}|[0-9]{4,8})$/.test(c)&&!DEMO[c]?c:"")}).catch(function(x){$("gerr").textContent=msg(x)})};
window.__swmAuthReady=true;

export function sendLinkTo(email,url){return sendSignInLinkToEmail(auth,email,{url:url,handleCodeInApp:true}).then(function(){localStorage.setItem("swm_email_for_signin",email)})}
export function isLinkUrl(){return isSignInWithEmailLink(auth,location.href)}
export function finishLink(email){return signInWithEmailLink(auth,email,location.href).then(function(r){localStorage.removeItem("swm_email_for_signin");return r})}
