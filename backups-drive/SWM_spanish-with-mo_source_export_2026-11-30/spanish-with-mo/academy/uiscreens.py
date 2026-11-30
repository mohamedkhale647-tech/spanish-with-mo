"""Splits the owner-supplied UI/UX prototype (data/proposal/design-proposal.html) into one static page per screen.
Section HTML and CSS are used verbatim. Only a demo banner and a screen menu are added. No scripts, no backend."""
import re,os
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),"data","proposal","design-proposal.html")
PAGES=[("ui-home","Public homepage",2),("ui-programs","Programs and course levels",3),("ui-student-dashboard","Student dashboard",4),("ui-lesson","Student lesson workspace (mobile-first)",5),("ui-homework","Homework and submissions",("6a")),("ui-progress","Student progress",("6b")),("ui-teacher-dashboard","Teacher dashboard",7),("ui-live-lesson","Teacher live lesson workspace",8),("ui-login","Login and registration (visual only)",9),("ui-design-system","Design system and components",1),("ui-handoff","Navigation and UX decisions",10)]
def _load():
    t=open(SRC,encoding="utf-8").read()
    head=t[:t.index("<body>")]
    secs=re.findall(r"<section class=\"section\">.*?</section>",t,flags=re.S)
    return head,secs
def _sec(secs,key):
    if key in("6a","6b"):
        s=secs[5];k=s.index('<div class="grid two"><div class="card"><h4>Progress by skill')
        end=s.rindex('</div></div></div>\n  </section>') if False else None
        if key=="6a":
            # first grid + close the artboard wrappers
            return s[:k].replace("06 · Homework, submissions &amp; progress","06a · Homework and submissions").replace("06 · Homework, submissions & progress","06a · Homework and submissions")+"</div></div></div></section>"
        tail_start=s.index('<div class="content">')
        head_part=s[:s.index('<div class="welcome">')]
        head_part=head_part.replace("06 · Homework, submissions &amp; progress","06b · Student progress").replace("06 · Homework, submissions & progress","06b · Student progress").replace("Student space / Submissions","Student space / My progress").replace('<a class="active"><span class="ico">↗</span>Submissions','<a><span class="ico">↗</span>Submissions').replace('<a><span class="ico">◔</span>My progress','<a class="active"><span class="ico">◔</span>My progress')
        return head_part+'<div class="welcome"><div><h3>Your progress</h3><p>Based on reviewed work.</p></div></div>'+s[k:]
    return secs[key-1]

