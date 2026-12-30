/* swm-session-shell-date-nav-visible-20261229
   Spanish with Mo · session header shell (visible batch 2026-12-28)
   Sesión 6 already ships Presentar/Panel/بالعربي/Libro; the other
   B1.1 sessions only had reloj + Empezar la clase. This adds the same
   header actions there, with real behavior, and keyboard support for
   the step pills everywhere. No auth, no data, no content changes. */
(function () {
  if (!/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname)) return;

  function build() {
    if (!document.body || document.body.dataset.swmShell) return;
    var actions = document.querySelector('.top-actions,.derecha');
    if (!actions) return;
    document.body.dataset.swmShell = '1';

    /* Skip link to the lesson body */
    var main = document.querySelector('main');
    if (main && !document.querySelector('.swm-skip')) {
      if (!main.id) main.id = 'contenido-sesion';
      var skip = document.createElement('a');
      skip.className = 'swm-skip';
      skip.href = '#' + main.id;
      skip.textContent = 'Saltar a la sesión';
      skip.addEventListener('click', function (e) {
        e.preventDefault();
        var visible = [].slice.call(document.querySelectorAll('#s1,#s2,#s3,#s4,#s5,#s6,#s7')).filter(function (s) {
          return !s.hidden && s.style.display !== 'none';
        })[0] || main;
        var head = visible.querySelector('h1,h2,h3') || visible;
        if (!head.hasAttribute('tabindex')) head.setAttribute('tabindex', '-1');
        head.scrollIntoView();
        try { head.focus({ preventScroll: true }); } catch (err) { head.focus(); }
      });
      document.body.insertBefore(skip, document.body.firstChild);
    }

    var status = document.createElement('span');
    status.className = 'swm-shell-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
    document.body.appendChild(status);

    /* Real date/time of today (not an invented session date): only
       Sesión 6 shipped a Fecha pill; the other seven had none. */
    if (!document.querySelector('.fechas-sesion,.swm-fecha-hoy')) {
      var fecha = document.createElement('span');
      fecha.className = 'swm-fecha-hoy';
      var fechaTime = document.createElement('time');
      fecha.appendChild(document.createTextNode('Hoy: '));
      fecha.appendChild(fechaTime);
      var paintFecha = function () {
        var now = new Date();
        var dd = ('0' + now.getDate()).slice(-2), mm = ('0' + (now.getMonth() + 1)).slice(-2);
        var hh = ('0' + now.getHours()).slice(-2), mi = ('0' + now.getMinutes()).slice(-2);
        fechaTime.dateTime = now.getFullYear() + '-' + mm + '-' + dd + 'T' + hh + ':' + mi;
        fechaTime.textContent = dd + '/' + mm + '/' + now.getFullYear() + ' · ' + hh + ':' + mi;
      };
      paintFecha();
      setInterval(paintFecha, 30000);
      var relojEl = actions.querySelector('.reloj,#reloj');
      if (relojEl) actions.insertBefore(fecha, relojEl); else actions.appendChild(fecha);
    }

    /* Only inject where the session does not already ship the actions
       (Sesión 6 keeps its own Presentar/Panel/بالعربي handlers). */
    if (!document.getElementById('botonPresentar')) {
      var frag = document.createDocumentFragment();

      var presentar = document.createElement('button');
      presentar.type = 'button';
      presentar.id = 'shellPresentar';
      presentar.textContent = 'Presentar';
      presentar.setAttribute('aria-pressed', 'false');
      presentar.title = 'Pantalla completa para presentar la sesión';

      var panel = document.createElement('a');
      panel.id = 'shellPanel';
      panel.href = '/panel/';
      panel.textContent = 'Panel';

      var arabe = document.createElement('button');
      arabe.type = 'button';
      arabe.id = 'shellArabe';
      arabe.lang = 'ar';
      arabe.setAttribute('aria-pressed', 'false');
      arabe.title = 'Mostrar u ocultar el apoyo en árabe';
      arabe.innerHTML = '<span class="punto" aria-hidden="true"></span>بالعربي';

      frag.appendChild(presentar);
      frag.appendChild(panel);
      frag.appendChild(arabe);
      actions.insertBefore(frag, actions.firstChild);

      /* Presentar: fullscreen + focused reading; Esc / button exits.
         If fullscreen is unavailable the focused mode still applies. */
      /* swm-shell-present-visible-20261229: fullscreen is promise-safe
         (some browsers return undefined), failure is said honestly,
         and exiting restores the exact scroll place + focus. */
      var wasFullscreen = false, savedScroll = null;
      function setPresenting(on, note) {
        document.body.classList.toggle('swm-presentando', on);
        presentar.setAttribute('aria-pressed', on ? 'true' : 'false');
        status.textContent = on
          ? 'Modo Presentar activado' + (note ? ' (' + note + ')' : '')
          : 'Modo Presentar desactivado';
        if (!on && savedScroll !== null) {
          window.scrollTo(0, savedScroll);
          savedScroll = null;
          presentar.focus();
        }
      }
      presentar.addEventListener('click', function () {
        var on = !document.body.classList.contains('swm-presentando');
        if (on) {
          savedScroll = window.scrollY || window.pageYOffset || 0;
          setPresenting(true);
          window.scrollTo(0, 0);
          var req = document.documentElement.requestFullscreen;
          if (!req) {
            setPresenting(true, 'este navegador no permite pantalla completa');
          } else {
            try {
              var r = req.call(document.documentElement);
              if (r && typeof r.then === 'function') {
                r.then(function () { wasFullscreen = !!document.fullscreenElement; })
                 .catch(function () {
                   wasFullscreen = false;
                   if (document.body.classList.contains('swm-presentando')) {
                     setPresenting(true, 'sin pantalla completa: el navegador la rechazó');
                   }
                 });
              } else {
                wasFullscreen = !!document.fullscreenElement;
              }
            } catch (e) {
              wasFullscreen = false;
              setPresenting(true, 'sin pantalla completa: el navegador la rechazó');
            }
          }
        } else {
          setPresenting(false);
          if (document.fullscreenElement && document.exitFullscreen) {
            try {
              var x = document.exitFullscreen();
              if (x && typeof x.catch === 'function') x.catch(function () {});
            } catch (e) {}
          }
          wasFullscreen = false;
        }
      });
      document.addEventListener('fullscreenchange', function () {
        if (!document.fullscreenElement && wasFullscreen) {
          wasFullscreen = false;
          if (document.body.classList.contains('swm-presentando')) setPresenting(false);
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && document.body.classList.contains('swm-presentando') && !document.fullscreenElement) {
          setPresenting(false);
        }
      });

      /* بالعربي: open/close every Arabic support block at once.
         Blocks the student opened by hand stay as they were when
         turning off only if they were already open before. */
      var openedByShell = [];
      arabe.addEventListener('click', function () {
        var on = arabe.getAttribute('aria-pressed') !== 'true';
        arabe.setAttribute('aria-pressed', on ? 'true' : 'false');
        document.body.classList.toggle('con-arabe', on);
        if (on) {
          openedByShell = [];
          /* Every Arabic support block, not only .ar-det: the Vídeo
             blocks are details.arabe-video and stayed closed before. */
          document.querySelectorAll('details.ar-det,details.arabe-video').forEach(function (d) {
            if (!d.open) { d.open = true; openedByShell.push(d); }
          });
          status.textContent = 'Apoyo en árabe visible · ' + document.querySelectorAll('details.ar-det[open],details.arabe-video[open]').length + ' bloques abiertos';
        } else {
          openedByShell.forEach(function (d) { d.open = false; });
          openedByShell = [];
          status.textContent = 'Apoyo en árabe oculto';
        }
      });
    } else {
      /* Sesión 6: wire Panel to its board for assistive tech. */
      var tablero = document.getElementById('botonTablero');
      if (tablero && document.getElementById('panelTablero')) {
        tablero.setAttribute('aria-controls', 'panelTablero');
      }
    }

    /* Step pills: arrow-key navigation + keep the active pill in view
       inside the horizontal strip (mobile). RTL arrows follow the
       visual direction. */
    var pills = [].slice.call(document.querySelectorAll('.stepbar .step-link,.menu-pasos .paso')).slice(0, 7);
    pills.forEach(function (pill, i) {
      pill.addEventListener('keydown', function (e) {
        var rtl = document.documentElement.dir === 'rtl' || document.body.dir === 'rtl';
        var next = null;
        if (e.key === 'ArrowRight') next = pills[i + (rtl ? -1 : 1)];
        else if (e.key === 'ArrowLeft') next = pills[i + (rtl ? 1 : -1)];
        else if (e.key === 'Home') next = pills[0];
        else if (e.key === 'End') next = pills[pills.length - 1];
        if (next) { e.preventDefault(); next.focus(); }
      });
    });
    function revealActive() {
      var active = pills.filter(function (p) {
        return p.getAttribute('aria-current') === 'step' || p.classList.contains('act') || p.classList.contains('activo') || p.classList.contains('on');
      })[0];
      if (!active) return;
      var strip = active.parentElement;
      if (strip && strip.scrollWidth > strip.clientWidth) {
        active.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    }
    revealActive();
    window.addEventListener('hashchange', function () { setTimeout(revealActive, 60); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
  /* swm-theme.js injects Libro/night/lang after load; run once more
     so order/hierarchy settle with the final header. */
  window.addEventListener('load', function () { setTimeout(build, 300); });
})();

/* 2026-12-29 lesson section navigation: progress, prev/next section,
   return to panel/sessions, prev/next lesson. Content untouched.
   swm-lesson-nav-visible-20261229: hash routes (#s1 and #/01-escucha),
   RTL arrows, descriptive labels, progress valuetext. */
(function(){
  var m=location.pathname.match(/b11-s0([1-8])-/); if(!m) return;
  var names=['01 Escucha','02 Gramática','03 Vídeo','04 Vocabulario y lectura','05 Conversación','06 Práctica','07 Cierre'];
  var routes=['01-escucha','02-gramatica','03-video','04-vocabulario','05-conversacion','06-practica','07-cierre'];
  function rtl(){return document.documentElement.dir==='rtl'||document.body&&document.body.dir==='rtl'}
  function hashIndex(sections){
    var h=location.hash||'';
    var m=h.match(/^#s([1-7])$/)||h.match(/^#\/0([1-7])-/);
    if(m)return Number(m[1])-1;
    if(/^#\//.test(h)||/^#s\d/.test(h))return 0;
    if(h.length>1&&sections){
      var id=h.slice(1),el=null;
      try{el=document.getElementById(decodeURIComponent(id))}catch(e){el=document.getElementById(id)}
      if(el){for(var i=0;i<sections.length;i++)if(sections[i].el.contains(el))return sections[i].i}
    }
    return -1;
  }
  function buildNav(){
    if(document.querySelector('.swm-lesson-nav')) return;
    var sections=names.map(function(name,i){return {el:document.getElementById('s'+(i+1)),i:i,name:name}}).filter(function(x){return x.el});
    if(sections.length<2) return;
    var n=Number(m[1]);
    var nav=document.createElement('nav'); nav.className='swm-lesson-nav'; nav.setAttribute('aria-label','Navegación de la sesión');
    nav.innerHTML='<div class="swm-lesson-progress"><span class="swm-lesson-step" role="status" aria-live="polite"></span><div class="swm-lesson-bar" role="progressbar" aria-label="Avance en la sesión" aria-valuemin="1" aria-valuemax="'+sections.length+'" aria-valuenow="1"><i></i></div></div>'
      +'<div class="swm-lesson-actions"><button type="button" class="swm-lesson-prev"></button><a href="/panel/">Inicio</a><a href="/sesiones/">Mis sesiones</a><a href="/repaso/">Repaso</a><button type="button" class="swm-lesson-next"></button></div>'
      +'<div class="swm-lesson-switch"></div>';
    (document.querySelector('main')||document.body).appendChild(nav);
    var current=0;
    var step=nav.querySelector('.swm-lesson-step'),bar=nav.querySelector('.swm-lesson-bar'),fill=nav.querySelector('.swm-lesson-bar i');
    var prev=nav.querySelector('.swm-lesson-prev'),next=nav.querySelector('.swm-lesson-next'),sw=nav.querySelector('.swm-lesson-switch');
    function renderSwitch(){
      var back=rtl()?'→':'←',fwd=rtl()?'←':'→';
      /* Switch goes to the catalog detail, where the real open state
         for the group is shown; never straight into the next lesson. */
      sw.innerHTML=(n>1?'<a href="/sesiones/b1/b1-1/0'+(n-1)+'/" aria-label="Ver estado de la Sesión 0'+(n-1)+'">'+back+' Sesión 0'+(n-1)+' · ver estado</a>':'<span></span>')
        +(n<8?'<a href="/sesiones/b1/b1-1/0'+(n+1)+'/" aria-label="Ver estado de la Sesión 0'+(n+1)+'">Sesión 0'+(n+1)+' · ver estado '+fwd+'</a>':'<a href="/progreso/">Mi progreso '+fwd+'</a>');
    }
    function set(pos,scroll,syncHash){
      current=Math.max(0,Math.min(sections.length-1,pos));
      var cur=sections[current],back=rtl()?'→':'←',fwd=rtl()?'←':'→';
      step.textContent='Paso '+(current+1)+' de '+sections.length+' · '+cur.name;
      bar.setAttribute('aria-valuenow',String(current+1));
      bar.setAttribute('aria-valuetext','Paso '+(current+1)+' de '+sections.length+': '+cur.name);
      fill.style.width=Math.round(100*(current+1)/sections.length)+'%';
      prev.disabled=current===0;
      prev.textContent=current===0?back+' Anterior':back+' '+sections[current-1].name;
      prev.setAttribute('aria-label',current===0?'Anterior, no hay paso anterior':'Anterior: '+sections[current-1].name);
      next.textContent=current===sections.length-1?'Ir a Repaso '+fwd:sections[current+1].name+' '+fwd;
      next.setAttribute('aria-label',current===sections.length-1?'Ir a Repaso':'Siguiente: '+sections[current+1].name);
      renderSwitch();
      if(syncHash&&history.replaceState){
        var hash=/^#\/0[1-7]-/.test(location.hash)?'#/'+routes[cur.i]:'#s'+(cur.i+1);
        if(location.hash!==hash)history.replaceState(null,'',hash);
      }
      /* swm-lesson-nav-lock-visible-20261229: el scroll suave pasa por
         secciones intermedias y el IntersectionObserver movía «current»
         hasta el final, así Anterior saltaba de Paso 2 a Paso 6. */
      if(scroll){nav._lockUntil=Date.now()+1200;cur.el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
    }
    prev.addEventListener('click',function(){set(current-1,true,true)});
    next.addEventListener('click',function(){if(current===sections.length-1){location.href='/repaso/'}else set(current+1,true,true)});
    var fromHash=hashIndex(sections);
    var startPos=sections.findIndex(function(x){return x.i===fromHash});
    set(startPos>=0?startPos:0,false,false);
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){if(Date.now()<(nav._lockUntil||0))return;es.forEach(function(e){if(e.isIntersecting){var pos=sections.findIndex(function(x){return x.el===e.target});if(pos>=0&&pos!==current)set(pos,false,false)}})},{rootMargin:'-35% 0px -55% 0px'});
      sections.forEach(function(x){io.observe(x.el)});
    }
    window.addEventListener('hashchange',function(){var pos=sections.findIndex(function(x){return x.i===hashIndex(sections)});if(pos>=0)set(pos,false,false)});
    if('MutationObserver' in window){
      new MutationObserver(function(){set(current,false,false)}).observe(document.documentElement,{attributes:true,attributeFilter:['dir','lang']});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildNav);else buildNav();
  window.addEventListener('load',function(){setTimeout(buildNav,350)});
})();

/* 2026-12-29 lesson timers: speaking turns, reading block, class clock
   and Sesión 6 pair timer used to count setInterval ticks, so a hidden
   or throttled tab stretched the turn. Capture-phase layer below owns
   those buttons with a real clock; content and fixed S6 texts are
   untouched. swm-lesson-timers-visible-20261229 */
(function(){
  if(!/\/es\/clase\/b11-s0[1-8]-/.test(location.pathname))return;
  var states=new WeakMap(),running=new Set();
  function fmt(sec){sec=Math.max(0,Math.ceil(sec));return Math.floor(sec/60)+':'+('0'+(sec%60)).slice(-2)}
  function fmtClock(sec){sec=Math.max(0,Math.floor(sec));return ('0'+Math.floor(sec/60)).slice(-2)+':'+('0'+(sec%60)).slice(-2)+' / 120 min'}
  function stop(st){if(st.iv)clearInterval(st.iv);st.iv=null;running.delete(st)}
  function buzz(){try{if(navigator.vibrate)navigator.vibrate(120)}catch(e){}}
  function paint(st){
    if(st.kind==='up'){st.out.textContent=fmtClock(st.elapsed+(st.endsAt?Math.max(0,Date.now()-st.startedAt)/1000:0));return}
    var left=st.endsAt?Math.max(0,(st.endsAt-Date.now())/1000):st.left;
    if(st.kind==='s7')st.out.textContent=Math.ceil(left)+' s';
    else if(st.kind==='cuenta')st.out.textContent=' '+fmt(left);
    else st.out.textContent=fmt(left);
  }
  function finish(st){
    stop(st);st.left=0;st.endsAt=null;st.btn.setAttribute('aria-pressed','false');
    if(st.kind==='cuenta'||st.kind==='s7'){st.out.setAttribute('aria-live','polite');st.out.textContent=st.kind==='s7'?'¡Tiempo!':' ¡Tiempo!'}
    else if(st.kind==='lectura'){st.out.textContent='0:00';st.btn.setAttribute('aria-label','Temporizador terminado. Toca para empezar otra vez')}
    else if(st.kind==='parejas'){st.out.textContent='0:00 · ¡Cambio de papeles!';st.btn.textContent='Otra vez'}
    buzz();
  }
  function tick(st){
    if(st.kind==='up'){paint(st);return}
    if(st.endsAt&&Date.now()>=st.endsAt){finish(st);return}
    paint(st);
  }
  function start(st){
    stop(st);
    if(st.kind==='up'){st.startedAt=Date.now();st.endsAt=1}
    else{if(st.left<=0)st.left=st.total;st.endsAt=Date.now()+st.left*1000}
    st.btn.setAttribute('aria-pressed','true');
    paint(st);st.iv=setInterval(function(){tick(st)},250);running.add(st);
  }
  function pause(st){
    if(st.kind==='up'){st.elapsed+=(Date.now()-st.startedAt)/1000;st.endsAt=null}
    else{st.left=Math.max(0,(st.endsAt-Date.now())/1000);st.endsAt=null}
    stop(st);st.btn.setAttribute('aria-pressed','false');paint(st);
  }
  function state(btn,kind,out,total,keepTotal){
    var st=states.get(btn);
    if(!st){st={btn:btn,kind:kind,out:out,total:total,left:total,elapsed:0,iv:null,endsAt:null,startedAt:0};states.set(btn,st)}
    st.kind=kind;st.out=out;if(total>0&&!(keepTotal&&st.total>0))st.total=total;
    return st;
  }
  document.addEventListener('visibilitychange',function(){running.forEach(tick)});
  document.addEventListener('click',function(e){
    var t=e.target;
    if(!t||!t.closest)return;
    var minutos=t.closest('[data-minutos]');
    if(minutos&&document.getElementById('botonReloj')){
      e.preventDefault();e.stopPropagation();
      var totalMin=Number(minutos.getAttribute('data-minutos'))*60;
      if(!(totalMin>0))return;
      document.querySelectorAll('[data-minutos]').forEach(function(x){x.classList.remove('activa');x.setAttribute('aria-pressed','false')});
      minutos.classList.add('activa');minutos.setAttribute('aria-pressed','true');
      var b6=document.getElementById('botonReloj'),o6=document.getElementById('reloj');
      var st6=state(b6,'parejas',o6,totalMin);stop(st6);st6.left=totalMin;st6.endsAt=null;
      b6.textContent='Empezar';b6.setAttribute('aria-pressed','false');paint(st6);
      return;
    }
    var btn=t.closest('#timerLectura,#btnReloj,#botonReloj,[data-cuenta],.s7-timer');
    if(!btn)return;
    var kind,out,total;
    if(btn.id==='timerLectura'){
      kind='lectura';out=document.getElementById('relojLectura');
      /* S5 declares 180s on the button; the old 20:00 handler raced it
         on the same output. The declared value wins. */
      total=Number(btn.getAttribute('data-cuenta'))||1200;
    }else if(btn.id==='btnReloj'){
      kind='up';out=document.getElementById('reloj');total=0;
    }else if(btn.id==='botonReloj'){
      kind='parejas';out=document.getElementById('reloj');
      var act=document.querySelector('[data-minutos].activa');
      total=(act?Number(act.getAttribute('data-minutos'))*60:0)||180;
    }else if(btn.classList.contains('s7-timer')){
      kind='s7';out=btn.parentElement&&btn.parentElement.querySelector('.cuenta');
      total=Number(btn.getAttribute('data-seconds'));
    }else{
      kind='cuenta';out=btn.parentElement&&btn.parentElement.querySelector('.cuenta');
      total=Number(btn.getAttribute('data-cuenta'));
    }
    if(!out||(kind!=='up'&&!(total>0)))return;
    e.preventDefault();e.stopPropagation();
    var st=state(btn,kind,out,total,kind==='parejas');
    if(kind==='cuenta'||kind==='s7'){
      /* Speaking turns always restart from the full turn. */
      st.left=total;start(st);return;
    }
    if(st.iv){
      pause(st);
      if(kind==='up')btn.textContent='Seguir la clase';
      else if(kind==='parejas')btn.textContent='Seguir';
      return;
    }
    if(kind!=='up'&&st.left<=0)st.left=st.total;
    start(st);
    if(kind==='up')btn.textContent='Pausar';
    else if(kind==='parejas')btn.textContent='Pausar';
    else if(kind==='lectura')btn.setAttribute('aria-label','Temporizador en marcha. Toca para pausar');
  },true);
})();
