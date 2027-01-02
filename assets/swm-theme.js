/* swm-theme-menu-d42-20261230: un solo sistema de tema (swm_theme)
   con menu desplegable Dia/Oscuro/Sistema; sin segundo sistema. */
window.SWM_OFFER=window.SWM_OFFER||{route:'Ruta hasta B1',published:{code:'B1.1',sessions:8,href:'/sesiones/b1/b1-1/'},coming:['A1','A2','B1.2','B1.3'],format:'En directo por Zoom · 120 minutos'};
(function(){
 var KEY='swm_theme';
 function pref(){try{var v=localStorage.getItem(KEY);return v==='dark'||v==='light'||v==='system'?v:'system'}catch(e){return 'system'}}
 function resolved(v){return v==='system'?(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):v}
 var ICON={light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',dark:'<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',system:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'};
 var LABEL={light:'Día',dark:'Oscuro',system:'Sistema'};
 function svg(v){return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[v]+'</svg>'}
 function apply(v){
  var t=resolved(v);document.documentElement.setAttribute('data-swm-theme',t);
  document.documentElement.setAttribute('data-swm-theme-pref',v);
  var b=document.getElementById('swm-theme-btn');
  if(b){b.innerHTML=svg(v)+'<span>Tema: '+LABEL[v]+'</span><span aria-hidden="true">▾</span>';
   b.setAttribute('aria-label','Tema: '+LABEL[v]+'. Cambiar tema');b.title='Cambiar tema'}
  document.querySelectorAll('[data-swm-theme-choice]').forEach(function(x){
   x.setAttribute('aria-checked',x.getAttribute('data-swm-theme-choice')===v?'true':'false')});
 }
 apply(pref());
 try{var _l=localStorage.getItem('swm_lang');if(_l==='ar'||_l==='en'||_l==='es'){document.documentElement.lang=_l;document.documentElement.dir=_l==='ar'?'rtl':'ltr';if(_l!=='es'&&document.head&&!document.querySelector('link[data-swm-i18n-preload]')){var _p=document.createElement('link');_p.rel='preload';_p.as='script';_p.href='/assets/swm-i18n.js?v=20261231-d72';_p.setAttribute('data-swm-i18n-preload','1');document.head.appendChild(_p)}}}catch(e){}
 if(window.matchMedia){var mq=matchMedia('(prefers-color-scheme: dark)');
  var onMq=function(){if(pref()==='system')apply('system')};
  if(mq.addEventListener)mq.addEventListener('change',onMq);else if(mq.addListener)mq.addListener(onMq)}
 function insert(){
  if(document.getElementById('swm-theme-btn')||!document.body)return;
  var wrap=document.createElement('span');wrap.className='swm-theme-menu';
  wrap.innerHTML='<button type="button" id="swm-theme-btn" class="swm-theme-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="swm-theme-menu"></button>'
   +'<span class="swm-theme-list" id="swm-theme-menu" role="menu" aria-label="Tema">'
   +['light','dark','system'].map(function(v){return '<button type="button" role="menuitemradio" aria-checked="false" data-swm-theme-choice="'+v+'">'+svg(v)+'<span>'+LABEL[v]+'</span><span class="swm-theme-check" aria-hidden="true">✓</span></button>'}).join('')
   +'</span>';
  var host=document.querySelector('[data-swm-theme-slot]')||document.querySelector('.swm-top')||document.querySelector('.ia-top-in')||document.querySelector('.auth-card')||document.querySelector('header .wrap.nav')||document.querySelector('header .nav')||document.querySelector('.sitebar')||document.querySelector('.top .in')||document.querySelector('.top')||document.querySelector('header')||document.querySelector('.header');
  var burger=document.getElementById('burger');
  if(host)host.appendChild(wrap);
  else if(burger&&burger.parentNode)burger.parentNode.insertBefore(wrap,burger.nextSibling);
  else{wrap.classList.add('swm-theme-float');document.body.appendChild(wrap)}
  var btn=wrap.querySelector('#swm-theme-btn');
  var items=Array.prototype.slice.call(wrap.querySelectorAll('[data-swm-theme-choice]'));
  function setOpen(open){wrap.classList.toggle('open',open);btn.setAttribute('aria-expanded',open?'true':'false')}
  btn.onclick=function(e){e.stopPropagation();setOpen(!wrap.classList.contains('open'))};
  document.addEventListener('click',function(e){if(!wrap.contains(e.target))setOpen(false)});
  wrap.addEventListener('keydown',function(e){
   var i=items.indexOf(document.activeElement);
   if(e.key==='Escape'&&wrap.classList.contains('open')){e.preventDefault();setOpen(false);btn.focus()}
   else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();
    if(!wrap.classList.contains('open')){setOpen(true);(wrap.querySelector('[aria-checked="true"]')||items[0]).focus();return}
    items[(e.key==='ArrowDown'?(i+1)%items.length:(i-1+items.length)%items.length)].focus()}
   else if(e.key==='Home'&&i>=0){e.preventDefault();items[0].focus()}
   else if(e.key==='End'&&i>=0){e.preventDefault();items[items.length-1].focus()}
   else if(e.key==='Tab'&&wrap.classList.contains('open'))setOpen(false);
  });
  items.forEach(function(x){x.onclick=function(){
   var v=x.getAttribute('data-swm-theme-choice');
   try{localStorage.setItem(KEY,v)}catch(e){}
   apply(v);setOpen(false);btn.focus()}});
  apply(pref());
 }
 var tries=0;
 function attempt(){if(document.getElementById('swm-theme-btn'))return;
  var host=document.body&&(document.querySelector('[data-swm-theme-slot]')||document.querySelector('.swm-top')||document.querySelector('.ia-top-in')||document.querySelector('.auth-card')||document.querySelector('header .wrap.nav')||document.querySelector('header .nav')||document.querySelector('.sitebar')||document.querySelector('.top .in')||document.querySelector('.top')||document.querySelector('header')||document.querySelector('.header')||document.querySelector('#burger'));
  if(host||tries>=40){insert();return}tries++;setTimeout(attempt,100)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attempt);else attempt();
 /* Oferta dinamica: elementos [data-offer] leen SWM_OFFER, sin B1 fijo. */
 function paintOffer(){var o=window.SWM_OFFER;if(!o)return;
  document.querySelectorAll('[data-offer="route"]').forEach(function(el){el.textContent=o.route});
  document.querySelectorAll('[data-offer="format"]').forEach(function(el){el.textContent=o.format});
  document.querySelectorAll('[data-offer="published"]').forEach(function(el){el.textContent='Hoy publicado: '+o.published.code+', '+o.published.sessions+' sesiones. '+(o.coming.length?o.coming.join(', ')+': próximamente.':'')});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paintOffer);else paintOffer();
})();

