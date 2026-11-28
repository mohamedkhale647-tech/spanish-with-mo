const views = [...document.querySelectorAll('.view')];
const toast = document.getElementById('toast');
let toastTimer;
function showToast(message){ toast.textContent=message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2800); }
function activateView(name){ views.forEach(v=>v.classList.toggle('active',v.id===`view-${name}`)); if(location.hash !== `#${name}`) history.replaceState(null,'',`#${name}`); window.scrollTo({top:0,behavior:'smooth'}); }
function activateStudentPanel(name){ document.querySelectorAll('.student-panel').forEach(p=>p.classList.toggle('active',p.id===name)); document.querySelectorAll('.side-nav a[data-panel]').forEach(a=>a.classList.toggle('active',a.dataset.panel===name)); }
function activateTeacherPanel(name){ document.querySelectorAll('.teacher-panel').forEach(p=>p.classList.toggle('active',p.id===name)); }
document.addEventListener('click',e=>{ const viewTarget=e.target.closest('[data-view]'); if(viewTarget){e.preventDefault();activateView(viewTarget.dataset.view);return;} const panelTarget=e.target.closest('[data-panel]'); if(panelTarget){activateStudentPanel(panelTarget.dataset.panel);return;} const teacherTarget=e.target.closest('[data-teacher-panel]'); if(teacherTarget){activateTeacherPanel(teacherTarget.dataset.teacherPanel);return;} });
const choices=document.querySelectorAll('#choiceList button'); let chosen=null;
choices.forEach(btn=>btn.addEventListener('click',()=>{choices.forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');chosen=btn;}));
document.getElementById('nextActivity')?.addEventListener('click',()=>{if(!chosen){showToast('Choose a response first.');return;} choices.forEach(b=>b.classList.remove('correct','incorrect')); const good=chosen.dataset.correct==='true'; chosen.classList.add(good?'correct':'incorrect'); document.getElementById('activityHint').textContent=good?'Excellent — Mo can see your response in the live feed.':'Try again: choose a reply that keeps the conversation open.'; showToast(good?'Answer checked — great work.':'Not quite — try one more time.');});
document.getElementById('zoomBtn')?.addEventListener('click',()=>showToast('Demo only: this is where the approved Zoom room link will open.'));
document.getElementById('notifyBtn')?.addEventListener('click',()=>showToast('3 demo notifications: session starts at 18:00 · writing task due · Mo left feedback.'));
document.getElementById('mobileNotify')?.addEventListener('click',()=>showToast('3 demo notifications available.'));
document.querySelectorAll('.submit-btn').forEach(btn=>btn.addEventListener('click',()=>{btn.textContent='Demo action';showToast('Demo only: no file or recording was uploaded.');}));
document.getElementById('loginForm')?.addEventListener('submit',e=>{e.preventDefault();activateView('student');showToast('Demo access opened. No credentials were stored.');});
document.getElementById('joinDemo')?.addEventListener('click',()=>showToast('Demo only: academy-code request is not connected to email.'));
const initialView=location.hash.replace('#','');
if(['home','programs','student','teacher','login'].includes(initialView)) activateView(initialView);
window.addEventListener('hashchange',()=>{const next=location.hash.replace('#','');if(['home','programs','student','teacher','login'].includes(next)) activateView(next);});
