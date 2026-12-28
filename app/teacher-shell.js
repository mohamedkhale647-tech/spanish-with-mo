// swm-shell-v2-20261228: menu izquierdo identico en todo el panel,
// iconos Lucide/Heroicons SVG, busqueda global con resultados,
// noche a la derecha en la cabecera. Sin observers ni bucles.
(function(){
var I={
'/':'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
'/app/profesor/':'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
'/app/alumnos/':'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16 5.5a3.5 3.5 0 0 1 0 5.6M17.5 15.3c2 .7 3.4 2.3 4 4.7"/>',
'/app/rendimiento/':'<path d="M3 20h18M6 16l4-6 4 3 5-8"/>',
'/app/tareas/':'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 11h6M9 15h4"/>',
'/app/calendario/':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
'/sesiones/':'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
'/recursos/':'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
'/comunidad/':'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
'/app/acceso/':'<circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5L20 3M16 7l3 3"/>',
'/app/herramientas/':'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z"/>'};
var PAGES=[['/','Inicio','Pagina principal'],['/app/profesor/','Panel del profesor','Resumen y datos reales'],
['/app/alumnos/','Gestion de alumnos','Alumnos, solicitudes, roles y grupos'],
['/app/rendimiento/','Rendimiento y notas','Notas y errores por alumno'],
['/app/tareas/','Tareas y entregas','Publicar y corregir tareas'],
['/app/calendario/','Calendario y clases','Programar y asignar clases'],
['/sesiones/','Sesiones','Sesiones B1.1'],['/recursos/','Recursos','Material y busqueda'],
['/comunidad/','Comunidad','Chat y salas de conversacion'],
['/app/acceso/','Acceso y Zoom','Enlaces de clase'],['/app/herramientas/','Configuracion','Herramientas del profesor']];
var nav=document.querySelector('.side .nav');
if(nav){nav.innerHTML=PAGES.map(function(x){var on=location.pathname===x[0];
return '<a href="'+x[0]+'"'+(on?' class="on" aria-current="page"':'')+'><svg class="swm-icon" viewBox="0 0 24 24" aria-hidden="true">'+I[x[0]]+'</svg><span>'+x[1]+'</span></a>'}).join('')}
// Busqueda global: escribe "tareas" y entra directo al resultado.
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function attach(input){
 if(!input||input.dataset.gsearch)return;input.dataset.gsearch='1';
 var wrap=input.closest('.search,.swm-gsearch')||input.parentNode;
 wrap.classList.add('swm-gsearch');
 var box=document.createElement('div');box.className='swm-gresults';box.setAttribute('role','listbox');input.setAttribute('aria-expanded','false');input.setAttribute('aria-haspopup','listbox');
 wrap.appendChild(box);
 input.addEventListener('input',function(){
  var q=norm(input.value.trim());
  if(q.length<2){box.className='swm-gresults';box.innerHTML='';input.setAttribute('aria-expanded','false');return}
  var hits=PAGES.filter(function(p){return norm(p[1]+' '+p[2]).includes(q)}).slice(0,6);
  box.innerHTML=(hits.map(function(p){
   return '<a href="'+p[0]+'" role="option"><svg class="swm-icon" viewBox="0 0 24 24" aria-hidden="true">'+I[p[0]]+'</svg><span>'+p[1]+'<small>'+p[2]+'</small></span></a>'}).join('')
   ||'<div class="none">Sin paginas para «'+esc(input.value.trim())+'»</div>')
   +'<a href="/app/alumnos/?q='+encodeURIComponent(input.value.trim())+'" role="option"><svg class="swm-icon" viewBox="0 0 24 24" aria-hidden="true">'+I['/app/alumnos/']+'</svg><span>Buscar alumno «'+esc(input.value.trim())+'»<small>Gestion de alumnos</small></span></a>';
  box.className='swm-gresults open';input.setAttribute('aria-expanded','true');});
 input.addEventListener('keydown',function(e){
  if(e.key==='Enter'){var a=box.querySelector('a');if(a){e.preventDefault();location.href=a.href}}
  if(e.key==='Escape'){box.className='swm-gresults';input.setAttribute('aria-expanded','false')}if(e.key==='ArrowDown'||e.key==='ArrowUp'){var links=[].slice.call(box.querySelectorAll('a'));if(!links.length)return;e.preventDefault();var i=links.findIndex(function(a){return a.getAttribute('aria-selected')==='true'});i=e.key==='ArrowDown'?Math.min(links.length-1,i+1):Math.max(0,i-1);links.forEach(function(a,j){a.setAttribute('aria-selected',j===i?'true':'false')});links[i].focus()}});
 document.addEventListener('click',function(e){if(!wrap.contains(e.target))box.className='swm-gresults'});}
document.querySelectorAll('[data-global-search]').forEach(attach);
var top=document.querySelector('.top');
if(top&&!top.querySelector('[data-global-search],#q')){
 var s=document.createElement('div');s.className='swm-gsearch';
 s.innerHTML='<svg class="swm-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><input data-global-search type="text" inputmode="search" autocomplete="off" placeholder="Buscar: tareas, alumnos, calendario..." aria-label="Buscar en el panel">';
 var burger=document.getElementById('burger');
 if(burger&&burger.parentNode===top)burger.after(s);else top.prepend(s);
 attach(s.querySelector('input'));}
var q=document.getElementById('q');if(q)attach(q);
// Salir real, una sola vez por boton.
var cfg={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": "spanish-with-mo.firebaseapp.com", "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
async function salir(){try{
 var a=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
 var b=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
 var app=a.getApps().length?a.getApp():a.initializeApp(cfg);
 await b.signOut(b.getAuth(app));}catch(e){}
 try{localStorage.removeItem('swm_alumnos_group')}catch(e){}
 location.href='/';}
document.querySelectorAll('.logout-btn,.logout-top,.side .logout,#logoutBtn,#logout').forEach(function(b){
 if(!b.dataset.shellLogout){b.dataset.shellLogout='1';b.addEventListener('click',salir)}});
// Menu movil: velo + Escape, sin observers.
var shell=document.getElementById('shell');
if(shell&&!document.querySelector('.swm-scrim')){
 var scrim=document.createElement('button');scrim.type='button';scrim.className='swm-scrim';
 scrim.setAttribute('aria-label','Cerrar menu');document.body.appendChild(scrim);
 function sync(){var open=shell.classList.contains('open');
  document.body.classList.toggle('swm-menu-open',open);
  var b=document.getElementById('burger');if(b)b.setAttribute('aria-expanded',open?'true':'false')}
 scrim.addEventListener('click',function(){shell.classList.remove('open');sync()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'){shell.classList.remove('open');sync()}});
 shell.querySelectorAll('.nav a').forEach(function(a){a.addEventListener('click',function(){shell.classList.remove('open');sync()})});
 var burger2=document.getElementById('burger');
 if(burger2)burger2.addEventListener('click',function(){setTimeout(sync,0)});}
})();
