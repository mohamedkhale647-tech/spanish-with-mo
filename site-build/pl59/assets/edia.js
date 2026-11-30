(function(){
var T=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo'}).format(new Date());
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function lab(d,y){return new Date(d+'T12:00:00').toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long',year:y?'numeric':undefined})}
function say(x){if(!window.speechSynthesis)return;x=String(x||'').replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+/g,' ').replace(/\s+/g,' ').trim();if(!x)return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(x);u.lang='es-ES';try{var vs=speechSynthesis.getVoices()||[];var v=vs.filter(function(q){return /^es([-_]|$)/i.test(q.lang)})[0];if(v){u.voice=v;u.lang=v.lang}}catch(e){}speechSynthesis.speak(u)}
function parts(c,w,first){
if(!first)w.appendChild(el('hr','esep'));
if(c.type)w.appendChild(el('p','ety',c.type+(c.level?' · '+c.level:'')));
if(c.date&&first)w.appendChild(el('p','eday',lab(c.date)));
w.appendChild(el('h2','ete',c.term));

var sh=c.short_es;if(c.explanation_es&&c.explanation_es.length)sh=c.explanation_es.join(' ');
if(sh){var e1=el('div','ebox');e1.appendChild(el('b','elab','Significado'));e1.appendChild(el('p','etx',sh));w.appendChild(e1)}
if(c.conjugation_present){var e3=el('div','ebox');e3.appendChild(el('b','elab','Presente'));e3.appendChild(el('p','etx',c.conjugation_present));w.appendChild(e3)}
if(c.examples&&c.examples.length){var e2=el('div','ebox');e2.appendChild(el('b','elab','Ejemplos'));c.examples.slice(0,2).forEach(function(e){var p=el('div','eex');p.appendChild(el('p','etx',e.es));if(e.ar){var a=el('p','eara',e.ar);a.dir='rtl';p.appendChild(a)}e2.appendChild(p)});w.appendChild(e2)}
if(c.arabic_egyptian){var e4=el('div','ebox eeg');e4.appendChild(el('b','elab','En Egipto decimos'));var eg=el('p','etx eara2',c.arabic_egyptian);eg.dir='rtl';e4.appendChild(eg);w.appendChild(e4)}
}
function card(c){var w=el('div','ecard');parts(c,w,true);(c.also||[]).forEach(function(a){parts(a,w,false)});
var ac=el('div','eac');var b=el('button','ebtn');b.type='button';b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg><span>Escuchar</span>';
b.onclick=function(){say(c.term+'. '+((c.examples&&c.examples[0]&&c.examples[0].es)||''))};ac.appendChild(b);var k='swm_ent_'+(c.id||c.term);var en=el('button','ebtn2');en.type='button';function paint(){var on=false;try{on=localStorage.getItem(k)==='1'}catch(e){}en.textContent=on?'✓ Entendido':'Entendido';en.className='ebtn2'+(on?' on':'')}paint();en.onclick=function(){try{localStorage.setItem(k,localStorage.getItem(k)==='1'?'0':'1')}catch(e){}paint()};ac.appendChild(en);var bk=el('a','ebook','Reserva tu clase');bk.href='https://wa.me/201093486391';bk.target='_blank';bk.rel='noopener';ac.appendChild(bk);w.appendChild(ac);return w}
function load(cb){fetch('/assets/expresiones.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(L){
L=(L||[]).filter(function(i){return i&&i.term&&i.date&&i.date<=T});
L.sort(function(a,b){return a.date===b.date?(a.slot||0)-(b.slot||0):(a.date<b.date?1:-1)});cb(L)}).catch(function(){})}
function row(c){var r=el('div','erow');var hd=el('button','erh');hd.type='button';hd.appendChild(el('span','erd',c.date.slice(5).split('-').reverse().join('/')));hd.appendChild(el('span','ert',c.term));var a=el('span','era',c.arabic_msa||'');a.dir='rtl';hd.appendChild(a);r.appendChild(hd);var bd=el('div','erb');bd.hidden=true;bd.appendChild(card(c));r.appendChild(bd);hd.onclick=function(){bd.hidden=!bd.hidden};return r}
window.EDIA={row:row,today:T,card:card,load:load,lab:lab,el:el};
})();
