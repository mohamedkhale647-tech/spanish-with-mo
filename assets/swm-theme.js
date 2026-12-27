(function(){var KEY='swm_theme';function saved(){try{return localStorage.getItem(KEY)}catch(e){return null}}function apply(t){document.documentElement.setAttribute('data-swm-theme',t);var b=document.getElementById('swm-theme-btn');if(b){b.textContent=t==='dark'?'☀ Modo día':'☾ Modo noche';b.setAttribute('aria-pressed',t==='dark'?'true':'false');b.title=t==='dark'?'Cambiar a modo día':'Cambiar a modo noche'}}var initial=saved()==='dark'?'dark':'light';apply(initial);function insert(){if(document.getElementById('swm-theme-btn')||!document.body)return;var b=document.createElement('button');b.id='swm-theme-btn';b.type='button';b.className='swm-theme-btn';b.onclick=function(){var next=document.documentElement.getAttribute('data-swm-theme')==='dark'?'light':'dark';try{localStorage.setItem(KEY,next)}catch(e){}apply(next)};var host=document.querySelector('header .wrap.nav,header .nav,.top,header,.header,nav,.side .foot,.sidebar .foot');if(host){host.appendChild(b)}else{b.classList.add('swm-theme-float');document.body.appendChild(b)}apply(document.documentElement.getAttribute('data-swm-theme')||initial)}var tries=0;function attempt(){if(document.getElementById('swm-theme-btn'))return;var host=document.body&&document.querySelector('header .wrap.nav,header .nav,.top,header,.header,nav,.side .foot,.sidebar .foot');if(host||tries>=40){insert();return}tries++;setTimeout(attempt,100)}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attempt);else attempt()})();
/* Método completo: solo en sesiones B1.1 (la Sesión 6 modelo no se toca) */

