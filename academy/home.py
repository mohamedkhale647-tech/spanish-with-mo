# Public homepage (English only, real copy from the owner's spec). Photos are clearly labelled placeholders: no licensed photo was supplied.
import html
def esc(s):return html.escape(s,quote=True)
CSS="""
:root{--navy:#0b2447;--navy2:#13376b;--orange:#e8702a;--orange-d:#b9501a;--ink:#16213a;--paper:#faf7f2;--line:#d9dfeb;--sp:clamp(20px,4vw,56px);--r:10px}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font:18px/1.6 "Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;color:var(--ink);background:var(--paper)}
a{color:inherit}h1,h2,h3{line-height:1.12;margin:0 0 .5em;letter-spacing:-.01em}
.wrap{max-width:1240px;margin:auto;padding:0 var(--sp)}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:#fff;padding:8px;z-index:99}
:focus-visible{outline:3px solid var(--orange);outline-offset:2px}
header.nav{position:sticky;top:0;z-index:20;background:#fff;border-bottom:1px solid var(--line)}
.nav .wrap{display:flex;align-items:center;gap:14px;min-height:72px}
.brand{white-space:nowrap;display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:800;color:var(--navy);font-size:1.2rem;line-height:1.1}
.brand small{display:block;font-weight:600;font-size:.62rem;letter-spacing:.14em;color:#55627f}
.logo{width:38px;height:38px;border-radius:50%;background:var(--navy);color:#fff;display:grid;place-items:center;font-size:1.1rem}
.links{display:flex;gap:6px;margin:0 auto;list-style:none;padding:0}
.links a{white-space:nowrap;display:block;padding:10px 12px;text-decoration:none;font-weight:600;font-size:.95rem;border-radius:8px;color:var(--navy)}
.links a:hover{background:#eef2fa}.links a.act{box-shadow:inset 0 -3px 0 var(--orange)}
.right{display:flex;align-items:center;gap:10px}
.btn{white-space:nowrap;display:inline-block;padding:13px 22px;border-radius:999px;font-weight:700;text-decoration:none;border:2px solid var(--orange);background:var(--orange);color:#fff;min-height:46px;font-size:1rem;cursor:pointer}
.btn:hover{background:var(--orange-d);border-color:var(--orange-d)}
.btn.ghost{background:transparent;color:inherit;border-color:currentColor}.btn.ghost:hover{background:rgba(255,255,255,.12)}
.btn[aria-disabled=true]{opacity:.55;cursor:not-allowed}
.lang{position:relative}.lang summary{list-style:none;cursor:pointer;padding:10px;border-radius:8px;font-weight:700;color:var(--navy);min-height:44px}
.lang summary::-webkit-details-marker{display:none}.lang ul{position:absolute;right:0;top:100%;background:#fff;border:1px solid var(--line);border-radius:var(--r);padding:6px;margin:0;list-style:none;min-width:200px;box-shadow:0 8px 24px rgba(11,36,71,.12)}
.lang li{padding:9px 10px;font-size:.95rem}.lang li[aria-disabled=true]{color:#7a8499}
.login{font-weight:700;color:var(--navy);text-decoration:none;padding:10px;opacity:.6}
.burger{display:none;background:none;border:1px solid var(--line);border-radius:8px;min-width:44px;min-height:44px;font-size:1.3rem}
.hero{background:var(--navy);color:#fff;overflow:hidden}
.hero .wrap{display:grid;grid-template-columns:1.05fr .95fr;gap:var(--sp);align-items:center;padding-top:clamp(40px,7vw,96px);padding-bottom:clamp(40px,7vw,96px)}
.pill{display:inline-block;color:var(--orange);border:1px solid rgba(232,112,42,.6);border-radius:999px;padding:6px 14px;font-size:.78rem;font-weight:800;letter-spacing:.12em;margin-bottom:22px}
.hero h1{font-size:clamp(2.4rem,5.4vw,4.4rem);font-weight:800}.hero h1 span{color:#f59a52;display:block}
.hero p.lead{font-size:1.2rem;max-width:34em;color:#dbe5f7}
.cta{display:flex;gap:12px;flex-wrap:wrap;margin:26px 0}
.trio{letter-spacing:.2em;font-size:.8rem;font-weight:700;color:#9fb4d9}
.ph{position:relative;border-radius:18px;min-height:360px;background:linear-gradient(135deg,#1c4a8c,#0f2a55 60%,#e8702a 160%);display:flex;align-items:flex-end;padding:18px;overflow:hidden}
.ph::before{content:"";position:absolute;right:-60px;top:-60px;width:260px;height:260px;border-radius:50%;border:44px solid rgba(232,112,42,.55)}
.ph span{position:relative;background:rgba(255,255,255,.92);color:var(--navy);border-radius:8px;padding:6px 10px;font-size:.78rem;font-weight:700}
section{padding:clamp(56px,8vw,110px) 0}
.eyebrow{color:var(--orange-d);font-weight:800;font-size:.8rem;letter-spacing:.14em;margin-bottom:12px}
h2{font-size:clamp(1.9rem,3.6vw,3rem);color:var(--navy)}
.academy .wrap{display:grid;grid-template-columns:.9fr 1.1fr;gap:var(--sp);align-items:start}
.academy .ph{min-height:420px}
.pillars{margin-top:30px;border-top:1px solid var(--line)}
.pillars div{display:grid;grid-template-columns:48px 1fr;gap:16px;padding:20px 0;border-bottom:1px solid var(--line)}
.pillars b{color:var(--orange);font-size:1.5rem}.pillars h3{font-size:.85rem;letter-spacing:.12em;color:var(--navy);margin:0 0 4px}.pillars p{margin:0;color:#44506b}
.programs{background:#fff}.programs .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin-top:34px;border:1px solid var(--line);border-radius:var(--r);overflow:hidden}
.lv{padding:26px 22px;border-inline-end:1px solid var(--line);display:flex;flex-direction:column;gap:6px;min-height:250px}.lv:last-child{border:0}
.lv b{font-size:2.6rem;color:var(--navy);line-height:1}.lv h3{font-size:1.1rem;margin:0}.lv p{margin:0 0 auto;color:#44506b;font-size:.97rem}
.lv .tag{font-size:.78rem;font-weight:800;letter-spacing:.06em;color:#6a7690}.lv.cur{background:var(--navy);color:#fff}.lv.cur b,.lv.cur h3{color:#fff}.lv.cur p{color:#cfdcf3}.lv.cur .tag{color:#f59a52}
.lv a.btn{margin-top:14px;text-align:center;padding:10px 16px}
.note{color:#55627f;font-size:.92rem;margin-top:16px}
.work{background:var(--navy);color:#fff}.work h2{color:#fff}.work .wrap{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp);align-items:center}
.work ul{list-style:none;padding:0;margin:26px 0 0}.work li{padding:14px 0;border-top:1px solid rgba(255,255,255,.2);font-weight:600}.work li::before{content:"→ ";color:var(--orange)}
.culture .wrap{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp)}
.culture ul{columns:2;list-style:none;padding:0;margin:0}.culture li{padding:10px 0;border-bottom:1px solid var(--line);font-weight:600;color:var(--navy)}
.final{background:var(--navy2);color:#fff;text-align:center}.final h2{color:#fff}
.contact{background:#fff}
footer{background:#071a35;color:#c9d6ee;padding:46px 0 30px;font-size:.95rem}
footer .wrap{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:30px}footer h4{color:#fff;margin:0 0 10px}footer ul{list-style:none;padding:0;margin:0}footer li{padding:5px 0}footer a{text-decoration:none}footer a:hover{text-decoration:underline}
.off{opacity:.6}.off small{display:block;font-size:.72rem}
.tmp{font-size:.75rem;color:#9fb4d9;margin-top:8px}
@media(max-width:1120px){.links,.right .login,.right .btn{display:none}.burger{display:block;margin-inline-start:auto}.links.open{display:flex;flex-direction:column;position:absolute;left:0;right:0;top:72px;background:#fff;padding:10px var(--sp);border-bottom:1px solid var(--line);box-shadow:0 12px 24px rgba(11,36,71,.1)}
.nav .right{margin-inline-start:0}}
@media(max-width:900px){.hero .wrap,.academy .wrap,.work .wrap,.culture .wrap,footer .wrap{grid-template-columns:1fr}.programs .grid{grid-template-columns:1fr 1fr}.lv:nth-child(2){border-inline-end:0}.lv{border-bottom:1px solid var(--line)}.culture ul{columns:1}.ph{min-height:260px}}
@media(max-width:520px){body{font-size:17px}.programs .grid{grid-template-columns:1fr}.lv{border-inline-end:0;min-height:0}.brand small{display:none}}
"""
def shell_head(title):
    return '<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>%s | Spanish with Mo</title><style>'%esc(title)+CSS+EXTRA+'</style></head><body id="top">'
