(function(){
function build(c){
  if(c.getAttribute("data-globe"))return;c.setAttribute("data-globe","1");
  var links=[].slice.call(c.querySelectorAll("a"));if(!links.length)return;
  var N={ar:"العربية",en:"English",es:"Español"};
  var items=links.map(function(a){var l=(a.getAttribute("hreflang")||a.textContent.trim().toLowerCase().slice(0,2));return {l:l,h:a.getAttribute("href"),cur:a.getAttribute("aria-current")=="true"||a.getAttribute("aria-current")=="page"}});
  var w=document.createElement("div");w.className="gl-w";
  w.innerHTML='<button type="button" class="gl-b" aria-label="Idioma / Language / اللغة" aria-haspopup="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg></button><div class="gl-m" role="menu"></div>';
  var m=w.querySelector(".gl-m");
  items.forEach(function(i){var a=document.createElement("a");a.href=i.h;a.setAttribute("hreflang",i.l);a.setAttribute("role","menuitem");a.textContent=N[i.l]||i.l;if(i.l=="ar")a.setAttribute("dir","rtl");if(i.cur||document.documentElement.lang==i.l)a.className="on";a.addEventListener("click",function(){try{localStorage.setItem("swm_lang",i.l)}catch(e){}});m.appendChild(a)});
  c.innerHTML="";c.className=(c.className+" gl-host").trim();c.appendChild(w);
  var b=w.querySelector(".gl-b");b.onclick=function(e){e.stopPropagation();w.classList.toggle("o")};
  document.addEventListener("click",function(){w.classList.remove("o")});
}
var st=document.createElement("style");
st.textContent=".gl-host{overflow:visible!important;display:inline-flex!important;align-items:center;background:none!important;border:0!important;padding:0!important;box-shadow:none!important}.gl-w{position:relative;display:inline-block}.gl-b{width:38px;height:38px;border-radius:50%;border:1px solid #E7E3DA;background:#fff;color:#0A2540;display:grid;place-items:center;cursor:pointer;padding:0}.gl-b:hover{background:#F3EFE6}.gl-m{display:none;position:absolute;inset-inline-end:0;top:44px;min-width:140px;background:#fff;border:1px solid #E7E3DA;border-radius:14px;padding:6px;box-shadow:0 14px 34px -14px rgba(23,43,66,.4);z-index:99990}.gl-w.o .gl-m{display:block}.gl-m a{display:block!important;padding:9px 12px!important;border-radius:10px!important;font:500 13px Inter,system-ui,sans-serif!important;color:#0A2540!important;background:none!important;border:0!important;text-decoration:none}.gl-m a:hover{background:#F3EFE6!important}.gl-m a.on{background:rgba(232,160,74,.2)!important}";
document.head.appendChild(st);
function run(){[].slice.call(document.querySelectorAll(".langs")).forEach(build)}
if(document.readyState!="loading")run();else document.addEventListener("DOMContentLoaded",run);
})();
