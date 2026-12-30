/* swm-ia-redesign-20261230 · swm-ux-repair-20261230 */
(function(){if(window.__swmIA)return;window.__swmIA=1;
var lang='es';try{lang=(localStorage.getItem('swm_lang')||document.documentElement.lang||'es').slice(0,2)}catch(e){lang=(document.documentElement.lang||'es').slice(0,2)}
var T={
 es:{route:'Elige tu ruta',routeSub:'Primero el nivel, después la unidad y luego cada sesión. Sin buscar entre secciones largas.',levels:'Niveles',units:'Unidades',sessions:'Sesiones',home:'Inicio',tasks:'Tareas',more:'Más',mainNav:'Principal',crumb:'Ruta de navegación',routeLbl:'Ruta',mainAccess:'Accesos principales',collapse:'Contraer',expand:'Expandir',collapseLbl:'Contraer menú lateral',expandLbl:'Expandir menú lateral',openMenu:'Abrir menú',closeMenu:'Cerrar menú',onPage:'En esta página',activeSoon:'activo, ver las 8 sesiones',soonLbl:'próximamente, ver la unidad',active:'Activo ahora',soon:'Próximamente',seeLevel:'Ver nivel',seeUnit:'Ver unidad',seeSessions:'Ver las 8 sesiones',preview:'Vista breve',a1:'Empiezas desde cero y hablas de ti, tu familia y tu día.',a2:'Te defiendes en viajes, compras, rutinas y planes.',b1:'Hablas de tu vida, tus metas y tus decisiones. B1.1 está activo.',levelsTitle:'Niveles hasta B1',levelsLead:'Tres niveles para descubrir paso a paso. Solo B1.1 está activo ahora; A1 y A2 se muestran como ruta, sin prometer fechas.',unitsTitle:'Unidades A1.1 a B1.3',unitsLead:'Cada unidad tiene su propia página. B1.1 abre sus 8 sesiones; las demás quedan marcadas Próximamente.',note:'El contenido completo sigue protegido por tu cuenta activada. Esta vista no inventa avance, fechas ni disponibilidad.'},
 en:{route:'Choose your path',routeSub:'First the level, then the unit, then each session. No searching through long sections.',levels:'Levels',units:'Units',sessions:'Sessions',home:'Home',tasks:'Assignments',more:'More',mainNav:'Main',crumb:'Breadcrumb',routeLbl:'Path',mainAccess:'Main shortcuts',collapse:'Collapse',expand:'Expand',collapseLbl:'Collapse side menu',expandLbl:'Expand side menu',openMenu:'Open menu',closeMenu:'Close menu',onPage:'On this page',activeSoon:'active, view the 8 sessions',soonLbl:'coming soon, view the unit',active:'Active now',soon:'Coming soon',seeLevel:'View level',seeUnit:'View unit',seeSessions:'View the 8 sessions',preview:'Preview',a1:'Start from zero and talk about yourself, family and your day.',a2:'Handle travel, shopping, routines and plans.',b1:'Talk about your life, goals and decisions. B1.1 is active.',levelsTitle:'Levels up to B1',levelsLead:'Three levels to explore step by step. Only B1.1 is active now; A1 and A2 are shown as a path, with no promised dates.',unitsTitle:'Units A1.1 to B1.3',unitsLead:'Each unit has its own page. B1.1 opens its 8 sessions; the rest are marked Coming soon.',note:'Full content remains protected by your activated account. This view invents no progress, dates or availability.'},
 ar:{route:'اختار طريقك',routeSub:'الأول المستوى، وبعدين الوحدة، وبعدين كل جلسة. من غير ما تدور في أقسام طويلة.',levels:'المستويات',units:'الوحدات',sessions:'الجلسات',home:'الرئيسية',tasks:'الواجبات',more:'المزيد',mainNav:'التنقل الرئيسي',crumb:'مسار التنقل',routeLbl:'المسار',mainAccess:'اختصارات رئيسية',collapse:'طيّ',expand:'فتح',collapseLbl:'طيّ القائمة الجانبية',expandLbl:'فتح القائمة الجانبية',openMenu:'افتح القائمة',closeMenu:'اقفل القائمة',onPage:'في الصفحة دي',activeSoon:'شغال، شوف الـ8 جلسات',soonLbl:'قريبًا، شوف الوحدة',active:'شغال دلوقتي',soon:'قريبًا',seeLevel:'شوف المستوى',seeUnit:'شوف الوحدة',seeSessions:'شوف الـ8 جلسات',preview:'نظرة سريعة',a1:'تبدأ من الصفر وتتكلم عن نفسك وعيلتك ويومك.',a2:'تتصرف في السفر والشراء والروتين والخطط.',b1:'تتكلم عن حياتك وأهدافك وقراراتك. B1.1 شغال دلوقتي.',levelsTitle:'المستويات لحد B1',levelsLead:'ثلاثة مستويات تكتشفهم خطوة خطوة. B1.1 بس شغال دلوقتي، وA1 وA2 باينين كطريق من غير وعد بمواعيد.',unitsTitle:'الوحدات من A1.1 لحد B1.3',unitsLead:'كل وحدة ليها صفحتها. B1.1 بيفتح الـ8 جلسات، والباقي مكتوب عليه قريبًا.',note:'المحتوى الكامل لسه محمي بحسابك المفعّل. الصفحة دي مش بتخترع تقدم ولا مواعيد ولا توفر.'}
}[lang]||null; if(!T)T={route:'Elige tu ruta',routeSub:'Primero el nivel, después la unidad y luego cada sesión.',levels:'Niveles',units:'Unidades',sessions:'Sesiones',home:'Inicio',tasks:'Tareas',more:'Más',mainNav:'Principal',crumb:'Ruta de navegación',routeLbl:'Ruta',mainAccess:'Accesos principales',collapse:'Contraer',expand:'Expandir',collapseLbl:'Contraer menú lateral',expandLbl:'Expandir menú lateral',openMenu:'Abrir menú',closeMenu:'Cerrar menú',onPage:'En esta página',activeSoon:'activo, ver las 8 sesiones',soonLbl:'próximamente, ver la unidad',active:'Activo ahora',soon:'Próximamente',seeLevel:'Ver nivel',seeUnit:'Ver unidad',seeSessions:'Ver las 8 sesiones',preview:'Vista breve',a1:'Empiezas desde cero.',a2:'Te defiendes en lo cotidiano.',b1:'B1.1 está activo.',levelsTitle:'Niveles hasta B1',levelsLead:'Solo B1.1 está activo ahora.',unitsTitle:'Unidades A1.1 a B1.3',unitsLead:'Cada unidad tiene su propia página.',note:'Contenido completo solo con cuenta activada.'};
var icons={levels:'M4 20V10M10 20V4M16 20v-7M2 20h20',units:'M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v7H4zM13 14h7v7h-7z',home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',sessions:'M4 5h16v14H4zM8 3v4M16 3v4M4 10h16',tasks:'M5 4h14v16H5zM9 9l2 2 4-4M9 16h6',more:'M5 12h.01M12 12h.01M19 12h.01'};
function icon(p){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>'}
function sideCollapse(){
 var side=document.querySelector('.shell .side'); if(!side||side.dataset.collapse)return; side.dataset.collapse='1';
 var btn=document.createElement('button');btn.type='button';btn.className='side-collapse';btn.id='sideCollapse';
 btn.setAttribute('aria-label',T.collapseLbl);
 btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg><span>'+T.collapse+'</span>';
 var brand=side.querySelector('.brand'); if(brand&&brand.parentNode)brand.parentNode.insertBefore(btn,brand.nextSibling); else side.appendChild(btn);
 function set(collapsed){
  document.body.classList.toggle('swm-side-collapsed',collapsed);
  btn.setAttribute('aria-expanded',String(!collapsed));
  btn.setAttribute('aria-label',collapsed?T.expandLbl:T.collapseLbl);
  btn.querySelector('span').textContent=collapsed?T.expand:T.collapse;
  side.querySelectorAll('.nav a').forEach(function(a){var s=a.querySelector('span');if(s)a.title=collapsed?s.textContent:''});
  try{localStorage.setItem('swm_side_collapsed',collapsed?'1':'0')}catch(e){}
 }
 var saved=false; try{saved=localStorage.getItem('swm_side_collapsed')==='1'}catch(e){}
 set(saved);
 btn.addEventListener('click',function(){set(!document.body.classList.contains('swm-side-collapsed'))});
}
function enhanceNav(){
 if(document.querySelector('.side .nav a[href="/aprendizaje/"]'))sideCollapse();
 document.querySelectorAll('.side .nav').forEach(function(nav){
  if(nav.dataset.ia)return;
  var links=[].slice.call(nav.querySelectorAll('a'));
  var learn=links.find(function(a){return a.getAttribute('href')==='/aprendizaje/'}); if(!learn)return; nav.dataset.ia='1'; /* D32: teacher nav untouched */
  [['/niveles/',T.levels,icons.levels],['/unidades/',T.units,icons.units]].forEach(function(x){
   if(nav.querySelector('a[href="'+x[0]+'"]'))return;
   var a=document.createElement('a');a.href=x[0];a.innerHTML=icon(x[2])+'<span>'+x[1]+'</span>';
   if(location.pathname===x[0]){a.className='on';a.setAttribute('aria-current','page')}
   if(learn&&learn.nextSibling)nav.insertBefore(a,learn.nextSibling);else nav.appendChild(a); learn=a;
  });
  var groups=[[0,lang==='ar'?'اتعلم':lang==='en'?'Learn':'Aprende'],[5,lang==='ar'?'كورسك':lang==='en'?'Your course':'Tu curso'],[12,lang==='ar'?'الحساب':lang==='en'?'Account':'Cuenta']]; /* mandatory-20261230 i18n grupos */
  var all=[].slice.call(nav.querySelectorAll('a'));
  groups.slice().reverse().forEach(function(g){if(all[g[0]]){var s=document.createElement('span');s.className='ia-group';s.textContent=g[1];nav.insertBefore(s,all[g[0]])}});
 });
 document.querySelectorAll('.mobile-nav').forEach(function(nav){
  if(nav.dataset.ia)return; if(!nav.querySelector('a[href="/panel/"],a[href="/mis-tareas/"]'))return; nav.dataset.ia='1';
  var more=nav.querySelector('button');
  nav.innerHTML='';
  [[T.home,'/panel/',icons.home],[T.levels,'/niveles/',icons.levels],[T.sessions,'/sesiones/',icons.sessions],[T.tasks,'/mis-tareas/',icons.tasks]].forEach(function(x){
   var a=document.createElement('a');a.href=x[1];a.innerHTML=icon(x[2])+'<span>'+x[0]+'</span>';
   if(location.pathname===x[1]||(x[1]==='/sesiones/'&&location.pathname.indexOf('/sesiones/')===0)||(x[1]==='/niveles/'&&location.pathname==='/unidades/')){a.className='on';a.setAttribute('aria-current','page')}
   nav.appendChild(a);
  });
  if(more){more.innerHTML=icon(icons.more)+'<span>'+T.more+'</span>';if(!nav.querySelector('a.on'))more.classList.add('on');nav.appendChild(more)}
 });
}
function publicNav(){
 var header=document.querySelector('header .wrap.nav'); if(!header||header.dataset.iaMenu)return; header.dataset.iaMenu='1';
 var menu=header.querySelector('.menu'); if(!menu)return; menu.id=menu.id||'menu-principal';
 var btn=document.createElement('button');btn.type='button';btn.className='ia-menu-btn';btn.setAttribute('aria-label',T.openMenu);btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls',menu.id);
 btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
 var entrar=header.querySelector('.swm-entrar'); header.insertBefore(btn,entrar||null);
 function set(open){document.body.classList.toggle('ia-public-open',open);btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?T.closeMenu:T.openMenu)}
 btn.addEventListener('click',function(){set(!document.body.classList.contains('ia-public-open'))});
 menu.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.body.classList.contains('ia-public-open')){set(false);btn.focus()}});
 var journey=document.querySelector('.journey');
 if(journey&&!journey.previousElementSibling?.classList.contains('journey-label')){var lab=document.createElement('p');lab.className='journey-label';lab.textContent=T.onPage;journey.before(lab)}
}
function home(){
 if(location.pathname!=='/'&&location.pathname!=='/index.html')return;
 /* swm-student-repair-20261230: la portada ya tiene una sola sección
    #niveles; no se inserta otra ruta duplicada. Sus subniveles dejan de
    ser placeholders y enlazan a su unidad honesta (B1.1 activo). */
 var niveles=document.getElementById('niveles');
 if(niveles&&!niveles.dataset.ia){
  niveles.dataset.ia='1';
  niveles.querySelectorAll('.subcard').forEach(function(card){
   var code=(card.querySelector('b')||{}).textContent||'';
   var unit=unitData.find(function(u){return u[0]===code.trim()});
   if(!unit||card.tagName==='A')return;
   var a=document.createElement('a');a.className=card.className;a.href=unit[1];
   a.setAttribute('aria-label',code.trim()+' · '+(unit[2]?T.activeSoon:T.soonLbl));
   a.innerHTML=card.innerHTML;card.replaceWith(a);
  });
  var links=document.createElement('p');links.className='ia-home-links';
  links.innerHTML='<a href="/niveles/">'+T.levels+' <span class="ia-arrow" aria-hidden="true">→</span></a> <a href="/unidades/">'+T.units+' <span class="ia-arrow" aria-hidden="true">→</span></a>';
  niveles.appendChild(links);
 }
 /* d35-20261230: journey/hero anchors stay on the public preview;
    rewriting them sent visitors to gated routes. */
}
var unitData=[['A1.1','/sesiones/a1/a1-1/',0],['A1.2','/sesiones/a1/a1-2/',0],['A1.3','/sesiones/a1/a1-3/',0],['A2.1','/sesiones/a2/a2-1/',0],['A2.2','/sesiones/a2/a2-2/',0],['A2.3','/sesiones/a2/a2-3/',0],['B1.1','/sesiones/b1/b1-1/',1],['B1.2','/sesiones/b1/b1-2/',0],['B1.3','/sesiones/b1/b1-3/',0]];
function page(){
 var kind=document.body&&document.body.dataset.iaPage; if(!kind)return;
 var isLevels=kind==='niveles';
 var cards=isLevels?[['A1',T.a1,'/sesiones/a1/',0],['A2',T.a2,'/sesiones/a2/',0],['B1',T.b1,'/sesiones/b1/',1]].map(function(x){
  return '<article class="ia-card'+(x[3]?' is-active':'')+'"><span class="ia-tag">'+(x[3]?T.active:T.soon)+'</span><div class="ia-code">'+x[0]+'</div><h2>'+x[0]+'.1 · '+x[0]+'.2 · '+x[0]+'.3</h2><p>'+x[1]+'</p><a href="'+x[2]+'">'+T.seeLevel+' <span class="ia-arrow" aria-hidden="true">→</span></a></article>'}).join('')
 :unitData.map(function(x){return '<article class="ia-card'+(x[2]?' is-active':'')+'"><span class="ia-tag">'+(x[2]?T.active+' · 8 '+T.sessions:T.soon)+'</span><div class="ia-code">'+x[0]+'</div><h2>'+x[0]+'</h2><p>'+(x[2]?T.b1:T.preview+' · '+T.soon)+'</p><a href="'+x[1]+'">'+(x[2]?T.seeSessions:T.seeUnit)+' <span class="ia-arrow" aria-hidden="true">→</span></a></article>'}).join('');
 var keep=[document.getElementById('swm-theme-btn'),document.querySelector('.swm-lang')].filter(Boolean); keep.forEach(function(el){el.remove()});
 document.body.innerHTML='<div class="ia-shell"><header class="ia-top"><div class="ia-top-in"><a class="ia-brand" href="/"><img src="/assets/logo-mo.png" alt="" width="42" height="42"><span>Spanish with Mo</span></a><nav aria-label="'+T.mainNav+'"><a href="/panel/">'+T.home+'</a><a href="/niveles/"'+(isLevels?' aria-current="page"':'')+'>'+T.levels+'</a><a href="/unidades/"'+(!isLevels?' aria-current="page"':'')+'>'+T.units+'</a><a href="/sesiones/">'+T.sessions+'</a></nav></div></header><main class="ia-main" id="contenido"><nav class="ia-crumb" aria-label="'+T.crumb+'"><a href="/">'+T.home+'</a><span class="ia-arrow" aria-hidden="true">›</span><span aria-current="page">'+(isLevels?T.levels:T.units)+'</span></nav><ol class="ia-path" aria-label="'+T.routeLbl+'"><li'+(isLevels?' aria-current="step" class="on"':'')+'><a href="/niveles/">1 · '+T.levels+'</a></li><li'+(!isLevels?' aria-current="step" class="on"':'')+'><a href="/unidades/">2 · '+T.units+'</a></li><li><a href="/sesiones/">3 · '+T.sessions+'</a></li></ol><h1>'+(isLevels?T.levelsTitle:T.unitsTitle)+'</h1><p class="ia-lead">'+(isLevels?T.levelsLead:T.unitsLead)+'</p><div class="ia-grid">'+cards+'</div><p class="ia-note">'+T.note+'</p></main><nav class="ia-mobile" aria-label="'+T.mainAccess+'"><a href="/panel/">'+icon(icons.home)+'<span>'+T.home+'</span></a><a href="/niveles/"'+(isLevels?' class="on" aria-current="page"':'')+'>'+icon(icons.levels)+'<span>'+T.levels+'</span></a><a href="/sesiones/">'+icon(icons.sessions)+'<span>'+T.sessions+'</span></a><a href="/mis-tareas/">'+icon(icons.tasks)+'<span>'+T.tasks+'</span></a><a href="/aprendizaje/" aria-label="'+T.more+'">'+icon(icons.more)+'<span>'+T.more+'</span></a></nav></div>';
 var topIn=document.querySelector('.ia-top-in'); if(topIn)keep.forEach(function(el){topIn.appendChild(el)}); /* mandatory-20261230 keep theme/lang */
}
function sesiones(){
 if(location.pathname!=='/sesiones/'&&location.pathname!=='/sesiones')return;
 var content=document.querySelector('.content'); if(!content||content.dataset.ia)return; content.dataset.ia='1';
 var crumb=content.querySelector('.crumb'); if(crumb)crumb.innerHTML='<a href="/niveles/">'+T.levels+'</a> <span class="ia-arrow" aria-hidden="true">›</span> <a href="/unidades/">'+T.units+'</a> <span class="ia-arrow" aria-hidden="true">›</span> <span aria-current="page">'+T.sessions+'</span>';crumb.setAttribute('role','navigation');crumb.setAttribute('aria-label',T.crumb);
}
function run(){page();publicNav();home();enhanceNav();sesiones()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
new MutationObserver(function(){enhanceNav();sesiones()}).observe(document.documentElement,{childList:true,subtree:true});
})();