/* swm-store-unico-20261227: estado nivel/grupo único en todo el sitio */
(function(){var start=function(){if(window.SWMStore||document.querySelector('script[src*="swm-store.js"]'))return;
var loadStore=function(){var sc=document.createElement('script');sc.src='/assets/swm-store.js?v=20261229-catalogtitle1';document.head.appendChild(sc)};
if(window.SWM_B11_SESSIONS){loadStore();return}
var cat=document.createElement('script');cat.src='/assets/swm-session-catalog.js?v=20261230-d51';cat.onload=loadStore;cat.onerror=loadStore;document.head.appendChild(cat)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start()})();
/* Método completo: solo en sesiones B1.1 (la Sesión 6 modelo no se toca) */

/* swm-theme-nav-access-visible-20261229: navegación compartida honesta.
   Un solo enlace de salto (sin duplicar el que ya trae la página y sin
   cambiar el hash de una sesión), imágenes sin alt inventado, rel que no
   borra tokens existentes y aria-current solo en la ruta exacta. */
(function(){
 function ruta(v){return v==='/index.html'?'/':v}
 function enhance(){
  if(!document.body)return;
  var main=document.querySelector('main,.main,.content,#app,#root')||document.querySelector('h1');
  if(main&&!document.querySelector('#swm-skip,.swm-skip,.skip,.skip-link,[data-skip-link]') /* critical2 D28: pages already carrying .swm-skip got a duplicate */){
   if(!main.id)main.id='contenido';
   if(!main.hasAttribute('tabindex'))main.setAttribute('tabindex','-1');
   var a=document.createElement('a');a.id='swm-skip';a.className='swm-skip';
   a.href='#'+main.id;a.textContent='Saltar al contenido';
   a.onclick=function(e){e.preventDefault();
    try{main.focus({preventScroll:true})}catch(err){main.focus()}
    main.scrollIntoView({block:'start'})};
   document.body.insertBefore(a,document.body.firstChild);
  }
  document.querySelectorAll('.brand img,.logo img,.auth-brand img,.swm-brand img').forEach(function(img){if((img.getAttribute('src')||'').indexOf('favicon.svg')>-1){img.onerror=function(){img.onerror=null;img.src='/favicon.svg'};img.src='/assets/logo-mo.png';if(!img.getAttribute('width'))img.width=120;if(!img.getAttribute('height'))img.height=120}});
  document.querySelectorAll('img').forEach(function(img,i){
   if(!img.hasAttribute('decoding'))img.decoding='async';
   if(i>0&&!img.hasAttribute('loading')&&img.getAttribute('fetchpriority')!=='high')img.loading='lazy';
  });
  document.querySelectorAll('iframe').forEach(function(f){
   if(!f.hasAttribute('loading'))f.loading='lazy';
   if(!f.title)f.title='Contenido incrustado';
  });
  document.querySelectorAll('a[target="_blank"]').forEach(function(a){
   var rel=(a.getAttribute('rel')||'').split(/\s+/).filter(Boolean);
   ['noopener','noreferrer'].forEach(function(t){if(rel.indexOf(t)<0)rel.push(t)});
   a.setAttribute('rel',rel.join(' '));
  });
  /* critical2 D28: one active source — exact wins, else longest section
     prefix; aria-current and .on always move together (was: aria stripped
     on subroutes while .on stayed, mobile/sidebar disagreed). */
  var grupos=new Map();
  document.querySelectorAll('.nav a,.sidebar a,.side a,header nav a,.swm-menu a,.mobile-nav a').forEach(function(a){
   if(a.closest('.stepbar,.menu-pasos')||a.getAttribute('aria-current')==='step')return;
   var grupo=a.closest('nav,.sidebar,.side,.swm-menu,header,.mobile-nav')||document.body;
   var score=0;
   try{var u=new URL(a.href,location.href);
    if(u.origin===location.origin&&(!u.hash||u.hash===location.hash)){
     if(ruta(u.pathname)===ruta(location.pathname))score=1000;
     else if(u.pathname.length>1&&location.pathname.indexOf(u.pathname)===0)score=u.pathname.length;
    }
   }catch(e){}
   var prev=grupos.get(grupo);
   if(score&&(!prev||score>prev.score))grupos.set(grupo,{a:a,score:score});
   a.removeAttribute('aria-current');a.classList.remove('on');
  });
  grupos.forEach(function(v){v.a.setAttribute('aria-current','page');v.a.classList.add('on')});
 }
 var pendiente=false;
 function programar(){
  if(pendiente)return;pendiente=true;
  requestAnimationFrame(function(){pendiente=false;enhance()});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance);else enhance();
 if(window.MutationObserver){
  var observar=function(){if(document.body)new MutationObserver(programar).observe(document.body,{childList:true,subtree:true})};
  if(document.body)observar();else document.addEventListener('DOMContentLoaded',observar);
 }
})();

/* swm-header-lang-20261227: idioma ES/EN/AR en todo el sitio (interfaz) + Entrar unico.
   Solo traduce la interfaz (header, botones, titulos principales conocidos);
   el contenido de las sesiones no se toca. */
(function(){
var KEY='swm_lang';
var DICT={en:{},ar:{}};var dictLoaded=false,dictLoading=false,dictQueue=[];
/* swm-i18n-visible-20261229: cola de callbacks, error no silencioso, reintento */
function loadDict(cb){if(dictLoaded)return cb&&cb(true);if(cb)dictQueue.push(cb);if(dictLoading)return;dictLoading=true;var sc=document.createElement('script');sc.src='/assets/swm-i18n.js?v=20261231-d72';sc.onload=function(){dictLoading=false;if(window.SWM_I18N){DICT=window.SWM_I18N;REV=null;dictLoaded=true}var q=dictQueue;dictQueue=[];q.forEach(function(f){f(dictLoaded)})};sc.onerror=function(){dictLoading=false;var q=dictQueue;dictQueue=[];q.forEach(function(f){f(false)})};document.head.appendChild(sc)}
var NAMES={es:'Español',en:'English',ar:'العربية'};
function saved(){try{var v=localStorage.getItem(KEY);return (v==='en'||v==='ar'||v==='es')?v:'es'}catch(e){return 'es'}}
var REV=null,REV_ORIG=null;
/* swm-i18n-plain-visible-20261229: una clave vieja con nombre interno
   nunca vuelve a pantalla al cambiar de idioma; se muestra la forma simple. */
function plainEs(t){var v=String(t||'');var reps=[['reglas de Firestore para students','permisos de tu cuenta para alumnos'],['reglas de Firestore para contacto_mensajes','permisos de tu cuenta para mensajes de contacto'],['reglas de Firestore','permisos de tu cuenta'],['permiso de Firestore','permiso de tu cuenta'],['Comunidad en Cloudflare D1.','Comunidad de tu grupo.'],['Guardado en Cloudflare D1.','Guardado en tu cuenta.'],['Cloudflare D1','tu cuenta'],['D1 · spanish-dp ·','Tu cuenta ·'],['Sin grupos D1','Sin grupos en tu cuenta'],['Sin alumnos D1','Sin alumnos en tu cuenta'],['Sin sesiones D1','Sin sesiones en tu cuenta'],['Estudiante D1','Estudiante en tu cuenta'],['Estudiantes · D1','Estudiantes · tu cuenta'],['Grupo D1','Grupo en tu cuenta'],['Grupos · D1','Grupos · tu cuenta'],['Sesión D1','Sesión en tu cuenta'],['Prueba D1','Prueba de tu cuenta'],['Tareas publicadas · D1','Tareas publicadas · tu cuenta'],['· caché D1','· caché de tu cuenta'],['D1 aún sin tabla de ajustes','los ajustes de tu cuenta aún no están listos'],['Solo en Firebase','Solo en la copia anterior'],['en Firebase','en la copia anterior'],['de Firebase','de la copia anterior'],['red o Firebase','red o tu cuenta'],['Workers AI','IA automática'],['D1 respondió','Tu cuenta respondió'],['D1 sin conexión','Sin conexión con tu cuenta'],['en D1','en tu cuenta'],['a D1','a tu cuenta'],['con D1','con tu cuenta'],['D1','tu cuenta'],['Firebase','la copia anterior'],['Firestore','tu cuenta']];reps.forEach(function(r){v=v.split(r[0]).join(r[1])});return v}
function revMap(){if(REV)return REV;REV={};REV_ORIG={};['en','ar'].forEach(function(l){var keys=Object.keys(DICT[l]||{}).sort(function(a,b){return (/\b(D1|Firebase|Firestore|Workers|spanish-dp)\b/.test(a)?1:0)-(/\b(D1|Firebase|Firestore|Workers|spanish-dp)\b/.test(b)?1:0)});keys.forEach(function(k){var v=DICT[l][k];if(!(v in REV)){REV[v]=plainEs(k);REV_ORIG[v]=k}})});return REV}
function cleanTech(root){
 (root||document).querySelectorAll('header a,nav a,.sidebar a,.side a,.swm-menu a,footer a,.nav a').forEach(function(a){
  if(/^__[A-Z][A-Z_]*__$/.test(a.textContent.trim()))a.remove();
 });
}
function trText(t,lang){
 var rev=revMap();var orig=(REV_ORIG&&REV_ORIG[t])||t;var es=plainEs(rev[t]||t);
 if(lang==='es')return es;
 var map=DICT[lang]||{};
 if(map[es])return map[es];
 if(map[orig])return map[orig];
 /* patrones dinamicos */
 var m=es.match(/^Próxima: Sesión (\d+) · (.+) · (\d{2}\/\d{2})$/);
 if(m){var title=map[m[2]]||m[2];return lang==='ar'?('الجلسة الجاية: الجلسة '+m[1]+' · '+title+' · '+m[3]):('Next: Session '+m[1]+' · '+title+' · '+m[3])}
 m=es.match(/^Hoy publicado: ([A-Z0-9.]+), (\d+) sesiones\. (.+): próximamente\.$/);if(m)return lang==='ar'?('المنشور دلوقتي: '+m[1]+'، '+m[2]+' جلسات. '+m[3]+': قريبًا.'):('Now published: '+m[1]+', '+m[2]+' sessions. '+m[3]+': coming soon.');
 m=es.match(/^Hoy publicado: ([A-Z0-9.]+)\. (.+): próximamente, sin fecha prometida\.$/);if(m)return lang==='ar'?('المنشور دلوقتي: '+m[1]+'. '+m[2]+': قريبًا، من غير تاريخ موعود.'):('Now published: '+m[1]+'. '+m[2]+': coming soon, no promised date.');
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
 if(lang!=='es'&&!dictLoaded){loadDict(function(ok){if(ok){translate(lang)}else{document.documentElement.lang='es';document.documentElement.dir='ltr';var lbl=document.querySelector('.swm-lang-btn .swm-lang-name');if(lbl)lbl.textContent=NAMES.es}});return}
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
 var host=document.querySelector('[data-swm-lang-slot]')||(entrar0&&entrar0.parentNode)||document.querySelector('header .wrap.nav,header .nav,.swm-menu,.top,.sidebar .foot,.side .foot,header,nav');
 if(!host)return;
 var wrap=document.createElement('span');wrap.className='swm-lang';
 wrap.innerHTML='<button type="button" class="swm-lang-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="swm-lang-menu" aria-label="Idioma / Language / اللغة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg><span class="swm-lang-name">Español</span><span aria-hidden="true">▾</span></button><span class="swm-lang-menu" id="swm-lang-menu" role="menu" aria-label="Idioma / Language / اللغة">'
  +'<button type="button" role="menuitemradio" data-lang="es">Español <span>ES</span></button>'
  +'<button type="button" role="menuitemradio" data-lang="en">English <span>EN</span></button>'
  +'<button type="button" role="menuitemradio" data-lang="ar">العربية <span>AR</span></button></span>';
 var entrar=host.querySelector('.swm-entrar');
 if(host.hasAttribute&&host.hasAttribute('data-swm-lang-slot'))host.appendChild(wrap);
 else if(entrar&&entrar.parentNode===host)host.insertBefore(wrap,entrar);else host.appendChild(wrap);
 var btn=wrap.querySelector('.swm-lang-btn');
 var items=Array.prototype.slice.call(wrap.querySelectorAll('[data-lang]'));
 function setOpen(open){wrap.classList.toggle('open',open);btn.setAttribute('aria-expanded',open?'true':'false')}
 btn.onclick=function(e){e.stopPropagation();setOpen(!wrap.classList.contains('open'))};
 document.addEventListener('click',function(e){if(!wrap.contains(e.target))setOpen(false)});
 /* swm-lang-menu-keyboard-20261229: Escape cierra y devuelve el foco;
    flechas/Home/End mueven entre idiomas; ArrowDown en el boton abre. */
 wrap.addEventListener('keydown',function(e){
  var i=items.indexOf(document.activeElement);
  if(e.key==='Escape'&&wrap.classList.contains('open')){e.preventDefault();setOpen(false);btn.focus()}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();
   if(!wrap.classList.contains('open')){setOpen(true);(wrap.querySelector('[aria-checked="true"]')||items[0]).focus();return}
   var n=e.key==='ArrowDown'?(i+1)%items.length:(i-1+items.length)%items.length;items[n].focus();
  }
  else if(e.key==='Home'&&i>=0){e.preventDefault();items[0].focus()}
  else if(e.key==='End'&&i>=0){e.preventDefault();items[items.length-1].focus()}
  else if(e.key==='Tab'&&wrap.classList.contains('open'))setOpen(false);
 });
 items.forEach(function(b){b.onclick=function(){
  try{localStorage.setItem(KEY,b.dataset.lang)}catch(e){}
  setOpen(false);translate(b.dataset.lang);btn.focus();
 }});
 translate(saved());watchLang();
}
var tries=0;function attempt(){build();if(document.querySelector('.swm-lang')||tries>=40)return;tries++;setTimeout(attempt,100)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attempt);else attempt();
})();

