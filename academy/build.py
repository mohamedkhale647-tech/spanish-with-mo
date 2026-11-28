#!/usr/bin/env python3
"""Spanish with Mo academy builder (local, DRAFT). Data in data/*.json and src/*.md -> dist/<lang>/*.html.
Usage: build.py [--out DIR] [--data DIR] [--src DIR]. verify(out,...) is in verify.py."""
import os,sys,json,csv,re,html,shutil,hashlib
HERE=os.path.dirname(os.path.abspath(__file__))
LANGS=("ar","en","es");DIR={"ar":"rtl","en":"ltr","es":"ltr"}
STAGES=["CONTEXT","NOTICE","UNDERSTAND","CONNECT","PRACTICE","COMMUNICATE","REVIEW"]
def esc(s):return html.escape(s,quote=True)
def load(d,n):return json.load(open(os.path.join(d,n),encoding="utf-8"))
def md_inline(t):
    t=esc(t);t=re.sub(r"\*\*(.+?)\*\*",r"<strong>\1</strong>",t);return t
def md(text):
    out=[];lines=text.split("\n");i=0
    while i<len(lines):
        l=lines[i]
        if not l.strip():i+=1;continue
        m=re.match(r"(#{1,4}) (.*)",l)
        if m:
            lv=min(len(m.group(1))+1,5);out.append("<h%d dir=\"auto\">%s</h%d>"%(lv,md_inline(m.group(2)),lv));i+=1;continue
        if l.startswith("|"):
            rows=[]
            while i<len(lines) and lines[i].startswith("|"):rows.append(lines[i]);i+=1
            cells=[[c.strip() for c in r.strip().strip("|").split("|")] for r in rows if not re.match(r"^\|[\s\-|]+\|$",r)]
            h="<div class=\"tw\"><table><thead><tr>"+"".join("<th dir=\"auto\">%s</th>"%md_inline(c) for c in cells[0])+"</tr></thead><tbody>"
            for r in cells[1:]:h+="<tr>"+"".join("<td dir=\"auto\">%s</td>"%md_inline(c) for c in r)+"</tr>"
            out.append(h+"</tbody></table></div>");continue
        if re.match(r"^(\d+\.|-) ",l):
            items=[]
            while i<len(lines) and re.match(r"^(\d+\.|-) ",lines[i]):items.append(re.sub(r"^(\d+\.|-) ","",lines[i]));i+=1
            out.append("<ul class=\"l\">"+"".join("<li dir=\"auto\">%s</li>"%md_inline(x) for x in items)+"</ul>");continue
        para=[l];i+=1
        while i<len(lines) and lines[i].strip() and not re.match(r"(#{1,4} |\||\d+\. |- )",lines[i]):para.append(lines[i]);i+=1
        out.append("<p dir=\"auto\">%s</p>"%"<br>".join(md_inline(x) for x in para))
    return "\n".join(out)
def ingest_lesson(src):
    raw=open(os.path.join(src,"LESSON_RECORD_LEARNER_v2.json"),"rb").read();j=json.loads(raw.decode("utf-8"))
    st={}
    for s in j["stages"]:
        m=s["content_markdown"];h=re.match(r"## (.*)",m)
        st[s["stage"]]={"heading":h.group(1) if h else "","md":m}
    cov=list(csv.DictReader(open(os.path.join(src,"SEVENTEEN_ELEMENT_COVERAGE.csv"),encoding="utf-8")))
    els=[{"n":int(c["number"]),"element":c["element"].replace("_"," "),"stage":c["stage"],"status":"TEACHER_ONLY" if c["number"]=="17" else "PRESENT","review":c["review"]} for c in cov]
    return {"id":j["lesson_id"],"title":j["title"],"cefr":j["level"]+" / "+j["sublevel"],"canonical_session":None,"canonical_candidate":j["canonical_session_id_candidate"],"canonical_mapping_status":j["canonical_mapping_status"],"status":j["approval_status"],"visibility":"STUDENT_VISIBLE_AFTER_APPROVAL","version":"v"+j["version"],"source":"course lane learner-candidate record v2.0","source_sha256":hashlib.sha256(raw).hexdigest(),"review":j["review"],"delivery":j["delivery"],"preamble":None,"stages":st,"elements":els}
