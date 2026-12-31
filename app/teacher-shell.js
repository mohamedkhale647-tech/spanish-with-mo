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
/* swm-teacher-search-visible-20261229: buscar «tareas» (o pagos,
   asistencia, tests, solicitudes) entra directo; sin resultados de
   pagina se busca al alumno, nunca al reves ni con ruido. */
var PAGES=[['/','Inicio','Página principal','inicio principal portada'],
['/app/profesor/','Panel del profesor','Resumen y datos reales','panel resumen inicio datos'],
['/app/alumnos/','Gestión de alumnos','Alumnos, solicitudes, roles y grupos','alumnos estudiantes solicitudes roles grupos niveles pagos cuotas tests nivel examen'],
['/app/rendimiento/','Rendimiento y notas','Notas y errores por alumno','rendimiento notas errores progreso'],
['/app/tareas/','Tareas y entregas','Publicar y corregir tareas','tareas entregas corregir publicar deberes'],
['/app/calendario/','Sesiones y calendario','Sesiones en vivo: programar, iniciar, aplazar','sesiones calendario clases programar horario zoom en vivo'],
['/sesiones/','Contenido B1.1','Las 8 sesiones publicadas','contenido sesiones sesion b1.1 leccion material'],
['/recursos/?preview=alumno','Recursos','Material y busqueda','recursos material biblioteca busqueda'],
['/comunidad/?preview=alumno','Comunidad','Comunidad del grupo · envío desactivado','conversacion grupo comunidad mensajes'],
['/app/acceso/','Acceso y Zoom','Enlaces de clase','acceso zoom enlaces invitacion'],
['/app/herramientas/','Herramientas','Asistencia y clase en vivo','configuracion herramientas asistencia pasar lista call center ajustes']];
var SEARCH_EXTRA=[
['/app/alumnos/?tab=solicitudes','Solicitudes','Pedidos de acceso pendientes','solicitudes pedidos acceso pendientes aprobar'],
['/app/alumnos/?tab=roles','Roles','Profesor, asistente y permisos','roles permisos asistente equipo'],
['/app/herramientas/','Asistencia','Pasar lista de la clase','asistencia pasar lista ausencias presentes'],
['/app/alumnos/?tab=alumnos','Pagos y cuotas','En la ficha de cada alumno','pagos cuotas precio abonos'],
['/app/alumnos/?tab=solicitudes','Tests de nivel','Resultados nuevos por revisar','tests test nivel examen resultados'],
['/expresiones/','Expresiones','Expresiones de la vida diaria','expresiones frases vocabulario'],
['/es/videos/','Vídeos','Entrevistas y conversaciones reales','videos video entrevistas clips'],
['/es/test-nivel.html','Test de nivel','Comprueba tu nivel','test nivel examen prueba'],
['/app/alumnos/?tab=niveles','Niveles','Escuela por nivel · alumnos y grupos por nivel','niveles nivel escuela unidades'],
['/app/alumnos/?tab=alumnos','Grupos','Grupos y alumnos por grupo','grupos grupo clases alumnos'],
['/app/calendario/?avisos=1','Avisos','Solicitudes y avisos del profesor','avisos notificaciones campana']];
var nav=document.querySelector('.side .nav');
/* d30-teacher: aria-current y .on son un solo estado; exacto gana y si no,
   el prefijo mas largo (subrutas), nunca dos marcados a la vez. */
var activePath='';PAGES.forEach(function(x){if(location.pathname===x[0])activePath=x[0];
 else if(x[0]!=='/'&&location.pathname.indexOf(x[0])===0&&x[0].length>activePath.length&&activePath!==location.pathname)activePath=x[0]});
/* D61: ONE nav owner = static HTML in each route (works without JS).
   This script only enhances: adds icons, normalises the single active
   state. It never rewrites labels/hrefs (the D60 precedence bug class). */
