/* swm-nav-volver-visible-20261229 + swm-nav-shape-visible-20261229: Volver honesto — solo history.back()
   cuando la página anterior es del propio sitio; si el alumno llegó directo
   (Google/WhatsApp/Facebook) el botón dice «Volver al inicio» y va a la
   portada, nunca lo saca del sitio. Sin reglas globales nav/body que
   rompían el header sticky y el menú del tema. */
(function(){if(window.__swmNav)return;window.__swmNav=1;
var s=document.createElement('style');s.textContent=
'html{scroll-behavior:smooth}'+
'.swm-back{position:fixed;inset-inline-start:14px;top:74px;z-index:9999;display:inline-flex;align-items:center;justify-content:center;gap:.45rem;min-height:48px;background:#0F2744;color:#fff;border:2px solid #C99A2E;border-radius:999px;padding:.65rem 1.15rem;font:700 14px Archivo,system-ui,sans-serif;box-shadow:0 8px 24px rgba(15,39,68,.35);cursor:pointer;transition:background .18s ease,color .18s ease,transform .18s ease}'+
'.swm-back:hover{background:#C99A2E;color:#0F2744}.swm-back:active{transform:translateY(1px)}'+
'.swm-back:focus-visible{outline:3px solid #C99A2E;outline-offset:3px;box-shadow:0 0 0 6px rgba(15,39,68,.85)}'+
'.swm-back[disabled]{opacity:.65;cursor:wait}'+
'[dir="rtl"] .swm-back>span{display:inline-block;transform:scaleX(-1)}'+
'html[data-theme="dark"] .swm-back,html[data-swm-theme="dark"] .swm-back{background:#000;color:#fff;border-color:#C99A2E}'+
'html[data-theme="dark"] .swm-back:hover,html[data-swm-theme="dark"] .swm-back:hover{background:#C99A2E;color:#000}'+
'@media(max-width:900px){.swm-back{inset-inline-start:10px!important;top:auto;bottom:calc(10px + env(safe-area-inset-bottom,0px))}body.swm-has-back{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}}'+
'@media(max-width:480px){.swm-back{inset-inline-start:10px;padding:.65rem 1rem;font-size:14px}}'+
'@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.swm-back{transition:none}}'+
'@media print{.swm-back{display:none}}';
(document.head||document.documentElement).appendChild(s);
if(location.pathname==='/'||location.pathname==='/index.html')return;
function puedeVolver(){
  if(!(history.length>1)||!document.referrer)return false;
  try{var r=new URL(document.referrer);
    if(r.origin!==location.origin||r.href===location.href)return false;
    /* Nunca «volver» a una puerta de acceso/API/404: eso es un bucle, no
       la página anterior útil. En ese caso el botón va al inicio. */
    if(/^\/(login|register|forgot-password|reset-password|mfa|api)(\/|$)/.test(r.pathname))return false;
    if(r.pathname==='/404.html')return false;
    return true;
  }catch(e){return false}
}
function montar(){
  /* D79 header-fix: una sola salida por página — si la cabecera ya trae
     su enlace .back (clase: Volver a la app, vídeos: Inicio), no montar
     la píldora flotante duplicada que tapaba la cabecera al hacer scroll. */
  if(!document.body||document.querySelector('.swm-back')||document.querySelector('header .back,.sitebar .back'))return;
  var volver=puedeVolver();
  var b=document.createElement('button');b.type='button';b.className='swm-back';
  b.innerHTML='<span aria-hidden="true">←</span> '+(volver?'Volver':'Volver al inicio');
  b.setAttribute('aria-label',volver?'Volver a la página anterior':'Volver al inicio');
  var yendo=false;
  function pintar(){
    b.innerHTML='<span aria-hidden="true">←</span> '+(volver?'Volver':'Volver al inicio');
    b.setAttribute('aria-label',volver?'Volver a la página anterior':'Volver al inicio');
  }
  function restaurar(){
    yendo=false;b.disabled=false;b.removeAttribute('aria-busy');
  }
  b.onclick=function(){
    if(yendo)return;yendo=true;
    b.disabled=true;b.setAttribute('aria-busy','true');
    if(!volver){location.href='/';return}
    var antes=location.href;
    history.back();
    /* Si el navegador no navegó (historial reemplazado/bfcache), el botón
       no queda muerto: se restaura y el siguiente toque va al inicio. */
    setTimeout(function(){
      if(location.href===antes&&document.visibilityState==='visible'){
        volver=false;pintar();restaurar();
      }
    },2500);
  };
  addEventListener('pageshow',function(e){if(e.persisted)restaurar()});
  document.body.classList.add('swm-has-back');
  /* Orden de teclado honesto: tras la cabecera y antes del contenido,
     no al final del documento aunque se pinte flotante. */
  var main=document.querySelector('main');
  if(main&&main.parentNode)main.parentNode.insertBefore(b,main);
  else document.body.appendChild(b);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',montar);
else montar();
})();
