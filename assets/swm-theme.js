(function(){var KEY='swm_theme';function saved(){try{return localStorage.getItem(KEY)}catch(e){return null}}function apply(t){document.documentElement.setAttribute('data-swm-theme',t);var b=document.getElementById('swm-theme-btn');if(b){b.textContent=t==='dark'?'☀ Modo día':'☾ Modo noche';b.setAttribute('aria-pressed',t==='dark'?'true':'false');b.title=t==='dark'?'Cambiar a modo día':'Cambiar a modo noche'}}var initial=saved()==='dark'?'dark':'light';apply(initial);function insert(){if(document.getElementById('swm-theme-btn')||!document.body)return;var b=document.createElement('button');b.id='swm-theme-btn';b.type='button';b.className='swm-theme-btn';b.onclick=function(){var next=document.documentElement.getAttribute('data-swm-theme')==='dark'?'light':'dark';try{localStorage.setItem(KEY,next)}catch(e){}apply(next)};var host=document.querySelector('header .wrap.nav,header .nav,.top,header,.header');var burger=document.getElementById('burger');if(host){host.appendChild(b)}else if(burger&&burger.parentNode){burger.parentNode.insertBefore(b,burger.nextSibling)}else{b.classList.add('swm-theme-float');document.body.appendChild(b)}apply(document.documentElement.getAttribute('data-swm-theme')||initial)}var tries=0;function attempt(){if(document.getElementById('swm-theme-btn'))return;var host=document.body&&document.querySelector('header .wrap.nav,header .nav,.top,header,.header,#burger');if(host||tries>=40){insert();return}tries++;setTimeout(attempt,100)}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attempt);else attempt()})();
/* swm-store-unico-20261227: estado nivel/grupo único en todo el sitio */
(function(){if(window.SWMStore||document.querySelector('script[src*="swm-store.js"]'))return;
var sc=document.createElement('script');sc.src='/assets/swm-store.js?v=20261227-store-unico';
document.head.appendChild(sc)})();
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
(function(){if(/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname)&&!document.querySelector('script[src*="swm-present"]')){var s=document.createElement('script');s.src='/assets/swm-present.js?v=20261227-urgente-clase';s.defer=true;document.head.appendChild(s)}})();