/* swm-review-20261226: accesibilidad y rendimiento en todo el sitio */
(function(){function enhance(){if(!document.body||document.getElementById('swm-skip'))return;var main=document.querySelector('main,.main,.content,#app,#root')||document.querySelector('h1');if(main){if(!main.id)main.id='contenido';main.setAttribute('tabindex','-1');var a=document.createElement('a');a.id='swm-skip';a.className='swm-skip';a.href='#'+main.id;a.textContent='Saltar al contenido';document.body.insertBefore(a,document.body.firstChild)}
document.querySelectorAll('img').forEach(function(img,i){img.decoding='async';if(i>0&&!img.hasAttribute('loading'))img.loading='lazy';if(!img.alt)img.alt=''});
document.querySelectorAll('iframe').forEach(function(f){if(!f.hasAttribute('loading'))f.loading='lazy';if(!f.title)f.title='Contenido incrustado'});
document.querySelectorAll('a[target="_blank"]').forEach(function(a){a.rel='noopener noreferrer'});
document.querySelectorAll('.nav a,.sidebar a,.side a').forEach(function(a){try{var u=new URL(a.href,location.href);if(u.pathname===location.pathname)a.setAttribute('aria-current','page')}catch(e){}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance);else enhance()})();

/* swm-header-lang-20261227: idioma ES/EN/AR en todo el sitio (interfaz) + Entrar unico.
   Solo traduce la interfaz (header, botones, titulos principales conocidos);
   el contenido de las sesiones no se toca. */
(function(){
var KEY='swm_lang';
var DICT={en:{},ar:{}};var dictLoaded=false,dictLoading=false;
function loadDict(cb){if(dictLoaded)return cb&&cb();if(dictLoading)return;dictLoading=true;var sc=document.createElement('script');sc.src='/assets/swm-i18n.js?v=20261227-chat-whatsapp';sc.onload=function(){if(window.SWM_I18N){DICT=window.SWM_I18N;REV=null}dictLoaded=true;cb&&cb()};sc.onerror=function(){dictLoading=false};document.head.appendChild(sc)}
var NAMES={es:'Español',en:'English',ar:'العربية'};
function saved(){try{return localStorage.getItem(KEY)||'es'}catch(e){return 'es'}}
var REV=null;
function revMap(){if(REV)return REV;REV={};['en','ar'].forEach(function(l){Object.keys(DICT[l]||{}).forEach(function(k){if(!(DICT[l][k] in REV))REV[DICT[l][k]]=k})});return REV}
function cleanTech(root){
 (root||document).querySelectorAll('header a,nav a,.sidebar a,.side a,.swm-menu a,footer a,.nav a').forEach(function(a){
  if(/^__[A-Z][A-Z_]*__$/.test(a.textContent.trim()))a.remove();
 });
}
function trText(t,lang){
 var rev=revMap();var es=rev[t]||t;
 if(lang==='es')return es;
 var map=DICT[lang]||{};
 if(map[es])return map[es];
 /* patrones dinamicos */
 var m=es.match(/^Próxima: Sesión (\d+) · (.+) · (\d{2}\/\d{2})$/);
 if(m){var title=map[m[2]]||m[2];return lang==='ar'?('الجلسة الجاية: الجلسة '+m[1]+' · '+title+' · '+m[3]):('Next: Session '+m[1]+' · '+title+' · '+m[3])}
 m=es.match(/^Sesión (\d+)$/);if(m)return lang==='ar'?('الجلسة '+m[1]):('Session '+m[1]);
 m=es.match(/^Sesión (\d+) · (.+)$/);if(m)return (lang==='ar'?'الجلسة ':'Session ')+m[1]+' · '+(map[m[2]]||m[2]);
 if(es.indexOf(' › ')>=0)return es.split(' › ').map(function(p){return trText(p.trim(),lang)}).join(' › ');
 if(es.indexOf(' · ')>=0){var parts=es.split(' · ');if(parts.every(function(p){return map[p.trim()]||rev[p.trim()]||/^[\d/:.\s]+$/.test(p)}))return parts.map(function(p){return trText(p.trim(),lang)}).join(' · ')}
 m=es.match(/^(.+): (.+)$/);if(m&&map[m[1]])return map[m[1]]+': '+(map[m[2]]||m[2]);
 return es;
}
var translating=false,observer=null,pending=false;
function translate(lang){
 if(!document.body)return;
 document.documentElement.lang=lang;document.documentElement.dir=(lang==='ar')?'rtl':'ltr';cleanTech(document);
 if(lang!=='es'&&!dictLoaded){loadDict(function(){translate(lang)});return}
 translating=true;
 if(observer)observer.disconnect();
 try{
 document.documentElement.lang=lang;
 document.documentElement.dir=(lang==='ar')?'rtl':'ltr';
 cleanTech(document);
 var inSession=/\/es\/clase\//.test(location.pathname);
 var roots=inSession?document.querySelectorAll('header,nav,.swm-top,.sidebar,.side,.top,footer'): [document.body];
 document.querySelectorAll('[data-lang-only="ar"],header .ar,nav .ar,.swm-top .ar,footer .ar').forEach(function(el){if(!el.closest('details'))el.hidden=(lang!=='ar')});document.querySelectorAll('details .ar').forEach(function(el){el.hidden=false});
 roots.forEach(function(root){
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
   var p=n.parentElement;if(!p)return NodeFilter.FILTER_REJECT;
   if(p.closest('script,style,textarea,.swm-lang-menu,[data-no-i18n]'))return NodeFilter.FILTER_REJECT;
   return NodeFilter.FILTER_ACCEPT}});
  var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(function(n){
   var t=n.nodeValue.trim();if(!t)return;
   var out=trText(t,lang);
   if(out!==t)n.nodeValue=n.nodeValue.replace(t,out);
  });
  root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(function(el){
   if(el.closest&&el.closest('[data-no-i18n]'))return;
   ['placeholder','title','aria-label'].forEach(function(attr){
    var v=el.getAttribute&&el.getAttribute(attr);if(!v)return;
    var out=trText(v.trim(),lang);if(out!==v.trim())el.setAttribute(attr,out);
   });
  });
 });
 if(document.title){var tp=document.title.split(' · ');document.title=tp.map(function(p){return p==='Spanish with Mo'?p:trText(p.trim(),lang)}).join(' · ')}
 var lbl=document.querySelector('.swm-lang-btn .swm-lang-name');if(lbl)lbl.textContent=NAMES[lang];
 document.querySelectorAll('.swm-lang-menu button').forEach(function(b){b.setAttribute('aria-checked',b.dataset.lang===lang?'true':'false')});
 }finally{translating=false;if(observer&&document.body)observer.observe(document.body,{childList:true,subtree:true,characterData:true})}
}
function watchLang(){
 if(observer||!document.body)return;
 observer=new MutationObserver(function(){
  if(translating||pending)return;pending=true;
  setTimeout(function(){pending=false;translate(saved())},120);
 });
 observer.observe(document.body,{childList:true,subtree:true,characterData:true});
}
function build(){
 if(!document.body||document.querySelector('.swm-lang'))return;
 /* Entrar unico: cualquier Mi panel del header pasa a Entrar -> login por rol */
 document.querySelectorAll('header a, .swm-top a').forEach(function(a){
  if(a.textContent.trim()==='Mi panel'){a.textContent='Entrar';a.href='/login/';a.classList.add('swm-entrar')}
 });
 var entrar0=document.querySelector('header .swm-entrar,header a[href="/login/"]');
 var host=(entrar0&&entrar0.parentNode)||document.querySelector('header .wrap.nav,header .nav,.swm-menu,.top,.sidebar .foot,.side .foot,header,nav');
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
 translate(saved());watchLang();
}
var tries=0;function attempt(){build();if(document.querySelector('.swm-lang')||tries>=40)return;tries++;setTimeout(attempt,100)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attempt);else attempt();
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
 if(num){swap(num);var n=0;var iv=setInterval(function(){swap(num);if(++n>=20)clearInterval(iv)},500)}
}).catch(function(){});
})();

