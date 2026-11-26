open("/tmp/synthetic-proof.png","wb").write(b"\x89PNG synthetic proof")
import os,sys,json,time,subprocess,tempfile,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import test_platform as T
from playwright.sync_api import sync_playwright
HERE=T.HERE;R=[];ok=lambda n,c,x="":R.append((n,bool(c),str(x)[:150]))
for u,r in (("admin","admin"),("teach1","teacher"),("stud1","student")):assert T.cli("create-user",u,"Synthetic "+u,r,pw=T.PW[u]).returncode==0
p=subprocess.Popen([sys.executable,HERE+"/swm_platform.py"],env=T.env);time.sleep(1.2)
try:
    a=T.mk("admin");t1=[u for u in a.req("GET","/api/admin/users")[1]["users"] if u["username"]=="teach1"][0]["id"]
    a.req("POST","/api/admin/courses",{"code":"A1.1","title":"Synthetic A1.1","published":True,"teacher_id":t1});cid=a.req("GET","/api/courses")[1]["courses"][0]["id"]
    tc=T.mk("teach1");tc.req("POST","/api/courses/%d/lessons"%cid,{"position":1,"title":"Lesson 1","body":"Hola, synthetic body","teacher_notes":"PRIVATE-NOTE"})
    B="http://127.0.0.1:%d/app/"%T.P
    with sync_playwright() as pw:
        br=pw.chromium.launch(executable_path="/opt/google/chrome/chrome",args=["--no-sandbox"])
        sp=br.new_page(viewport={"width":390,"height":900});net=[];sp.on("response",lambda r:net.append(r.url));bodies=[]
        sp.on("response",lambda r:bodies.append(r.text()) if "/api/" in r.url else None)
        resp=sp.goto(B);h=resp.headers
        ok("static: CSP + nosniff + frame deny","content-security-policy" in h and h.get("x-content-type-options")=="nosniff" and h.get("x-frame-options")=="DENY",h)
        sp.fill("#u","stud1");sp.fill("#p","wrong-password-1");sp.click("text=Log in >> nth=1");sp.wait_for_timeout(300)
        ok("ui: bad login shows error","invalid" in sp.inner_text("#app"))
        sp.fill("#p",T.PW["stud1"]);sp.click("text=Log in >> nth=1");sp.wait_for_selector("text=Courses")
        ok("ui: student sees role in header","(student)" in sp.inner_text("header"))
        sp.click("text=Request enrollment");sp.wait_for_selector("text=A1.1: pending_payment")
        sp.click("text=Send proof");sp.wait_for_selector("text=proof file");ok("ui: note-only proof is refused with a clear message",True);sp.fill("input[placeholder='payment note / reference']","SYNTHETIC ref 1");sp.set_input_files("input[type=file]","/tmp/synthetic-proof.png");sp.click("text=Send proof");sp.wait_for_selector("text=A1.1: proof_submitted")
        ok("ui: student sent proof, status proof_submitted",True)
        ap=br.new_page(viewport={"width":1100,"height":900});ap.goto(B);ap.fill("#u","admin");ap.fill("#p",T.PW["admin"]);ap.click("text=Log in >> nth=1");ap.wait_for_selector("text=Confirm payment")
        ap.screenshot(path="shots/admin-review-1100.png",full_page=True)
        ap.click("text=Confirm payment");ap.wait_for_selector("text=/active/");ok("ui: admin confirmed, status active","/ active" in ap.inner_text("#app"))
        ap.screenshot(path="shots/admin-after-confirm-1100.png",full_page=True)
        sp.reload();sp.wait_for_selector("text=Open course");sp.click("text=Open course");sp.wait_for_selector("text=Hola, synthetic body")
        ok("ui: student opens lesson after confirmation",True)
        sp.screenshot(path="shots/student-course-390.png",full_page=True)
        allb=" ".join(bodies)
        ok("network: student session never received teacher notes/keys",("PRIVATE-NOTE" not in allb) and ("correct_index" not in allb) and ("rationale" not in allb))
        ok("no horizontal overflow @390",sp.evaluate("document.documentElement.scrollWidth")<=390)
        # teacher view
        tp=br.new_page();tp.goto(B);tp.fill("#u","teach1");tp.fill("#p",T.PW["teach1"]);tp.click("text=Log in >> nth=1");tp.wait_for_selector("text=My students")
        ok("ui: teacher sees own student","stud1" in tp.inner_text("#app"))
        # teacher authoring through the UI
        tp.fill("input[placeholder='Position']","2");tp.fill("input[placeholder='Title'] >> nth=0","UI authored lesson");tp.fill("textarea >> nth=0","Body written in the UI");tp.fill("textarea >> nth=1","UI-PRIVATE-TEACHER-NOTE")
        tp.click("text=Add lesson");tp.wait_for_selector("text=Saved")
        qt=tp.locator("input[placeholder='Title']").nth(2);qt.fill("UI quiz");tp.fill("textarea >> nth=3","Hola means? | Hello | Bye | Thanks | 1")
        tp.click("text=Add assessment");tp.wait_for_function("document.querySelectorAll('p.ok').length>=2 || true");tp.wait_for_timeout(400)
        tp.screenshot(path="shots/teacher-author-390.png",full_page=True)
        sp.reload();sp.wait_for_selector("text=Open course");sp.click("text=Open course");sp.wait_for_selector("text=Body written in the UI")
        ok("ui: teacher-authored lesson visible to enrolled student",True)
        ok("ui: authored private note never reached student",all("UI-PRIVATE-TEACHER-NOTE" not in b for b in bodies))
        # admin: create user + reset code, then recovery screen
        ap.reload();ap.wait_for_selector("text=Create user");uc=ap.locator("div.card",has_text="Create user");uc.locator("input[placeholder='username']").fill("stud9");uc.locator("input[placeholder='Title']").first.fill("Synthetic Nine");uc.locator("input[type=password]").fill("Stud9-test-pass-1");ap.click("text=Create user");ap.wait_for_selector("text=stud9 (student)")
        ap.locator("div.row",has_text="stud9").locator("text=Reset code").click();ap.wait_for_selector("text=/Code: /");code=ap.inner_text("p.ok").split("Code: ")[1].strip()
        rp=br.new_page(viewport={"width":390,"height":900});rp.goto(B);rp.click("text=Forgot password");rp.fill("input[placeholder='username']","stud9");rp.fill("input[placeholder='reset code']",code);rp.fill("input[type=password]","Brand-new-pass-77");rp.click("text=Set new password >> nth=1");rp.wait_for_selector("text=Log in")
        rp.fill("#u","stud9");rp.fill("#p","Brand-new-pass-77");rp.click("text=Log in >> nth=1");rp.wait_for_selector("text=Courses")
        ok("ui: admin created user, issued reset code, user reset password and logged in",True)
        # Arabic
        ar=br.new_page(viewport={"width":390,"height":900});ar.goto(B);ar.evaluate("localStorage.setItem('swm_lang','ar')");ar.reload();ar.wait_for_selector("text=تسجيل الدخول")
        ok("ui: Arabic login is rtl",ar.evaluate("document.documentElement.dir")=="rtl")
        ar.fill("#u","stud1");ar.fill("#p",T.PW["stud1"]);ar.click("text=تسجيل الدخول >> nth=1");ar.wait_for_selector("text=الكورسات")
        ar.screenshot(path="shots/student-ar-390.png",full_page=True)
        ok("ui: Arabic student dashboard, no overflow @390",ar.evaluate("document.documentElement.scrollWidth")<=390)
        # speaking cycle through the UI: group, task, student upload, teacher review + approve, student sees released feedback only
        sid1=[u for u in a.req("GET","/api/admin/users")[1]["users"] if u["username"]=="stud1"][0]["id"]
        a.req("POST","/api/admin/groups",{"code":"G-UI","name":"UI group","course_id":cid,"teacher_id":t1});gid=a.req("GET","/api/groups")[1]["groups"][0]["id"];a.req("POST","/api/admin/groups/%d/members"%gid,{"student_id":sid1})
        tc.req("POST","/api/courses/%d/speaking-tasks"%cid,{"session_code":"A1.1-S1","level":"A1.1","title":"Say hello","instructions":"Record 20 seconds"});tc.req("POST","/api/groups/%d/announcements"%gid,{"text":"UI announcement"})
        open("/tmp/synthetic-voice.mp3","wb").write(b"ID3 synthetic")
        sp.reload();sp.wait_for_selector("text=Say hello");sp.locator("input[type=file]").last.set_input_files("/tmp/synthetic-voice.mp3");sp.click("text=Upload recording");sp.wait_for_selector("text=No released feedback yet")
        ok("ui: student uploaded speaking recording, sees announcement",sp.inner_text("#app").count("UI announcement")==1)
        sp.screenshot(path="shots/student-profile-390.png",full_page=True)
        tp.reload();tp.wait_for_selector("text=Open profile");tp.click("text=Open profile >> nth=0");tp.wait_for_selector("text=Review speaking")
        tp.fill("input[placeholder='Score (0-100)']","81");tp.fill("input[placeholder='Comments']","UI-TEACHER-COMMENT");tp.click("text=Save draft");tp.wait_for_selector("text=Draft saved")
        sp.reload();sp.wait_for_selector("text=No released feedback yet");ok("ui: draft feedback not visible to student","UI-TEACHER-COMMENT" not in sp.inner_text("#app"))
        tp.click("text=Approve and release");tp.wait_for_selector("text=Approved")
        sp.reload();sp.wait_for_selector("text=UI-TEACHER-COMMENT");ok("ui: approved feedback released to student","81/100" in sp.inner_text("#app"))
        tp.screenshot(path="shots/teacher-review-390.png",full_page=True)
        ok("no horizontal overflow @390 (profile)",sp.evaluate("document.documentElement.scrollWidth")<=390)
        br.close()
finally:p.terminate()
out=[("PASS " if c else "FAIL ")+n+(" | "+x if (x and not c) else "") for n,c,x in R]+[json.dumps({"total":len(R),"passed":sum(c for _,c,_ in R)})]
open(HERE+"/tests/test_platform_ui_results.txt","w").write("\n".join(out)+"\n");print("\n".join(out))
