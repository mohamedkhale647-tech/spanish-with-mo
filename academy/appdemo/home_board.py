# Builds the front page (teacher-board layout). Static. Real session data only (titles/stages from the real pages). No student data.
import sys,html
sys.path.insert(0,'/downloads/swm-project/academy')
import zoomlinks as Z
E=html.escape
S4=[("Antes de empezar","Activación y objetivos",5),("Una situación real","Lectura y comprensión",15),("¿Qué le aconsejamos?","Noticing y funciones",12),("Mira, escucha y reacciona","Vídeo auténtico",12),("Descubre la gramática","Presente de subjuntivo",18),("Práctica con apoyo","Precisión y reformulación",18),("El consultorio","Tarea comunicativa",30),("Cierre y transferencia","Evaluación y salida",10)]
S1=[("Una historia que podría ser la tuya","Context",None),("Escucha, lee y descubre","Notice",None),("¿Por qué usamos tiempos diferentes?","Understand",None),("Expresiones para contar tu historia","Connect",None),("Practica con apoyo","Practice",None),("Una entrevista: «Un cambio importante»","Communicate",None),("Exit ticket · ¿Qué puedes hacer ahora?","Review",None)]
def stages(rows,page):
    o=''
    for i,(a,b,m) in enumerate(rows,1):
        o+='<li><a href="%s#s%02d"><span class="n">%02d</span><span class="t"><b>%s</b><small>%s</small></span>%s</a></li>'%(page,i,i,E(a),E(b),'<span class="m">%d min</span>'%m if m else '')
    return o
def card(sid,pub,title,sub,rows,stu,tea):
    return ('<section class="card sess" id="s%s"><header><span class="pill">%s</span><h2>%s</h2><p>%s</p></header>'
     '<div class="acts">%s<a class="btn2" href="%s">Teacher presentation</a><a class="btn2" href="%s">Student page</a></div>'
     '<h3>Class stages (real, %d)</h3><ol class="stg">%s</ol></section>')%(sid,pub,E(title),E(sub),Z.btn(sid,"▶ Entrar a Zoom").replace("margin:10px 0","margin:0"),tea,stu,len(rows),stages(rows,stu))