if(nav){nav.setAttribute('aria-label','Secciones del panel');
nav.querySelectorAll('a[href]').forEach(function(a){
 var href=a.getAttribute('href'),on=href===activePath;
 a.classList.toggle('on',on);
 if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 if(!a.querySelector('svg')){var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','swm-icon');svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML=I[href.split('?')[0]]||I['/app/profesor/'];
  a.insertBefore(svg,a.firstChild)}})}
/* D61: identity from the auth contract (/api/me via teacher guard),
   never hardcoded name/level. Placeholder until confirmed. */
function paintIdentity(id){
 if(!id||!id.name)return;
 document.querySelectorAll('[data-swm-user]').forEach(function(u){
  var b=u.querySelector('b'),sm=u.querySelector('small'),av=u.querySelector('.ava');
  if(b)b.textContent=id.name;
  if(sm)sm.textContent=id.role==='assistant'?'Asistente':id.role==='owner'?'Propietario · Profesor':'Profesor';
  if(av)av.textContent=id.name.trim().charAt(0).toUpperCase()||'·'})}
paintIdentity(window.SWMTeacherIdentity);
document.addEventListener('swm-role',function(e){
 paintIdentity((e.detail&&e.detail.identity)||window.SWMTeacherIdentity)});
/* d30-teacher: una sola identidad de marca y una sola ruta (breadcrumb)
   en las 7 paginas; el grupo dinamico (#crumbGroup) se conserva. */
document.querySelectorAll('.side .brand span span,.side .brand-t div:last-child').forEach(function(el){
 if(/Command Center|Power BI/.test(el.textContent))el.textContent='Panel del profesor'});
(function(){var cur=PAGES.filter(function(x){return x[0]===activePath})[0];
 var label=cur?cur[1]:document.title.replace(/^Spanish with Mo · /,'');
 var crumb=document.querySelector('.crumb');
 if(!crumb){var h1=document.querySelector('.content h1');if(!h1)return;
  crumb=document.createElement('nav');crumb.className='crumb';h1.parentNode.insertBefore(crumb,h1)}
 var group=document.getElementById('crumbGroup');
 crumb.setAttribute('aria-label','Ruta');crumb.classList.add('swm-breadcrumb');
 crumb.innerHTML=(activePath==='/app/profesor/'
  ?'<span aria-current="page">Panel del profesor</span>'
  :'<a href="/app/profesor/">Panel del profesor</a><span aria-hidden="true">›</span><span aria-current="page">'+label+'</span>');
 if(group){var sep=document.createElement('span');sep.setAttribute('aria-hidden','true');sep.textContent='›';
  crumb.appendChild(sep);crumb.appendChild(group)}})();
/* d30-teacher: busqueda local y global son dos cosas distintas.
   #q filtra ESTA pagina (su handler vive en cada pagina) y jamas se
   secuestra como global; la global vive en la cabecera con su etiqueta. */
(function(){var q=document.getElementById('q');if(!q)return;
 q.dataset.localSearch='1';
 var lbl=q.getAttribute('aria-label')||'';
 if(lbl&&lbl.indexOf('esta página')<0)q.setAttribute('aria-label','Buscar en esta página: '+lbl.replace(/^Buscar\s+/i,''));
 var ph=q.getAttribute('placeholder')||'';
 if(ph&&ph.indexOf('esta página')<0)q.setAttribute('placeholder','En esta página: '+ph.replace(/^Buscar\s+/i,''));
 var wrap=q.closest('.search');if(wrap){wrap.classList.add('swm-local-search');
  var content=document.querySelector('.content');
  if(content&&wrap.closest('.top')){var bar=document.createElement('div');bar.className='swm-context-search';
   bar.setAttribute('role','search');bar.setAttribute('aria-label','Buscar en esta página');
   var label=document.createElement('span');label.textContent='En esta página';bar.appendChild(label);bar.appendChild(wrap);
   var anchor=content.querySelector('.head')||content.querySelector('h1')||content.querySelector('.crumb');if(anchor&&content.contains(anchor))anchor.after(bar);else content.prepend(bar)}}})();