EXTRA='''.lp{padding:clamp(36px,6vw,80px) 0}.ses{display:grid;gap:12px;margin-top:26px}.sx{display:grid;grid-template-columns:70px 1fr auto;align-items:center;gap:16px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px;text-decoration:none}
.sx b{font-size:2rem;color:var(--navy)}.sx h3{margin:0;font-size:1.15rem}.sx small{color:#55627f}.sx .st{font-size:.8rem;font-weight:800;border-radius:999px;padding:6px 12px;background:#e5ecf6;color:#33436b}.sx.av{border-color:var(--orange)}.sx.av .st{background:var(--orange);color:#fff}.sx.dis{opacity:.65}
@media(max-width:600px){.sx{grid-template-columns:50px 1fr}.sx .st{grid-column:2}}'''
def level_page(code,name,sessions):
    rows=""
    for n,t,sub,href in sessions:
        if href:rows+='<a class="sx av" href="%s"><b>%s</b><span><h3>%s</h3><small>%s</small></span><span class="st">Available</span></a>'%(href,n,esc(t),esc(sub))
        else:rows+='<div class="sx dis" aria-disabled="true"><b>%s</b><span><h3>%s</h3><small>%s</small></span><span class="st">Coming next</span></div>'%(n,esc(t),esc(sub))
    return shell_head(code+" "+name)+'<header class="nav"><div class="wrap"><a class="brand" href="index.html"><span class="logo" aria-hidden="true">&#9679;</span><span>Spanish with Mo</span></a><div class="right" style="margin-inline-start:auto"><a class="btn ghost" style="color:#0b2447" href="index.html">Home</a></div></div></header><main class="lp"><div class="wrap"><div class="eyebrow">%s · %s</div><h1 style="font-size:clamp(2rem,4vw,3.2rem);color:#0b2447">%s sessions</h1><p>Open a session to start. Lessons are written in Spanish. They are drafts without an academic review. No dates are set yet.</p><div class="ses">%s</div></div></main></body></html>'%(code,esc(name.upper()),esc(code),rows)
