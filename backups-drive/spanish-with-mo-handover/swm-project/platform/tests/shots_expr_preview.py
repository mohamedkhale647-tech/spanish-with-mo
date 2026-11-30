import os,sys,json,time,subprocess,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import test_platform as T
from playwright.sync_api import sync_playwright
HERE=T.HERE
assert T.cli("create-user","admin","Synthetic admin","admin",pw=T.PW["admin"]).returncode==0
sys.path.insert(0,HERE+"/ops");import import_expressions as I
for f in sorted(glob.glob("/downloads/SWM-EXP111-122-IMPORT-v1.2-*.json")):assert len(I.run(f,T.DBP)[0])==12
p=subprocess.Popen([sys.executable,HERE+"/swm_platform.py"],env=T.env);time.sleep(1.2)
try:
    B="http://127.0.0.1:%d/app/"%T.P;res=[]
    with sync_playwright() as pw:
        br=pw.chromium.launch(executable_path="/opt/google/chrome/chrome",args=["--no-sandbox"])
        for name,vp in (("desktop",{"width":1100,"height":900}),("mobile",{"width":390,"height":900})):
            pg=br.new_page(viewport=vp);pg.goto(B);pg.fill("#u","admin");pg.fill("#p",T.PW["admin"]);pg.click("text=Log in >> nth=1")
            pg.wait_for_selector("text=Learner view of 12 draft entries");pg.select_option("select >> nth=0","EXP-111")
            pg.wait_for_selector(".tasklabel")
            lab=pg.inner_text(".tasklabel");body=pg.inner_text(".lv")
            order=body.index(lab)<body.index("A: Estoy")
            ov=pg.evaluate("[document.documentElement.scrollWidth,window.innerWidth,Array.from(document.querySelectorAll('*')).filter(e=>e.getBoundingClientRect().right>window.innerWidth+1).slice(0,4).map(e=>e.tagName+'.'+e.className)]")
            pg.locator(".lv").screenshot(path="shots/expr-learner-%s.png"%name)
            res.append((name,lab,order,ov,"mcq_key" in body or "rationale" in body.lower()))
    print(json.dumps(res,ensure_ascii=False))
finally:p.terminate()
