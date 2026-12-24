(function(){if(window.__swmNav)return;window.__swmNav=1;
var s=document.createElement('style');s.textContent=
'html{scroll-behavior:smooth}body{overflow-x:hidden}img{max-width:100%}'+
'header nav,nav{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1rem}'+
'.swm-back{display:inline-flex;align-items:center;gap:.45rem;background:#0E3A6E;color:#fff;border:2px solid #C9A227;border-radius:999px;padding:.5rem 1rem;font:700 14px system-ui,sans-serif;box-shadow:0 4px 14px rgba(14,58,110,.25);cursor:pointer;margin:0 0 14px}'+
'.swm-back:hover{background:#1A5FA0}.swm-back:focus-visible{outline:3px solid #C9A227;outline-offset:2px}'+
'@media print{.swm-back{display:none}}';
document.head.appendChild(s);
if(location.pathname==='/'||location.pathname==='/index.html')return;
var b=document.createElement('button');b.type='button';b.className='swm-back';
b.innerHTML='<span aria-hidden="true">←</span> Volver';b.setAttribute('aria-label','Volver a la página anterior');
b.onclick=function(){if(history.length>1)history.back();else location.href='/'};
function place(){
  var main=document.querySelector('main');
  if(main){if(b.parentNode!==main)main.insertBefore(b,main.firstChild);return true;}
  return false;
}
if(!place()){
  var tries=0;
  var iv=setInterval(function(){tries++;if(place()||tries>40){clearInterval(iv);if(!b.parentNode)document.body.insertBefore(b,document.body.firstChild);}},250);
}
})();
