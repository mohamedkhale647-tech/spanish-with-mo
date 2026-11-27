# AGENT DRAFT. Local preview + screenshots. Synthetic DB in /tmp, never the real DB. No real data.
import os,sys,json,time,subprocess,tempfile,urllib.request,http.cookiejar
from playwright.sync_api import sync_playwright
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),"platform");OUT=os.path.join(tempfile.gettempdir(),"swm-preview-shots");os.makedirs(OUT,exist_ok=True);tmp=tempfile.mkdtemp()
PORT=8831;WPORT=8832
env=dict(os.environ,SWM_DB=tmp+"/p.db",SWM_STORE=tmp+"/store",SWM_PORT=str(PORT))
PW={"owner":"Own3r-demo-pass-1","teach1":"Teach1-demo-pass-1","stud1":"Stud1-demo-pass-1"}
for u,r in (("owner","owner"),("teach1","teacher"),("stud1","student")):
    assert subprocess.run([sys.executable,H+"/swm_platform.py","create-user",u,"Demo "+u,r],env=dict(env,SWM_NEW_PASSWORD=PW[u]),capture_output=True).returncode==0
srv=subprocess.Popen([sys.executable,H+"/swm_platform.py"],env=env)
web=subprocess.Popen([sys.executable,"-m","http.server",str(WPORT),"--bind","127.0.0.1","--directory",os.path.join(os.path.dirname(os.path.abspath(__file__)),"academy","dist")],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1.5)
def cl(u):
    j=http.cookiejar.CookieJar();o=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(j))
    def r(m,p,b=None):
        q=urllib.request.Request("http://127.0.0.1:%d%s"%(PORT,p),method=m,data=json.dumps(b).encode() if b is not None else None,headers={"Content-Type":"application/json"})
        try:x=o.open(q);return json.loads(x.read() or b"{}")
        except urllib.error.HTTPError as e:return {"err":e.code,"b":e.read()[:200].decode()}
    r("POST","/api/auth/login",{"username":u,"password":PW[u]});return r
try:
    o=cl("owner");uid=[x for x in o("GET","/api/admin/users")["users"] if x["username"]=="teach1"][0]["id"]
    o("POST","/api/admin/courses",{"code":"A1.1","title":"Demo A1.1 (synthetic)","published":True,"teacher_id":uid})
    cid=o("GET","/api/courses")["courses"][0]["id"]
    t=cl("teach1");t("POST","/api/courses/%d/lessons"%cid,{"position":1,"title":"Lesson 1 demo","body":"Hola. Synthetic demo body.","teacher_notes":"PRIVATE"})
    s=cl("stud1");print("enroll",s("POST","/api/enrollments",{"course_id":cid}))
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path="/opt/google/chrome/chrome",args=["--no-sandbox"])
        def shot(pg,n,full=True):
            pg.screenshot(path="%s/%s.png"%(OUT,n),full_page=full)
            ov=pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
            print(n,"overflow",ov)
        W="http://127.0.0.1:%d/"%WPORT
        for tag,vp in (("d",{"width":1440,"height":900}),("m",{"width":390,"height":844})):
            c=b.new_context(viewport=vp);pg=c.new_page()
            for L in ("en","ar","es"):
                pg.goto(W+"%s/index.html"%L);shot(pg,"home-%s-%s"%(L,tag))
                if L=="en":
                    pg.locator("#founder").screenshot(path=OUT+"/founder-en-%s.png"%tag)
                    pg.locator("#pricing").screenshot(path=OUT+"/pricing-en-%s.png"%tag)
                    pg.goto(W+"en/lesson.html");shot(pg,"lesson-en-%s"%tag)
            # persistence: choose AR then open EN url
            pg.goto(W+"en/index.html");pg.click(".langs a[hreflang=ar]");pg.goto(W+"en/learn.html");pg.wait_for_timeout(400);print("persist url",pg.url)
            c.close()
            for u,role in (("stud1","student"),("teach1","teacher"),("owner","owner")):
                c=b.new_context(viewport=vp);pg=c.new_page();pg.goto("http://127.0.0.1:%d/app/"%PORT)
                pg.fill("#u",u);pg.fill("#p",PW[u]);pg.click("text=Log in >> nth=1");pg.wait_for_selector("#who:not(:empty)");pg.wait_for_timeout(700)
                shot(pg,"dash-%s-%s"%(role,tag))
                if role=="owner" and tag=="d":
                    pg.click("#lang");pg.wait_for_timeout(800);shot(pg,"dash-owner-ar-d")
                c.close()
        b.close()
finally:
    srv.terminate();web.terminate()