CSS='''
*{box-sizing:border-box}body{margin:0;background:#F7F4ED;color:#101B33;font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}a{color:inherit}
.app{display:grid;grid-template-columns:272px 1fr;min-height:100vh}
.side{background:#101B33;color:#fff;padding:18px 16px;position:sticky;top:0;height:100vh;overflow:auto}
.brand{font:800 18px system-ui;display:block;text-decoration:none;margin-bottom:14px}.brand span{color:#F28C28}
.clock{display:flex;align-items:center;gap:10px;background:#0b1a33;border:1px solid #2c4470;border-radius:18px;padding:8px 12px;margin-bottom:16px}
.clock b{display:block;font:700 12px system-ui}.clock .tm{font:700 19px ui-monospace,Menlo,monospace;letter-spacing:.04em}.clock small{display:block;font-size:10.5px;opacity:.75;margin-top:2px}
.nav h4{margin:16px 0 6px;font:700 10.5px system-ui;letter-spacing:.14em;text-transform:uppercase;color:#F28C28}
.nav a{display:block;padding:8px 10px;border-radius:10px;text-decoration:none;color:#dfe6f5;font-weight:600;font-size:14px}.nav a:hover,.nav a.on{background:#1d2e52;color:#fff}
.nav a.zz{background:#2d8cff;color:#fff;margin:4px 0}
.main{padding:22px 28px 60px;min-width:0}.top{display:flex;justify-content:space-between;gap:14px;align-items:flex-end;flex-wrap:wrap;margin-bottom:18px}
.eyebrow{font:700 11px system-ui;letter-spacing:.14em;text-transform:uppercase;color:#F28C28;margin:0}h1{font-size:clamp(26px,4vw,40px);line-height:1.1;margin:4px 0}.lead{color:#51607e;margin:0;max-width:60ch}
.badge{background:#fff3cd;border:1px solid #e0a800;color:#4a3a00;border-radius:999px;padding:6px 12px;font:600 12px system-ui}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.card{background:#fffdf8;border:1px solid #e6dfcf;border-radius:18px;padding:18px}
.card h2{margin:6px 0 2px;font-size:22px}.card h3{font:700 12px system-ui;letter-spacing:.1em;text-transform:uppercase;color:#51607e;margin:16px 0 8px}.card p{margin:0;color:#51607e}
.pill{display:inline-block;background:#e9eefb;color:#1d2e52;border-radius:999px;padding:3px 10px;font:700 11px system-ui;letter-spacing:.06em}
.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;align-items:center}.btn2{background:#101B33;color:#fff;text-decoration:none;font-weight:700;padding:11px 16px;border-radius:10px;font-size:14px}.btn2.l{background:#fff;color:#101B33;border:1px solid #cfd6e6}
.stg{list-style:none;margin:0;padding:0;display:grid;gap:6px}.stg a{display:flex;gap:10px;align-items:center;text-decoration:none;background:#fff;border:1px solid #ece5d4;border-radius:12px;padding:8px 10px}.stg a:hover{border-color:#F28C28}
.n{background:#101B33;color:#fff;border-radius:8px;font:700 12px ui-monospace,monospace;padding:4px 7px}.t{flex:1;min-width:0}.t b{display:block;font-size:14px}.t small{color:#51607e}.m{font:600 12px system-ui;color:#21866E}
.stat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}.stat .card b{font-size:24px;display:block}.stat .card span{color:#51607e;font-size:13px}
.nc{border-style:dashed}.nc h3{margin-top:0}.tag{display:inline-block;background:#fdecec;color:#8a1c1c;border-radius:999px;padding:2px 9px;font:700 11px system-ui}
.links{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin-top:8px}.links a{background:#fff;border:1px solid #e6dfcf;border-radius:12px;padding:10px 12px;text-decoration:none;font-weight:600}.links small{display:block;font-weight:400;color:#51607e}
.sch{background:#101B33;color:#fff;border-radius:18px;padding:18px;margin-bottom:16px;display:grid;grid-template-columns:1.3fr 1fr;gap:16px}.sch h2{margin:4px 0;font-size:24px}.sch p{margin:0;color:#c9d4ee}.sch .nx{background:#1d2e52;border-radius:14px;padding:14px}.sch .nx b{display:block;font:800 26px ui-monospace,Menlo,monospace}.sch .tag2{display:inline-block;background:#F28C28;color:#101B33;border-radius:999px;padding:2px 10px;font:700 11px system-ui}.days{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.days span{background:#1d2e52;border:1px solid #2c4470;border-radius:10px;padding:6px 12px;font-weight:700}
.menu{display:none}
@media(max-width:900px){.app{grid-template-columns:1fr}.side{position:static;height:auto}.menu{display:block;width:100%;background:#1d2e52;color:#fff;border:0;border-radius:10px;padding:10px;font:700 14px system-ui;margin-bottom:10px}.nav{display:none}.nav.open{display:block}.grid,.stat,.sch{grid-template-columns:1fr}.main{padding:16px 14px 50px}}
'''
def clock_svg():
    t=''.join('<line x1="50" y1="6" x2="50" y2="%d" transform="rotate(%d 50 50)" stroke="#fff" stroke-width="%s" stroke-linecap="round"/>'%((12 if k%3==0 else 9),k*30,"3" if k%3==0 else "1.6") for k in range(12))
    return ('<svg viewBox="0 0 100 100" width="64" height="64" role="img" aria-label="Analog clock, Cairo time" style="flex:none;filter:drop-shadow(0 3px 6px rgba(0,0,0,.4))"><defs><clipPath id="cc"><circle cx="50" cy="50" r="45"/></clipPath></defs>'
    '<circle cx="50" cy="50" r="49" fill="#e8b34a"/><circle cx="50" cy="50" r="47.5" fill="#14284b"/><g clip-path="url(#cc)"><rect width="100" height="100" fill="#AA151B"/><rect y="27.5" width="100" height="45" fill="#F1BF00"/></g>'
    '<circle cx="50" cy="50" r="45" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>'+t+
    '<g stroke="#14284b" stroke-linecap="round"><line id="ch" x1="50" y1="50" x2="50" y2="29" stroke-width="5.2"/><line id="cm" x1="50" y1="50" x2="50" y2="17" stroke-width="3.6"/></g>'
    '<g stroke="#fff" stroke-linecap="round" opacity=".95"><line id="ch2" x1="50" y1="50" x2="50" y2="29" stroke-width="1.6"/><line id="cm2" x1="50" y1="50" x2="50" y2="17" stroke-width="1.2"/></g>'
    '<line id="cs" x1="50" y1="58" x2="50" y2="14" stroke="#14284b" stroke-width="1.4" stroke-linecap="round"/><circle cx="50" cy="50" r="3.4" fill="#14284b" stroke="#fff" stroke-width="1.2"/></svg>')
