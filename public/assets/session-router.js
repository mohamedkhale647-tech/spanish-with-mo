/* swm-session-router-visible-20261229 · swm-session-router-shape-20261229
   Spanish with Mo · session router: 7 sections as 7 routes (S1/S2 were one long scroll page).
   Shows one section at a time, menu marks current, Anterior/Siguiente at foot.
   Inner anchors (#esc1 etc.) still work: their section is shown and scrolled to. */
(function(){
 if(window.__swmSessionRouter)return; window.__swmSessionRouter=1;
 var ROUTES=["01-escucha","02-gramatica","03-video","04-vocabulario","05-conversacion","06-practica","07-cierre"];
 var NAMES=["01 Escucha","02 Gramática","03 Vídeo","04 Vocabulario y lectura","05 Conversación","06 Práctica","07 Cierre"];
 var secs=ROUTES.map(function(_,i){return document.getElementById("s"+(i+1))});
 if(secs.some(function(s){return !s}))return;
 var baseTitle=document.title.replace(/ · 0[1-7] [^·]*$/,"");
 var firstShow=true,lastI=0;
 function hashId(h){try{return decodeURIComponent(h.slice(1))}catch(e){return h.slice(1)}}
 function canonical(i){try{history.replaceState(null,"","#/"+ROUTES[i])}catch(e){}}
 function pauseHidden(i){secs.forEach(function(sec,j){if(j===i)return;sec.querySelectorAll("audio,video").forEach(function(m){if(!m.paused)m.pause()})})}
 var style=document.createElement("style");
 style.textContent=".swm-route-nav{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;margin:28px auto 40px;max-width:980px;padding:0 16px}"
 +".swm-route-nav a{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;min-height:52px;background:#0F2744;color:#fff;text-decoration:none;font-weight:800;border-radius:999px;padding:12px 22px;border:2px solid #C99A2E;box-shadow:0 8px 22px rgba(15,39,68,.28);transition:background .18s ease,color .18s ease,transform .18s ease}"
 +".swm-route-nav a:hover{background:#C99A2E;color:#0F2744}.swm-route-nav a:active{transform:translateY(1px)}"
 +".swm-route-nav a:focus-visible{outline:3px solid #C99A2E;outline-offset:3px;box-shadow:0 0 0 6px rgba(15,39,68,.85)}"
 +".swm-route-nav a.off{background:#FAF8F3;color:#5d6b7a;border:2px dashed #8A6A1F;box-shadow:none;pointer-events:none}"
 +"[dir=\"rtl\"] .swm-route-arrow{display:inline-block;transform:scaleX(-1)}"
 +"html[data-theme=\"dark\"] .swm-route-nav a,html[data-swm-theme=\"dark\"] .swm-route-nav a{background:#000;color:#fff;border-color:#C99A2E}"
 +"html[data-theme=\"dark\"] .swm-route-nav a:hover,html[data-swm-theme=\"dark\"] .swm-route-nav a:hover{background:#C99A2E;color:#000}"
 +"html[data-theme=\"dark\"] .swm-route-nav a.off,html[data-swm-theme=\"dark\"] .swm-route-nav a.off{background:#000;color:#c8d3df;border-color:#8A6A1F}"
 +"@media(max-width:640px){.swm-route-nav{gap:10px;padding:0 12px}.swm-route-nav a{flex:1 1 0;padding:12px;font-size:15px;text-align:center}}"
 +"@media(prefers-reduced-motion:reduce){.swm-route-nav a{transition:none}}"
 +"@media print{.swm-route-nav{display:none}}"
 +".step-link.on,.paso.on{outline:3px solid #C99A2E;outline-offset:-3px}";
 document.head.appendChild(style);
 document.querySelectorAll('a[href^="#s"]').forEach(function(a){
  var m=(a.getAttribute("href")||"").match(/^#s([1-7])$/);
  if(m)a.setAttribute("href","#/"+ROUTES[+m[1]-1]);
 });
 var nav=document.createElement("nav");nav.className="swm-route-nav";nav.setAttribute("aria-label","Anterior y siguiente");
 var prev=document.createElement("a"),next=document.createElement("a");
 nav.appendChild(prev);nav.appendChild(next);
 var main=document.querySelector("main")||document.body;
 main.appendChild(nav);
 function current(){
  var h=location.hash||"";
  var r=ROUTES.indexOf(h.slice(2));
  if(h.indexOf("#/")===0&&r>=0)return r;
  var m=h.match(/^#s([1-7])$/); if(m)return +m[1]-1;
  if(h.length>1&&h.indexOf("#/")!==0){var el=document.getElementById(hashId(h));
   if(el){for(var i=0;i<7;i++)if(secs[i].contains(el))return i;
    return lastI}}
  return 0;
 }
 function isInner(h){
  if(h.length<=1||h.indexOf("#/")===0||/^#s[1-7]$/.test(h))return null;
  return document.getElementById(hashId(h));
 }
 function show(){
  var i=current(),h=location.hash||"";lastI=i;
  secs.forEach(function(s,j){s.style.display=j===i?"":"none"});
  pauseHidden(i);
  document.querySelectorAll('a[href^="#/0"]').forEach(function(a){
   if(a.closest(".swm-route-nav"))return;
   var on=a.getAttribute("href")==="#/"+ROUTES[i];
   a.classList.toggle("on",on);
   if(on)a.setAttribute("aria-current","step");else a.removeAttribute("aria-current")});
  prev.innerHTML='<span aria-hidden="true" class="swm-route-arrow">←</span> Anterior'+(i>0?": "+NAMES[i-1]:"");
  prev.href=i>0?"#/"+ROUTES[i-1]:"#/"+ROUTES[0];
  prev.className=i>0?"":"off";
  prev.setAttribute("aria-label",i>0?"Anterior: "+NAMES[i-1]:"Anterior: estás en la primera sección");
  if(i>0){prev.removeAttribute("aria-disabled");prev.removeAttribute("tabindex")}else{prev.setAttribute("aria-disabled","true");prev.setAttribute("tabindex","-1")}
  next.innerHTML=(i<6?"Siguiente: "+NAMES[i+1]:"Fin de la sesión")+' <span aria-hidden="true" class="swm-route-arrow">→</span>';
  next.href=i<6?"#/"+ROUTES[i+1]:"#/"+ROUTES[6];
  next.className=i<6?"":"off";
  next.setAttribute("aria-label",i<6?"Siguiente: "+NAMES[i+1]:"Fin de la sesión: estás en la última sección");
  if(i<6){next.removeAttribute("aria-disabled");next.removeAttribute("tabindex")}else{next.setAttribute("aria-disabled","true");next.setAttribute("tabindex","-1")}
  document.title=baseTitle+" · "+NAMES[i];
  var inner=isInner(h);
  var outside=inner&&!secs.some(function(sec){return sec.contains(inner)});
  if(!inner&&h!=="#/"+ROUTES[i])canonical(i);
  if(inner){inner.scrollIntoView()}
  else if(!firstShow){
   window.scrollTo(0,0);
   var head=secs[i].querySelector("h1,h2,h3")||secs[i];
   if(!head.hasAttribute("tabindex"))head.setAttribute("tabindex","-1");
   try{head.focus({preventScroll:true})}catch(e){head.focus()}
  }
  firstShow=false;
 }
 if(!location.hash)try{history.replaceState(null,"","#/01-escucha")}catch(e){}
 [prev,next].forEach(function(a){a.addEventListener("click",function(e){
   if(a.getAttribute("aria-disabled")==="true")e.preventDefault()})});
 addEventListener("hashchange",show);
 show();
})();