DEMO_JS = r"""<style>.lesson-title a{color:inherit;text-decoration:none}.lesson-title a:hover{text-decoration:underline}.artboard .btn,.artboard .nav a,.artboard .choice,.artboard .lesson-row,.artboard .card a{cursor:pointer}#dmt{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:#101B33;color:#fff;padding:10px 16px;border-radius:12px;font:14px/1.4 system-ui,sans-serif;max-width:90vw;display:none;z-index:9;box-shadow:0 8px 24px rgba(0,0,0,.3)}.dmform{max-width:900px;margin:24px auto;background:#FFFDF8;border:1px solid #E7E2D8;border-radius:16px;padding:18px;font:15px/1.5 system-ui,sans-serif;color:#17243B}.dmform textarea{width:100%;min-height:90px;font:inherit;padding:10px;border:1px solid #d8d2c6;border-radius:10px}.dmform button{margin:8px 8px 0 0;padding:9px 16px;border-radius:10px;border:0;background:#F28C28;color:#101B33;font-weight:700;cursor:pointer}.dmform button.g{background:#fff;border:1px solid #d8d2c6}.dmform li{margin:6px 0}.dmform small{color:#6D7890}</style><div id="dmt" role="status" aria-live="polite"></div><script>(function(){
var K="swm_ui_demo_v1";function load(){try{return JSON.parse(localStorage.getItem(K)||"{}")}catch(e){return{}}}function save(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
var t=document.getElementById("dmt"),tm;function toast(m){t.textContent=m;t.style.display="block";clearTimeout(tm);tm=setTimeout(function(){t.style.display="none"},3200)}
var NAV={"Overview":"ui-student-dashboard.html","My lessons":"ui-lesson.html","Submissions":"ui-homework.html","My progress":"ui-progress.html","Live workspace":"ui-live-lesson.html","Home":"ui-home.html","Programs":"ui-programs.html","My groups":"ui-teacher-dashboard.html","Lesson plans":"ui-live-lesson.html"};
if(/teacher-dashboard/.test(location.pathname)){NAV["Overview"]="ui-teacher-dashboard.html";delete NAV["Submissions"]}
var BTN={"Explore programs":"ui-programs.html","Compare levels":"ui-programs.html","Get started":"ui-login.html","Log in":"ui-student-dashboard.html","View progress":"ui-progress.html","Start lesson":"../es/b11-s4.html","Practice this":"../es/b11-s4.html","Open live workspace":"ui-live-lesson.html","End lesson":"ui-teacher-dashboard.html"};
function clean(x){return x.replace(/[→↗⌂▤◔⚙◉✎✓▶\u25CF]/g,"").replace(/\s+/g," ").trim()}
document.addEventListener("click",function(e){var el=e.target.closest("button,.nav a,.choice,.artboard a,.mini-tag");if(!el||el.closest(".dm,.dmform")||el.tagName=="A"&&el.getAttribute("href")&&el.getAttribute("href").indexOf("#")!==0&&!el.closest(".nav"))return;
var x=clean(el.textContent);
if(el.classList.contains("choice")){var all=el.parentNode.querySelectorAll(".choice");for(var i=0;i<all.length;i++)all[i].classList.remove("selected");el.classList.add("selected");toast("Demo: option selected. Nothing is checked or sent.");return}
if(el.closest(".nav")){var u=NAV[x];if(u&&u.indexOf(location.pathname.split("/").pop())!==0){location.href=u}else if(!u){toast("Demo: this menu item is not built yet.")}return}
if(x=="Log in"){toast("Demo: no login happens. Opening the sample student screen.");setTimeout(function(){location.href=BTN[x]},900);return}
if(x=="New submission"){var f=document.getElementById("dmform");if(f){f.scrollIntoView({behavior:"smooth"});f.querySelector("textarea").focus()}return}
if(x=="Save response"){var inp=document.getElementById("dmresp");var o=load();o.lesson=inp?inp.textContent:"";save(o);toast("Demo: saved only in this browser. Nothing was sent.");return}
if(x=="Check answer"){toast("Demo: answers are not checked here.");return}
if(x=="Mark complete"){el.textContent=el.textContent=="Done"?"Mark complete":"Done";toast("Demo: nothing is recorded.");return}
if(BTN[x]){location.href=BTN[x];return}
if(el.tagName=="BUTTON"||el.classList.contains("mini-tag"))toast("Demo: this button does nothing real yet.")},false);
var r=document.querySelectorAll(".input");for(var i=0;i<r.length;i++){if(/I could use it when/.test(r[i].textContent)){r[i].id="dmresp";r[i].setAttribute("contenteditable","true");var o=load();if(o.lesson)r[i].textContent=o.lesson;r[i].addEventListener("focus",function(){if(/^I could use it when…$/.test(this.textContent))this.textContent=""})}}
if(/ui-homework/.test(location.pathname)){var w=document.createElement("div");w.className="dmform";w.id="dmform";w.innerHTML='<b>New submission (demo)</b><br><small>Write homework here. It is stored only in this browser (localStorage). It is never sent anywhere and no teacher sees it.</small><textarea id="dmhw" aria-label="Homework text" placeholder="Escribe tu tarea..."></textarea><br><button id="dms" type="button">Save in this browser</button><button class="g" id="dmc" type="button">Clear</button><ul id="dml"></ul>';document.body.appendChild(w);
function show(){var o=load(),a=o.hw||[],u=document.getElementById("dml");u.innerHTML="";for(var i=0;i<a.length;i++){var li=document.createElement("li");li.textContent=a[i].d+" · "+a[i].t;u.appendChild(li)}}
document.getElementById("dms").onclick=function(){var v=document.getElementById("dmhw").value.trim();if(!v){toast("Write something first.");return}var o=load();o.hw=o.hw||[];o.hw.unshift({d:new Date().toLocaleString(),t:v});save(o);document.getElementById("dmhw").value="";show();toast("Demo: saved only in this browser.")};
document.getElementById("dmc").onclick=function(){var o=load();delete o.hw;save(o);show();toast("Cleared from this browser.")};show()}
})()</script>"""