JS='''(function(){var P=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",hour:"numeric",minute:"numeric",second:"numeric",hour12:false}),D=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",weekday:"short",day:"2-digit",month:"short",year:"numeric"});
function r(id,a){document.getElementById(id).setAttribute("transform","rotate("+a+" 50 50)")}
function u(){var n=new Date(),o={};P.formatToParts(n).forEach(function(p){o[p.type]=+p.value});var h=o.hour%12,m=o.minute,s=o.second,ha=h*30+m*.5,ma=m*6+s*.1;r("ch",ha);r("ch2",ha);r("cm",ma);r("cm2",ma);r("cs",s*6);
var z=function(x){return(x<10?"0":"")+x};document.getElementById("cdate").textContent=D.format(n);document.getElementById("ctime").textContent=z(o.hour)+":"+z(m)+":"+z(s)}u();setInterval(u,1000);
var W={Tue:2,Sat:6},DW=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",weekday:"short",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false});
function nx(){var o={};DW.formatToParts(new Date()).forEach(function(p){o[p.type]=p.value});var nowMin=(+o.hour)*60+(+o.minute),wd={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[o.weekday],ds=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],names={2:"Tuesday",6:"Saturday"};
for(var k=0;k<8;k++){var d=(wd+k)%7;if(!names[d])continue;if(k===0&&nowMin>=20*60)continue;
if(k===0&&nowMin>=18*60){document.getElementById("nxd").textContent="Today 18:00";document.getElementById("nxc").textContent="Class time now (120 min, until 20:00)";return}
var mins=k*1440+18*60-nowMin-(+o.second>0?1:0);var dd=Math.floor(mins/1440),hh=Math.floor((mins%1440)/60),mm=mins%60;
document.getElementById("nxd").textContent=(k===0?"Today":k===1?"Tomorrow":names[d])+" 18:00";document.getElementById("nxc").textContent="in "+(dd?dd+" d ":"")+hh+" h "+mm+" min";return}}
nx();setInterval(nx,30000);var b=document.getElementById("menu");b.addEventListener("click",function(){document.getElementById("nav").classList.toggle("open")})})()'''
def sched(link=False):
    return ('<section class="sch" id="schedule"><div><span class="tag2">GROUP B11</span><h2>Schedule: Saturday and Tuesday, 18:00</h2>'
      '<p>Two classes a week, Cairo time (Africa/Cairo). Written from the owner\'s voice note "6:00": read as 6 PM, <b>to be confirmed</b>.</p>'
      '<div class="days"><span>Tue 18:00</span><span>Sat 18:00</span></div>'
      '<p style="margin-top:10px;font-size:13px">Which lesson (S01 or S04) is taught on which date is not set yet, so the board does not guess it.</p></div>'
      '<div class="nx"><small style="color:#c9d4ee">NEXT CLASS (GROUP B11)</small><b id="nxd">--</b><span id="nxc" style="color:#c9d4ee">--</span>'
      '<div class="acts"><a class="btn2" style="background:#2d8cff" href="zoom.html">Zoom and class tools</a></div></div></section>')