// Busqueda global: escribe "tareas" y entra directo al resultado.
function norm(s){return String(s==null?'':s).toLowerCase().replace(/ñ/g,'\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u0001/g,'ñ')}
function stemT(t){return t.length>4?t.replace(/(es|s)$/,''):t}
function tokensT(s){return norm(s).split(/[^a-z0-9ñ.]+/).filter(Boolean)}
function scoreT(page,qt){
 var title=tokensT(page[1]),desc=tokensT(page[2]),keys=tokensT(page[3]||''),total=0;
 for(var i=0;i<qt.length;i++){var q=stemT(qt[i]),best=0;
  title.forEach(function(t){var st=stemT(t);if(st===q)best=Math.max(best,10);else if(st.indexOf(q)===0&&q.length>=3)best=Math.max(best,7)});
  keys.forEach(function(t){var st=stemT(t);if(st===q)best=Math.max(best,6);else if(st.indexOf(q)===0&&q.length>=3)best=Math.max(best,4)});
  desc.forEach(function(t){var st=stemT(t);if(st===q)best=Math.max(best,3);else if(st.indexOf(q)===0&&q.length>=3)best=Math.max(best,2)});
  if(!best)return 0;total+=best}
 return total}
function hitsFor(raw){
 var qt=tokensT(String(raw||'').slice(0,80));if(!qt.length)return[];
 var seen={},out=[];
 PAGES.concat(SEARCH_EXTRA).forEach(function(pg,idx){
  var sc=scoreT(pg,qt);if(!sc)return;
  var key=pg[0]+'|'+pg[1];if(seen[key])return;seen[key]=1;
  out.push({p:pg,sc:sc,idx:idx})});
 out.sort(function(a,b){return b.sc-a.sc||a.idx-b.idx});
 return out.slice(0,6).map(function(x){return x.p})}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var gseq=0;
function attach(input){
 if(!input||input.dataset.gsearch)return;input.dataset.gsearch='1';
 input.setAttribute('maxlength','80');input.setAttribute('enterkeyhint','search');
 input.setAttribute('autocomplete','off');input.setAttribute('spellcheck','false');
 var wrap=input.closest('.search,.swm-gsearch')||input.parentNode;
 wrap.classList.add('swm-gsearch');
 var uid='swm-gresults-'+(++gseq);
 var box=document.createElement('div');box.className='swm-gresults';box.id=uid;box.setAttribute('role','listbox');box.setAttribute('aria-label','Resultados de búsqueda');
 var live=document.createElement('span');live.className='swm-gsearch-live';live.setAttribute('role','status');live.setAttribute('aria-live','polite');
 input.setAttribute('role','combobox');input.setAttribute('aria-expanded','false');input.setAttribute('aria-haspopup','listbox');
 input.setAttribute('aria-controls',uid);input.setAttribute('aria-autocomplete','list');
 wrap.appendChild(box);wrap.appendChild(live);
 var sel=-1;
 function links(){return [].slice.call(box.querySelectorAll('a[role="option"]'))}
 function close(){box.className='swm-gresults';input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');sel=-1}
 function select(i){var ls=links();if(!ls.length){sel=-1;input.removeAttribute('aria-activedescendant');return}
  sel=Math.max(0,Math.min(ls.length-1,i));
  ls.forEach(function(a,j){a.setAttribute('aria-selected',j===sel?'true':'false')});
  input.setAttribute('aria-activedescendant',ls[sel].id);
  if(ls[sel].scrollIntoView)ls[sel].scrollIntoView({block:'nearest'});}
 function render(){
  var raw=input.value.trim().slice(0,80),q=norm(raw);
  if(q.length<2){close();
   box.innerHTML=q.length?'<div class="none">Escribe al menos 2 letras</div>':'';
   if(q.length){box.className='swm-gresults open';input.setAttribute('aria-expanded','true')}
   live.textContent=q.length?'Escribe al menos 2 letras.':'';return}
  var hits=hitsFor(raw);
  var all=hits.length?hits:[['/app/alumnos/?q='+encodeURIComponent(raw),'Buscar alumno \u00ab'+esc(raw)+'\u00bb','Gestión de alumnos']];
  box.innerHTML=(hits.length?all.map(function(p,i){
   return '<a id="'+uid+'-'+i+'" href="'+p[0]+'" role="option" aria-selected="false" tabindex="-1"><svg class="swm-icon" viewBox="0 0 24 24" aria-hidden="true">'+(I[p[0].split('?')[0]]||I['/app/alumnos/'])+'</svg><span>'+p[1]+'<small>'+p[2]+'</small></span></a>'}).join('')
   :'<div class="none">Sin páginas para \u00ab'+esc(raw)+'\u00bb</div>'
    +'<a id="'+uid+'-0" href="'+all[0][0]+'" role="option" aria-selected="false" tabindex="-1"><svg class="swm-icon" viewBox="0 0 24 24" aria-hidden="true">'+I['/app/alumnos/']+'</svg><span>'+all[0][1]+'<small>'+all[0][2]+'</small></span></a>');
  box.className='swm-gresults open';input.setAttribute('aria-expanded','true');sel=-1;input.removeAttribute('aria-activedescendant');
  live.textContent=links().length+(links().length===1?' resultado':' resultados')+'. Usa las flechas y Enter.';
  links().forEach(function(a,i){a.addEventListener('mouseenter',function(){select(i)})});}
 input.addEventListener('input',render);
 input.addEventListener('focus',function(){if(norm(input.value.trim()).length>=2&&!box.classList.contains('open'))render()});
 input.addEventListener('keydown',function(e){
  var ls=links(),open=box.classList.contains('open');
  if(e.key==='Enter'){e.preventDefault();
   if(open&&ls.length){location.href=ls[sel>=0?sel:0].href;return}
   render();ls=links();
   if(ls.length&&norm(input.value.trim()).length>=2)location.href=ls[0].href;return}
  if(e.key==='Escape'&&open){e.preventDefault();close();return}
  if(e.key==='Tab'&&open){close();return}
  if((e.key==='ArrowDown'||e.key==='ArrowUp')&&ls.length){e.preventDefault();if(!open){render();ls=links()}select(sel<0?(e.key==='ArrowDown'?0:ls.length-1):sel+(e.key==='ArrowDown'?1:-1));return}
  if(open&&(e.key==='Home'||e.key==='End')&&ls.length){e.preventDefault();select(e.key==='Home'?0:ls.length-1)}});
 document.addEventListener('click',function(e){if(!wrap.contains(e.target))close()});}
document.querySelectorAll('[data-global-search]').forEach(attach);
/* D66: mobile top bar carries identity + current section (the sidebar
   brand is off-canvas on phones, leaving a bare stretched burger). */
(function(){var top=document.querySelector('.top');if(!top||top.querySelector('.swm-top-brand'))return;
 var cur=PAGES.filter(function(x){return x[0]===activePath})[0];
 var a=document.createElement('a');a.className='swm-top-brand';a.href='/app/profesor/';
 a.setAttribute('aria-label','Spanish with Mo · Panel del profesor');
 a.innerHTML='<img src="/assets/logo-mo.png" alt="" width="38" height="38"><span>'+(cur?cur[1]:'Panel del profesor')+'</span>';
 var burger=top.querySelector('#burger');
 if(burger&&burger.nextSibling)top.insertBefore(a,burger.nextSibling);else top.prepend(a)})();
/* D36 assistant IA: no Acceso/Zoom settings, no Pagos/Roles/Solicitudes search (server already blocks) */
function assistantFilter(){if(document.documentElement.dataset.swmRole!=="assistant"&&window.SWMRole!=="assistant")return;
 document.querySelectorAll('a[href="/app/acceso/"],a[href="/app/herramientas/"]').forEach(function(a){a.remove()});
 for(var i=SEARCH_EXTRA.length-1;i>=0;i--){if(/Pagos|Roles|Solicitudes|Asistencia/.test(SEARCH_EXTRA[i][1]))SEARCH_EXTRA.splice(i,1)}
 for(var j=PAGES.length-1;j>=0;j--){if(PAGES[j][0]==="/app/acceso/"||PAGES[j][0]==="/app/herramientas/")PAGES.splice(j,1)} PAGES.forEach(function(p){if(p[0]==="/app/alumnos/"){p[2]="Alumnos de tus grupos";p[3]="alumnos estudiantes grupos"}})}
document.addEventListener("swm-role",assistantFilter);assistantFilter();setTimeout(assistantFilter,600);setTimeout(assistantFilter,2000);
var top=document.querySelector('.top');
if(top&&!top.querySelector('[data-global-search]')){
 var s=document.createElement('div');s.className='swm-gsearch';
 s.innerHTML='<svg class="swm-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><input data-global-search type="text" inputmode="search" autocomplete="off" placeholder="En todo el panel: tareas, alumnos…" aria-label="Buscar en todo el panel">';
 var burger=document.getElementById('burger');
 if(burger&&burger.parentNode===top)burger.after(s);else top.prepend(s);
 attach(s.querySelector('input'));}
/* #q local: nunca attach() global (d30-teacher) */
/* d30-teacher: UN solo Modo noche/dia: el de la cabecera
   (#swm-theme-btn de swm-theme.js). #nightBtn de alumnos/calendario era
   un segundo boton con otra clave localStorage: se retira. */
function dedupTheme(){var main=document.getElementById('swm-theme-btn');
 var extra=document.getElementById('nightBtn');
 if(main&&extra)extra.remove();
 if(main){main.setAttribute('aria-label',document.documentElement.getAttribute('data-swm-theme')==='dark'?'Modo día':'Modo noche')}}
dedupTheme();setTimeout(dedupTheme,0);setTimeout(dedupTheme,350);
// Salir real, una sola vez por boton.
// swm-teacher-salir-visible-20261229: cerrar sesion no se da por hecho.
// Si Firebase falla, el profesor sigue dentro y puede reintentar; si la
// cookie de acceso no confirma el cierre, se dice parcial (telefono compartido).
var cfg={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": "spanish-with-mo.firebaseapp.com", "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
/* d30-teacher: UN solo Salir, en el pie del menu lateral, en las 7
   paginas. Los duplicados (cabecera) hacen lo mismo: se retiran; si una
   pagina no tenia ninguno, se crea aqui y no en cada pagina. */
(function(){var all=[].slice.call(document.querySelectorAll('.logout-btn,.logout-top,.side .logout,#logoutBtn,#logout'));
 var side=document.querySelector('.side');
 var keep=all.filter(function(b){return side&&side.contains(b)})[0]||all[0]||null;
 all.forEach(function(b){if(b!==keep)b.remove()});
 if(!keep){keep=document.createElement('button');keep.type='button'}
 keep.className='logout-btn';keep.type='button';
 keep.removeAttribute('id');keep.setAttribute('aria-label','Salir · Cerrar sesión');
 keep.textContent='Salir · Cerrar sesión';
 if(side){var foot=side.querySelector('.side-foot,.foot');
  if(!foot){foot=document.createElement('div');foot.className='side-foot';side.appendChild(foot)}
  foot.appendChild(keep)}
 else if(top)top.appendChild(keep)})();
var logoutBtns=[].slice.call(document.querySelectorAll('.logout-btn'));
var closing=false;
function logoutAlert(html,partial){
 var old=document.getElementById('swm-teacher-logout-alert');if(old)old.remove();
 if(!document.getElementById('swm-teacher-logout-style')){
  var st=document.createElement('style');st.id='swm-teacher-logout-style';
  st.textContent='.swm-teacher-logout-alert{position:fixed;z-index:120;inset-inline:16px;bottom:calc(16px + env(safe-area-inset-bottom));max-width:620px;margin-inline:auto;background:#FAF8F3;color:#0F2744;border:1px solid #C99A2E;border-inline-start:6px solid #C99A2E;border-radius:18px;padding:18px 20px;box-shadow:0 18px 44px rgba(15,39,68,.28);font:600 16px/1.55 Archivo,system-ui,sans-serif}'
  +'.swm-teacher-logout-alert b{display:block;font-family:Newsreader,Georgia,serif;font-size:22px;margin-bottom:4px}'
  +'.swm-teacher-logout-alert a{display:inline-flex;align-items:center;min-height:48px;margin-top:10px;padding:10px 18px;border-radius:12px;background:#0F2744;color:#fff;text-decoration:none;font-weight:800}'
  +'.swm-teacher-logout-alert a:focus-visible{outline:3px solid #C99A2E;outline-offset:2px}'
  +'html[data-swm-theme="dark"] .swm-teacher-logout-alert{background:#000;color:#fff;border-color:#C99A2E}'
  +'html[data-swm-theme="dark"] .swm-teacher-logout-alert a{background:#C99A2E;color:#0F2744}'
  +'@media(max-width:640px){.swm-teacher-logout-alert{inset-inline:12px;padding:16px}.swm-teacher-logout-alert a{width:100%;justify-content:center;box-sizing:border-box}}'
  +'@media(prefers-reduced-motion:reduce){.swm-teacher-logout-alert{transition:none}}'
  +'@media print{.swm-teacher-logout-alert{display:none!important}}';
  document.head.appendChild(st);}
 var box=document.createElement('div');box.id='swm-teacher-logout-alert';
 box.className='swm-teacher-logout-alert';box.setAttribute('role','alert');box.tabIndex=-1;
 box.innerHTML=html+(partial?'<br><a href="/">Ir al inicio</a>':'');
 document.body.appendChild(box);box.focus();}
function setLogoutBusy(busy){
 logoutBtns.forEach(function(b){
  if(busy){if(!b.dataset.logoutHtml)b.dataset.logoutHtml=b.innerHTML;
   if(!b.dataset.logoutLabel)b.dataset.logoutLabel=b.getAttribute('aria-label')||'';
   b.disabled=true;b.setAttribute('aria-busy','true');b.setAttribute('aria-label','Cerrando sesión…');
   if(b.textContent.trim())b.textContent='Cerrando sesión…';}
  else{b.disabled=false;b.removeAttribute('aria-busy');
   if(b.dataset.logoutHtml)b.innerHTML=b.dataset.logoutHtml;
   if(b.dataset.logoutLabel)b.setAttribute('aria-label',b.dataset.logoutLabel);
   else b.removeAttribute('aria-label');}});}
async function borrarCookieAcceso(){
 /* swm-authmode-timeout-visible-20261229: sin plazo, «Cerrando sesión…» podía colgar para siempre */
 for(var i=0;i<2;i++){var ctl=('AbortController' in window)?new AbortController():null;
  var timer=ctl?setTimeout(function(){ctl.abort()},8000):null;
  try{var r=await fetch('/api/access-cookie',{method:'DELETE',signal:ctl?ctl.signal:undefined});
   if(r&&r.ok)return true;}catch(e){}finally{if(timer)clearTimeout(timer)}}
 return false;}
async function cerrarFirebase(){
 var a=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
 var b=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
 var app=a.getApps().length?a.getApp():a.initializeApp(cfg);
 await b.signOut(b.getAuth(app));}
async function salir(){
 if(closing)return;closing=true;setLogoutBusy(true);
 var old=document.getElementById('swm-teacher-logout-alert');if(old)old.remove();
 /* swm-salir-timeout-visible-20261229: importar/cerrar sin plazo dejaba
    «Cerrando sesión…» para siempre; un timeout no prueba que siga dentro. */
 var timer=null;
 try{
  await Promise.race([cerrarFirebase(),new Promise(function(_,rej){
   timer=setTimeout(function(){var e=new Error('timeout');e.swmTimeout=true;rej(e)},15000)})]);
 }catch(e){
  closing=false;setLogoutBusy(false);
  if(e&&e.swmTimeout)logoutAlert('<b>No se confirmó el cierre.</b>Puede haberse cerrado o seguir abierta tu cuenta de profesor. Revisa tu conexión y pulsa Salir otra vez; en un teléfono compartido no lo entregues hasta confirmar el cierre.',true);
  else logoutAlert('<b>No se pudo cerrar sesión.</b>Sigues dentro de tu cuenta de profesor. Revisa tu conexión y pulsa Salir otra vez.');
  return;}finally{if(timer)clearTimeout(timer)}
 try{localStorage.removeItem('swm_session');localStorage.removeItem('swm_alumnos_group')}catch(e){}
 var cookieOk=await borrarCookieAcceso();
 if(!cookieOk){
  closing=false;setLogoutBusy(false);
  logoutAlert('<b>Cierre parcial.</b>Tu sesión se cerró, pero el sitio no confirmó el cierre completo del acceso. En un teléfono compartido, pulsa Salir otra vez antes de entregarlo.',true);
  return;}
 location.href='/';}
logoutBtns.forEach(function(b){
 if(!b.dataset.shellLogout){b.dataset.shellLogout='1';b.addEventListener('click',salir)}});
// Menu movil: velo + Escape + inert + foco, una sola vez (d30-teacher).
var shell=document.getElementById('shell');
if(shell){
 var scrim=document.querySelector('.swm-scrim');
 if(!scrim){scrim=document.createElement('button');scrim.type='button';scrim.className='swm-scrim';
  scrim.setAttribute('aria-label','Cerrar menú');document.body.appendChild(scrim)}
 burger=document.getElementById('burger');
 var sideEl=shell.querySelector('.side');
 if(burger&&sideEl){if(!sideEl.id)sideEl.id='menu-profesor';
  burger.setAttribute('aria-controls',sideEl.id)}
 function sync(){var open=shell.classList.contains('open')&&window.innerWidth<=900;
  document.body.classList.toggle('swm-menu-open',open);
  document.body.style.overflow=open?'hidden':'';
  if(burger){burger.setAttribute('aria-expanded',open?'true':'false');
   burger.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú')}
  var main=shell.querySelector('.main');
  if(main){if(open)main.setAttribute('inert','');else main.removeAttribute('inert')}}
 function closeMenu(refocus){shell.classList.remove('open');sync();
  if(refocus&&burger)burger.focus()}
 scrim.addEventListener('click',function(){closeMenu(true)});
 document.addEventListener('keydown',function(e){
  /* Los handlers de pagina pueden cerrar antes: sincronizar siempre
     para que inert/aria no queden colgados tras Escape. */
  if(e.key==='Escape'){if(shell.classList.contains('open'))closeMenu(true);else sync();return}
  if(!shell.classList.contains('open'))return;
  if(e.key==='Tab'&&window.innerWidth<=900&&sideEl){
   var f=[].slice.call(sideEl.querySelectorAll('a[href],button:not([disabled])'))
    .filter(function(el){return el.offsetParent!==null});
   if(!f.length)return;
   var first=f[0],last=f[f.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
 shell.querySelectorAll('.nav a').forEach(function(a){a.addEventListener('click',function(){closeMenu(false)})});
 /* Si el modulo de la pagina no cargo (red/Firebase), el burger no
    puede quedar muerto: el shell pone el toggle solo si no hay handler. */
 if(burger&&!burger.onclick)burger.onclick=function(){shell.classList.toggle('open')};
 if(burger)burger.addEventListener('click',function(){setTimeout(function(){sync();
  if(shell.classList.contains('open')&&window.innerWidth<=900&&sideEl){
   var cur=sideEl.querySelector('.nav a.on')||sideEl.querySelector('.nav a');
   if(cur)cur.focus()}},0)});
 window.addEventListener('resize',function(){if(window.innerWidth>900)closeMenu(false);else sync()});
 sync()}
})();