/* swm-footer-d42-20261230: pie unico con ruta dinamica (antes swm-footer-pro-20261227) en paginas publicas */
/* swm-footer-mail-visible-20261229: el correo publico es el de la marca
   (spanishwithmo.egy@gmail.com, cuenta owner/profesor), no la cuenta
   personal de alumno 647, que no debe publicarse como contacto. */
(function(){
var p=location.pathname;
var pub=(p==='/'||p.indexOf('/sesiones/')===0||p.indexOf('/niveles/')===0||p.indexOf('/unidades/')===0||p.indexOf('/preguntas/')===0||p.indexOf('/contacto/')===0||p.indexOf('/privacidad/')===0||(p.indexOf('/es/')===0&&p.indexOf('/es/clase/')!==0));
if(!pub)return;
function ico(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
var wa=ico('<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 9.5c.5 2.5 3 5 5.5 5.5l1.5-1.5 3 1.5c-.5 1.5-1.5 2.5-3 2.5C11 17 7 13 6.5 8c0-1.5 1-2.5 2.5-3L10.5 8z"/>');
var fb=ico('<path d="M15 3h3v4h-3c-.6 0-1 .4-1 1v3h4l-.5 4H14v6h-4v-6H7v-4h3V8c0-2.8 2.2-5 5-5z"/>');
var mail=ico('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>');
function build(){
 if(!document.body||document.querySelector('.swm-footer-pro')||document.querySelector('[data-swm-footer="simple"]'))return;
 document.querySelectorAll('footer').forEach(function(f){f.remove()});
 var f=document.createElement('footer');f.className='swm-footer-pro';
 var o=window.SWM_OFFER||{route:'Ruta hasta B1',published:{code:'B1.1',sessions:8,href:'/sesiones/b1/b1-1/'},coming:['A1','A2','B1.2','B1.3'],format:'En directo por Zoom · 120 minutos'};
 var routeSteps=['A1','A2','B1'].map(function(code,i){
  var pub=code===o.published.code.slice(0,2);
  return '<li class="'+(pub?'is-published':'is-coming')+'"><span class="swm-route-dot" aria-hidden="true"></span><b>'+code+'</b><small>'+(pub?o.published.code+' publicado · '+o.published.sessions+' sesiones':'Próximamente')+'</small></li>'}).join('');
 f.innerHTML='<div class="swm-foot-top"><div class="swm-foot-brand">'
 +'<a class="swm-foot-logo" href="/"><img src="/assets/logo-mo.png" alt="" width="48" height="48" loading="lazy" decoding="async"><span>Spanish with Mo</span></a>'
 +'<p class="swm-foot-lead">Español en directo para estudiantes egipcios y arabófonos: hablar, equivocarte sin miedo y recibir corrección.</p>'
 +'<p class="swm-foot-format"><span aria-hidden="true">●</span> '+o.format+'</p>'
 +'<div class="swm-foot-social">'
 +'<a href="https://wa.me/201093486391" target="_blank" rel="noopener" aria-label="WhatsApp de Spanish with Mo">'+wa+'</a>'
 +'<a href="https://www.facebook.com/people/Spanish-with-Mo/61596556103969/" target="_blank" rel="noopener" aria-label="Facebook de Spanish with Mo">'+fb+'</a>'
 +'<a href="mailto:spanishwithmo.egy@gmail.com" aria-label="Correo de Spanish with Mo">'+mail+'</a></div></div>'
 +'<div class="swm-foot-route" aria-label="'+o.route+'"><h3>'+o.route+'</h3>'
 +'<ol class="swm-route-steps">'+routeSteps+'</ol>'
 +'<a class="swm-foot-course" href="'+o.published.href+'">Ver '+o.published.code+' · '+o.published.sessions+' sesiones <span aria-hidden="true">→</span></a>'
 +'<p class="swm-foot-note">Hoy publicado: '+o.published.code+'. '+(o.coming.length?o.coming.join(', ')+': próximamente, sin fecha prometida.':'')+'</p></div>'
 +'<nav class="swm-foot-nav" aria-label="Aprende"><h3>Aprende</h3><a href="/es/expresiones/">Expresiones</a><a href="/es/videos/">Vídeos</a><a href="/es/test-nivel.html">Test de nivel</a><a href="/preguntas/">Preguntas frecuentes</a></nav>'
 +'<nav class="swm-foot-nav" aria-label="Cuenta"><h3>Cuenta</h3><a href="/login/">Entrar</a><a href="/register/">Solicitar acceso</a><a href="/contacto/">Contacto</a><a href="/privacidad/">Privacidad</a></nav>'
 +'<div class="swm-foot-contact"><h3>Contáctanos</h3>'
 +'<a href="https://wa.me/201093486391" target="_blank" rel="noopener">'+wa+'<span>WhatsApp<br><b dir="ltr">+20 109 348 6391</b></span></a>'
 +'<a href="https://www.facebook.com/people/Spanish-with-Mo/61596556103969/" target="_blank" rel="noopener">'+fb+'<span>Facebook<br><b>Spanish with Mo</b></span></a>'
 +'<a href="mailto:spanishwithmo.egy@gmail.com">'+mail+'<span>Correo<br><b dir="ltr">spanishwithmo.egy@gmail.com</b></span></a></div>'
 +'</div><div class="swm-foot-bottom"><span>© '+new Date().getFullYear()+' Spanish with Mo</span><span>'+o.route+' · '+o.format+'</span></div>';
 document.body.appendChild(f);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();

/* swm-whatsapp-business-20261227: numero de negocio desde D1 settings.
   Si Mo guarda su WhatsApp Business en el panel, todos los botones publicos
   wa.me del numero anterior pasan al nuevo sin tocar codigo. */
(function(){
/* swm-contact-shape-visible-20261229: un ajuste incompleto o un numero
   imposible nunca sustituye el WhatsApp publico ya visible. */
function contactNum(v){
 var raw='';
 if(typeof v==='number'){if(!isFinite(v)||Math.floor(v)!==v||v<0)return '';raw=String(v)}
 else if(typeof v==='string'){raw=v.trim();if(!/^\+?[\d\s().-]+$/.test(raw))return ''}
 else return '';
 var num=raw.replace(/\D/g,'');
 return /^\d{8,15}$/.test(num)?num:'';
}
function swap(num){
 if(!contactNum(num))return;
 document.querySelectorAll('a[href*="wa.me/201093486391"]').forEach(function(a){
  a.href=a.href.replace('wa.me/201093486391','wa.me/'+num);
 });
 document.querySelectorAll('.swm-foot-contact b').forEach(function(b){
  if(b.textContent.indexOf('109 348 6391')>=0)b.textContent='+'+num;
 });
}
/* swm-gate-timeout-visible-20261229 */
var _ctl=("AbortController" in window)?new AbortController():null;
var _timer=_ctl?setTimeout(function(){_ctl.abort()},10000):null;
fetch('/api/settings/contact',{signal:_ctl?_ctl.signal:undefined}).then(function(r){if(_timer)clearTimeout(_timer);if(!r.ok)throw new Error('contact');return r.json()}).then(function(j){
 if(!j||typeof j!=='object'||Array.isArray(j)||j.ok===false)return;
 var num=contactNum(j.whatsapp_business);
 if(num){swap(num);var n=0;var iv=setInterval(function(){swap(num);if(++n>=20)clearInterval(iv)},500)}
}).catch(function(){});
})();

/* swm-activity-20261227: actividad de sesiones B1.1 en vivo (sin tocar contenido) */
(function(){var start=function(){if(/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname)&&!document.querySelector('script[src*="swm-activity"]')){var loadActivity=function(){var m=document.createElement('script');m.src='/assets/swm-activity.js?v=20261229-activityshape1';m.defer=true;document.head.appendChild(m)};if(window.SWM_B11_SESSIONS){loadActivity()}else{var cat=document.createElement('script');cat.src='/assets/swm-session-catalog.js?v=20261230-d51';cat.onload=loadActivity;cat.onerror=loadActivity;document.head.appendChild(cat)}}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start()})();

/* swm-theme-nav-access-visible-20261229: precarga solo rutas ligeras y
   conocidas, con ratón/teclado. Nunca sesiones B1.1 pesadas con acceso,
   login, descargas, Salir ni datos sensibles en la URL; en móvil con
   ahorro de datos o 2G no se gasta red por pasar el dedo. */
(function(){
 var done={};
 var seguras=/^\/(?:|es\/(?:clase|expresiones|videos|creditos)\/?|es\/test-nivel\.html|sesiones\/(?:a1|a2|b1)\/?|preguntas\/?|contacto\/?|panel\/?|aprendizaje\/?|mis-tareas\/?|calendario\/?|progreso\/?|repaso\/?|notificaciones\/?|comunidad\/?|asistente\/?|perfil\/?|configuracion\/?|app\/(?:profesor|alumnos|calendario|tareas|rendimiento|herramientas|acceso)\/?)$/;
 function pre(a){
  try{
   if(!a||a.hasAttribute('download')||a.hasAttribute('data-no-prefetch')||
      a.getAttribute('aria-disabled')==='true'||a.target==='_blank')return;
   var u=new URL(a.href,location.href);
   var clave=u.pathname+u.search;
   if(u.origin!==location.origin||u.pathname===location.pathname||done[clave]||
      !seguras.test(u.pathname)||/[?&](?:token|code|password|salir|logout)=/i.test(u.search))return;
   var c=navigator.connection;
   if(document.visibilityState==='hidden'||(c&&(c.saveData||/^(?:slow-2g|2g)$/.test(c.effectiveType||''))))return;
   done[clave]=1;
   var l=document.createElement('link');l.rel='prefetch';l.as='document';l.href=clave;
   document.head.appendChild(l);
  }catch(e){}
 }
 function on(e){
  if(e.type==='pointerover'&&e.pointerType&&e.pointerType!=='mouse'&&e.pointerType!=='pen')return;
  var a=e.target.closest&&e.target.closest('.side a,.sidebar a,.nav a,header a');
  if(a)pre(a);
 }
 document.addEventListener('pointerover',on,{passive:true});
 document.addEventListener('focusin',on);
})();

/* swm-gramatica-contexto-20261227: consejo en contexto, solo Sesión 7 */
(function(){if(/\/es\/clase\/b11-s07-te-recomiendo-que\/?$/.test(location.pathname)&&!document.querySelector('script[src*="swm-grammar-context"]')){var s=document.createElement('script');s.src='/assets/swm-grammar-context.js?v=20261229-gc3';s.defer=true;document.head.appendChild(s)}})();

/* swm-present-20261227: control de presentación del profesor, solo sesiones B1.1 */
(function(){if(/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname)&&!document.querySelector('script[src*="swm-present"]')){var s=document.createElement('script');s.src='/assets/swm-present.js?v=20261229-presentshape1';s.defer=true;document.head.appendChild(s)}})();

/* swm-repaso-20261227 + swm-repaso-bar-visible-20261229: descargar actividades y compartirlas con Mo.
   Honesto: pulsar descargar no prueba que el archivo bajó (el navegador
   puede bloquearlo o el alumno cancelar); WhatsApp abre el chat pero el
   PDF no se adjunta solo: hay que adjuntarlo y pulsar enviar allí. */
(function(){
 if(!/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname))return; // D36 dock only inside a lesson
 var TXT={
  es:{region:'Repaso de la sesión',pdf:'Repaso PDF: descargar actividades',wa:'Compartir con Mo por WhatsApp',waLabel:'Compartir tu repaso con Mo por WhatsApp (se abre WhatsApp: adjunta el PDF y pulsa enviar allí)',no:'Repaso PDF no disponible ahora. Inténtalo otra vez.',creando:'Creando tu Repaso PDF…',abierta:'Se abrió la descarga del Repaso PDF: revisa tus descargas. Si no bajó, pulsa otra vez.',error:'No se pudo crear el Repaso PDF. Inténtalo otra vez.',waNota:'Si se abrió WhatsApp, adjunta tu Repaso PDF y pulsa enviar allí para que Mo lo reciba.',hola:'Hola Mo, te comparto mi repaso de '},
  en:{region:'Session review',pdf:'Review PDF: download activities',wa:'Share with Mo on WhatsApp',waLabel:'Share your review with Mo on WhatsApp (WhatsApp opens: attach the PDF and press send there)',no:'Review PDF is not available right now. Try again.',creando:'Creating your review PDF…',abierta:'The review PDF download started: check your downloads. If it did not download, press again.',error:'The review PDF could not be created. Try again.',waNota:'If WhatsApp opened, attach your review PDF and press send there so Mo receives it.',hola:'Hi Mo, here is my review of '},
  ar:{region:'مراجعة الجلسة',pdf:'Repaso PDF: نزّل الأنشطة',wa:'شارك مع Mo على واتساب',waLabel:'شارك مراجعتك مع Mo على واتساب (هيفتح واتساب: ارفق الـPDF ودوس إرسال هناك)',no:'الـRepaso PDF مش متاح دلوقتي. جرّب تاني.',creando:'بنجهّز الـRepaso PDF بتاعك…',abierta:'بدأ تنزيل الـRepaso PDF: شوف التنزيلات عندك. لو ما نزلش، دوس تاني.',error:'ما قدرناش نعمل الـRepaso PDF. جرّب تاني.',waNota:'لو واتساب فتح، ارفق الـRepaso PDF ودوس إرسال هناك عشان Mo يوصله.',hola:'Hola Mo, te comparto mi repaso de '}
 };
 function lang(){var l='';try{l=localStorage.getItem('swm_lang')||''}catch(e){}
  if(!TXT[l])l=(document.documentElement.getAttribute('lang')||'es').slice(0,2);
  return TXT[l]?l:'es'}
 function build(){
  if(!document.body||document.querySelector('.swm-repaso-bar'))return;
  var title=(document.querySelector('h1')||{}).textContent||document.title||'Spanish with Mo';
  title=title.trim().replace(/\s+/g,' ');
  var bar=document.createElement('div');bar.className='swm-repaso-bar floating-dock';
  bar.setAttribute('role','region');
  bar.innerHTML='<button type="button" aria-disabled="true" aria-describedby="swm-repaso-estado"></button><a target="_blank" rel="noopener" aria-describedby="swm-repaso-estado"></a><span class="swm-repaso-estado" id="swm-repaso-estado" role="status" aria-live="polite"></span>';
  function pdfBytes(){
   function esc(s){return s.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)').replace(/[^\x00-\xFF]/g,function(c){return {'—':'-','–':'-','“':'"','”':'"','‘':"'",'’':"'",'…':'...'}[c]||''})}
   var pages=[],ops=[],y=0;
   function page(){ops=[];pages.push(ops);ops.push('0.06 0.23 0.43 rg 0 762 595 80 re f');ops.push('1 1 1 rg BT /F2 20 Tf 48 806 Td (Spanish with Mo) Tj ET');ops.push('1 1 1 rg BT /F1 12 Tf 48 784 Td (Repaso PDF) Tj ET');y=724}
   function line(s,size,bold,navy){if(y<64)page();ops.push((navy?'0.06 0.23 0.43':'0.13 0.17 0.22')+' rg BT /'+(bold?'F2':'F1')+' '+size+' Tf 48 '+y+' Td ('+esc(s)+') Tj ET');y-=size+9}
   function wrap(s,size,bold,navy){var words=s.split(' '),cur='',max=size>14?52:88;words.forEach(function(w){if((cur+' '+w).trim().length>max){line(cur.trim(),size,bold,navy);cur=w}else cur+=' '+w});if(cur.trim())line(cur.trim(),size,bold,navy)}
   function rule(n){for(var i=0;i<n;i++){if(y<64)page();ops.push('0.75 0.80 0.86 RG 1 w 48 '+(y+4)+' m 547 '+(y+4)+' l S');y-=26}}
   function gap(n){y-=n}
   page();wrap(title,17,true,true);gap(8);
   line('Nombre: ________________________________     Fecha: ________________',12,false,false);gap(14);
   line('1) Gramática de la sesión',14,true,true);wrap('Escribe 5 frases tuyas con la gramática de hoy. Frases de tu vida real, no del libro.',12,false,false);rule(5);gap(8);
   line('2) Palabras para trabajar',14,true,true);wrap('Elige 10 palabras del banco. Con cada palabra, escribe una frase de trabajo o call center.',12,false,false);rule(10);gap(8);
   line('3) Habla 1 minuto',14,true,true);wrap('Graba un audio de 1 minuto hablando del tema de la sesión. Usa la gramática de hoy y 5 palabras del banco. Escúchate una vez y graba otra vez si quieres mejorar.',12,false,false);line('[ ] Grabé mi audio de 1 minuto',12,false,false);gap(14);
   line('4) Preguntas para tu compañero',14,true,true);wrap('Escribe 3 preguntas para preguntar a tu compañero en la próxima clase.',12,false,false);rule(3);gap(8);
   line('5) Comparte tu repaso',14,true,true);wrap('Envía este repaso y tu audio a Mo por WhatsApp. En clase corregimos juntos, sin miedo a equivocarte.',12,false,false);
   var objs=[],offsets=[];
   function obj(s){objs.push(s);return objs.length}
   var font1=obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
   var font2=obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
   var pageIds=pages.map(function(p){var stream=p.join('\n');var content=obj('<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream');return obj('<< /Type /Page /Parent PAGES /MediaBox [0 0 595 842] /Resources << /Font << /F1 '+font1+' 0 R /F2 '+font2+' 0 R >> >> /Contents '+content+' 0 R >>')});
   var pagesId=obj('<< /Type /Pages /Kids ['+pageIds.map(function(id){return id+' 0 R'}).join(' ')+'] /Count '+pageIds.length+' >>');
   objs=objs.map(function(o){return o.replace('PAGES',pagesId+' 0 R')});
   var catalog=obj('<< /Type /Catalog /Pages '+pagesId+' 0 R >>');
   var out='%PDF-1.4\n';
   objs.forEach(function(o,i){offsets[i]=out.length;out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
   var xref=out.length;out+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n';
   offsets.forEach(function(o){out+=('0000000000'+o).slice(-10)+' 00000 n \n'});
   out+='trailer\n<< /Size '+(objs.length+1)+' /Root '+catalog+' 0 R >>\nstartxref\n'+xref+'\n%%EOF';
   var bytes=new Uint8Array(out.length);for(var i=0;i<out.length;i++)bytes[i]=out.charCodeAt(i)&255;return bytes;
  }
  var btnPdf=bar.querySelector('button'),linkWa=bar.querySelector('a'),estadoPdf=bar.querySelector('.swm-repaso-estado');
  var estadoKey='',ocupado=false;
  function pintar(){var t=TXT[lang()];bar.setAttribute('aria-label',t.region);
   btnPdf.textContent=t.pdf;linkWa.textContent=t.wa;linkWa.setAttribute('aria-label',t.waLabel);
   linkWa.href='https://wa.me/201093486391?text='+encodeURIComponent(t.hola+title);
   if(estadoKey)estadoPdf.textContent=t[estadoKey]||''}
  function decir(k){estadoKey=k;estadoPdf.textContent=k?TXT[lang()][k]:''}
  function pdfListo(){try{var b=new Blob([pdfBytes()],{type:'application/pdf'});return b.size>0&&b.type==='application/pdf'}catch(e){return false}}
  if(pdfListo()){btnPdf.removeAttribute('aria-disabled');decir('')}
  else{btnPdf.setAttribute('aria-disabled','true');decir('no')}
  btnPdf.onclick=function(){
   if(ocupado)return;
   if(btnPdf.getAttribute('aria-disabled')==='true'){decir('no');return}
   ocupado=true;btnPdf.setAttribute('aria-busy','true');decir('creando');
   try{
    var slug=(location.pathname.match(/b11-s0[1-8]-[a-z-]+/)||['spanish-with-mo'])[0];
    var blob=new Blob([pdfBytes()],{type:'application/pdf'});
    if(!blob||!blob.size)throw new Error('pdf vacio');
    var url=URL.createObjectURL(blob);
    if(!url||url.indexOf('blob:')!==0)throw new Error('sin blob');
    var a=document.createElement('a');a.href=url;a.download='repaso-'+slug+'.pdf';
    document.body.appendChild(a);a.click();a.remove();
    decir('abierta');setTimeout(function(){URL.revokeObjectURL(url)},60000);
   }catch(e){btnPdf.setAttribute('aria-disabled','true');decir('error')}
   ocupado=false;btnPdf.removeAttribute('aria-busy');
  };
  linkWa.addEventListener('click',function(){decir('waNota')});
  pintar();
  if(window.MutationObserver){new MutationObserver(function(){pintar()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']})}
  /* D66/D75: in-flow at the end of the lesson, never floating over
     content. Repaso PDF + WhatsApp stay findable after the last
     section and via the En clase mode bar (Repaso). */
  bar.classList.remove('floating-dock');
  var host=document.querySelector('main')||document.body;
  var foot=host.querySelector('footer');
  if(foot&&foot.parentNode===host)host.insertBefore(bar,foot);else host.appendChild(bar);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();

/* swm-sesion-viva-audit-20261227: cabecera, menú siempre visible y botones de sesiones B1.1.
   Una sola capa: Ver índice, Modo noche, idioma y Libro · Repaso
   siempre visibles y funcionando; tarjetas de orden navegan. */
(function(){if(!/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname))return;
 function go(){
  if(!document.body)return;
  document.body.classList.add('swm-libro-final');
  var actions=document.querySelector('.top-actions,.derecha');
  if(!actions)return;
  /* Logo original si la sesión no lo trae */
  var brand=document.querySelector('.brand,.logo');
  if(brand&&!brand.querySelector('img')){
   var img=document.createElement('img');
   /* swm-identity-icons-visible-20261229: logo original local; SVG solo si el PNG falla una vez. */
   img.onerror=function(){img.onerror=null;img.src='/favicon.svg'};
   img.src='/assets/logo-mo.png';
   img.alt='Spanish with Mo';img.width=38;img.height=38;img.decoding='async';
   brand.insertBefore(img,brand.firstChild);
  }
  /* swm-menu-siempre-20261227: el menú de pasos 01-07 SIEMPRE visible
     (como la foto de Mohamed), nunca tras un botón. Marca la sección
     actual: Escucha es una página, Gramática la siguiente, etc. */
  var viejo=document.getElementById('botonIndice');if(viejo)viejo.remove();
  document.body.classList.remove('indice-abierto');
  var main=document.querySelector('main');if(main)main.classList.add('libro-shell');
  var listaPasos=document.querySelector('.stepbar .wrap,.menu-pasos .pasos,.stepbar,.menu-pasos');
  if(listaPasos){listaPasos.removeAttribute('role');if(listaPasos.tagName!=='NAV'){listaPasos.setAttribute('role','navigation');listaPasos.setAttribute('aria-label','Pasos de la sesión')}listaPasos.classList.add('steps-strip')}
  var enlacesPasos=[].slice.call(document.querySelectorAll('.stepbar .step-link,.menu-pasos .paso')).slice(0,7);
  enlacesPasos.forEach(function(a,j){
   a.removeAttribute('role');a.removeAttribute('aria-selected');a.removeAttribute('aria-controls');a.dataset.step='s'+(j+1);a.id=a.id||('paso-s'+(j+1));
   var sec=document.getElementById('s'+(j+1));
   if(sec){sec.removeAttribute('role');if(sec.getAttribute('aria-labelledby')===a.id)sec.removeAttribute('aria-labelledby')}
  });
  /* D85: UN solo dueño del paso activo. El carrusel (activo/on/act/
     hecho + aria-current), la sección .activa y su tarjeta azul
     «En clase · Paso NN» se mueven siempre juntos, por hash, clic o
     scroll. Antes tres dueños (inline de la sesión, este observer y
     el de swm-session-shell) marcaban clases distintas con márgenes
     distintos: Conversación salía activa en el carrusel mientras la
     tarjeta decía Gramática paso 02. */
  function marcarMenu(indice){
   var i=indice;
   if(typeof i!=='number'){var h=location.hash||'',m=h.match(/^#\/(0[1-7])-/);
    i=0;if(m)i=+m[1]-1;else{m=h.match(/^#s([1-7])$/);if(m)i=+m[1]-1}}
   var ya=enlacesPasos[i],secYa=document.getElementById('s'+(i+1));
   if(ya&&ya.classList.contains('activo')&&ya.getAttribute('aria-current')==='step'&&secYa&&secYa.classList.contains('activa'))return;
   enlacesPasos.forEach(function(a,j){
    a.classList.toggle('activo',j===i);
    a.classList.toggle('on',j===i);a.classList.toggle('act',j===i);
    a.classList.toggle('hecho',j<i);
    if(j===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
   for(var s=1;s<=7;s++){var sec=document.getElementById('s'+s);
    if(sec)sec.classList.toggle('activa',s===i+1)}
   var activo=enlacesPasos[i];
   /* La tira que se desplaza es el padre directo de las píldoras
      (nav.pasos en Sesión 6), no el contenedor exterior. */
   var tira=activo&&activo.parentElement&&activo.parentElement.scrollWidth>activo.parentElement.clientWidth
    ?activo.parentElement:listaPasos;
   if(activo&&tira&&tira.scrollWidth>tira.clientWidth){
    tira.scrollLeft+=activo.getBoundingClientRect().left-tira.getBoundingClientRect().left
     -(tira.clientWidth-activo.clientWidth)/2;
   }
  }
  if(!window.__swmMenuSiempre){window.__swmMenuSiempre=1;
   var pasoLockHasta=0;
   addEventListener('hashchange',function(){
    pasoLockHasta=Date.now()+1400;marcarMenu()});
   if('IntersectionObserver' in window){
    /* El observer solo despierta; el paso se calcula de la geometría
       actual (primera sección que sigue bajo el 35% del viewport).
       Acumular entradas dejaba pasos viejos en memoria tras un
       salto instantáneo (volver arriba dejaba Cierre activo sobre
       la tarjeta de Gramática). Durante el viaje suave tras pulsar
       un paso manda el hash, no los pasos intermedios. */
    function pasoEnBanda(){
     var y=window.innerHeight*0.35;
     for(var s=1;s<=7;s++){var sec=document.getElementById('s'+s);
      if(!sec)continue;var r=sec.getBoundingClientRect();
      if(r.height&&r.bottom>y){
       if(Date.now()<pasoLockHasta){
        var activo=enlacesPasos.findIndex(function(a){return a.classList.contains('activo')});
        if(activo!==s-1)return;
        pasoLockHasta=0;
       }
       marcarMenu(s-1);return}}
    }
    setTimeout(pasoEnBanda,1900);
    var observador=new IntersectionObserver(pasoEnBanda,
     {rootMargin:'-30% 0px -60% 0px',threshold:[0,.01,.1,.35]});
    /* Respaldo: con la sección cruzando la banda por 1px (arriba del
       todo) el observer no siempre despierta; el scroll sí. */
    var ticking=false;
    addEventListener('scroll',function(){
     if(ticking)return;ticking=true;
     requestAnimationFrame(function(){ticking=false;pasoEnBanda()});
    },{passive:true});
    for(var k=1;k<=7;k++){var secObs=document.getElementById('s'+k);if(secObs)observador.observe(secObs)}
   }
  }
  marcarMenu();
  /* Modo noche + idioma: un solo grupo, sin saltos de línea */
  var grupo=document.querySelector('.swm-controles-topbar');
  if(!grupo){grupo=document.createElement('span');grupo.className='swm-controles-topbar';
   grupo.setAttribute('role','group');grupo.setAttribute('aria-label','Idioma y modo noche');actions.appendChild(grupo)}
  var night=document.getElementById('swm-theme-btn');
  /* D85: mover el envoltorio entero del menú de tema, no solo el
     botón. Mover solo el botón dejaba la lista huérfana en el
     header: una fila vacía de ~27px en móvil y el menú abriéndose
     lejos del botón. */
  if(night){grupo.appendChild(night.closest('.swm-theme-menu')||night);
   night.setAttribute('aria-pressed',document.documentElement.getAttribute('data-swm-theme')==='dark'?'true':'false')}
  var lang=document.querySelector('.swm-lang');
  if(lang){grupo.appendChild(lang);
   var langBtn=lang.querySelector('.swm-lang-btn');
   if(langBtn){langBtn.setAttribute('aria-pressed',lang.classList.contains('open')?'true':'false');
    if(!langBtn.__swmPressed){langBtn.__swmPressed=1;
     langBtn.addEventListener('click',function(){setTimeout(function(){
      langBtn.setAttribute('aria-pressed',lang.classList.contains('open')?'true':'false')},0)})}}}
  var lbl=document.querySelector('.swm-lang-name');
  var cur='es';try{cur=localStorage.getItem('swm_lang')||'es'}catch(e){}
  if(lbl&&cur==='es')lbl.textContent='Español / العربية';
  /* Libro · Repaso: un solo CTA. Si la sesión ya trae el suyo
     (#botonPdf en Sesión 6), ese manda y el inyectado se elimina. */
  var libros=[].slice.call(actions.querySelectorAll('button,a')).filter(function(el){
   return el.id==='botonPdf'||el.id==='botonLibroFinal'||el.textContent.trim()==='Libro · Repaso'});
  var libro=document.getElementById('botonPdf')||libros[0];
  libros.forEach(function(el){if(el!==libro)el.remove()});
  if(!libro){libro=document.createElement('button');libro.id='botonLibroFinal';libro.type='button';
   libro.textContent='Libro · Repaso';
   libro.onclick=function(){document.body.classList.add('libro-repaso-vista');
    var bar=document.querySelector('.swm-repaso-bar');
    if(bar)bar.scrollIntoView({behavior:'smooth',block:'center'});
    else window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'})};
   actions.appendChild(libro);}
  libro.classList.add('libro-cta-activo');libro.setAttribute('aria-pressed','true');
  document.querySelectorAll('.orden ol,.flujo-clase').forEach(function(g){
   g.classList.add('order-grid');
   g.querySelectorAll(':scope > li').forEach(function(li){li.classList.add('order-card')});});
  document.querySelectorAll('.empieza-aqui').forEach(function(b){b.classList.add('order-badge')});
  /* Lateral derecho: habla / preguntas / reto / cierre */
  document.querySelectorAll('.paso > .bloque').forEach(function(bl){
   var h=(bl.querySelector('h2,h3')||{}).textContent||'';
   if(/ahora habla|habla tú|preguntas para hablar|conversaci|reto|cierre/i.test(h))bl.classList.add('libro-lateral');});
  /* Tarjetas de orden sin enlace: navegan a su bloque por orden */
  document.querySelectorAll('.orden li,.flujo-clase li').forEach(function(li,i){
   if(li.querySelector('a,button,input,select,textarea,details,summary,[tabindex]')||li.__swmOrderBound)return;
   var sec=li.closest('section');if(!sec)return;
   var targets=sec.querySelectorAll(':scope > .bloque,:scope > section.carta,:scope > .carta');
   var t=targets[Math.min(i,targets.length-1)];if(!t)return;
   li.__swmOrderBound=1;li.style.cursor='pointer';li.setAttribute('role','button');li.tabIndex=0;
   function nav(){t.scrollIntoView({behavior:'smooth',block:'start'})}
   li.onclick=nav;li.onkeydown=function(e){if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();nav()}};
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){go();setTimeout(go,700);setTimeout(go,1600)});
 else{go();setTimeout(go,700);setTimeout(go,1600)}
})();

/* swm-site-guards-20261227: core/site-guards.css exacto de Mohamed en todo
   el sitio (KPI anti-solapamiento + estados bloqueados). */
(function(){
 if(!document.querySelector('link[href*="core/site-guards.css"]')){
  var l=document.createElement('link');l.rel='stylesheet';
  l.href='/core/site-guards.css?v=20261229-levelcontrol1';
  (document.head||document.documentElement).appendChild(l);
 }
 function conectar(){
  document.querySelectorAll('.kpis:not(.swm-kpi-grid)').forEach(function(e){e.classList.add('swm-kpi-grid')});
  document.querySelectorAll('.kpi:not(.swm-kpi)').forEach(function(e){e.classList.add('swm-kpi')});
  document.querySelectorAll('.kpi .t:not(.swm-kpi-head),.swm-kpi .t:not(.swm-kpi-head)').forEach(function(e){e.classList.add('swm-kpi-head')});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',conectar);else conectar();
 if(window.MutationObserver&&document.body){
  var pendiente=false;
  new MutationObserver(function(){
   if(pendiente)return;pendiente=true;
   requestAnimationFrame(function(){pendiente=false;conectar()});
  }).observe(document.body,{childList:true,subtree:true});
 }else if(window.MutationObserver){
  document.addEventListener('DOMContentLoaded',function(){
   var pendiente=false;
   new MutationObserver(function(){
    if(pendiente)return;pendiente=true;
    requestAnimationFrame(function(){pendiente=false;conectar()});
   }).observe(document.body,{childList:true,subtree:true});
  });
 }
})();
/* swm-session-keeper-20261228 + swm-session-keeper-visible-20261229:
   sesión normal sin re-entrar cada hora. El acceso Firebase queda en
   el dispositivo hasta Salir (browserLocalPersistence en swm-pages.js);
   el token/cookie de seguridad dura 1 hora (estándar Firebase) y aquí
   se renueva solo en silencio cada 50 min y al volver a la pestaña,
   sin pantallas «Comprobando» ni pedir correo/contraseña otra vez.
   Solo corre si hubo un acceso en este dispositivo (swm_session=1).
   Visible fix: un fallo de red ya no bloquea el reintento 5 min ni
   espera otros 50 min (la cookie caducaba y el alumno quedaba fuera);
   se comprueba la respuesta, se reintenta con espera creciente
   (1/2/5 min) y al recuperar conexión, y un 401/403 detiene los
   reintentos en vez de insistir contra una sesión rechazada. */
(function(){
 var flag=false;try{flag=localStorage.getItem("swm_session")==="1"}catch(e){}
 if(!flag||window.__swmSessionKeeper)return;window.__swmSessionKeeper=true;
 var lastOk=0,pending=false,retryTimer=null,fails=0,stopped=false,authRef=null;
 function scheduleRetry(){
  if(stopped||retryTimer)return;
  var wait=[60,120,300][Math.min(fails-1,2)]*1000;
  retryTimer=setTimeout(function(){retryTimer=null;renovar(true)},wait);
 }
 function renovar(force){
  if(stopped||pending||!authRef)return;
  if(!force&&Date.now()-lastOk<5*60*1000)return;
  var u=authRef.currentUser;if(!u)return;
  pending=true;
  /* swm-gate-timeout-visible-20261229: sin timeout, pending quedaba
     true para siempre y la sesión dejaba de renovarse en silencio. */
  var ctl=("AbortController" in window)?new AbortController():null;
  var timer=ctl?setTimeout(function(){ctl.abort()},15000):null;
  Promise.race([u.getIdToken(),new Promise(function(_,rej){
   setTimeout(function(){rej(new Error("timeout"))},15000)})]).then(function(t){
   return fetch("/api/access-cookie",{method:"POST",signal:ctl?ctl.signal:undefined,
    headers:{Authorization:"Bearer "+t}});
  }).then(function(r){
   if(timer)clearTimeout(timer);
   pending=false;
   if(r&&r.ok){lastOk=Date.now();fails=0;return}
   if(r&&(r.status===401||r.status===403)){stopped=true;return}
   fails++;scheduleRetry();
  }).catch(function(){if(timer)clearTimeout(timer);pending=false;fails++;scheduleRetry()});
 }
 function start(){
  Promise.all([
   import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
   import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js")
  ]).then(function(mods){
   var appMod=mods[0],authMod=mods[1];
   var cfg={"apiKey":"AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8","authDomain":location.hostname,
   "projectId":"spanish-with-mo","storageBucket":"spanish-with-mo.firebasestorage.app",
   "messagingSenderId":"85190649792","appId":"1:85190649792:web:e94c558f052ca5ef8bca25"};
   var app;try{app=appMod.initializeApp(cfg)}catch(e){app=appMod.getApp()}
   var auth=authMod.getAuth(app);authRef=auth;
   authMod.onAuthStateChanged(auth,function(u){
    if(!u){try{localStorage.removeItem("swm_session")}catch(e){}return}
    stopped=false;lastOk=0;renovar(true);
   });
   setInterval(function(){renovar(false)},50*60*1000);
   document.addEventListener("visibilitychange",function(){
    if(document.visibilityState==="visible")renovar(false)});
   window.addEventListener("online",function(){renovar(true)});
  }).catch(function(){fails++;setTimeout(start,[60,120,300][Math.min(fails-1,2)]*1000)});
 }
 start();
})();

/* swm-ia-redesign-20261230 loader */
(function(){if(window.__swmIALoad)return;window.__swmIALoad=1;if(location.pathname.indexOf('/app/')===0)return; /* D34: IA is student-only, never teacher */if(!document.querySelector('link[href*="swm-ia.css"]')){var c=document.createElement('link');c.rel='stylesheet';c.href='/assets/swm-ia.css?v=20270102-d80r4';document.head.appendChild(c)}if(!document.querySelector('script[src*="swm-ia.js"]')){var s=document.createElement('script');s.src='/assets/swm-ia.js?v=20270102-d80r4';s.async=false;document.head.appendChild(s)}})();

/* D80: dynamic footer year (owner directive 2027-01-02 supersedes fixed 2026) */
(function(){function y(){var n=new Date().getFullYear();document.querySelectorAll('[data-swm-year]').forEach(function(e){e.textContent=n;});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',y);else y();})();
