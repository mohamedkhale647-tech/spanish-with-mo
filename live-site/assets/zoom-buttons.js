(function(){
  var LABELS={1:'Zoom · Parte 1',2:'Zoom · Parte 2'};
  function isTeacher(){
    try{
      return document.documentElement.classList.contains('present') ||
             new URLSearchParams(location.search).has('teacher') ||
             localStorage.getItem('swm_teacher_mode')==='1';
    }catch(e){ return false; }
  }
  function build(settings){
    var host=document.createElement('section');
    host.className='swm-zoom-block';
    host.setAttribute('aria-label','Enlaces de Zoom de la clase');
    var title=document.createElement('p');
    title.className='swm-zoom-title';
    title.textContent='Clase en directo (Zoom)';
    host.appendChild(title);
    var row=document.createElement('div');
    row.className='swm-zoom-row';
    var any=false;
    [1,2].forEach(function(n){
      var url=(n===1? (settings.zoom_url1||settings.zoom_url) : (settings.zoom_url2||''))||'';
      url=String(url).trim();
      if(url){
        var a=document.createElement('a');
        a.className='swm-zoom-btn';
        a.href=url; a.target='_blank'; a.rel='noopener';
        a.textContent=LABELS[n];
        row.appendChild(a); any=true;
      }
    });
    if(any){ host.appendChild(row); return host; }
    if(!isTeacher()){ return null; }
    var note=document.createElement('p');
    note.className='swm-zoom-empty';
    note.textContent='Sin enlace de Zoom configurado para esta sesión. El profesor lo añade en el panel de clase.';
    host.appendChild(note);
    return host;
  }
  function clipFallbacks(){
    var frames=document.querySelectorAll('iframe[src*="youtube"],iframe[src*="youtu.be"]');
    Array.prototype.forEach.call(frames,function(f){
      if(f.dataset.swmFallback==='1') return;
      f.dataset.swmFallback='1';
      var m=/(?:embed\/|v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/.exec(f.src||'');
      if(!m) return;
      var p=document.createElement('p');
      p.className='swm-clip-fallback';
      p.innerHTML='Si el vídeo no carga (por ejemplo en una red que bloquea YouTube), '+
        '<a href="https://www.youtube.com/watch?v='+m[1]+'" target="_blank" rel="noopener">ábrelo en YouTube</a>.';
      f.insertAdjacentElement('afterend',p);
    });
  }
  function styles(){
    if(document.getElementById('swm-zoom-css')) return;
    var st=document.createElement('style');
    st.id='swm-zoom-css';
    st.textContent=
      '.swm-zoom-block{margin:16px 0;padding:14px 16px;border:1px solid #dfd8ca;border-radius:14px;background:#fffdf7}'+
      '.swm-zoom-title{margin:0 0 10px;font:600 12px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#b5892e}'+
      '.swm-zoom-row{display:flex;flex-wrap:wrap;gap:10px}'+
      '.swm-zoom-btn{display:inline-block;padding:11px 18px;border-radius:999px;background:#2b4a6f;color:#fff;text-decoration:none;font:600 14px/1 Inter,system-ui,sans-serif;min-height:44px;line-height:22px}'+
      '.swm-zoom-btn:hover{background:#1f3752}'+
      '.swm-zoom-empty{margin:0;font-size:14px;color:#5a6260}'+
      '.swm-clip-fallback{margin:6px 0 0;font-size:13px;color:#5a6260}'+
      '.swm-clip-fallback a{color:#135d66;text-decoration:underline}';
    document.head.appendChild(st);
  }
  function mount(settings){
    if(document.querySelector('.swm-zoom-block')) return;
    var block=build(settings);
    if(!block) return;
    var anchor=document.querySelector('main.wrap')||document.body;
    var head=anchor.querySelector('.crumb');
    if(head&&head.parentNode===anchor){ anchor.insertBefore(block, head.nextSibling); }
    else { anchor.insertBefore(block, anchor.firstChild); }
  }
  function start(){
    styles();
    clipFallbacks();
    fetch('/assets/class-settings.json',{cache:'no-store'})
      .then(function(r){ return r.ok? r.json(): {}; })
      .catch(function(){ return {}; })
      .then(function(s){ mount(s||{}); })
      .catch(function(){ mount({}); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start);
  else start();
})();
