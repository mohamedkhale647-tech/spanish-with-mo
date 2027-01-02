/* Gramática en contexto: consejo (Sesión 7).
   Vídeos reales ya verificados por oEmbed en la sesión. El minuto exacto
   sigue pendiente: el fragmento empieza al inicio y no se inventa una frase
   literal. Las respuestas solo aparecen tras responder o intentarlo. */
(function(){
 if(!/\/es\/clase\/b11-s07-te-recomiendo-que\/?$/.test(location.pathname))return;
 var VERSION='20261229-gc3'; /* swm-grammar-context-check-visible-20261229 swm-grammar-context-shape-visible-20261229 */
 if(!document.querySelector('link[href*="swm-grammar-context.css"]')){
  var css=document.createElement('link');css.rel='stylesheet';
  css.href='/assets/swm-grammar-context.css?v='+VERSION;document.head.appendChild(css);
 }
 var CLIPS=[
  {id:'Wpz2-8wGQQk',topic:{es:'Salud y ánimo',en:'Health and mood',ar:'الصحة والمزاج'},title:'El intestino es tu segundo cerebro: así controla tu ánimo',who:'Silvia Gómez · AprendemosJuntos (BBVA)'},
  {id:'u4duNKPm9cM',topic:{es:'Amor y decisiones',en:'Love and decisions',ar:'الحب والقرارات'},title:'¿Por qué nos equivocamos tanto en el amor?',who:'Walter Riso · AprendemosJuntos (BBVA)'},
  {id:'0ZXnXLrzky0',topic:{es:'Motivación',en:'Motivation',ar:'التحفيز'},title:'Sí puedes, no sabes cómo.',who:'Ruth Ildebranda López Landeros · TEDx Talks'}
 ];
 var T={
  es:{k:'Gramática en contexto · consejo',h:'Escucha el consejo. Después, dilo tú.',sub:'Una sola ruta: vídeo real → fragmento → preguntas → tu frase. Sin respuestas antes de hablar.',
   flow:['1 · Mira','2 · Comprende','3 · Crea tu frase'],s1:'1 · Mira una conversación real',s1p:'Elige un clip. Escucha qué recomienda la persona y a quién se lo recomienda.',
   pending:'Fragmento desde el inicio. El minuto exacto está pendiente de verificar en subtítulos; no lo inventamos.',
   fragment:'▶ Fragmento',repeat:'↺ Repetir el fragmento',open:'Ver en YouTube',ready:'Pulsa Fragmento para aislar 30 segundos. Puedes repetirlo cuando quieras.',
   s2:'2 · Comprende la regla en contexto',s2p:'Habla primero en voz alta. Después elige; la explicación aparece solo tras responder.',
   s3:'3 · Forma tu frase con el vocabulario de hoy',s3p:'Toca una expresión para añadirla, completa tu consejo y compruébalo. El modelo aparece después de tu intento.',
   check:'Comprobar mi frase',placeholder:'Escribe tu consejo aquí…',arabic:'بالعربي · افهمها بسرعة',
   ar:'النصيحة لشخص معيّن: te recomiendo que + subjuntivo. النصيحة العامة ممكن تيجي بالمصدر: te recomiendo descansar. شوف الفيديو، كرر المقتطف، جاوب، وبعدين كوّن جملتك بمفردات الدرس.',
   good:'Bien. ',tryAgain:'Casi. Mira la explicación y dilo otra vez en voz alta. ',
   sentenceGood:'Bien: hay estructura de consejo y vocabulario de la sesión. Ahora dilo a tu compañero sin leer.',
   sentenceTry:'Inténtalo otra vez: usa te recomiendo que / es mejor que / es importante que + subjuntivo y una expresión de hoy.',
   model:'Modelo después de tu intento: Te recomiendo que duermas bien y que bebas agua poco a poco.',empty:'Escribe tu consejo primero. El modelo aparece después de tu intento.',verb:'Casi: después de que va subjuntivo, no infinitivo ni presente. Ejemplo: que duermas, que bebas, que te cuides.',unconfirmed:'No pude confirmar el verbo de tu frase. Compáralo con el modelo y dilo otra vez; no lo marco como correcto sin confirmarlo.',playing:'Fragmento en marcha: {s} segundos desde el inicio. Puedes repetirlo cuando quieras.'},
  en:{k:'Grammar in context · advice',h:'Hear the advice. Then say it yourself.',sub:'One route: real video → fragment → questions → your sentence. No answers before speaking.',
   flow:['1 · Watch','2 · Understand','3 · Create your sentence'],s1:'1 · Watch a real conversation',s1p:'Choose a clip. Listen to what the person recommends and who it is for.',
   pending:'Fragment from the start. The exact minute is still pending subtitle verification; we do not invent it.',
   fragment:'▶ Fragment',repeat:'↺ Replay the fragment',open:'Watch on YouTube',ready:'Press Fragment to isolate 30 seconds. Replay it whenever you need.',
   s2:'2 · Understand the rule in context',s2p:'Speak first. Then choose; the explanation appears only after you answer.',
   s3:'3 · Build your sentence with today’s vocabulary',s3p:'Tap an expression to add it, finish your advice and check it. The model appears after your attempt.',
   check:'Check my sentence',placeholder:'Write your advice here…',arabic:'بالعربي · افهمها بسرعة',
   ar:'النصيحة لشخص معيّن: te recomiendo que + subjuntivo. النصيحة العامة ممكن تيجي بالمصدر: te recomiendo descansar. شوف الفيديو، كرر المقتطف، جاوب، وبعدين كوّن جملتك بمفردات الدرس.',
   good:'Good. ',tryAgain:'Almost. Read the explanation and say it aloud again. ',
   sentenceGood:'Good: your sentence has an advice structure and session vocabulary. Now say it to your partner without reading.',
   sentenceTry:'Try again: use te recomiendo que / es mejor que / es importante que + subjunctive and one expression from today.',
   model:'Model after your attempt: Te recomiendo que duermas bien y que bebas agua poco a poco.',empty:'Write your advice first. The model appears after your attempt.',verb:'Almost: after que use the subjunctive, not the infinitive or present. Example: que duermas, que bebas, que te cuides.',unconfirmed:'I could not confirm the verb in your sentence. Compare it with the model and say it again; I will not mark it correct without confirming it.',playing:'Fragment playing: {s} seconds from the start. Replay it whenever you need.'},
  ar:{k:'الجرامر في سياق · النصيحة',h:'اسمع النصيحة، وبعدين قولها انت.',sub:'طريق واحد: فيديو حقيقي ← مقتطف ← أسئلة ← جملتك. مفيش إجابات قبل الكلام.',
   flow:['1 · شوف','2 · افهم','3 · كوّن جملتك'],s1:'1 · شوف محادثة حقيقية',s1p:'اختار كليب واسمع الشخص بينصح بإيه ولمين.',
   pending:'المقتطف من البداية. الدقيقة الدقيقة لسه محتاجة تحقق من الترجمة، ومش هنخترعها.',
   fragment:'▶ المقتطف',repeat:'↺ إعادة المقتطف',open:'شوف على YouTube',ready:'دوس المقتطف لعزل 30 ثانية، وتقدر تعيده وقت ما تحتاج.',
   s2:'2 · افهم القاعدة في السياق',s2p:'اتكلم بصوت عالي الأول، وبعدين اختار؛ الشرح يظهر بعد الإجابة بس.',
   s3:'3 · كوّن جملتك بمفردات النهاردة',s3p:'دوس تعبير عشان تضيفه، كمّل نصيحتك واتحقق منها. النموذج يظهر بعد محاولتك.',
   check:'اتحقق من جملتي',placeholder:'اكتب نصيحتك هنا…',arabic:'بالعربي · افهمها بسرعة',
   ar:'النصيحة لشخص معيّن: te recomiendo que + subjuntivo. النصيحة العامة ممكن تيجي بالمصدر: te recomiendo descansar. شوف الفيديو، كرر المقتطف، جاوب، وبعدين كوّن جملتك بمفردات الدرس.',
   good:'أحسنت. ',tryAgain:'قربت. اقرأ الشرح وقولها بصوت عالي تاني. ',
   sentenceGood:'أحسنت: الجملة فيها بنية نصيحة ومفردات من الجلسة. قولها لصاحبك من غير ما تقرأ.',
   sentenceTry:'حاول تاني: استخدم te recomiendo que / es mejor que / es importante que + subjuntivo وتعبير من النهاردة.',
   model:'النموذج بعد محاولتك: Te recomiendo que duermas bien y que bebas agua poco a poco.',empty:'اكتب نصيحتك الأول. النموذج يظهر بعد محاولتك.',verb:'قربت: بعد que بنستخدم subjuntivo، مش مصدر ولا مضارع. مثال: que duermas, que bebas, que te cuides.',unconfirmed:'مقدرتش أأكد فعل جملتك. قارنها بالنموذج وقولها تاني؛ مش هعلّمها صح من غير ما أتأكد.',playing:'المقتطف شغال: {s} ثانية من البداية. تقدر تعيده وقت ما تحتاج.'}
 };
 var QUESTIONS=[
  {q:{es:'Tu amigo está cansado. ¿Qué consejo va a una persona concreta?',en:'Your friend is tired. Which advice is for one specific person?',ar:'صاحبك تعبان. أي نصيحة لشخص معيّن؟'},
   options:['Te recomiendo descansar.','Te recomiendo que duermas bien.','Descansar es importante.'],key:1,
   why:{es:'que + duermas marca a la persona concreta: tú.',en:'que + duermas marks the specific person: you.',ar:'que + duermas بتحدد الشخص: انت.'}},
  {q:{es:'Quieres dar un consejo general, sin una persona concreta. ¿Cuál encaja mejor?',en:'You want general advice, with no specific person. Which fits best?',ar:'عايز نصيحة عامة من غير شخص معيّن. أي واحدة أنسب؟'},
   options:['Es mejor dormir temprano.','Es mejor que duermas temprano.','Quiero que duermas temprano.'],key:0,
   why:{es:'El infinitivo presenta el consejo como general.',en:'The infinitive presents the advice as general.',ar:'المصدر بيخلي النصيحة عامة.'}},
  {q:{es:'Completa el consejo: Es importante que ___ agua durante el día.',en:'Complete the advice: Es importante que ___ agua durante el día.',ar:'كمّل النصيحة: Es importante que ___ agua durante el día.'},
   options:['bebes','beber','bebas'],key:2,
   why:{es:'Después de es importante que va subjuntivo: bebas.',en:'After es importante que, use the subjunctive: bebas.',ar:'بعد es importante que بنستخدم subjuntivo: bebas.'}}
 ];
 var VOCAB=['descansar','dormir bien','beber agua','hacer ejercicio','pedir ayuda','poco a poco','cuidarse','evitar el móvil'];
 var state={clip:0,duration:30,sentence:'',answers:{},model:false,result:null,playing:false};
 function norm(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
 function checkSentence(raw){
  var v=norm(raw).trim();if(!v)return{kind:'empty',ok:false};
  var m=v.match(/(te recomiendo que|te aconsejo que|es mejor que|es importante que)\s+([a-zñ]+(?:\s+[a-zñ]+){0,5})/);
  if(!m)return{kind:'try',ok:false};
  var words=m[2].split(/\s+/),skip=['no','nunca','jamas','tambien','siempre','tu','vosotros','usted','ustedes','el','ella','ellos','ellas','te','se','me','nos','os'];
  while(words.length&&skip.indexOf(words[0])>=0)words.shift();
  var verb=words[0]||'';
  var vocab=/\b(descans\w*|duerm\w*|durm\w*|dormir|beb\w*|ejercicio|ayuda|cuid\w*|movil|evit\w*)\b/.test(v)||v.indexOf('poco a poco')>=0;
  var good=['descanses','descanse','descansen','descanseis','duermas','duerma','duerman','durmais','bebas','beba','beban','bebais','hagas','haga','hagan','hagais','pidas','pida','pidan','pidais','cuides','cuide','cuiden','cuideis','evites','evite','eviten','eviteis'];
  if(good.indexOf(verb)>=0)return{kind:(vocab?'good':'try'),ok:!!vocab};
  var bad=['descansar','dormir','beber','hacer','pedir','cuidar','evitar','descansarte','dormirte','beberte','hacerte','pedirte','cuidarte','evitarte','descansando','durmiendo','bebiendo','haciendo','pidiendo','cuidando','evitando','descansas','descansa','descansan','descansais','duermes','duerme','duermen','dormis','bebes','bebe','beben','bebeis','haces','hace','hacen','haceis','pides','pide','piden','pedis','cuidas','cuida','cuidan','cuidais','evitas','evita','evitan','evitais'];
  if(bad.indexOf(verb)>=0||/(ar|er|ir|ando|iendo)$/.test(verb))return{kind:'verb',ok:false};
  return{kind:'unconfirmed',ok:false};
 }
 function lang(){try{var l=localStorage.getItem('swm_lang');return T[l]?l:'es'}catch(e){return 'es'}}
 function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
 function build(){
  if(document.getElementById('swm-gramatica-contexto'))return true;
  var page=document.querySelector('[data-pagina="02-gramatica"]');
  var anchor=document.getElementById('gra1');
  if(!page||!anchor)return false;
  var L=lang(),t=T[L],root=el('section','swm-gc bloque');root.id='swm-gramatica-contexto';
  root.setAttribute('aria-label',t.h);root.lang=L;root.dir=(L==='ar')?'rtl':'ltr';
  root.appendChild(el('p','gc-kicker',t.k));root.appendChild(el('h3','',t.h));root.appendChild(el('p','',t.sub));
  var flow=el('div','gc-flow');t.flow.forEach(function(x){flow.appendChild(el('span','',x))});root.appendChild(flow);

  var s1=el('div','gc-step');s1.appendChild(el('h4','',t.s1));s1.appendChild(el('p','',t.s1p));
  var clips=el('div','gc-clips'),player=el('div','gc-player'),current=state.clip,duration=state.duration,playing=state.playing,status=el('p','gc-status');status.setAttribute('aria-live','polite');
  player.appendChild(el('p','',t.ready));
  CLIPS.forEach(function(c,i){
   var b=el('button','gc-clip');b.type='button';b.setAttribute('aria-pressed',i===current?'true':'false');
   b.appendChild(el('span','','Clip '+(i+1)+' · '+c.topic[L]));
   b.appendChild(el('small','',c.title));b.appendChild(el('small','',c.who));
   b.onclick=function(){current=i;state.clip=i;playing=false;state.playing=false;clips.querySelectorAll('button').forEach(function(x,j){x.setAttribute('aria-pressed',j===i?'true':'false')});player.replaceChildren(el('p','',t.ready));status.textContent='';link.href='https://www.youtube.com/watch?v='+c.id};
   clips.appendChild(b);
  });
  s1.appendChild(clips);s1.appendChild(player);s1.appendChild(status);s1.appendChild(el('p','gc-note',t.pending));
  var actions=el('div','gc-actions');
  var frag=el('button','gc-primary',t.fragment);frag.type='button';
  var repeat=el('button','',t.repeat);repeat.type='button';
  var d30=el('button','','30 s');d30.type='button';d30.setAttribute('aria-pressed',duration===30?'true':'false');
  var d60=el('button','','1 min');d60.type='button';d60.setAttribute('aria-pressed',duration===60?'true':'false');
  var link=el('a','',t.open);link.href='https://www.youtube.com/watch?v='+CLIPS[current].id;link.target='_blank';link.rel='noopener noreferrer';
  function play(autoplay){
   var f=document.createElement('iframe');
   f.src='https://www.youtube-nocookie.com/embed/'+CLIPS[current].id+'?start=0&end='+duration+(autoplay?'&autoplay=1':'')+'&rel=0';
   f.title=CLIPS[current].title;f.allow='accelerometer; autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.loading='lazy';f.referrerPolicy='strict-origin-when-cross-origin';
   player.replaceChildren(f);playing=true;state.playing=true;status.textContent=autoplay?t.playing.replace('{s}',duration):t.ready;
  }
  frag.onclick=function(){play(true)};repeat.onclick=function(){play(true)};
  if(playing)play(false);
  d30.onclick=function(){duration=30;state.duration=30;d30.setAttribute('aria-pressed','true');d60.setAttribute('aria-pressed','false');if(playing)play(true)};
  d60.onclick=function(){duration=60;state.duration=60;d60.setAttribute('aria-pressed','true');d30.setAttribute('aria-pressed','false');if(playing)play(true)};
  actions.append(frag,repeat,d30,d60,link);s1.appendChild(actions);root.appendChild(s1);

  var s2=el('div','gc-step');s2.appendChild(el('h4','',t.s2));s2.appendChild(el('p','',t.s2p));
  QUESTIONS.forEach(function(item,qi){
   var box=el('div','gc-q');box.appendChild(el('p','',(qi+1)+'. '+item.q[L]));
   var opts=el('div','gc-options'),feedback=el('p','gc-feedback');feedback.setAttribute('aria-live','polite');opts.setAttribute('role','group');opts.setAttribute('aria-label',item.q[L]);
   item.options.forEach(function(option,oi){
    var b=el('button','','ABC'[oi]+' · '+option);b.type='button';b.setAttribute('aria-pressed',state.answers[qi]===oi?'true':'false');
    b.onclick=function(){
     state.answers[qi]=oi;var ok=oi===item.key;
     opts.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false')});
     b.setAttribute('aria-pressed','true');feedback.dataset.ok=ok?'1':'0';
     feedback.textContent=(ok?t.good:t.tryAgain)+item.why[L];
    };
    opts.appendChild(b);
   });
   if(state.answers[qi]!=null){var doneOk=state.answers[qi]===item.key;feedback.dataset.ok=doneOk?'1':'0';feedback.textContent=(doneOk?t.good:t.tryAgain)+item.why[L]}
   box.append(opts,feedback);s2.appendChild(box);
  });
  root.appendChild(s2);

  var s3=el('div','gc-step');s3.appendChild(el('h4','',t.s3));s3.appendChild(el('p','',t.s3p));
  var chips=el('div','gc-chips'),area=document.createElement('textarea');
  area.placeholder=t.placeholder;area.setAttribute('aria-label',t.s3);area.maxLength=240;area.setAttribute('aria-describedby','swm-gc-result');area.value=state.sentence;area.addEventListener('input',function(){state.sentence=area.value;area.removeAttribute('aria-invalid')});
  VOCAB.forEach(function(v){var b=el('button','',v);b.type='button';b.onclick=function(){var base=area.value.trim().replace(/([.!?])$/,'');if(norm(base).indexOf(norm(v))<0)area.value=(base?base+' ':'')+v;state.sentence=area.value;area.removeAttribute('aria-invalid');area.focus()};chips.appendChild(b)});
  var check=el('button','gc-primary',t.check);check.type='button';
  var result=el('p','gc-feedback');result.id='swm-gc-result';result.setAttribute('aria-live','polite');
  var model=el('p','gc-note');model.hidden=!state.model;model.textContent=t.model;
  function showResult(r){result.dataset.ok=r.ok?'1':'0';result.textContent=r.kind==='empty'?t.empty:r.kind==='verb'?t.verb:r.kind==='unconfirmed'?t.unconfirmed:r.ok?t.sentenceGood:t.sentenceTry}
  if(state.result)showResult(state.result);
  check.onclick=function(){
   state.sentence=area.value;var r=checkSentence(area.value);state.result=r;showResult(r);
   if(r.kind==='empty'){state.model=false;model.hidden=true;area.setAttribute('aria-invalid','true');area.focus();return}
   area.removeAttribute('aria-invalid');state.model=true;model.hidden=false;
  };
  s3.append(chips,area,check,result,model);root.appendChild(s3);

  var det=document.createElement('details'),sum=el('summary','',t.arabic),ar=el('p','',t.ar);
  ar.lang='ar';ar.dir='rtl';det.append(sum,ar);root.appendChild(det);
  anchor.insertAdjacentElement('afterend',root);
  return true;
 }
 var tries=0;
 function attempt(){if(build()||++tries>40)return;setTimeout(attempt,150)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attempt);else attempt();
 document.addEventListener('click',function(e){
  if(e.target.closest&&e.target.closest('.swm-lang-menu [data-lang]')){
   setTimeout(function(){var old=document.getElementById('swm-gramatica-contexto');if(old)old.remove();attempt()},180);
  }
 });
})();
