(function(){if(window.__swmNav)return;window.__swmNav=1;
var s=document.createElement('style');s.textContent=
'html{scroll-behavior:smooth}body{overflow-x:hidden}img{max-width:100%}'+
'header nav,nav{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1rem}'+
'.swm-back{position:fixed;left:14px;top:74px;z-index:9999;display:inline-flex;align-items:center;gap:.45rem;background:#0E3A6E;color:#fff;border:2px solid #C9A227;border-radius:999px;padding:.65rem 1.1rem;font:700 14px system-ui,sans-serif;box-shadow:0 8px 24px rgba(14,58,110,.35);cursor:pointer}'+
'.swm-back:hover{background:#1A5FA0}.swm-back:focus-visible{outline:3px solid #C9A227;outline-offset:2px}'+
'@media(max-width:900px){.swm-back{left:10px!important;top:auto;bottom:10px}}@media(max-width:480px){.swm-back{left:10px;bottom:10px;padding:.55rem .9rem;font-size:13px}}'+
'@media print{.swm-back{display:none}}';
document.head.appendChild(s);
if(location.pathname==='/'||location.pathname==='/index.html')return;
var b=document.createElement('button');b.type='button';b.className='swm-back';
b.innerHTML='<span aria-hidden="true">←</span> Volver';b.setAttribute('aria-label','Volver a la página anterior');
b.onclick=function(){if(history.length>1)history.back();else location.href='/'};
if(location.pathname.indexOf('/app')===0&&window.innerWidth>900)b.style.left='252px';document.body.appendChild(b);})();