S4="../es/b11-s4.html";S1="../es/b11-s1-zoom.html"
def _strip(label,links):
    return '<div class="dm" style="background:#21866E"><b style="color:#fff">WIRED TO REAL PAGES (static).</b> %s %s</div>'%(label,"".join('<a href="%s">%s</a>'%(h,t) for h,t in links))
def _dash(h):
    R=[("Warm-up · Useful expressions",'<a href="%s#s01">01 · Antes de empezar</a>'%S4),("Notice · pedir aclaraciones",'<a href="%s#s02">02 · Una situación real</a>'%S4),("Communicate · role-play",'<a href="%s#s07">07 · El consultorio</a>'%S4),
        ("A2.1 · Session 04 · En el trabajo","B1.1 · Sesión 04 · Consejos, opiniones y soluciones (progress is sample)"),("Your path through A2.1","Your path through B1.1"),('<strong>A2.1</strong>','<strong>B1.1</strong>'),("A2.1 · Group 04<br>Next","B1.1 · Group 04<br>Next"),
        ('<button class="btn">Open next lesson →</button>','<a class="btn" style="text-decoration:none;display:inline-block" href="%s">Open next lesson →</a>'%S4),("12 min","30 min")]
    for a,b in R:h=h.replace(a,b)
    return h.replace('<main class="proposal">',_strip("Session 04:",[(S4,"Student page"),("../es/docente-demo.html","Teacher presentation")])+_strip("Session 01:",[(S1,"Student page"),("../es/docente-s1.html","Teacher presentation")])+'<div class="dm" style="background:#2d8cff">'+__import__('zoomlinks').btn('04','Entrar a Zoom (Session 04)')+' <small style="color:#fff">Real Zoom link, opens in a new tab.</small></div><main class="proposal">',1)
def _live(h):
    R=[("<h3>En el trabajo</h3>","<h3>Consejos, opiniones y soluciones</h3>"),("Live lesson / A2.1 · Session 04","Live lesson / B1.1 · Session 04"),("Context → Notice → Understand → Connect → Practice → Communicate → Review","Antes de empezar → Una situación real → ¿Qué le aconsejamos? → Mira, escucha y reacciona → Descubre la gramática → Práctica con apoyo → El consultorio → Cierre y transferencia"),
       ('<span class="pill">04 / 08</span>','<span class="pill">01 / 08</span>'),("CURRENT ACTIVITY · NOTICE","CURRENT ACTIVITY · STAGE 01"),("Useful expressions for asking for clarification","Antes de empezar · Activación y objetivos (5 min)"),
       ("¿Me lo puedes repetir, por favor?","¿Qué haces cuando tienes demasiadas cosas que hacer?"),("Prompt students to identify the polite request, then invite two substitutions.","Los alumnos responden en chat con una frase."),
       ('<button class="btn">Show to students</button>','<a class="btn" style="text-decoration:none;display:inline-block" href="%s#s01">Show to students</a>'%S4),
       ("Sara answered · “Could you repeat that?”","Sara answered · (sample response)"),("A2.1 · Group 04<br>","B1.1 · Group 04<br>"),
       ("Ask: “¿En qué situación usarías esta frase?” Then model one work context and one travel context.","Sample guidance (demo). The real teacher presentation is a separate page."),
       ("Expected: polite repetition request","Sample item (demo, not a real answer key)"),("Accept natural alternatives","Real keys are never published"),
       ('<span class="lesson-title">Context</span><span class="mini-tag">Done</span>','<span class="lesson-title">Antes de empezar</span><span class="mini-tag">Live</span>'),
       ('<span class="lesson-title">Notice</span><span class="mini-tag pending">Live</span>','<span class="lesson-title">Una situación real</span><span class="mini-tag pending">Next</span>'),
       ('<span class="lesson-title">Communicate</span><span class="lesson-meta">Next</span>','<span class="lesson-title">¿Qué le aconsejamos?</span><span class="lesson-meta">Next</span>')]
    for a,b in R:h=h.replace(a,b)
    return h.replace('<main class="proposal">',_strip("Session 04:",[(S4,"Student page"),("../es/docente-demo.html","Teacher presentation (real tool)")])+_strip("Session 01:",[(S1,"Student page"),("../es/docente-s1.html","Teacher presentation")])+'<div class="dm" style="background:#2d8cff">'+__import__('zoomlinks').btn('04','Entrar a Zoom (Session 04)')+' <small style="color:#fff">Real Zoom link, opens in a new tab.</small></div><main class="proposal">',1)