def b1_page():
    return level_page("B1.1","Intermediate",[("01","Decisiones y oportunidades","B1.1 · Session 01","../es/b11-s1.html"),("02","Experiencias y cambios","B1.1 · Session 02",""),("03","Decisiones, oportunidades y arrepentimientos","B1.1 · Session 03","../es/b11-s3.html")])
def page():
    off=lambda t:'<li class="off">%s<small>Not available yet</small></li>'%t
    return """<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Spanish with Mo | Learn Spanish. Build Your Future.</title><meta name="description" content="Spanish with Mo: Spanish language and career readiness academy."><style>"""+CSS+"""</style></head><body id="top"><a class="skip" href="#main">Skip to content</a>
<header class="nav"><div class="wrap"><a class="brand" href="#top" aria-label="Spanish with Mo, home"><span class="logo" aria-hidden="true">&#9679;</span><span>Spanish with Mo</span></a>
<button class="burger" id="bg" aria-label="Menu" aria-expanded="false" aria-controls="lk">&#9776;</button>
<ul class="links" id="lk"><li><a class="act" href="#top">Home</a></li><li><a href="#academy">About the Academy</a></li><li><a href="#programs">Programs</a></li><li><a href="#work">Spanish for Work</a></li><li><a href="#contact">Contact</a></li></ul>
<div class="right"><details class="lang"><summary aria-label="Language"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="vertical-align:-3px"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20"/></svg> EN</summary><ul><li>English (current)</li><li aria-disabled="true">Español: not translated yet</li><li aria-disabled="true">العربية: not translated yet</li></ul></details><span class="login" aria-disabled="true" title="Login is not available yet">Login</span><a class="btn" href="#programs">Join the Academy</a></div></div></header>
<main id="main">
<section class="hero"><div class="wrap"><div><div class="pill">YOUR SPANISH JOURNEY STARTS HERE</div><h1>Learn Spanish.<span>Build Your Future.</span></h1><p class="lead">Build confidence. Communicate naturally. Open new opportunities through Spanish.</p><div class="cta"><a class="btn" href="#programs">Explore Programs</a><a class="btn ghost" href="#academy">Meet the Academy</a></div><p class="trio">SPANISH LANGUAGE &amp; CAREER READINESS ACADEMY</p></div>
<div class="ph" role="img" aria-label="Space for a photo of learners. A licensed photo has not been added yet."><span>Photo pending: licensed photo to be added</span></div></div></section>
<section class="academy" id="academy"><div class="wrap"><div class="ph" role="img" aria-label="Space for a classroom photo"><span>Photo pending: licensed photo to be added</span></div><div><div class="eyebrow">MEET THE ACADEMY</div><h2>A Language. A Skill. A New Opportunity.</h2><p>Spanish with Mo is designed to help learners move beyond memorizing words and grammar. We focus on real communication, practical language skills, and the confidence to use Spanish in everyday life and professional environments.</p>
<div class="pillars"><div><b>01</b><span><h3>LANGUAGE LEARNING</h3><p>Build a strong foundation in Spanish through structured learning.</p></span></div><div><b>02</b><span><h3>REAL COMMUNICATION</h3><p>Develop the confidence to use Spanish in authentic situations.</p></span></div><div><b>03</b><span><h3>CAREER READINESS</h3><p>Prepare to apply Spanish in professional environments.</p></span></div></div></div></div></section>
<section class="programs" id="programs"><div class="wrap"><div class="eyebrow">PROGRAMS</div><h2>Choose your learning path</h2><p>Choose your level. Build your skills. Move forward.</p>
<div class="grid"><div class="lv"><b>A1</b><h3>Beginner</h3><p>Start your Spanish journey.</p><span class="tag">NOT PUBLISHED YET</span><a class="btn ghost" aria-disabled="true" style="color:#6a7690">Coming soon</a></div>
<div class="lv"><b>A2</b><h3>Elementary</h3><p>Build everyday communication.</p><span class="tag">NOT PUBLISHED YET</span><a class="btn ghost" aria-disabled="true" style="color:#6a7690">Coming soon</a></div>
<div class="lv cur"><b>B1</b><h3>Intermediate</h3><p>Communicate with greater confidence.</p><span class="tag">AVAILABLE · PILOT</span><a class="btn" href="b1.html">Explore B1</a></div>
<div class="lv"><b>B2</b><h3>Upper Intermediate</h3><p>Develop advanced communication.</p><span class="tag">NOT PUBLISHED YET</span><a class="btn ghost" aria-disabled="true" style="color:#6a7690">Coming soon</a></div></div>
<p class="note">Only B1.1 is open for review. Its lessons are written in Spanish and are drafts that have not had an academic review.</p></div></section>
<section class="work" id="work"><div class="wrap"><div><div class="eyebrow" style="color:#f59a52">SPANISH FOR WORK</div><h2>Turn Your Spanish Into an Opportunity.</h2><p>Learn to use Spanish in professional situations, develop communication skills, and prepare for opportunities where language makes a difference.</p></div><ul><li>Professional Communication</li><li>Customer Service Skills</li><li>Interview Preparation</li><li>Workplace Spanish</li></ul></div></section>
<section class="culture"><div class="wrap"><div><div class="eyebrow">CULTURE, TRAVEL &amp; COMMUNICATION</div><h2>Spanish for real life.</h2></div><ul><li>Spanish-speaking cultures</li><li>Travel situations</li><li>Everyday conversations</li><li>Real-life communication</li></ul></div></section>
<section class="final"><div class="wrap"><h2>Your Next Chapter Starts With Spanish.</h2><p>Learn the language. Build your confidence. Create new possibilities.</p><a class="btn" href="#programs">Explore the Academy</a></div></section>
<section class="contact" id="contact"><div class="wrap"><div class="eyebrow">CONTACT</div><h2>Contact</h2><p>Contact details are not published yet. They will be added here once the academy confirms them.</p></div></section></main>
<footer><div class="wrap"><div><b style="color:#fff;font-size:1.2rem">Spanish with Mo</b><br>SPANISH LANGUAGE &amp; CAREER READINESS ACADEMY<br>LEARN · CONNECT · GROW<p class="tmp">Logo: temporary text lockup. Final logo not approved.</p></div>
<ul><li><a href="#academy">About the Academy</a></li><li><a href="#programs">Programs</a></li><li><a href="#work">Spanish for Work</a></li><li><a href="#contact">Contact</a></li></ul>
<ul><li class="off">Privacy Policy<small>Not available yet</small></li><li class="off">Terms of Service<small>Not available yet</small></li><li>Language: English <span class="off">(Español, العربية: not translated yet)</span></li></ul></div></footer>
<script>var b=document.getElementById("bg"),l=document.getElementById("lk");b.onclick=function(){var o=l.classList.toggle("open");b.setAttribute("aria-expanded",o)};l.addEventListener("click",function(e){if(e.target.tagName=="A"){l.classList.remove("open");b.setAttribute("aria-expanded","false")}})</script></body></html>"""