def ingest_lesson2(src,fn="LESSON_RECORD_S2_v1.json"):
    raw=open(os.path.join(src,fn),"rb").read();j=json.loads(raw.decode("utf-8"));st={}
    for s in j["stages"]:
        m=s["content_markdown"];h=re.match(r"## (.*)",m);st[s["stage"]]={"heading":h.group(1) if h else "","md":m}
    els=[{"n":e["number"],"element":e["name"].replace("_"," "),"stage":e["stage"],"status":"PRESENT","review":e["review"]} for e in j["elements"]]
    els.append({"n":17,"element":"teacher guidance assessment","stage":"ALL","status":"TEACHER_ONLY","review":"not included"})
    return {"id":j["lesson_id"],"title":j["title"],"cefr":j["level"]+" / "+j["sublevel"],"canonical_session":None,"canonical_candidate":j["canonical_session_id_candidate"],"canonical_mapping_status":j["canonical_mapping_status"],"status":j["approval_status"],"visibility":"STUDENT_CANDIDATE_NOT_RELEASED","version":"v"+j["version"],"source_sha256":hashlib.sha256(raw).hexdigest(),"review":j["review"],"delivery":j["delivery"],"preamble":None,"stages":st,"elements":els}
def curriculum(data):
    rows=list(csv.DictReader(open(os.path.join(data,"curriculum_source.csv"),encoding="utf-8-sig")))
    subs={}
    for r in rows:
        s=r["session"];sub=s.split("-")[0];subs.setdefault(sub,[]).append({"id":s,"legacy_body":r["written_body"]=="True"})
    levels={}
    for sub,ses in subs.items():levels.setdefault(re.match(r"[AB]\d",sub).group(0),{})[sub]=ses
    return levels
