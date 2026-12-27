(function(){var KEY='swm_theme';function saved(){try{return localStorage.getItem(KEY)}catch(e){return null}}function apply(t){document.documentElement.setAttribute('data-swm-theme',t);var b=document.getElementById('swm-theme-btn');if(b){b.textContent=t==='dark'?'☀ Modo día':'☾ Modo noche';b.setAttribute('aria-pressed',t==='dark'?'true':'false');b.title=t==='dark'?'Cambiar a modo día':'Cambiar a modo noche'}}var initial=saved()==='dark'?'dark':'light';apply(initial);function insert(){if(document.getElementById('swm-theme-btn')||!document.body)return;var b=document.createElement('button');b.id='swm-theme-btn';b.type='button';b.className='swm-theme-btn';b.onclick=function(){var next=document.documentElement.getAttribute('data-swm-theme')==='dark'?'light':'dark';try{localStorage.setItem(KEY,next)}catch(e){}apply(next)};var host=document.querySelector('.top,header,.header,nav,.side .foot,.sidebar .foot');if(host){host.appendChild(b)}else{b.classList.add('swm-theme-float');document.body.appendChild(b)}apply(document.documentElement.getAttribute('data-swm-theme')||initial)}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',insert);else insert();new MutationObserver(function(){insert()}).observe(document.documentElement,{childList:true,subtree:true})})();
/* Método completo: solo en sesiones B1.1 (la Sesión 6 modelo no se toca) */
(function(){if(/\/es\/clase\/b11-s(01|02|03|04|05|07|08)-/.test(location.pathname)&&!document.querySelector('script[src*="swm-metodo"]')){var m=document.createElement('script');m.src='/assets/swm-metodo.js?v=20261226-metodos';m.defer=true;document.head.appendChild(m)}})();

/* swm-review-20261226: accesibilidad y rendimiento en todo el sitio */
(function(){function enhance(){if(!document.body||document.getElementById('swm-skip'))return;var main=document.querySelector('main,.main,.content,#app,#root')||document.querySelector('h1');if(main){if(!main.id)main.id='contenido';main.setAttribute('tabindex','-1');var a=document.createElement('a');a.id='swm-skip';a.className='swm-skip';a.href='#'+main.id;a.textContent='Saltar al contenido';document.body.insertBefore(a,document.body.firstChild)}
document.querySelectorAll('img').forEach(function(img,i){img.decoding='async';if(i>0&&!img.hasAttribute('loading'))img.loading='lazy';if(!img.alt)img.alt=''});
document.querySelectorAll('iframe').forEach(function(f){if(!f.hasAttribute('loading'))f.loading='lazy';if(!f.title)f.title='Contenido incrustado'});
document.querySelectorAll('a[target="_blank"]').forEach(function(a){a.rel='noopener noreferrer'});
document.querySelectorAll('.nav a,.sidebar a,.side a').forEach(function(a){try{var u=new URL(a.href,location.href);if(u.pathname===location.pathname)a.setAttribute('aria-current','page')}catch(e){}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance);else enhance()})();
(function(){if(/\/es\/clase\/b11-s(01|02|03|04|05|07|08)-/.test(location.pathname)&&!document.querySelector('script[src*="swm-contenido"]')){var m=document.createElement('script');m.src='/assets/swm-contenido.js?v=20261226-sin-duplicar';m.defer=true;document.head.appendChild(m)}})();

/* swm-header-lang-20261227: idioma ES/EN/AR en todo el sitio (interfaz) + Entrar unico.
   Solo traduce la interfaz (header, botones, titulos principales conocidos);
   el contenido de las sesiones no se toca. */
(function(){
var KEY='swm_lang';
var DICT={
en:{'Niveles':'Levels','Curso B1.1':'B1.1 course','Expresiones':'Expressions','Vídeos':'Videos','Cómo funciona':'How it works','Test de nivel':'Level test','Preguntas':'Questions','Entrar':'Log in','Entrar con mi cuenta':'Log in to my account','Ver el curso B1.1':'See the B1.1 course','Sesiones':'Sessions','Calendario':'Calendar','Mi perfil':'My profile','Mis tareas':'My tasks','Asistencia':'Attendance','Comunidad':'Community','Recursos':'Resources','Historial':'History','Inicio':'Home','Panel del profesor':'Teacher panel','Gestión de Alumnos':'Student management','Rendimiento y Notas':'Performance & grades','Tareas y Entregas':'Tasks & submissions','Calendario y Clases':'Calendar & classes','Contenido Multimedia':'Multimedia content','Acceso y Zoom':'Access & Zoom','Configuración':'Settings','Salir · Cerrar sesión':'Log out','Próximamente':'Coming soon','Publicado':'Published','Solo alumnos':'Students only','Pedir acceso':'Request access','Niveles hasta B1':'Levels up to B1','Sesiones por Zoom':'Zoom sessions','Conversación desde el inicio':'Speaking from day one','Pizarra y comentarios':'Whiteboard & feedback','Modo noche':'Night mode','Modo día':'Day mode','☾ Modo noche':'☾ Night mode','☀ Modo día':'☀ Day mode'},
ar:{'Niveles':'المستويات','Curso B1.1':'كورس B1.1','Expresiones':'التعبيرات','Vídeos':'الفيديوهات','Cómo funciona':'إزاي بيشتغل','Test de nivel':'اختبار المستوى','Preguntas':'الأسئلة','Entrar':'ادخل','Entrar con mi cuenta':'ادخل بحسابي','Ver el curso B1.1':'شوف كورس B1.1','Sesiones':'الجلسات','Calendario':'التقويم','Mi perfil':'ملفي','Mis tareas':'مهامي','Asistencia':'الحضور','Comunidad':'المجتمع','Recursos':'الموارد','Historial':'السجل','Inicio':'الرئيسية','Panel del profesor':'بانل المدرس','Gestión de Alumnos':'إدارة الطلاب','Rendimiento y Notas':'الأداء والدرجات','Tareas y Entregas':'المهام والتسليمات','Calendario y Clases':'التقويم والحصص','Contenido Multimedia':'المحتوى','Acceso y Zoom':'الوصول وZoom','Configuración':'الإعدادات','Salir · Cerrar sesión':'خروج · اقفل الجلسة','Próximamente':'قريبًا','Publicado':'منشور','Solo alumnos':'للطلاب بس','Pedir acceso':'اطلب الوصول','Niveles hasta B1':'المستويات لحد B1','Sesiones por Zoom':'جلسات Zoom','Conversación desde el inicio':'محادثة من أول يوم','Pizarra y comentarios':'سبورة وتعليقات','Modo noche':'الوضع الليلي','Modo día':'الوضع النهاري','☾ Modo noche':'☾ الوضع الليلي','☀ Modo día':'☀ الوضع النهاري'}};
var NAMES={es:'Español',en:'English',ar:'العربية'};
function saved(){try{return localStorage.getItem(KEY)||'es'}catch(e){return 'es'}}
function translate(lang){
 document.documentElement.lang=lang;
 document.documentElement.dir=(lang==='ar')?'rtl':'ltr';
 var map=DICT[lang]||{};
 var rev={};Object.keys(DICT.en).forEach(function(k){rev[DICT.en[k]]=k});Object.keys(DICT.ar).forEach(function(k){rev[DICT.ar[k]]=k});
 var scope=document.querySelectorAll('header,nav,.swm-top,.sidebar,.side,.top,footer,.hero,.hero-card');
 scope.forEach(function(root){
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(function(n){
   var t=n.nodeValue.trim();if(!t)return;
   var es=rev[t]||t;
   var out=(lang==='es')?es:(map[es]||es);
   if(out!==t)n.nodeValue=n.nodeValue.replace(t,out);
  });
 });
 var lbl=document.querySelector('.swm-lang-btn .swm-lang-name');if(lbl)lbl.textContent=NAMES[lang];
 document.querySelectorAll('.swm-lang-menu button').forEach(function(b){b.setAttribute('aria-checked',b.dataset.lang===lang?'true':'false')});
}
function build(){
 if(!document.body||document.querySelector('.swm-lang'))return;
 /* Entrar unico: cualquier Mi panel del header pasa a Entrar -> login por rol */
 document.querySelectorAll('header a, .swm-top a').forEach(function(a){
  if(a.textContent.trim()==='Mi panel'){a.textContent='Entrar';a.href='/login/';a.classList.add('swm-entrar')}
 });
 var host=document.querySelector('header .menu,header nav,.swm-menu,.top,header,.sidebar .foot,.side .foot,nav');
 if(!host)return;
 var wrap=document.createElement('span');wrap.className='swm-lang';
 wrap.innerHTML='<button type="button" class="swm-lang-btn" aria-haspopup="menu" aria-expanded="false" aria-label="Idioma / Language / اللغة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg><span class="swm-lang-name">Español</span><span aria-hidden="true">▾</span></button><span class="swm-lang-menu" role="menu">'
  +'<button type="button" role="menuitemradio" data-lang="es">Español <span>ES</span></button>'
  +'<button type="button" role="menuitemradio" data-lang="en">English <span>EN</span></button>'
  +'<button type="button" role="menuitemradio" data-lang="ar">العربية <span>AR</span></button></span>';
 var entrar=host.querySelector('.swm-entrar');
 if(entrar&&entrar.parentNode===host)host.insertBefore(wrap,entrar);else host.appendChild(wrap);
 var btn=wrap.querySelector('.swm-lang-btn');
 btn.onclick=function(e){e.stopPropagation();var open=wrap.classList.toggle('open');btn.setAttribute('aria-expanded',open?'true':'false')};
 document.addEventListener('click',function(e){if(!wrap.contains(e.target)){wrap.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
 wrap.querySelectorAll('[data-lang]').forEach(function(b){b.onclick=function(){
  try{localStorage.setItem(KEY,b.dataset.lang)}catch(e){}
  wrap.classList.remove('open');btn.setAttribute('aria-expanded','false');translate(b.dataset.lang);
 }});
 translate(saved());
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
new MutationObserver(function(){build()}).observe(document.documentElement,{childList:true,subtree:true});
})();

/* swm-footer-pro-20261227: pie profesional unico en paginas publicas */
(function(){
var p=location.pathname;
var pub=(p==='/'||p.indexOf('/sesiones/')===0||p.indexOf('/preguntas/')===0||p.indexOf('/contacto/')===0||(p.indexOf('/es/')===0&&p.indexOf('/es/clase/')!==0));
if(!pub)return;
function ico(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
var wa=ico('<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 9.5c.5 2.5 3 5 5.5 5.5l1.5-1.5 3 1.5c-.5 1.5-1.5 2.5-3 2.5C11 17 7 13 6.5 8c0-1.5 1-2.5 2.5-3L10.5 8z"/>');
var fb=ico('<path d="M15 3h3v4h-3c-.6 0-1 .4-1 1v3h4l-.5 4H14v6h-4v-6H7v-4h3V8c0-2.8 2.2-5 5-5z"/>');
var mail=ico('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>');
function build(){
 if(!document.body||document.querySelector('.swm-footer-pro'))return;
 document.querySelectorAll('footer').forEach(function(f){f.remove()});
 var f=document.createElement('footer');f.className='swm-footer-pro';
 f.innerHTML='<div class="swm-foot-grid">'
 +'<div class="swm-foot-brand"><a class="swm-foot-logo" href="/">Spanish with Mo</a>'
 +'<p>Español para estudiantes egipcios y arabófonos. Habla desde la primera sesión, hasta B1.</p>'
 +'<div class="swm-foot-social">'
 +'<a href="https://wa.me/201093486391" target="_blank" rel="noopener" aria-label="WhatsApp de Spanish with Mo">'+wa+'</a>'
 +'<a href="https://www.facebook.com/people/Spanish-with-Mo/61596556103969/" target="_blank" rel="noopener" aria-label="Facebook de Spanish with Mo">'+fb+'</a>'
 +'<a href="mailto:mohamedkhale647@gmail.com" aria-label="Correo de Spanish with Mo">'+mail+'</a></div></div>'
 +'<nav aria-label="Niveles"><h3>Niveles</h3><a href="/sesiones/a1/">A1 · Principiante</a><a href="/sesiones/a2/">A2 · Elemental</a><a href="/sesiones/b1/">B1 · Intermedio</a><a href="/sesiones/b1/b1-1/">Curso B1.1 · 8 sesiones</a></nav>'
 +'<nav aria-label="Aprende"><h3>Aprende</h3><a href="/es/expresiones/">Expresiones</a><a href="/es/videos/">Vídeos</a><a href="/es/test-nivel.html">Test de nivel</a><a href="/preguntas/">Preguntas frecuentes</a></nav>'
 +'<nav aria-label="Cuenta"><h3>Cuenta</h3><a href="/login/">Entrar</a><a href="/register/">Crear cuenta</a><a href="/contacto/">Contacto</a></nav>'
 +'<div class="swm-foot-contact"><h3>Contáctanos</h3>'
 +'<a href="https://wa.me/201093486391" target="_blank" rel="noopener">'+wa+'<span>WhatsApp<br><b>+20 109 348 6391</b></span></a>'
 +'<a href="https://www.facebook.com/people/Spanish-with-Mo/61596556103969/" target="_blank" rel="noopener">'+fb+'<span>Facebook<br><b>Spanish with Mo</b></span></a>'
 +'<a href="mailto:mohamedkhale647@gmail.com">'+mail+'<span>Correo<br><b>mohamedkhale647@gmail.com</b></span></a></div>'
 +'</div><div class="swm-foot-bottom"><span>© 2026 Spanish with Mo</span><span>Niveles hasta B1 · Sesiones por Zoom</span></div>';
 document.body.appendChild(f);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();

/* swm-whatsapp-business-20261227: numero de negocio desde D1 settings.
   Si Mo guarda su WhatsApp Business en el panel, todos los botones publicos
   wa.me del numero anterior pasan al nuevo sin tocar codigo. */
(function(){
function swap(num){
 if(!num)return;
 document.querySelectorAll('a[href*="wa.me/201093486391"]').forEach(function(a){
  a.href=a.href.replace('wa.me/201093486391','wa.me/'+num);
 });
 document.querySelectorAll('.swm-foot-contact b').forEach(function(b){
  if(b.textContent.indexOf('109 348 6391')>=0)b.textContent='+'+num;
 });
}
fetch('/api/settings/contact').then(function(r){return r.json()}).then(function(j){
 var num=String(j.whatsapp_business||'').replace(/\D/g,'');
 if(num){swap(num);new MutationObserver(function(){swap(num)}).observe(document.documentElement,{childList:true,subtree:true})}
}).catch(function(){});
})();

/* swm-activity-20261227: actividad de sesiones B1.1 en vivo (sin tocar contenido) */
(function(){if(/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname)&&!document.querySelector('script[src*="swm-activity"]')){var m=document.createElement('script');m.src='/assets/swm-activity.js?v=20261227-actividad';m.defer=true;document.head.appendChild(m)}})();
