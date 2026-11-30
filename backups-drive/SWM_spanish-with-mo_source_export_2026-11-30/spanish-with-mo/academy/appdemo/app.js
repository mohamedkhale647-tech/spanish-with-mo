const views = [...document.querySelectorAll('.view')];
const toast = document.getElementById('toast');
let toastTimer;
function showToast(message){ toast.textContent=message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2800); }
function activateView(name){ views.forEach(v=>v.classList.toggle('active',v.id===`view-${name}`)); if(location.hash !== `#${name}`) history.replaceState(null,'',`#${name}`); window.scrollTo({top:0,behavior:'smooth'}); }
function activateStudentPanel(name){ document.querySelectorAll('.student-panel').forEach(p=>p.classList.toggle('active',p.id===name)); document.querySelectorAll('.side-nav a[data-panel]').forEach(a=>a.classList.toggle('active',a.dataset.panel===name)); }
function activateTeacherPanel(name){ document.querySelectorAll('.teacher-panel').forEach(p=>p.classList.toggle('active',p.id===name)); }
document.addEventListener('click',e=>{ const viewTarget=e.target.closest('[data-view]'); if(viewTarget){e.preventDefault();activateView(viewTarget.dataset.view);return;} const panelTarget=e.target.closest('[data-panel]'); if(panelTarget){activateStudentPanel(panelTarget.dataset.panel);return;} const teacherTarget=e.target.closest('[data-teacher-panel]'); if(teacherTarget){activateTeacherPanel(teacherTarget.dataset.teacherPanel);return;} });
const ans=document.getElementById('demoAns');try{ans.value=localStorage.getItem('swm_app_demo_ans')||''}catch(e){}
document.getElementById('nextActivity')?.addEventListener('click',()=>{try{localStorage.setItem('swm_app_demo_ans',ans.value)}catch(e){} document.getElementById('activityHint').textContent='Demo: saved in this browser only.'; showToast('Saved in this browser only. Nothing was sent.');});

document.getElementById('notifyBtn')?.addEventListener('click',()=>showToast('Demo: there are no real notifications yet.'));
document.getElementById('mobileNotify')?.addEventListener('click',()=>showToast('Demo: there are no real notifications yet.'));
document.querySelectorAll('.submit-btn').forEach(btn=>btn.addEventListener('click',()=>{btn.textContent='Demo action';showToast('Needs a backend: uploads are not available in this static site. Nothing was sent.');}));
document.getElementById('loginForm')?.addEventListener('submit',e=>{e.preventDefault();activateView('student');showToast('Demo access opened. No credentials were stored.');});
document.getElementById('joinDemo')?.addEventListener('click',()=>showToast('Demo only: academy-code request is not connected to email.'));
const initialView=location.hash.replace('#','');
if(['home','programs','student','teacher','login'].includes(initialView)) activateView(initialView);
window.addEventListener('hashchange',()=>{const next=location.hash.replace('#','');if(['home','programs','student','teacher','login'].includes(next)) activateView(next);});

document.querySelectorAll('.side-nav a:not([data-panel]):not([data-teacher-panel])').forEach(x=>x.addEventListener('click',()=>showToast('Demo only: this section is not built yet.')));


document.addEventListener('click',e=>{const t=e.target.closest('[data-toast]');if(t){e.preventDefault();showToast(t.dataset.toast);}});
document.querySelectorAll('.menu-button').forEach(b=>b.addEventListener('click',()=>{const s=b.closest('.app-shell')?.querySelector('.app-sidebar');if(s){const o=s.style.display==='block';s.style.display=o?'':'block';}}));
document.addEventListener('click',e=>{const t=e.target.closest('[data-teacher-panel]');if(t){document.querySelectorAll('.teacher-sidebar .side-nav a').forEach(a=>a.classList.toggle('active',a===t));}});
document.querySelectorAll('.feedback-row button').forEach(b=>b.addEventListener('click',()=>showToast('Needs a backend: no real submissions are stored in this demo.')));
const STG=["Antes de empezar","Una situación real","¿Qué le aconsejamos?","Mira, escucha y reacciona","Descubre la gramática","Práctica con apoyo","El consultorio","Cierre y transferencia"];let si=0;
function showStage(){const pill=document.querySelector('#live-teacher .stage-top .pill');const h2=document.querySelector('#live-teacher .teacher-stage h2');const p=document.querySelector('#live-teacher .teacher-stage > p');if(!pill)return;pill.textContent='STEP 0'+(si+1)+' · '+STG[si].toUpperCase();if(si===0){h2.textContent='¿Qué haces cuando tienes demasiadas cosas que hacer?';p.textContent='Open question, no single correct answer.';}else{h2.textContent=STG[si];p.innerHTML='Open this stage on the real page: <a href="../../es/b11-s4.html#s0'+(si+1)+'">Session 04, stage 0'+(si+1)+'</a>';}}
document.getElementById('stNext')?.addEventListener('click',()=>{si=(si+1)%8;showStage();});document.getElementById('stPrev')?.addEventListener('click',()=>{si=(si+7)%8;showStage();});
(function(){const P=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",hour:"numeric",minute:"numeric",second:"numeric",hour12:false}),D=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",weekday:"short",day:"2-digit",month:"short",year:"numeric"}),Wk=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",weekday:"short"});
const r=(id,a)=>{const x=document.getElementById(id);if(x)x.setAttribute("transform","rotate("+a+" 50 50)")};
function nx(o,wdn){const wd={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[wdn],now=o.hour*60+o.minute,N={2:"Tuesday",6:"Saturday"};for(let k=0;k<8;k++){const d=(wd+k)%7;if(!N[d])continue;if(k===0&&now>=1200)continue;if(k===0&&now>=1080)return["Today 18:00","class time now (until 20:00)"];const m=k*1440+1080-now;return[(k===0?"Today":k===1?"Tomorrow":N[d])+" 18:00","in "+(Math.floor(m/1440)?Math.floor(m/1440)+" d ":"")+Math.floor(m%1440/60)+" h "+m%60+" min"]}}
function u(){const n=new Date(),o={};P.formatToParts(n).forEach(p=>o[p.type]=+p.value);const h=o.hour%12,m=o.minute,s=o.second,ha=h*30+m*.5,ma=m*6+s*.1,z=x=>(x<10?"0":"")+x;r("ch",ha);r("ch2",ha);r("cm",ma);r("cm2",ma);r("cs",s*6);
const a=document.getElementById("cdate"),b=document.getElementById("ctime");if(a)a.textContent=D.format(n);if(b)b.textContent=z(o.hour)+":"+z(m)+":"+z(s);const q=nx(o,Wk.format(n));const c=document.getElementById("nextClass"),i=document.getElementById("nextIn");if(c&&q){c.textContent=q[0];i.textContent="("+q[1]+")"}}
u();setInterval(u,1000)})();