/* swm-activity-20261227: actividad de sesiones B1.1 en vivo (sin tocar contenido) */
(function(){if(/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname)&&!document.querySelector('script[src*="swm-activity"]')){var m=document.createElement('script');m.src='/assets/swm-activity.js?v=20261227-actividad';m.defer=true;document.head.appendChild(m)}})();

/* swm-nav-prefetch-20261227: precarga la pagina del menu al pasar/tocar el enlace */
(function(){var done={};function pre(a){try{var u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname||done[u.pathname])return;done[u.pathname]=1;var l=document.createElement('link');l.rel='prefetch';l.href=u.pathname;document.head.appendChild(l)}catch(e){}}
function on(e){var a=e.target.closest&&e.target.closest('.side a,.sidebar a,.nav a,header a');if(a)pre(a)}
document.addEventListener('pointerover',on,{passive:true});document.addEventListener('touchstart',on,{passive:true})})();

/* swm-gramatica-contexto-20261227: consejo en contexto, solo Sesión 7 */
(function(){if(/\/es\/clase\/b11-s07-te-recomiendo-que\/?$/.test(location.pathname)&&!document.querySelector('script[src*="swm-grammar-context"]')){var s=document.createElement('script');s.src='/assets/swm-grammar-context.js?v=20261227-gramatica-contexto';s.defer=true;document.head.appendChild(s)}})();

/* swm-present-20261227: control de presentación del profesor, solo sesiones B1.1 */
(function(){if(/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname)&&!document.querySelector('script[src*="swm-present"]')){var s=document.createElement('script');s.src='/assets/swm-present.js?v=20261227-present-live';s.defer=true;document.head.appendChild(s)}})();

/* swm-repaso-20261227: descargar actividades y compartirlas con Mo */
(function(){
 if(!/\/es\/clase\/b11-s0[1-8]-|\/sesiones\//.test(location.pathname))return;
 function build(){
  if(!document.body||document.querySelector('.swm-repaso-bar'))return;
  var title=(document.querySelector('h1')||{}).textContent||document.title||'Spanish with Mo';
  title=title.trim().replace(/\s+/g,' ');
  var bar=document.createElement('div');bar.className='swm-repaso-bar';
  bar.innerHTML='<button type="button">⬇ Repaso: descargar actividades</button><a target="_blank" rel="noopener">Compartir con Mo por WhatsApp</a>';
  var text='Spanish with Mo · Repaso\n'+title+'\n\n1) Escribe 5 frases con la gramática de la sesión.\n2) Elige 10 palabras del banco y haz una frase de trabajo/call center con cada una.\n3) Graba 1 minuto hablando del tema.\n4) Escribe 3 preguntas para tu compañero.\n5) Comparte este repaso con Mo.\n\nMis respuestas:\n';
  bar.querySelector('button').onclick=function(){
   var blob=new Blob([text],{type:'text/plain;charset=utf-8'});var a=document.createElement('a');
   a.href=URL.createObjectURL(blob);a.download='repaso-spanish-with-mo.txt';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000);
  };
  bar.querySelector('a').href='https://wa.me/201093486391?text='+encodeURIComponent('Hola Mo, te comparto mi repaso de '+title);
  document.body.appendChild(bar);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
