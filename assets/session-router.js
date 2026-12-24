/* Spanish with Mo · session router: 7 sections as 7 routes (S1/S2 were one long scroll page).
   Shows one section at a time, menu marks current, Anterior/Siguiente at foot.
   Inner anchors (#esc1 etc.) still work: their section is shown and scrolled to. */
(function(){
 if(window.__swmSessionRouter)return; window.__swmSessionRouter=1;
 var ROUTES=["01-escucha","02-gramatica","03-video","04-vocabulario","05-conversacion","06-practica","07-cierre"];
 var NAMES=["01 Escucha","02 Gramática","03 Vídeo","04 Vocabulario y lectura","05 Conversación","06 Práctica","07 Cierre"];
 var secs=ROUTES.map(function(_,i){return document.getElementById("s"+(i+1))});
 if(secs.some(function(s){return !s}))return;
 var style=document.createElement("style");
 style.textContent=".swm-route-nav{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;margin:28px auto 40px;max-width:980px;padding:0 16px}"
 +".swm-route-nav a{background:#0E3A6E;color:#fff;text-decoration:none;font-weight:800;border-radius:999px;padding:12px 20px;border:2px solid #C9A227}"
 +".swm-route-nav a.off{opacity:.35;pointer-events:none}"
 +".step-link.on,.paso.on{outline:3px solid #C9A227;outline-offset:-3px}";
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
  var m=h.match(/^#\/(0[1-7])-/); if(m)return +m[1]-1;
  m=h.match(/^#s([1-7])$/); if(m)return +m[1]-1;
  if(h.length>1){var el=document.getElementById(h.slice(1));
   if(el){for(var i=0;i<7;i++)if(secs[i].contains(el))return i}}
  return 0;
 }
 function show(){
  var i=current(),h=location.hash||"";
  secs.forEach(function(s,j){s.style.display=j===i?"":"none"});
  document.querySelectorAll('a[href^="#/0"]').forEach(function(a){
   a.classList.toggle("on",a.getAttribute("href")==="#/"+ROUTES[i])});
  prev.textContent="← Anterior"+(i>0?": "+NAMES[i-1]:"");
  prev.href=i>0?"#/"+ROUTES[i-1]:"#/"+ROUTES[0];
  prev.className=i>0?"":"off";
  next.textContent=(i<6?"Siguiente: "+NAMES[i+1]:"Fin de la sesión")+" →";
  next.href=i<6?"#/"+ROUTES[i+1]:"#/"+ROUTES[6];
  next.className=i<6?"":"off";
  document.title=document.title.replace(/ · 0[1-7] [^·]*$/,"")+" · "+NAMES[i];
  var inner=h.length>1&&!h.startsWith("#/")&&!/^#s[1-7]$/.test(h)?document.getElementById(h.slice(1)):null;
  if(inner){inner.scrollIntoView()}else{window.scrollTo(0,0)}
 }
 if(!location.hash)try{history.replaceState(null,"","#/01-escucha")}catch(e){}
 addEventListener("hashchange",show);
 show();
})();