WIRE={"ui-student-dashboard":_dash,"ui-live-lesson":_live}
def build(out):
    head,secs=_load()
    head=head.replace("<title>Spanish with Mo — UI/UX Design Proposal</title>","<title>Spanish with Mo — UI/UX design mockup (demo)</title>").replace("<head>",'<head><meta name="robots" content="noindex,nofollow">',1)
    css_extra="<style>.dm{background:#101B33;color:#fff;padding:10px 16px;font:14px/1.5 system-ui,sans-serif}.dm b{color:#F28C28}.dm a{color:#fff;margin-right:12px}.dm nav{margin-top:6px;display:flex;flex-wrap:wrap;gap:2px 0}</style>"
    head=head.replace("</head>",css_extra+"</head>",1)
    def menu(cur):
        links="".join('<a href="%s.html"%s>%s</a>'%(p,' style="color:#F28C28;font-weight:700"' if p==cur else "",n) for p,n,_ in PAGES)
        return '<div class="dm"><b>DEMO / DESIGN MOCKUP.</b> Sample data only. Not a working app: no login, no database, no saved work. <a href="design-proposal.html">Full proposal</a> <a href="ui-index.html">All screens</a><nav>%s</nav></div>'%links
    for p,n,k in PAGES:
        body="<body>"+menu(p)+'<main class="proposal">'+_sec(secs,k)+"</main></body></html>"
        html=head+body
        for a,b in [("Mohammed Khaled","Sample Teacher"),("Good evening, Mohammed.","Good evening, Sample Teacher."),("Good evening, Mohamed.","Good evening, Alex."),('>MK<','>AL<'),('>MH<','>ST<')]:
            html=html.replace(a,b)
        if p in WIRE: html=WIRE[p](html)
        html=html.replace("</body>",DEMO_JS+"</body>",1)
        open(os.path.join(out,"en",p+".html"),"w",encoding="utf-8").write(html)
    idx="<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>UI/UX mockups (demo) | Spanish with Mo</title><style>body{font:17px/1.6 system-ui,sans-serif;background:#F7F4ED;color:#17243B;margin:0}.w{max-width:820px;margin:auto;padding:24px}h1{color:#101B33}li{margin:6px 0}a{color:#b5470b}.n{background:#fff;border:1px solid #E7E2D8;border-radius:12px;padding:12px 16px}</style></head><body><div class=\"w\"><h1>UI/UX mockups: 11 screens</h1><p class=\"n\"><b>Demo.</b> These pages are static visual mockups with sample data. They are not working features: no login, no database, no submissions, no real progress. Not published to search engines.</p><ol>"+"".join('<li><a href="%s.html">%s</a></li>'%(p,n) for p,n,_ in PAGES)+"</ol><p><a href=\"design-proposal.html\">Original full proposal (one page)</a> · <a href=\"home-v2.html\">Home v2</a></p></div></body></html>"
    open(os.path.join(out,"en","ui-index.html"),"w",encoding="utf-8").write(idx)