/* swm-repaso-20261227: descargar actividades y compartirlas con Mo */
(function(){
 if(!/\/es\/clase\/b11-s0[1-8]-|\/sesiones\//.test(location.pathname))return;
 function build(){
  if(!document.body||document.querySelector('.swm-repaso-bar'))return;
  var title=(document.querySelector('h1')||{}).textContent||document.title||'Spanish with Mo';
  title=title.trim().replace(/\s+/g,' ');
  var bar=document.createElement('div');bar.className='swm-repaso-bar floating-dock';
  bar.innerHTML='<button type="button" aria-disabled="true">⬇ Repaso: descargar actividades</button><a target="_blank" rel="noopener">Compartir con Mo por WhatsApp</a><span class="swm-repaso-estado" role="status" aria-live="polite"></span>';
  bar.querySelector('button').textContent='⬇ Repaso PDF: descargar actividades';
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
  var btnPdf=bar.querySelector('button'),estadoPdf=bar.querySelector('.swm-repaso-estado');
  function pdfListo(){try{var b=new Blob([pdfBytes()],{type:'application/pdf'});return b.size>0&&b.type==='application/pdf'}catch(e){return false}}
  if(pdfListo()){btnPdf.removeAttribute('aria-disabled');estadoPdf.textContent=''}
  else{btnPdf.setAttribute('aria-disabled','true');estadoPdf.textContent='Repaso PDF no disponible ahora. Inténtalo otra vez.'}
  btnPdf.onclick=function(){
   if(btnPdf.getAttribute('aria-disabled')==='true'){estadoPdf.textContent='Repaso PDF no disponible ahora. Inténtalo otra vez.';return}
   try{
    var slug=(location.pathname.match(/b11-s0[1-8]-[a-z-]+/)||['spanish-with-mo'])[0];
    var blob=new Blob([pdfBytes()],{type:'application/pdf'});
    if(!blob||!blob.size)throw new Error('pdf vacio');
    var url=URL.createObjectURL(blob);
    if(!url||url.indexOf('blob:')!==0)throw new Error('sin blob');
    var a=document.createElement('a');a.href=url;a.download='repaso-'+slug+'.pdf';a.click();
    estadoPdf.textContent='Repaso PDF descargado.';setTimeout(function(){URL.revokeObjectURL(url)},1000);
   }catch(e){btnPdf.setAttribute('aria-disabled','true');estadoPdf.textContent='No se pudo crear el Repaso PDF. Inténtalo otra vez.'}
  };
  function compactarBarra(){
   var t=document.getElementById('s3');if(!t||location.hash!=='#s3'){bar.classList.remove('compacta','is-hidden');return}
   var r=t.getBoundingClientRect(),b=bar.getBoundingClientRect();
   var tapa=r.top<b.bottom&&r.bottom>b.top;bar.classList.toggle('compacta',tapa);bar.classList.toggle('is-hidden',tapa);
  }
  addEventListener('scroll',compactarBarra,{passive:true});addEventListener('hashchange',compactarBarra);compactarBarra();
  bar.querySelector('a').href='https://wa.me/201093486391?text='+encodeURIComponent('Hola Mo, te comparto mi repaso de '+title);
  document.body.appendChild(bar);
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
   img.src='https://spanishwithmo.surge.sh/favicon-mo.png';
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
  if(listaPasos){listaPasos.setAttribute('role','tablist');listaPasos.classList.add('steps-strip')}
  var enlacesPasos=[].slice.call(document.querySelectorAll('.stepbar .step-link,.menu-pasos .paso')).slice(0,7);
  enlacesPasos.forEach(function(a,j){
   a.setAttribute('role','tab');a.dataset.step='s'+(j+1);a.id=a.id||('paso-s'+(j+1));
   a.setAttribute('aria-controls','s'+(j+1));
   var sec=document.getElementById('s'+(j+1));
   if(sec){sec.setAttribute('role','tabpanel');sec.setAttribute('aria-labelledby',a.id)}
  });
  function marcarMenu(indice){
   var i=indice;
   if(typeof i!=='number'){var h=location.hash||'',m=h.match(/^#\/(0[1-7])-/);
    i=0;if(m)i=+m[1]-1;else{m=h.match(/^#s([1-7])$/);if(m)i=+m[1]-1}}
   enlacesPasos.forEach(function(a,j){
    a.classList.toggle('on',j===i);a.classList.toggle('act',j===i);
    a.setAttribute('aria-selected',j===i?'true':'false');
    if(j===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
  }
  if(!window.__swmMenuSiempre){window.__swmMenuSiempre=1;
   addEventListener('hashchange',function(){marcarMenu()});
   if('IntersectionObserver' in window){
    var observador=new IntersectionObserver(function(entradas){
     entradas.forEach(function(en){
      if(en.isIntersecting&&en.intersectionRatio>0){
       var m=(en.target.id||'').match(/^s([1-7])$/);if(m)marcarMenu(+m[1]-1)}});
    },{rootMargin:'-25% 0px -55% 0px',threshold:[0,.1,.35]});
    for(var k=1;k<=7;k++){var secObs=document.getElementById('s'+k);if(secObs)observador.observe(secObs)}
   }
  }
  marcarMenu();
  /* Modo noche + idioma: un solo grupo, sin saltos de línea */
  var grupo=document.querySelector('.swm-controles-topbar');
  if(!grupo){grupo=document.createElement('span');grupo.className='swm-controles-topbar';
   grupo.setAttribute('role','group');grupo.setAttribute('aria-label','Idioma y modo noche');actions.appendChild(grupo)}
  var night=document.getElementById('swm-theme-btn');
  if(night){grupo.appendChild(night);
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
   if(li.querySelector('a,button'))return;
   var sec=li.closest('section');if(!sec)return;
   var targets=sec.querySelectorAll(':scope > .bloque,:scope > section.carta,:scope > .carta');
   var t=targets[Math.min(i,targets.length-1)];if(!t)return;
   li.style.cursor='pointer';li.setAttribute('role','button');li.tabIndex=0;
   function nav(){t.scrollIntoView({behavior:'smooth',block:'start'})}
   li.onclick=nav;li.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();nav()}};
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
  l.href='/core/site-guards.css?v=20261227-site-guards';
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
/* swm-session-keeper-20261228: sesión normal sin re-entrar cada hora.
   El acceso Firebase queda en el dispositivo hasta Salir
   (browserLocalPersistence en swm-pages.js); el token/cookie de
   seguridad dura 1 hora (estándar Firebase) y aquí se renueva solo
   en silencio cada 50 min y al volver a la pestaña, sin pantallas
   «Comprobando» ni pedir correo/contraseña otra vez. Solo corre si
   hubo un acceso en este dispositivo (swm_session=1). */
(function(){
 var flag=false;try{flag=localStorage.getItem("swm_session")==="1"}catch(e){}
 if(!flag||window.__swmSessionKeeper)return;window.__swmSessionKeeper=true;
 var last=0;
 function renovar(authMod,auth){
  if(Date.now()-last<5*60*1000)return;last=Date.now();
  var u=auth.currentUser;if(!u)return;
  u.getIdToken().then(function(t){
   return fetch("/api/access-cookie",{method:"POST",
    headers:{Authorization:"Bearer "+t}});
  }).catch(function(){});
 }
 Promise.all([
  import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
  import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js")
 ]).then(function(mods){
  var appMod=mods[0],authMod=mods[1];
  var cfg={"apiKey":"AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8","authDomain":location.hostname,
   "projectId":"spanish-with-mo","storageBucket":"spanish-with-mo.firebasestorage.app",
   "messagingSenderId":"85190649792","appId":"1:85190649792:web:e94c558f052ca5ef8bca25"};
  var app;try{app=appMod.initializeApp(cfg)}catch(e){app=appMod.getApp()}
  var auth=authMod.getAuth(app);
  authMod.onAuthStateChanged(auth,function(u){
   if(!u){try{localStorage.removeItem("swm_session")}catch(e){}return}
   last=0;renovar(authMod,auth);
  });
  setInterval(function(){renovar(authMod,auth)},50*60*1000);
  document.addEventListener("visibilitychange",function(){
   if(document.visibilityState==="visible")renovar(authMod,auth)});
 }).catch(function(){});
})();