def page():
    nav=('<h4>Board</h4><a class="on" href="#top">Teacher board</a><a href="#s04">Session 04 · Consejos</a><a href="#s01">Session 01 · Experiencias</a><a href="#schedule">Schedule · Sat and Tue</a><a href="#library">Session library</a><a href="#status">What is connected</a>'
     '<h4>Zoom</h4><a href="zoom.html">Zoom and class tools page</a><a class="zz" href="%s" target="_blank" rel="noopener noreferrer">▶ Zoom · Session 04</a><a class="zz" href="%s" target="_blank" rel="noopener noreferrer">▶ Zoom · Session 01</a>'
     '<h4>Class tools</h4><a href="../es/docente-demo.html">Teacher presentation S04</a><a href="../es/docente-s1.html">Teacher presentation S01</a><a href="../es/b11-s4.html">Student page S04</a><a href="../es/b11-s1-zoom.html">Student page S01</a>'
     '<h4>Demos (sample data)</h4><a href="app/">Clickable app</a><a href="ui-teacher-dashboard.html">Design: teacher dashboard</a><a href="ui-student-dashboard.html">Design: student dashboard</a><a href="design-proposal.html">Design proposal</a>'
     '<h4>More</h4><a href="hub.html">All pages</a><a href="index-previous.html">Previous home</a>')%(Z.ZOOM["04"],Z.ZOOM["01"])
    side=('<aside class="side"><a class="brand" href="#top">Spanish with <span>Mo</span></a>'
      '<div class="clock">'+clock_svg()+'<div><b id="cdate"></b><span class="tm" id="ctime"></span><small>Cairo · Africa/Cairo</small></div></div>'
      '<button class="menu" id="menu" type="button">Menu</button><nav class="nav" id="nav">'+nav+'</nav></aside>')
    stat=('<div class="stat"><div class="card"><b>2</b><span>Sessions with Zoom (S01, S04)</span></div><div class="card"><b>8 + 7</b><span>Class stages (S04 + S01)</span></div><div class="card"><b>120 min</b><span>Each session</span></div></div>')
    lib=('<section class="card" id="library"><h2>Session library</h2><p>Real pages built so far.</p><div class="links">'
      '<a href="../es/b11-s4.html">S04 · Consejos, opiniones y soluciones<small>Student page, with Zoom</small></a>'
      '<a href="../es/b11-s1-zoom.html">S01 · Experiencias y cambios<small>Student page, with Zoom</small></a>'
      '<a href="../es/b11-s3.html">S03 · Decisiones, oportunidades y arrepentimientos<small>Public student page, no Zoom button</small></a>'
      '<a href="../es/b11-s1.html">S01 older version<small>Earlier page</small></a></div></section>')
    status=('<section class="card nc" id="status"><h3>What is connected</h3><p><span class="tag">NOT ACTIVE</span> <b>Login with Gmail.</b> This static site has no accounts. Real login needs Firebase (free plan) or a small backend, plus the owner\'s approval.</p>'
      '<p style="margin-top:8px"><span class="tag">NOT CONNECTED</span> <b>Students, attendance, submissions, scores.</b> No student data is stored or shown on these public pages. The app demo uses made-up sample names and is labelled as such.</p>'
      '<p style="margin-top:8px"><span class="tag" style="background:#e3f4ec;color:#145a42">REAL</span> <b>Session titles, stages, timings and Zoom links</b> come from the real S01 and S04 pages. The S01/S04 Zoom mapping is an assumption: link 1 = S01, link 2 = S04.</p></section>')
    body=('<main class="main" id="top"><div class="top"><div><p class="eyebrow">Teacher board · B1.1</p><h1>Today\'s classes</h1><p class="lead">Enter Zoom, open the teacher presentation, or jump to any stage. Real session data only.</p></div><span class="badge">Static site · no login · no student data</span></div>'
      +sched()+stat+'<div class="grid">'
      +card("04","B1.1 · SESIÓN 04 · 120 MIN","Consejos, opiniones y soluciones","¿Qué me recomiendas? Aprende a dar consejos, expresar opiniones, justificar propuestas y resolver problemas cotidianos.",S4,"../es/b11-s4.html","../es/docente-demo.html")
      +card("01","B1.1 · SESSION 01 · 120 MIN","Experiencias y cambios","¿Qué ha cambiado en tu vida?",S1,"../es/b11-s1-zoom.html","../es/docente-s1.html")
      +'</div><div class="grid" style="margin-top:16px">'+lib+status+'</div></main>')
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Spanish with Mo · Teacher board</title><style>'+CSS+'</style></head><body><div class="app">'+side+body+'</div><script>'+JS+'</script></body></html>'
if __name__=="__main__":
    open(sys.argv[1],'w',encoding='utf-8').write(page())

