import{auth,db,saveProfile}from"/dark/es/alumno/auth.js";
import{onAuthStateChanged}from"https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import{doc,getDoc}from"https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
onAuthStateChanged(auth,function(u){if(!u)return;getDoc(doc(db,"students",u.uid)).then(function(s){if(!s.exists())return;var before=localStorage.getItem("swm_progress");saveProfile(s.data());if(before!==localStorage.getItem("swm_progress")&&!sessionStorage.getItem("swm_rl")){sessionStorage.setItem("swm_rl","1");location.reload()}}).catch(function(){})});