class Site:
    def __init__(s,data,src,out):
        s.data,s.src,s.out=data,src,out;s.S=load(data,"strings.json");s.brand=load(data,"brand.json");s.a11=load(data,"a11.json");s.res=load(data,"resources.json")
        s.lesson=ingest_lesson(src);s.extra=load(data,"lessons_extra.json")
        for e in s.extra:e["rec"]=ingest_lesson2(src,e["file"])
        s.cur=curriculum(data)
    def rng(s,l):
        ids=["A1.1-S1"]+[e["sid"] for e in s.extra];reg=[int(i.split("-S")[1]) for i in ids if re.fullmatch(r"A1\.1-S[1-9]\d*",i)];odd=[i.split("-")[1] for i in ids if i.split("-")[1] not in ["S%d"%n for n in reg]]
        assert reg==list(range(1,len(reg)+1))
        w={"en":(" to "," and "),"es":(" a "," y "),"ar":(" إلى "," و")}[l]
        it=["S1"+w[0]+"S%d"%len(reg)]+odd
        return it[0] if len(it)==1 else (", ".join(it[:-1])+w[1]+it[-1])
    def t(s,k,l):return s.S[k][l].replace("{N}",str(1+len(s.extra))).replace("{RANGE}",s.rng(l))
    def css(s):
        T=s.brand["tokens"]
        c=""":root{--navy:@navy@;--sky:@sky@;--amber:@amber@;--cloud:@cloud@;--sage:@sage@;--white:@white@;--muted:var(--navy);--line:color-mix(in srgb,var(--navy) 20%,var(--white))}
*{box-sizing:border-box}body{margin:0;font-family:"Tajawal","IBM Plex Sans Arabic","Noto Sans Arabic",system-ui,"Segoe UI",Tahoma,Arial,sans-serif;background:var(--cloud);color:var(--navy);line-height:1.6;font-size:17px}
a{color:var(--navy)}.wrap{max-width:1040px;margin:0 auto;padding:0 18px}
.banner{background:var(--amber);color:var(--navy);text-align:center;padding:6px 10px;font-size:14px;font-weight:600}
header.site{background:var(--white);border-bottom:3px solid var(--navy)}header .bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:10px 0}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:800;font-size:20px}.brand img{width:44px;height:44px}
nav.main{display:flex;gap:4px;flex-wrap:wrap;margin-inline-start:auto}nav.main a{padding:8px 12px;border-radius:8px;text-decoration:none;font-weight:600}nav.main a[aria-current=page]{background:var(--navy);color:var(--white)}
.langs{display:flex;gap:4px;border:2px solid var(--navy);border-radius:10px;padding:2px}.langs a{padding:4px 10px;border-radius:7px;text-decoration:none;font-weight:700}.langs a[aria-current=true]{background:var(--navy);color:var(--white)}
.hero{background:var(--navy);color:var(--white);padding:44px 0}.hero h1{margin:0 0 6px;font-size:2.2rem}.hero .tag{color:var(--amber);font-weight:700;font-size:1.2rem}.hero p{max-width:760px}
.pending{background:var(--sage);border:1px solid var(--sky);border-radius:10px;padding:10px 14px;margin:14px 0;font-size:15px}
.btn{display:inline-block;background:var(--amber);color:var(--navy);padding:10px 18px;border-radius:10px;font-weight:800;text-decoration:none;margin-top:8px}.btn.alt{background:var(--navy);color:var(--white)}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}.card{background:var(--white);border:1px solid var(--line);border-radius:14px;padding:18px}.card.sky{border-top:6px solid var(--sky)}.card.amb{border-top:6px solid var(--amber)}
section.blk{padding:28px 0}h2{margin:0 0 8px}.promise{font-size:1.25rem;font-weight:700;margin:6px 0 10px;line-height:1.7}
.stages{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none}.stages li{background:var(--sage);border:1px solid var(--sky);border-radius:999px;padding:6px 14px;font-weight:700}
table{border-collapse:collapse;width:100%;background:var(--white)}th,td{border:1px solid var(--line);padding:8px 10px;text-align:start;vertical-align:top}th{background:var(--sage)}.tw{overflow-x:auto;margin:10px 0}
.badge{display:inline-block;border-radius:999px;padding:2px 10px;font-size:13px;font-weight:700;background:var(--cloud);border:1px solid var(--navy)}.badge.s{background:var(--amber)}
.stage{background:var(--white);border:1px solid var(--line);border-inline-start:8px solid var(--sky);border-radius:12px;padding:6px 18px 12px;margin:16px 0}.stage h3{margin:12px 0 0}.stage .n{color:var(--muted);font-weight:700}
.lesson img.pic{max-width:100%;height:auto;border:1px solid var(--line);border-radius:10px;background:var(--white)}ul.l{padding-inline-start:22px}footer.site{background:var(--navy);color:var(--white);padding:18px 0;margin-top:30px;font-size:14px}footer a{color:var(--white)}
select{font:inherit;padding:6px 10px;border-radius:8px;border:2px solid var(--navy);background:var(--white);color:var(--navy)}
article.lesson,.stage,.pending,.card{overflow-wrap:anywhere;min-width:0}.stage p,.stage li,.stage h3,.stage h4{overflow-wrap:anywhere}article.lesson{max-width:100%}@media(max-width:640px){body{font-size:16px}.hero h1{font-size:1.7rem}nav.main{margin-inline-start:0;width:100%}.bar{gap:8px}.langs{margin-inline-start:auto}th,td{padding:6px}}
.hero2{background:var(--white);border-bottom:1px solid var(--line);padding:56px 0 40px;text-align:center}.hero2 .pill{display:inline-block;background:var(--sage);border:1px solid var(--sky);border-radius:999px;padding:4px 14px;font-size:13px;font-weight:700;letter-spacing:.04em}.hero2 h1{font-size:3rem;line-height:1.15;margin:16px 0 8px}.hero2 h1 em{font-style:normal;color:var(--amber)}.hero2 .sub{max-width:640px;margin:0 auto 18px;font-size:1.1rem}.hero2 .btn{margin:6px 6px 0}@media(max-width:640px){.hero2{padding:36px 0 28px}.hero2 h1{font-size:2rem}}
"""
        for k,v in T.items():c=c.replace('@%s@'%k,v)
        return c

    def page(s,lang,name,title,body,cur=None):
        L=lang;nav=[("index","nav_home"),("learn","nav_learn"),("career","nav_career"),("courses","nav_courses"),("lessons","nav_lessons"),("library","nav_library"),("videos","nav_videos")]
        cur=cur or name
        navh="".join('<a href="%s.html"%s>%s</a>'%(f,' aria-current="page"' if f==cur else "",esc(s.t(k,L))) for f,k in nav)
        lg="".join('<a href="../%s/%s.html" hreflang="%s"%s>%s</a>'%(x,name,x,' aria-current="true"' if x==L else "",x.upper()) for x in LANGS)
        return """<!doctype html><html lang="%s" dir="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>%s | Spanish with Mo</title><link rel="stylesheet" href="../assets/style.css"></head><body>
<div class="banner" role="note">%s</div>
<header class="site"><div class="wrap bar"><a class="brand" href="index.html"><img src="../assets/logo-draft.svg" alt="Spanish with Mo logo, UNCONFIRMED draft" width="44" height="44"><span>Spanish with Mo</span></a><nav class="main" aria-label="main">%s</nav><div class="langs" role="group" aria-label="%s">%s</div></div></header>
<main class="wrap">%s</main><script>(function(){var L=document.documentElement.lang,s=null;try{s=localStorage.getItem("swm_lang")}catch(e){}document.querySelectorAll(".langs a").forEach(function(a){a.addEventListener("click",function(){try{localStorage.setItem("swm_lang",a.hreflang)}catch(e){}})});if(s&&s!=L&&!location.search){var p=location.pathname.split("/");if(["ar","en","es"].indexOf(s)>-1&&["ar","en","es"].indexOf(p[p.length-2])>-1){p[p.length-2]=s;location.replace(p.join("/")+"?l=1")}}})()</script>
<footer class="site"><div class="wrap"><p>%s</p><p>%s</p><p>%s</p></div></footer></body></html>"""%(L,DIR[L],esc(title),esc(s.t("banner",L)),navh,esc(s.t("lang_label",L)),lg,body,esc(s.t("footer",L)),esc(s.t("brand_pending",L)),esc(s.t("ui_strings_draft",L)))
    def index(s,L):
        T=lambda k:esc(s.t(k,L))
        cells="".join('<tr><td>%s</td><td>%s</td></tr>'%(x,T("price_cur_"+x.lower())) for x in ("A1","A2","B1","B2"))
        pf="".join("<li>%s</li>"%esc(x) for x in s.t("pf_list",L).split("|"))
        faq="".join("<details><summary><strong>%s</strong></summary><p>%s</p></details>"%(T("faq%dq"%i),T("faq%da"%i)) for i in range(1,6))
        ex="""<section class="blk" id="founder"><div class="card sky"><h2>%s</h2><p>%s</p><div class="pending">%s</div></div></section>
<section class="blk" id="pathways"><h2>%s</h2><p>%s</p><a class="btn alt" href="courses.html">%s</a></section>
<section class="blk" id="pricing"><h2>%s</h2><p>%s</p><div class="tw"><table><thead><tr><th>CEFR</th><th>%s</th></tr></thead><tbody>%s</tbody></table></div><p class="pending">%s</p></section>
<section class="blk" id="features"><h2>%s</h2><ul class="l">%s</ul><p class="pending">%s</p></section>
<section class="blk" id="faq"><h2>%s</h2>%s</section>
<section class="blk" id="cta"><h2>%s</h2><p>%s</p><a class="btn" href="course-a11.html">%s</a> <a class="btn alt" href="lesson.html">%s</a></section>"""%(T("founder_title"),T("founder_text"),T("founder_pending"),T("pathways_title"),T("pathways_sub"),T("nav_courses"),T("pricing_title"),T("pricing_sub"),T("price_label"),cells,T("price_rules"),T("pf_title"),pf,T("pf_not"),T("faq_title"),faq,T("cta_title"),T("cta_note"),T("a11_title"),T("see_sample"))
        return s.hero2(L)+s.index_core(L).split("</section>",1)[1]+ex
    def hero2(s,L):
        T=lambda k:esc(s.t(k,L));n=s.brand["identity"]["name"].rsplit(" ",1)
        return '<section class="hero2"><div class="wrap"><span class="pill">%s</span><h1>%s <em>%s</em></h1><p class="sub">%s</p><a class="btn alt" href="courses.html">%s</a><a class="btn" href="lesson.html">%s</a></div></section>'%(T("hero_pill"),esc(n[0]),esc(n[1]),T("hero_sub"),T("nav_courses"),T("see_sample"))
    def index_core(s,L):
        T=lambda k:esc(s.t(k,L));P=s.brand["promises"];I=s.brand["identity"]
        st="".join("<li>%s</li>"%T("stage_"+x) for x in STAGES)
        tot=sum(len(v) for lv in s.cur.values() for v in lv.values());a1=s.cur["A1"]["A1.1"]
        return """<section class="hero"><div class="wrap"><h1>%s</h1><div class="tag" lang="en" dir="ltr">%s</div><p>%s</p><p>%s</p></div></section>
<section class="blk"><div class="grid"><div class="card sky"><h2>%s</h2><p class="promise" lang="ar" dir="rtl">%s</p><a class="btn alt" href="learn.html">%s</a></div><div class="card amb"><h2>%s</h2><p class="promise" lang="ar" dir="rtl">%s</p><a class="btn alt" href="career.html">%s</a></div></div></section>
<section class="blk"><h2>%s</h2><p>%s</p><ol class="stages">%s</ol><a class="btn" href="lesson.html">%s</a></section>
<section class="blk"><h2>%s</h2><p>%s</p><div class="grid"><div class="card"><h3>A1.1</h3><p>%s</p><p><span class="badge s">%s</span></p><a class="btn alt" href="course-a11.html">%s</a></div><div class="card"><h3>A1 to B2</h3><p>%d %s</p><p><span class="badge">%s</span> · %s</p><a class="btn alt" href="courses.html">%s</a></div></div></section>"""%(esc(I["name"]),esc(I["tagline"]),T("hero_sub"),T("intro"),T("path_a"),esc(P["A"]),T("open_path"),T("path_b"),esc(P["B"]),T("open_path"),T("how_title"),T("how_sub"),st,T("see_sample"),T("structure_title"),T("structure_sub"),T("a11_desc"),T("status_sample"),T("a11_title"),tot,T("sessions_planned"),T("status_not_started"),"0 "+esc(s.t("lessons_ready",L))+" · %d "%(1+len(s.extra))+esc(s.t("drafts_label",L)),T("nav_courses"))
    def learn(s,L):
        T=lambda k:esc(s.t(k,L))
        return """<section class="blk"><h1>%s</h1><p class="promise" lang="ar" dir="rtl">%s</p><h2>%s</h2><ol class="l"><li>%s</li><li>%s</li><li>%s</li><li>%s</li></ol><a class="btn alt" href="course-a11.html">%s</a></section>"""%(T("learn_title"),esc(s.brand["promises"]["A"]),T("learn_steps"),T("learn_s1"),T("learn_s2"),T("learn_s3"),T("learn_s4"),T("a11_title"))
    def career(s,L):
        T=lambda k:esc(s.t(k,L))
        return """<section class="blk"><h1>%s</h1><p class="promise" lang="ar" dir="rtl">%s</p><div class="pending"><strong>%s</strong></div><p>%s</p><p>%s</p></section>"""%(T("career_title"),esc(s.brand["promises"]["B"]),T("career_state"),T("career_plan"),T("career_nopromise"))
    def courses(s,L):
        T=lambda k:esc(s.t(k,L));rows=""
        for lv in ("A1","A2","B1","B2"):
            for sub,ses in s.cur[lv].items():
                smp=1 if sub=="A1.1" else 0
                rows+="<tr><td>%s</td><td>%s</td><td>%d</td><td>0%s</td><td><span class=\"badge\">%s</span>%s</td></tr>"%(lv,sub,len(ses),(" (%d %s)"%(1+len(s.extra),esc(s.t("drafts_label",L)))) if sub=="A1.1" else "",T("status_not_started"),(" <span class=\"badge s\">%s</span>"%T("status_sample")) if smp else "")
        arch={}
        for o in csv.DictReader(open(os.path.join(s.src,"PROPOSED_120_ARCHITECTURE.csv"),encoding="utf-8")):arch.setdefault(o["sublevel"],[]).append(o)
        det=""
        for sub,os_ in arch.items():
            det+="<details><summary><strong>%s</strong> (%d)</summary><div class=\"tw\"><table><thead><tr><th>ID</th><th>%s</th><th>%s</th></tr></thead><tbody>%s</tbody></table></div></details>"%(esc(sub),len(os_),T("col_title"),T("col_obj"),"".join("<tr><td>%s</td><td dir=\"auto\">%s</td><td dir=\"ltr\">%s</td></tr>"%(esc(o["session_id"]),esc(o["proposed_lesson_title"]),esc(o["learning_objective"])) for o in os_))
        rows+="<tr><td>C1</td><td>-</td><td>0</td><td>0</td><td><span class=\"badge\">%s</span></td></tr>"%T("status_c1")
        return """<section class="blk"><h1>%s</h1><p>%s</p><div class="tw"><table><thead><tr><th>CEFR</th><th>%s</th><th>%s</th><th>%s</th><th>%s</th></tr></thead><tbody>%s</tbody></table></div><h2>PROPOSED</h2><p>%s</p>%s<p><a class="btn alt" href="course-a11.html">%s</a></p></section>"""%(T("structure_title"),T("structure_sub"),T("nav_courses"),T("sessions_planned"),T("lessons_ready"),T("status_label"),rows,T("proposed_titles_note"),det,T("a11_title"))
    def course_a11(s,L):
        T=lambda k:esc(s.t(k,L));a=s.a11;rows=""
        leg={x["id"]:x["legacy_body"] for x in s.cur["A1"]["A1.1"]}
        for o in csv.DictReader(open(os.path.join(s.src,"A11_PROPOSED_OUTLINE.csv"),encoding="utf-8")):
            sid=o["session_id"];au=sid=="A1.1-S1" or sid in {e["sid"] for e in s.extra}
            rows+="<tr><td>%s</td><td>%s</td><td dir=\"auto\">%s</td><td dir=\"ltr\">%s</td><td><span class=\"badge%s\">%s</span></td><td>%s</td></tr>"%(("<a href=\"%s\">%s</a>"%(dict([("A1.1-S1","lesson.html")]+[(e["sid"],e["slug"]+".html") for e in s.extra])[sid],esc(sid))) if au else esc(sid),esc(o["proposed_unit"]),esc(o["proposed_lesson_title"]),esc(o["learning_objective"]),(" s" if au else ""),T("st_authored") if au else T("st_outline"),T("legacy_yes") if leg.get(sid) else T("legacy_no"))
        if len(leg)!=10:raise SystemExit("outline/canonical mismatch")
        return """<section class="blk"><h1>%s</h1><p>%s</p>
<div class="grid"><div class="card sky"><h3>%s</h3><p><strong>%s</strong></p><p>%s</p></div><div class="card"><h3>Zoom</h3><p>%s</p></div></div>
<div class="pending">%s</div><p><strong>%s</strong></p>
<h2>%s</h2><div class="card"><p>%s</p><a class="btn" href="lesson.html">%s</a></div>
<h2>%s</h2><p>%s</p><div class="tw"><table><thead><tr><th>%s</th><th>Unit</th><th>%s</th><th>%s</th><th>%s</th><th>%s</th></tr></thead><tbody>%s</tbody></table></div></section>"""%(T("a11_title"),T("a11_desc"),T("price_label"),T("price_text"),T("price_src"),T("delivery_text"),T("unconfirmed_list"),T("enrol_status"),T("status_sample"),T("sample_note"),T("see_sample"),T("sessions_table"),T("outline_note")+" "+T("sessions_note"),T("col_session"),T("col_title"),T("col_obj"),T("col_new"),T("col_legacy"),rows)
    def lesson(s,L,les=None,board="picture-board-v2.svg",note="lesson_v2_note",alt=None):
        boards=board if isinstance(board,list) else [(board,alt)]
        T=lambda k:esc(s.t(k,L));les=les or s.lesson;b=""
        b+="<article class=\"lesson\"><h1 dir=\"auto\">%s</h1><p><span class=\"badge\">%s</span> <span class=\"badge s\">%s</span> <span class=\"badge\">%s</span></p><div class=\"pending\">%s<br>%s</div>"%(esc(les["title"]),esc(les["cefr"]),esc(les["status"]),esc(les["version"]),esc(s.t(note,L).replace("A1.1-S2",les["canonical_candidate"])),T("practice_note"))
        b+="".join("<div class=\"card\"><img class=\"pic\" src=\"../assets/%s\" alt=\"%s\"></div>"%(bf,esc(ba or "Picture board: four panels of two people meeting at a class door, and nine meaning tiles (greeting, name badge, question, closing, repeat, confirm)")) for bf,ba in boards)
        b+="<h2>%s</h2>"%T("stages_title")
        for n,k in enumerate(STAGES,1):
            st=les["stages"][k];b+="<section class=\"stage\" id=\"%s\"><div class=\"n\">%d / 7</div><h3>%s%s</h3>%s</section>"%(k,n,esc(k),(" | "+esc(st["heading"])) if st["heading"] else "",md(st["md"]))
        rows="".join("<tr><td>%d</td><td>%s</td><td>%s</td><td>%s</td></tr>"%(e["n"],esc(e["element"]),esc(e["stage"]),T({"PRESENT":"el_present","TEACHER_ONLY":"el_teacher","ABSENT":"el_absent"}[e["status"]])) for e in les["elements"])
        b+="<h2>%s</h2><div class=\"tw\"><table><thead><tr><th>#</th><th></th><th></th><th>%s</th></tr></thead><tbody>%s</tbody></table></div></article>"%(T("elements_title"),T("status_label"),rows)
        return b
    def library(s,L):
        T=lambda k:esc(s.t(k,L));vis=[r for r in s.res if r["visibility"]=="STUDENT_VISIBLE"];hid=[r for r in s.res if r["visibility"]!="STUDENT_VISIBLE"]
        skills=sorted({r["skill"] for r in vis});types=sorted({r["type"] for r in vis})
        opt=lambda xs:"<option value=\"\">%s</option>"%T("f_all")+"".join("<option>%s</option>"%esc(x) for x in xs)
        rows="".join("<tr data-skill=\"%s\" data-type=\"%s\"><td><a href=\"%s\">%s</a></td><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td><span class=\"badge\">%s</span></td></tr>"%(esc(r["skill"]),esc(r["type"]),("res-%s.html"%r["id"]) if r["page"].startswith(("md:","asset:")) else "lesson.html",esc(r["title"]),esc(r["level"]),esc(r["sublevel"]),esc(r["lesson"]),esc(r["skill"]+" / "+r["type"]),esc(r["status"])) for r in vis)
        js="<script>var fs=document.getElementById('fs'),ft=document.getElementById('ft');function ap(){document.querySelectorAll('tbody tr').forEach(function(r){r.hidden=(fs.value&&r.dataset.skill!=fs.value)||(ft.value&&r.dataset.type!=ft.value)})}fs.onchange=ft.onchange=ap</script>"
        hh="".join("<li>%s (%s)</li>"%(esc(r["title"]),esc(r["reason"])) for r in hid)
        return """<section class="blk"><h1>%s</h1><p>%s</p><p><label>%s <select id="fs">%s</select></label> <label>%s <select id="ft">%s</select></label></p><div class="tw"><table><thead><tr><th>%s</th><th>CEFR</th><th>%s</th><th>Lesson</th><th>%s / %s</th><th>%s</th></tr></thead><tbody>%s</tbody></table></div><h2>%s</h2><ul class="l">%s</ul></section>%s"""%(T("library_title"),T("library_sub"),T("f_skill"),opt(skills),T("f_type"),opt(types),T("col_title"),T("col_sub"),T("f_skill"),T("f_type"),T("status_label"),rows,T("res_hidden"),hh,js)
    def videos(s,L):
        T=lambda k:esc(s.t(k,L))
        return """<section class="blk"><h1>%s</h1><div class="pending"><strong>%s</strong></div><p>%s</p></section>"""%(T("videos_title"),T("videos_pending"),T("video_states"))
    def build(s):
        out=s.out
        if os.path.exists(out):shutil.rmtree(out)
        os.makedirs(out+"/assets");open(out+"/assets/style.css","w").write(s.css())
        for f in os.listdir(os.path.join(s.src,"assets")):shutil.copy(os.path.join(s.src,"assets",f),out+"/assets/"+f)
        for L in LANGS:
            os.makedirs(out+"/"+L)
            pages={"index":("Home",s.index),"learn":("Learn Spanish",s.learn),"career":("Build Your Career",s.career),"courses":("Courses",s.courses),"course-a11":("A1.1",s.course_a11),"lesson":(s.lesson["title"],s.lesson),"library":("Library",s.library),"videos":("Video",s.videos)}
            for e in s.extra:pages[e["slug"]]=(e["rec"]["title"],None)
            import pilot
            pr=json.load(open(os.path.join(s.src,"pilot","A2.2-S1.json"),encoding="utf-8"))
            if L=="es":open("%s/es/lessons.html"%out,"w",encoding="utf-8").write(s.page(L,"lessons","Lección piloto "+pr["session_id"],'<section class="blk"><p><a class="btn" href="b11-s1.html">B1.1 · Sesión 1: ¿Qué harías? ¿Qué habría pasado?</a></p></section>'+pilot.render(pr),"lessons"))
            else:open("%s/%s/lessons.html"%(out,L),"w",encoding="utf-8").write(s.page(L,"lessons",s.t("nav_lessons",L),'<section class="blk"><h1>%s</h1><p><a class="btn" href="../es/lessons.html">%s</a></p></section>'%(esc(s.t("nav_lessons",L)),esc(s.t("pilot_link",L))),"lessons"))
            if L!="es":open("%s/%s/b11-s1.html"%(out,L),"w",encoding="utf-8").write(s.page(L,"b11-s1","B1.1 S1",'<section class="blk"><p><a class="btn" href="../es/b11-s1.html">B1.1 · Sesión 1 (español)</a></p></section>',"lessons"))
            if L=="es":
                import b11
                cfg=json.load(open(os.path.join(s.src,"b11","config.json"),encoding="utf-8"))
                open("%s/es/b11-s1.html"%out,"w",encoding="utf-8").write(b11.shell(b11.learner(cfg)))
                os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)),"teacher-private"),exist_ok=True)
                open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"teacher-private","B11-S1-TEACHER-GUIDE.html"),"w",encoding="utf-8").write(b11.guide(cfg))
                import b11s3
                import demo_panel
                import v2pages
                open("%s/en/home-v2.html"%out,"w",encoding="utf-8").write(v2pages.home())
                open("%s/es/panel-v2.html"%out,"w",encoding="utf-8").write(v2pages.panel())
                open("%s/es/b11-s4.html"%out,"w",encoding="utf-8").write(__import__("zoomlinks").inject(v2pages.s4(),"04"))
                open("%s/es/b11-s1-zoom.html"%out,"w",encoding="utf-8").write(__import__("zoomlinks").inject(v2pages.s1(),"01"))
                open("%s/es/docente-s1.html"%out,"w",encoding="utf-8").write(__import__("zoomlinks").inject_teacher(v2pages.teacher_s1(),"01"))
                open("%s/en/design-proposal.html"%out,"w",encoding="utf-8").write(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"data","proposal","design-proposal.html"),encoding="utf-8").read())
                import uiscreens;uiscreens.build(out)
                open("%s/es/docente-demo.html"%out,"w",encoding="utf-8").write(__import__("zoomlinks").inject_teacher(v2pages.teacher(),"04"))
                open("%s/es/panel-demo.html"%out,"w",encoding="utf-8").write(demo_panel.page())
                open("%s/es/b11-s3.html"%out,"w",encoding="utf-8").write(b11s3.shell(b11s3.learner()))
                open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"teacher-private","B11-S3-TEACHER-GUIDE-AR.html"),"w",encoding="utf-8").write(b11s3.guide())
            for k,(ti,fn) in pages.items():
                ex={e["slug"]:e for e in s.extra}.get(k);body=s.lesson_body(L) if k=="lesson" else (Site.lesson(s,L,ex["rec"],[tuple(x) for x in ex["boards"]],"lesson_s2_note") if ex else fn(L))
                cur=({"course-a11":"courses","lesson":"courses"}.get(k) or ("courses" if k.startswith("lesson-s") else k))
                open("%s/%s/%s.html"%(out,L,k),"w",encoding="utf-8").write(s.page(L,k,ti,body,cur))
            for r in s.res:
                if r["visibility"]=="STUDENT_VISIBLE" and r["page"] and r["page"].startswith("md:"):
                    t=open(os.path.join(s.src,r["page"][3:]),encoding="utf-8").read()
                    open("%s/%s/res-%s.html"%(out,L,r["id"]),"w",encoding="utf-8").write(s.page(L,"res-"+r["id"],r["title"],"<section class=\"blk lesson\">%s</section>"%md(t),"library"))
                elif r["visibility"]=="STUDENT_VISIBLE" and r["page"] and r["page"].startswith("asset:"):
                    open("%s/%s/res-%s.html"%(out,L,r["id"]),"w",encoding="utf-8").write(s.page(L,"res-"+r["id"],r["title"],"<section class=\"blk\"><h1>%s</h1><img class=\"pic\" style=\"max-width:100%%\" src=\"../assets/%s\" alt=\"%s\"></section>"%(esc(r["title"]),esc(r["page"][6:]),esc(r["title"])),"library"))
        import home
        open("%s/en/b1.html"%out,"w",encoding="utf-8").write(home.b1_page())
        open("%s/en/index.html"%out,"w",encoding="utf-8").write(home.page())
        json.dump(s.lesson,open(os.path.join(s.data,"lesson-A11-SAMPLE-01.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=1)
        for e in s.extra:json.dump(e["rec"],open(os.path.join(s.data,"lesson-A11-S%s.json"%e["sid"].split("-S")[1]),"w",encoding="utf-8"),ensure_ascii=False,indent=1)
    def ab_recs(s):
        d=os.path.join(s.src,"lessons-a2b1");rs=[]
        if os.path.isdir(d):
            for f in sorted(os.listdir(d)):
                if f.endswith(".json"):rs.append(json.load(open(os.path.join(d,f),encoding="utf-8")))
        def key(r):
            m=re.match(r"([AB]\d\.\d)-S(\d+)",r["session_id"]);return (m.group(1),int(m.group(2)))
        return sorted(rs,key=key)
    def ab_index(s,L):
        T=lambda k:esc(s.t(k,L));out="<section class=\"blk\"><h1>%s</h1><div class=\"pending\">%s</div>"%(T("lab_title"),T("lab_sub"))
        cur=None;rows=""
        for r in s.ab_recs():
            if r["sublevel"]!=cur:
                if cur:out+=rows+"</tbody></table></div>"
                cur=r["sublevel"];rows="";out+="<h2>%s</h2><div class=\"tw\"><table><thead><tr><th>%s</th><th>%s</th></tr></thead><tbody>"%(esc(cur),T("lab_col_session"),T("lab_col_title"))
            rows+="<tr><td><a href=\"l-%s.html\">%s</a></td><td dir=\"auto\">%s</td></tr>"%(esc(r["session_id"]),esc(r["session_id"]),esc(r["title"]))
        return out+rows+"</tbody></table></div></section>"
    def ab_lesson(s,L,r,prev,nxt):
        T=lambda k:esc(s.t(k,L));b="<article class=\"lesson\"><p><a href=\"lessons.html\">%s</a></p><h1 dir=\"auto\">%s</h1><p><span class=\"badge\">%s</span> <span class=\"badge s\">DRAFT</span></p><div class=\"pending\">%s<br>%s</div>"%(T("lab_back"),esc(r["title"]),esc(r["session_id"]),T("lab_sub"),T("lab_media"))
        seen=set()
        for e in r["elements"]:
            if e["name"] in ("title","cefr_level"):continue
            c=e["content_markdown"].strip();h=c
            if not c or h in seen:continue
            seen.add(h);b+="<section class=\"stage\" id=\"%s\"><h2>%s</h2>%s%s</section>"%(esc(e["name"]),T("sec_"+e["name"]) if ("sec_"+e["name"]) in s.S else esc(e["name"]),"<p class=\"pending\">%s</p>"%T("lab_noscore") if e["name"]=="interactive_exercises" else "",md(c))
        nav="<p>"+(("<a class=\"btn alt\" href=\"l-%s.html\">%s</a> "%(esc(prev),T("lab_prev"))) if prev else "")+(("<a class=\"btn\" href=\"l-%s.html\">%s</a>"%(esc(nxt),T("lab_next"))) if nxt else "")+"</p>"
        return b+nav+"</article>"
    def lesson_body(s,L):return Site.lesson(s,L)
def main():
    a=sys.argv;get=lambda f,d:a[a.index(f)+1] if f in a else d
    S=Site(get("--data",HERE+"/data"),get("--src",HERE+"/src"),get("--out",HERE+"/dist"));S.build();print("built",S.out)
if __name__=="__main__":main()