def zoom_page():
    h=page()
    a=h.index('<main class="main"');b=h.index('</main>')+7
    zc=lambda sid,t,sub,stu,tea:('<section class="card sess"><span class="pill">B1.1 · SESSION %s</span><h2>%s</h2><p>%s</p><div class="acts">%s<a class="btn2" href="%s">Teacher presentation</a><a class="btn2 l" href="%s">Student page</a></div></section>')%(sid,E(t),E(sub),Z.btn(sid,"▶ Entrar a Zoom").replace("margin:10px 0","margin:0"),tea,stu)
    m=('<main class="main" id="top"><div class="top"><div><p class="eyebrow">Zoom and class tools · B1.1</p><h1>Enter your class</h1><p class="lead">One place for the Zoom buttons, the teacher presentations and the class schedule.</p></div><span class="badge">Static site · no login · no student data</span></div>'
      +sched()+'<div class="grid">'
      +zc("04","Consejos, opiniones y soluciones","Stages and timings on the teacher board.","../es/b11-s4.html","../es/docente-demo.html")
      +zc("01","Experiencias y cambios","Stages on the teacher board.","../es/b11-s1-zoom.html","../es/docente-s1.html")
      +'</div><div class="grid" style="margin-top:16px"><section class="card"><h3>Before class</h3><ol style="margin:0;padding-left:18px;color:#51607e"><li>Open the teacher presentation for the lesson.</li><li>Press "Entrar a Zoom" (opens a new tab).</li><li>Share the screen in Zoom and follow the stages.</li></ol></section>'
      '<section class="card nc"><h3>Good to know</h3><p>The Zoom links are public and carry the passcode inside the link, so anyone with the page can join. Share the page only with the group.</p><p style="margin-top:8px">Link mapping is an assumption: link 1 = Session 01, link 2 = Session 04, until the owner confirms. Attendance, Zoom start and student lists are not connected.</p><p style="margin-top:8px"><a href="index.html" style="font-weight:700">← Back to the teacher board</a></p></section></div></main>')
    h=h[:a]+m+h[b:]
    return h.replace('href="#','href="index.html#').replace('<a class="on" href="index.html#top">Teacher board</a>','<a href="index.html#top">Teacher board</a>').replace('<a href="zoom.html">Zoom and class tools page</a>','<a class="on" href="zoom.html">Zoom and class tools page</a>')
if __name__=="__main__" and len(sys.argv)>2:
    open(sys.argv[2],'w',encoding='utf-8').write(zoom_page())
