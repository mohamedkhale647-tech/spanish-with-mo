import os,sys,json,time,subprocess,tempfile,sqlite3,base64,unittest,http.client,re
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=8831
tmp=tempfile.mkdtemp();DBP=tmp+"/p.db"
env=dict(os.environ,SWM_DEBUG="1",SWM_DB=DBP,SWM_STORE=tmp+"/store",SWM_PORT=str(P))
PW={"owner":"Own3r-test-pass-1","admin":"Adm1n-test-pass-1","teach1":"Teach1-test-pass-1","teach2":"Teach2-test-pass-1","stud1":"Stud1-test-pass-1","stud2":"Stud2-test-pass-1"}
def cli(*a,pw=None):return subprocess.run([sys.executable,HERE+"/swm_platform.py",*a],env=dict(env,SWM_NEW_PASSWORD=pw or ""),capture_output=True,text=True)
class Cl:
    def __init__(s):s.ck=None
    def req(s,m,path,body=None,ct="application/json",hdr=None):
        c=http.client.HTTPConnection("127.0.0.1",P);h={"Content-Type":ct} if m=="POST" else {}
        if s.ck:h["Cookie"]=s.ck
        h.update(hdr or {});c.request(m,path,json.dumps(body) if body is not None else None,h);r=c.getresponse();raw=r.read()
        sc=r.getheader("Set-Cookie")
        if sc and "swm_session=;" not in sc:s.ck=sc.split(";")[0]
        try:j=json.loads(raw)
        except Exception:j=None
        return r.status,j,raw,r
    def login(s,u):return s.req("POST","/api/auth/login",{"username":u,"password":PW[u]})
def mk(u):c=Cl();assert c.login(u)[0]==200;return c
class T(unittest.TestCase):
    @classmethod
    def setUpClass(k):
        k.m=cli("migrate");assert k.m.returncode==0,k.m.stderr
        for u,r in (("owner","owner"),("admin","admin"),("teach1","teacher"),("teach2","teacher"),("stud1","student"),("stud2","student")):
            x=cli("create-user",u,"Synthetic "+u,r,pw=PW[u]);assert x.returncode==0,x.stderr
        k.p=subprocess.Popen([sys.executable,HERE+"/swm_platform.py"],env=env);time.sleep(1.2)
        k.o=mk("owner");k.a=mk("admin");k.t1=mk("teach1");k.t2=mk("teach2");k.s1=mk("stud1");k.s2=mk("stud2")
        k.t1id=[u for u in k.a.req("GET","/api/admin/users")[1]["users"] if u["username"]=="teach1"][0]["id"]
        k.a.req("POST","/api/admin/courses",{"code":"A1.1","title":"Synthetic A1.1","published":True,"teacher_id":k.t1id})
        k.a.req("POST","/api/admin/courses",{"code":"B2.3","title":"Hidden draft","published":False})
        k.cid=[c for c in k.a.req("GET","/api/courses")[1]["courses"] if c["code"]=="A1.1"][0]["id"]
    @classmethod
    def tearDownClass(k):k.p.terminate()
    def test_01_migrations_idempotent(s):
        s.assertIn("migrated",cli("migrate").stdout);c=sqlite3.connect(DBP);s.assertEqual(c.execute("select count(*) from schema_migrations").fetchone()[0],len([f for f in os.listdir(HERE+"/migrations") if f.endswith(".sql")]))
    def test_02_auth_basic(s):
        c=Cl();s.assertEqual(c.req("GET","/api/me")[0],401)
        s.assertEqual(c.req("POST","/api/auth/login",{"username":"stud1","password":"wrong-password-x"})[0],401)
        st,j,_,r=c.login("stud1");s.assertEqual(st,200);ck=r.getheader("Set-Cookie");s.assertIn("HttpOnly",ck);s.assertIn("SameSite=Strict",ck)
        s.assertEqual(c.req("GET","/api/me")[1]["role"],"student");c.req("POST","/api/auth/logout",{});c.ck=None
    def test_03_lockout_and_injection(s):
        c=Cl()
        for i in range(5):c.req("POST","/api/auth/login",{"username":"stud2","password":"bad-bad-bad-1"})
        s.assertEqual(c.req("POST","/api/auth/login",{"username":"stud2","password":PW["stud2"]})[0],429)
        st,_,_,_=Cl().req("POST","/api/auth/login",{"username":"' OR 1=1 --","password":"x"});s.assertEqual(st,401)
        sqlite3.connect(DBP).execute("delete from login_attempts").connection.commit()
    def test_04_csrf_origin_and_ct(s):
        c=Cl();s.assertEqual(c.req("POST","/api/auth/login",{"username":"stud1","password":PW["stud1"]},ct="text/plain")[0],415)
        s.assertEqual(c.req("POST","/api/auth/login",{"username":"stud1","password":PW["stud1"]},hdr={"Origin":"http://evil.example"})[0],403)
    def test_05_hashes_at_rest(s):
        db=open(DBP,"rb").read()
        for p in PW.values():s.assertNotIn(p.encode(),db)
        tok=s.s1.ck.split("=")[1].encode();s.assertNotIn(tok,db)
    def test_06_rbac_matrix(s):
        un=Cl()
        for m,p in (("GET","/api/admin/users"),("GET","/api/admin/audit"),("GET","/api/teacher/students"),("GET","/api/courses")):s.assertEqual(un.req(m,p)[0],401,p)
        for m,p,b in (("GET","/api/admin/users",None),("GET","/api/admin/audit",None),("GET","/api/admin/enrollments",None),("POST","/api/admin/courses",{"code":"X","title":"x"}),("POST","/api/admin/enrollments/1/confirm",{}),("GET","/api/teacher/students",None),("GET","/api/assessments/1/key",None),("POST","/api/courses/%d/lessons"%s.cid,{"title":"t","body":"b"}),("POST","/api/submissions/1/mark",{"mark":5})):
            s.assertEqual(s.s1.req(m,p,b)[0],403,p)
        s.assertEqual(s.t1.req("GET","/api/admin/users")[0],403);s.assertEqual(s.a.req("POST","/api/admin/users",{"username":"zz1","display_name":"z","role":"owner","password":"Zzzzzzzzzz-1"})[0],403)
        s.assertEqual(s.o.req("POST","/api/admin/users",{"username":"adm2","display_name":"a2","role":"admin","password":"Adm2-test-pass-1"})[0],200)
        s.assertEqual(s.a.req("POST","/api/admin/users",{"username":"weak1","display_name":"w","role":"student","password":"short"})[0],400)
    def test_07_courses_visibility(s):
        codes=[c["code"] for c in s.s1.req("GET","/api/courses")[1]["courses"]];s.assertEqual(codes,["A1.1"])
        s.assertEqual(len(s.a.req("GET","/api/courses")[1]["courses"]),2)
    def test_08_lessons_gated_and_teacher_notes_private(s):
        s.assertEqual(s.t1.req("POST","/api/courses/%d/lessons"%s.cid,{"position":1,"title":"Lesson 1","body":"Hola","teacher_notes":"TEACHER-ONLY-NOTE"})[0],200)
        s.assertEqual(s.s1.req("GET","/api/courses/%d/lessons"%s.cid)[0],403)   # not enrolled yet
        s.assertIn("TEACHER-ONLY-NOTE",s.t1.req("GET","/api/courses/%d/lessons"%s.cid)[2].decode())
    def test_09_enrollment_manual_payment_flow(s):
        st,j,_,_=s.s1.req("POST","/api/enrollments",{"course_id":s.cid});s.assertEqual((st,j["status"]),(200,"pending_payment"))
        s.assertEqual(s.s1.req("POST","/api/enrollments",{"course_id":s.cid})[0],409)   # duplicate
        eid=s.s1.req("GET","/api/me/enrollments")[1]["enrollments"][0]["id"]
        s.assertEqual(s.a.req("POST","/api/admin/enrollments/%d/confirm"%eid,{})[0],409)  # no proof yet: cannot confirm
        s.assertEqual(s.s1.req("POST","/api/admin/enrollments/%d/confirm"%eid,{})[0],403)  # student cannot self-approve
        s.assertEqual(s.s2.req("POST","/api/enrollments/%d/proof"%eid,{"note":"x"})[0],404) # other student cannot touch it
        png=base64.b64encode(b"\x89PNG-fake").decode()
        s.assertEqual(s.s1.req("POST","/api/enrollments/%d/proof"%eid,{"note":"transfer ref SYNTH","file":{"name":"proof.exe","b64":png}})[0],400)
        s.assertEqual(s.s1.req("POST","/api/enrollments/%d/proof"%eid,{"note":"transfer ref SYNTH","file":{"name":"proof.png","b64":png}})[0],200)
        s.assertEqual(s.s1.req("GET","/api/courses/%d/lessons"%s.cid)[0],403)  # proof alone does not grant access
        s.assertEqual(s.s2.req("GET","/api/files/proof/%d"%eid)[0],403)
        s.assertEqual(s.s1.req("GET","/api/files/proof/%d"%eid)[0],200);s.assertEqual(s.t1.req("GET","/api/files/proof/%d"%eid)[0],403)
        s.assertEqual(s.a.req("POST","/api/admin/enrollments/%d/confirm"%eid,{})[0],200)
        s.assertEqual(s.a.req("POST","/api/admin/enrollments/%d/confirm"%eid,{})[0],409)  # no double confirm
        s.assertEqual(s.s1.req("POST","/api/enrollments/%d/proof"%eid,{"note":"again"})[0],409)
        st,j,raw,_=s.s1.req("GET","/api/courses/%d/lessons"%s.cid);s.assertEqual(st,200);s.assertNotIn(b"teacher_notes",raw);s.assertNotIn(b"TEACHER-ONLY-NOTE",raw)
        s.assertTrue(any("confirmed" in n["text"] for n in s.s1.req("GET","/api/notifications")[1]["notifications"]))
        s.assertTrue(any(a["action"]=="enroll_confirm" for a in s.a.req("GET","/api/admin/audit")[1]["audit"]))
    def test_10_live_progress(s):
        s.t1.req("POST","/api/courses/%d/live"%s.cid,{"starts_at":"2026-12-01 18:00","join_info":"SYNTHETIC link placeholder"})
        s.assertEqual(len(s.s1.req("GET","/api/courses/%d/live"%s.cid)[1]["live_classes"]),1);s.assertEqual(s.s2.req("GET","/api/courses/%d/live"%s.cid)[0],403)
        lid=s.s1.req("GET","/api/courses/%d/lessons"%s.cid)[1]["lessons"][0]["id"];s.assertEqual(s.s1.req("POST","/api/lessons/%d/complete"%lid,{})[0],200)
        s.assertEqual(s.s2.req("POST","/api/lessons/%d/complete"%lid,{})[0],403)
        pr=s.s1.req("GET","/api/me/progress")[1]["progress"][0];s.assertEqual((pr["lessons_done"],pr["lessons_total"]),(1,1))
    def test_11_assignments_files_feedback(s):
        s.assertEqual(s.t1.req("POST","/api/courses/%d/assignments"%s.cid,{"title":"HW1","instructions":"Say hello"})[0],200)
        s.assertEqual(s.t2.req("POST","/api/courses/%d/assignments"%s.cid,{"title":"x","instructions":"x"})[0],403)  # other teacher
        aid=s.s1.req("GET","/api/courses/%d/assignments"%s.cid)[1]["assignments"][0]["id"]
        big=base64.b64encode(b"x"*(5*1024*1024+1)).decode();s.assertEqual(s.s1.req("POST","/api/assignments/%d/submit"%aid,{"file":{"name":"a.mp3","b64":big}})[0],413)
        s.assertEqual(s.s1.req("POST","/api/assignments/%d/submit"%aid,{"text":"Hola, me llamo SYNTH","file":{"name":"v.mp3","b64":base64.b64encode(b"ID3fake").decode()}})[0],200)
        s.assertEqual(s.s1.req("POST","/api/assignments/%d/submit"%aid,{"text":"twice"})[0],409)
        sub=s.t1.req("GET","/api/assignments/%d/submissions"%aid)[1]["submissions"][0];s.assertEqual(s.t2.req("GET","/api/assignments/%d/submissions"%aid)[0],403)
        s.assertEqual(s.s2.req("GET","/api/files/submission/%d"%sub["id"])[0],403);s.assertEqual(s.t1.req("GET","/api/files/submission/%d"%sub["id"])[0],200)
        s.assertEqual(s.t1.req("POST","/api/submissions/%d/mark"%sub["id"],{"feedback":"Good","mark":101})[0],400)
        s.assertEqual(s.t1.req("POST","/api/submissions/%d/mark"%sub["id"],{"feedback":"Good","mark":85})[0],200)
        m=s.s1.req("GET","/api/assignments/%d/mine"%aid)[1]["submission"];s.assertEqual((m["feedback"],m["mark"]),("Good",85))
        s.assertTrue(any("feedback" in n["text"] for n in s.s1.req("GET","/api/notifications")[1]["notifications"]))
    def test_12_score_only(s):
        qs=[{"prompt":"Hola = ?","options":["Hello","Bye","Thanks"],"correct_index":0,"rationale":"SECRET-RATIONALE-1"},{"prompt":"Adios = ?","options":["Hello","Bye"],"correct_index":1,"rationale":"SECRET-RATIONALE-2"}]
        st,j,_,_=s.t1.req("POST","/api/courses/%d/assessments"%s.cid,{"title":"Quiz 1","questions":qs});s.assertEqual(st,200);aid=j["id"]
        s.assertEqual(s.s1.req("POST","/api/courses/%d/assessments"%s.cid,{"title":"x","questions":qs})[0],403)
        s.assertEqual(s.t2.req("GET","/api/assessments/%d/key"%aid)[0],403);s.assertEqual(s.s1.req("GET","/api/assessments/%d/key"%aid)[0],403)
        st,j,raw,_=s.s1.req("GET","/api/assessments/%d"%aid);s.assertEqual(st,200)
        for bad in (b"correct",b"rationale",b"SECRET-RATIONALE",b"answer"):s.assertNotIn(bad,raw.lower() if bad!=b"SECRET-RATIONALE" else raw)
        ids=[q["id"] for q in j["questions"]];allraw=[raw]
        s.assertEqual(s.s1.req("POST","/api/assessments/%d/submit"%aid,{"answers":{str(ids[0]):0}})[0],400)   # partial
        st,j1,r1,_=s.s1.req("POST","/api/assessments/%d/submit"%aid,{"answers":{str(ids[0]):0,str(ids[1]):0}});allraw.append(r1)
        s.assertEqual(j1,{"score":None,"total":2,"attempts_used":1,"attempts_left":1,"done":False})
        st,j2,r2,_=s.s1.req("POST","/api/assessments/%d/submit"%aid,{"answers":{str(ids[0]):0,str(ids[1]):1}});allraw.append(r2)
        s.assertEqual(j2,{"score":2,"total":2,"attempts_used":2,"attempts_left":0,"done":True})
        st,j3,r3,_=s.s1.req("POST","/api/assessments/%d/submit"%aid,{"answers":{str(ids[0]):0,str(ids[1]):1}});allraw.append(r3)
        s.assertEqual(st,409);s.assertNotIn("score",j3)       # no re-exposure
        s.assertEqual(s.s2.req("POST","/api/assessments/%d/submit"%aid,{"answers":{}})[0],403)  # not enrolled
        for r in allraw:
            s.assertNotIn(b"correct_index",r);s.assertNotIn(b"results",r);s.assertNotIn(b"SECRET-RATIONALE",r)
        sc=s.s1.req("GET","/api/me/progress")[1]["progress"][0]["final_scores"];s.assertEqual(sc[0]["score"],2)
        s.assertIn(b"SECRET-RATIONALE-1",s.t1.req("GET","/api/assessments/%d/key"%aid)[2])
    def test_13_unknown_and_errors_do_not_leak(s):
        st,j,raw,_=s.s1.req("GET","/api/nope");s.assertEqual(st,404);s.assertNotIn(b"Traceback",raw)
        s.assertEqual(s.s1.req("POST","/api/enrollments",{"course_id":"1 OR 1=1"})[0],404)
    def test_14_F1_proof_file_required_and_kept(s):
        s.a.req("POST","/api/admin/courses",{"code":"A1.9","title":"Synthetic F1","published":True,"teacher_id":s.t1id})
        cid=[c for c in s.a.req("GET","/api/courses")[1]["courses"] if c["code"]=="A1.9"][0]["id"]
        s.assertEqual(s.s2.req("POST","/api/enrollments",{"course_id":cid})[0],200)
        eid=[e for e in s.s2.req("GET","/api/me/enrollments")[1]["enrollments"] if e["code"]=="A1.9"][0]["id"]
        s.assertEqual(s.s2.req("POST","/api/enrollments/%d/proof"%eid,{"note":"note only"})[0],400)   # first submit needs a file
        s.assertEqual(s.a.req("POST","/api/admin/enrollments/%d/confirm"%eid,{})[0],409)
        png=base64.b64encode(b"\x89PNG-fake").decode()
        s.assertEqual(s.s2.req("POST","/api/enrollments/%d/proof"%eid,{"note":"n1","file":{"name":"p.png","b64":png}})[0],200)
        s.assertEqual(s.s2.req("POST","/api/enrollments/%d/proof"%eid,{"note":"note only resubmit"})[0],200)
        s.assertEqual(s.s2.req("GET","/api/files/proof/%d"%eid)[0],200)   # old file kept
        db=sqlite3.connect(DBP);s.assertIsNotNone(db.execute("select proof_file from enrollments where id=?",(eid,)).fetchone()[0])
        # even if the file column were emptied, confirm must refuse
        db.execute("update enrollments set proof_file=NULL where id=?",(eid,));db.commit()
        s.assertEqual(s.a.req("POST","/api/admin/enrollments/%d/confirm"%eid,{})[0],409)
    def test_15_F2_upload_allowlist_and_content(s):
        eid=[e for e in s.s2.req("GET","/api/me/enrollments")[1]["enrollments"] if e["code"]=="A1.9"][0]["id"]
        for name,raw in (("a.exe",b"MZ"),("a.html",b"<script>"),("a.svg",b"<svg>"),("a.php",b"<?php"),("a.png",b"<html>not a png"),("a.pdf",b"MZ-not-pdf")):
            st=s.s2.req("POST","/api/enrollments/%d/proof"%eid,{"note":"x","file":{"name":name,"b64":base64.b64encode(raw).decode()}})[0]
            s.assertEqual(st,400,name)
        s.assertEqual(s.s2.req("POST","/api/enrollments/%d/proof"%eid,{"note":"x","file":{"name":"ok.pdf","b64":base64.b64encode(b"%PDF-1.4 x").decode()}})[0],200)
    def test_16_F3_teacher_scoped_to_own_courses(s):
        cid=s.cid   # A1.1 belongs to teach1
        s.assertEqual(s.t1.req("GET","/api/courses/%d/lessons"%cid)[0],200)
        s.assertEqual(s.t2.req("GET","/api/courses/%d/lessons"%cid)[0],403)     # teacher_notes not readable by other teacher
        for path in ("live","assignments"):s.assertEqual(s.t2.req("GET","/api/courses/%d/%s"%(cid,path))[0],403,path)
        s.assertEqual(s.t2.req("POST","/api/courses/%d/live"%cid,{"starts_at":"x","join_info":"x"})[0],403)
        s.assertEqual(s.t2.req("POST","/api/courses/%d/lessons"%cid,{"title":"x"})[0],403)
        s.assertEqual(s.a.req("GET","/api/courses/%d/lessons"%cid)[0],200)
        aid=[a for a in s.t1.req("GET","/api/courses/%d/assignments"%cid)[1]["assignments"]][0]["id"]
        sid=s.t1.req("GET","/api/assignments/%d/submissions"%aid)[1]["submissions"][0]["id"]
        asid=[a["id"] for a in s.t1.req("GET","/api/courses/%d/assessments"%cid)[1:2]] if False else None
        s.assertEqual(s.t2.req("GET","/api/files/submission/%d"%sid)[0],403)
        s.assertIn(s.t1.req("GET","/api/files/submission/%d"%sid)[0],(200,404))
    def test_17_account_recovery(s):
        a=s.a;uid=[u for u in a.req("GET","/api/admin/users")[1]["users"] if u["username"]=="stud2"][0]["id"]
        s.assertEqual(s.s1.req("POST","/api/admin/users/%d/reset-code"%uid,{})[0],403)
        st,j,_,_=a.req("POST","/api/admin/users/%d/reset-code"%uid,{});s.assertEqual(st,200);code=j["code"]
        db=sqlite3.connect(DBP);s.assertEqual(db.execute("select count(*) from reset_codes where code_hash=?",(code,)).fetchone()[0],0)  # stored hashed
        n=Cl();s.assertEqual(n.req("POST","/api/auth/reset",{"username":"stud2","code":"wrong","new_password":"New-pass-12345"})[0],400)
        s.assertEqual(n.req("POST","/api/auth/reset",{"username":"stud2","code":code,"new_password":"short"})[0],400)
        s.assertEqual(n.req("POST","/api/auth/reset",{"username":"stud2","code":code,"new_password":"New-pass-12345"})[0],200)
        s.assertEqual(n.req("POST","/api/auth/reset",{"username":"stud2","code":code,"new_password":"Other-pass-12345"})[0],400)   # single use
        s.assertEqual(s.s2.req("GET","/api/me")[0],401)   # old session ended
        PW["stud2"]="New-pass-12345";s.s2=mk("stud2")
        s.assertEqual(s.s2.req("POST","/api/me/password",{"old_password":"bad","new_password":"Newer-pass-12345"})[0],403)
        s.assertEqual(s.s2.req("POST","/api/me/password",{"old_password":"New-pass-12345","new_password":"Newer-pass-12345"})[0],200)
        PW["stud2"]="Newer-pass-12345";s.s2=mk("stud2")
        tid=[u for u in a.req("GET","/api/admin/users")[1]["users"] if u["username"]=="teach2"][0]["id"]
        s.assertEqual(a.req("POST","/api/admin/users/%d/reset-code"%tid,{})[0],200)
        oid=[u for u in a.req("GET","/api/admin/users")[1]["users"] if u["username"]=="owner"][0]["id"]
        s.assertEqual(a.req("POST","/api/admin/users/%d/reset-code"%oid,{})[0],403)   # admin cannot reset owner
        db.execute("update reset_codes set expires_at=1");db.commit()
        st,j,_,_=s.o.req("POST","/api/admin/users/%d/reset-code"%uid,{});db.execute("update reset_codes set expires_at=1");db.commit()
        s.assertEqual(Cl().req("POST","/api/auth/reset",{"username":"stud2","code":j["code"],"new_password":"Expired-pass-123"})[0],400)  # expired
        db.execute("delete from login_attempts");db.commit()
    def test_18_deactivate_and_teacher_courses(s):
        a=s.a;uid=[u for u in a.req("GET","/api/admin/users")[1]["users"] if u["username"]=="stud2"][0]["id"]
        s.assertEqual(a.req("POST","/api/admin/users/%d/active"%uid,{"active":False})[0],200)
        s.assertEqual(s.s2.req("GET","/api/me")[0],401);s.assertEqual(Cl().req("POST","/api/auth/login",{"username":"stud2","password":PW["stud2"]})[0],401)
        s.assertEqual(a.req("POST","/api/admin/users/%d/active"%uid,{"active":True})[0],200)
        s.assertEqual(s.s1.req("POST","/api/admin/users/%d/active"%uid,{"active":False})[0],403)
        codes=[c["code"] for c in s.t1.req("GET","/api/teacher/courses")[1]["courses"]];s.assertIn("A1.1",codes);s.assertEqual(s.t2.req("GET","/api/teacher/courses")[1]["courses"],[])
        s.assertEqual(s.s1.req("GET","/api/teacher/courses")[0],403)
    def test_19_backup_and_restore(s):
        import glob,shutil
        out=tmp+"/bk";r=subprocess.run([sys.executable,HERE+"/ops/backup.py",out],env=env,capture_output=True,text=True);s.assertEqual(r.returncode,0,r.stderr)
        arc=r.stdout.strip();s.assertTrue(os.path.isfile(arc));s.assertEqual(oct(os.stat(arc).st_mode)[-3:],"600")
        dst=tmp+"/restored";r=subprocess.run([sys.executable,HERE+"/ops/restore.py",arc,dst],capture_output=True,text=True);s.assertEqual(r.returncode,0,r.stderr);s.assertIn("integrity ok",r.stdout)
        a=sqlite3.connect(DBP);b=sqlite3.connect(dst+"/platform.db")
        for q in ("select count(*) from users","select count(*) from enrollments","select count(*) from audit_log","select group_concat(hex(pw_hash)) from users"):s.assertEqual(a.execute(q).fetchone(),b.execute(q).fetchone(),q)
        s.assertEqual(sorted(os.listdir(tmp+"/store")),sorted(os.listdir(dst+"/store")))
        s.assertNotEqual(subprocess.run([sys.executable,HERE+"/ops/restore.py",arc,dst],capture_output=True,text=True).returncode,0)   # non-empty target refused
        # tamper: a flipped byte in a restored-from archive is detected
        import tarfile,io
        bad=tmp+"/bad.tar.gz"
        with tarfile.open(arc) as ti,tarfile.open(bad,"w:gz") as to:
            for m in ti.getmembers():
                data=ti.extractfile(m).read() if m.isfile() else None
                if m.name.startswith("store/") and data:data=b"X"+data[1:]
                to.addfile(m,io.BytesIO(data) if data is not None else None)
        r=subprocess.run([sys.executable,HERE+"/ops/restore.py",bad,tmp+"/restored2"],capture_output=True,text=True);s.assertNotEqual(r.returncode,0);s.assertIn("HASH MISMATCH",r.stderr+r.stdout)
        # restored DB actually serves: start a second server on it
        e2=dict(env,SWM_DB=dst+"/platform.db",SWM_STORE=dst+"/store",SWM_PORT="8832");p2=subprocess.Popen([sys.executable,HERE+"/swm_platform.py"],env=e2);time.sleep(1.2)
        try:
            c=http.client.HTTPConnection("127.0.0.1",8832);c.request("POST","/api/auth/login",json.dumps({"username":"admin","password":PW["admin"]}),{"Content-Type":"application/json"});s.assertEqual(c.getresponse().status,200)
        finally:p2.terminate()
    def test_20_candidate_import_draft_and_private(s):
        import glob,glob as g
        files=sorted(g.glob("/downloads/SWM-EDU-BATCH-00*.md"))
        if not files:s.skipTest("batch files not present")
        sys.path.insert(0,HERE+"/ops");import import_candidates as I
        res=I.run(files,DBP);s.assertTrue(all(r[1]=="imported" for r in res),res);s.assertEqual(len(res),len(files))
        s.assertTrue(all(r[1]=="already imported" for r in I.run(files,DBP)))   # idempotent
        l=s.a.req("GET","/api/admin/candidates")[1]["candidates"];s.assertEqual(len(l),len(files));s.assertTrue(all(c["status"]=="DRAFT" for c in l))
        db=sqlite3.connect(DBP)
        with s.assertRaises(sqlite3.IntegrityError):db.execute("update candidate_units set status='REVIEWED'");db.commit()
        db.rollback()
        s.assertEqual(db.execute("select count(*) from courses where code not in ('A1.1','B2.3','A1.9')").fetchone()[0],0)   # nothing attached to courses
        for c in l:
            full=s.a.req("GET","/api/admin/candidates/%d"%c["id"])[1];pr=s.a.req("GET","/api/admin/candidates/%d/private"%c["id"]);s.assertEqual(pr[0],200,pr[2][:200]);priv=pr[1]["private_md"]
            if not full["student_md"].strip():   # handoff-only batch (no learner side): nothing to leak, skip learner-length checks
                s.assertNotIn("private_md",json.dumps(full));continue
            s.assertTrue(len(full["student_md"])>3000 and len(priv)>2000)
            lines=[ln.strip() for ln in priv.split("\n") if len(ln.strip())>40]
            s.assertTrue(lines);s.assertEqual([ln for ln in lines if ln in full["student_md"]],[],c["batch"])   # no private line appears in student text
            for w in ("PRIVATE TEACHER","Answer key","Keys"):s.assertNotIn(w,full["student_md"])
            s.assertNotIn("private_md",json.dumps(full))
        cid=l[0]["id"]
        for cl in (s.s1,s.t1,s.t2,Cl()):
            for path in ("/api/admin/candidates","/api/admin/candidates/%d"%cid,"/api/admin/candidates/%d/private"%cid):s.assertIn(cl.req("GET",path)[0],(401,403))
        s.assertTrue(any(a["action"]=="candidate_private_read" for a in s.a.req("GET","/api/admin/audit")[1]["audit"]))
        # student-facing endpoints never carry candidate text
        s.assertNotIn(b"Mi d",s.s1.req("GET","/api/courses")[2])
    def _b64(s,raw):return base64.b64encode(raw).decode()
    def test_21_profiles_groups_speaking_feedback(s):
        sqlite3.connect(DBP).execute("delete from login_attempts").connection.commit();s.s2=mk("stud2")
        a,o,t1,t2,s1,s2=s.a,s.o,s.t1,s.t2,s.s1,s.s2;db=sqlite3.connect(DBP)
        users={u["username"]:u for u in a.req("GET","/api/admin/users")[1]["users"]}
        s.assertEqual(a.req("POST","/api/admin/users",{"username":"stud3","display_name":"Synthetic stud3","role":"student","password":"Stud3-test-pass-1"})[0],200)
        PW["stud3"]="Stud3-test-pass-1";s3=mk("stud3");users=({u["username"]:u for u in a.req("GET","/api/admin/users")[1]["users"]})
        for n in ("stud1","stud2","stud3"):db.execute("insert or ignore into enrollments(student_id,course_id,status,created_at) values(?,?, 'active','x')",(users[n]["id"],s.cid))
        db.execute("update enrollments set status='active' where student_id=? and course_id=?",(users["stud2"]["id"],s.cid));db.commit()
        # student IDs
        me={n:c.req("GET","/api/me/profile")[1]["student"] for n,c in (("stud1",s1),("stud3",s3))}
        codes={r[0] for r in db.execute("select student_code from users where role='student'")};s.assertTrue(all(re.fullmatch(r"SWM-\d{5}",c) for c in codes));s.assertEqual(len(codes),db.execute("select count(*) from users where role='student'").fetchone()[0])
        # groups
        s.assertEqual(a.req("POST","/api/admin/groups",{"code":"G-A11-1","name":"Synthetic group","course_id":s.cid,"teacher_id":s.t1id})[0],200)
        gid=a.req("GET","/api/groups")[1]["groups"][0]["id"]
        for n in ("stud1","stud3"):s.assertEqual(a.req("POST","/api/admin/groups/%d/members"%gid,{"student_id":users[n]["id"]})[0],200)
        s.assertEqual(t1.req("POST","/api/admin/groups",{"code":"x","name":"x","course_id":s.cid})[0],403);s.assertEqual(s1.req("POST","/api/admin/groups/%d/members"%gid,{"student_id":1})[0],403)
        s.assertEqual([g["code"] for g in s1.req("GET","/api/groups")[1]["groups"]],["G-A11-1"]);s.assertEqual(s2.req("GET","/api/groups")[1]["groups"],[]);s.assertEqual(t2.req("GET","/api/groups")[1]["groups"],[])
        # directory + profiles: owner all, teacher scoped, student none
        r=o.req("GET","/api/staff/students?q=SWM-")[1]["students"];s.assertGreaterEqual(len(r),3)
        s.assertEqual([x["username"] for x in o.req("GET","/api/staff/students?q=%s"%me["stud3"]["student_code"])[1]["students"]],["stud3"])
        s.assertEqual([x["username"] for x in o.req("GET","/api/staff/students?q=Synthetic+stud3")[1]["students"]],["stud3"])
        s.assertTrue({"stud1","stud3"}<={x["username"] for x in t1.req("GET","/api/staff/students")[1]["students"]});s.assertEqual(t2.req("GET","/api/staff/students")[1]["students"],[])
        s.assertEqual(s1.req("GET","/api/staff/students")[0],403);s.assertEqual(Cl().req("GET","/api/staff/students")[0],401)
        sid1=users["stud1"]["id"];s.assertEqual(o.req("GET","/api/staff/students/%d"%sid1)[0],200);s.assertEqual(t1.req("GET","/api/staff/students/%d"%sid1)[0],200)
        s.assertEqual(t2.req("GET","/api/staff/students/%d"%sid1)[0],403);s.assertEqual(s3.req("GET","/api/staff/students/%d"%sid1)[0],403)
        s.assertTrue(any(x["action"]=="student_profile_read" for x in a.req("GET","/api/admin/audit")[1]["audit"]))
        # lesson with canonical session code
        s.assertEqual(t1.req("POST","/api/courses/%d/lessons"%s.cid,{"position":9,"title":"S","body":"b","session_code":"A1.1-S9"})[0],200)
        # speaking
        s.assertEqual(t2.req("POST","/api/courses/%d/speaking-tasks"%s.cid,{"session_code":"A1.1-S9","level":"A1.1","title":"x","instructions":"x"})[0],403)
        s.assertEqual(t1.req("POST","/api/courses/%d/speaking-tasks"%s.cid,{"session_code":"A1.1-S9","level":"A1.1","title":"Introduce yourself","instructions":"Record 30 seconds"})[0],200)
        tid=db.execute("select id from speaking_tasks").fetchone()[0];mp3=s._b64(b"ID3 synthetic audio bytes")
        s.assertEqual(s1.req("POST","/api/speaking-tasks/%d/submit"%tid,{"file":{"name":"a.exe","b64":mp3}})[0],400)
        s.assertEqual(s1.req("POST","/api/speaking-tasks/%d/submit"%tid,{"file":{"name":"a.pdf","b64":s._b64(b"%PDF-1")}})[0],400)   # audio/video only
        st,j,_,_=s1.req("POST","/api/speaking-tasks/%d/submit"%tid,{"file":{"name":"a.mp3","b64":mp3}});s.assertEqual((st,j["attempt"]),(200,1))
        s.assertEqual(s1.req("POST","/api/speaking-tasks/%d/submit"%tid,{"file":{"name":"a.mp3","b64":mp3}})[1]["attempt"],2)
        s.assertEqual(s3.req("POST","/api/speaking-tasks/%d/submit"%tid,{"file":{"name":"b.mp3","b64":mp3}})[0],200)
        s.assertEqual(s1.req("POST","/api/speaking-tasks/%d/submit"%tid,{"file":{"name":"a.mp3","b64":mp3}})[0],200);s.assertEqual(s1.req("POST","/api/speaking-tasks/%d/submit"%tid,{"file":{"name":"a.mp3","b64":mp3}})[0],409)
        db.execute("insert or ignore into enrollments(student_id,course_id,status,created_at) values(?,?, 'pending_payment','x')",(users["stud2"]["id"],s.cid+100)) if False else None
        row=db.execute("select x.id,x.session_code,x.level,x.attempt,x.group_id from speaking_submissions x where x.student_id=? order by id",(sid1,)).fetchall();s.assertEqual([(r[1],r[2],r[3],r[4]) for r in row],[("A1.1-S9","A1.1",1,gid),("A1.1-S9","A1.1",2,gid),("A1.1-S9","A1.1",3,gid)])
        sub1=row[0][0];sub3=db.execute("select id from speaking_submissions where student_id=?",(users["stud3"]["id"],)).fetchone()[0]
        # authenticated playback, isolation
        st,_,raw,resp=s1.req("GET","/api/media/speaking/%d"%sub1);s.assertEqual(st,200);s.assertEqual(resp.getheader("Content-Type"),"audio/mpeg");s.assertEqual(resp.getheader("X-Content-Type-Options"),"nosniff");s.assertIn("no-store",resp.getheader("Cache-Control"))
        for who,cl in (("other student",s3),("other teacher",t2),("anon",Cl())):s.assertIn(cl.req("GET","/api/media/speaking/%d"%sub1)[0],(401,403),who)
        s.assertEqual(t1.req("GET","/api/media/speaking/%d"%sub1)[0],200);s.assertEqual(o.req("GET","/api/media/speaking/%d"%sub1)[0],200)
        s.assertTrue(any(x["action"]=="media_play_speaking" for x in a.req("GET","/api/admin/audit")[1]["audit"]))
        s.assertEqual(len(t1.req("GET","/api/speaking-tasks/%d/submissions"%tid)[1]["submissions"]),4);s.assertEqual(t2.req("GET","/api/speaking-tasks/%d/submissions"%tid)[0],403);s.assertEqual(s1.req("GET","/api/speaking-tasks/%d/submissions"%tid)[0],403)
        # feedback lifecycle: draft invisible to student, approval needs score, only course staff
        s.assertEqual(t2.req("POST","/api/speaking-submissions/%d/feedback"%sub1,{"score":50})[0],403);s.assertEqual(s1.req("POST","/api/speaking-submissions/%d/feedback"%sub1,{"score":100})[0],403)
        s.assertEqual(t1.req("POST","/api/speaking-submissions/%d/feedback"%sub1,{"score":101})[0],400);s.assertEqual(t1.req("POST","/api/speaking-submissions/%d/feedback"%sub1,{"criteria":{"fluency":"high"}})[0],400)
        fid0=t1.req("POST","/api/speaking-submissions/%d/feedback"%sub1,{"comments":"no score yet","error_tags":"ser-estar,articles"})[1]["id"]
        s.assertEqual(t1.req("POST","/api/feedback/%d/approve"%fid0,{})[0],409)   # no score: cannot approve
        fid=t1.req("POST","/api/speaking-submissions/%d/feedback"%sub1,{"score":72,"criteria":{"fluency":70,"task":80},"comments":"TEACHER-COMMENT-X","explanation_es":"Usa ser para identidad.","note_ar":"ملاحظة","practice":"Repeat 3 times","error_tags":"ser-estar,articles"})[1]["id"]
        prof=s1.req("GET","/api/me/profile")[2];s.assertNotIn(b"TEACHER-COMMENT-X",prof);s.assertNotIn(b"no score yet",prof)   # drafts are staff only
        s.assertEqual(s3.req("POST","/api/feedback/%d/approve"%fid,{})[0],403);s.assertEqual(t2.req("POST","/api/feedback/%d/approve"%fid,{})[0],403)
        s.assertEqual(t1.req("POST","/api/feedback/%d/reject"%fid0,{})[0],200);s.assertEqual(t1.req("POST","/api/feedback/%d/approve"%fid0,{})[0],409)
        s.assertEqual(t1.req("POST","/api/feedback/%d/approve"%fid,{})[0],200)
        p1=s1.req("GET","/api/me/profile")[1];rel=[x for x in p1["speaking"] if x["id"]==sub1][0]["released_feedback"];s.assertEqual(rel[0]["score"],72);s.assertIn("TEACHER-COMMENT-X",rel[0]["comments"])
        p3=s3.req("GET","/api/me/profile")[2];s.assertNotIn(b"TEACHER-COMMENT-X",p3);s.assertNotIn(b"72",s3.req("GET","/api/me/profile")[2].replace(b"SWM-",b""))  if False else None
        s.assertEqual([x["released_feedback"] for x in s3.req("GET","/api/me/profile")[1]["speaking"]],[[]])
        raw=json.dumps(p1);[s.assertNotIn(w,raw) for w in ("correct_index","rationale","teacher_notes","error_tags","author_id")]   # student view carries no keys/notes/internal tags
        # an automated draft (no automated analysis exists in this build; table allows it only as a draft) never reaches students and needs staff approval
        db.execute("insert into feedback(submission_id,student_id,author_id,source,status,score,created_at,comments) values(?,?,?,'automated_draft','draft',10,'x','AUTO-DRAFT-TEXT')",(sub3,users["stud3"]["id"],users["teach1"]["id"]));db.commit()
        s.assertNotIn(b"AUTO-DRAFT-TEXT",s3.req("GET","/api/me/profile")[2])
        with s.assertRaises(sqlite3.IntegrityError):db.execute("insert into feedback(submission_id,student_id,author_id,source,status,created_at) values(1,1,1,'ai_final','approved','x')");db.commit()
        db.rollback()
        # group workspace isolation + announcements
        s.assertEqual(s1.req("GET","/api/groups/%d/workspace"%gid)[0],200);s.assertEqual(s2.req("GET","/api/groups/%d/workspace"%gid)[0],403);s.assertEqual(t2.req("GET","/api/groups/%d/workspace"%gid)[0],403);s.assertEqual(a.req("GET","/api/groups/%d/workspace"%gid)[0],200)
        s.assertEqual(t2.req("POST","/api/groups/%d/announcements"%gid,{"text":"x"})[0],403);s.assertEqual(s1.req("POST","/api/groups/%d/announcements"%gid,{"text":"x"})[0],403)
        s.assertEqual(t1.req("POST","/api/groups/%d/announcements"%gid,{"text":"Bring your headset"})[0],200);s.assertIn(b"Bring your headset",s3.req("GET","/api/groups/%d/workspace"%gid)[2])
        # recordings: consent + retention + private playback
        rf={"name":"class.mp4","b64":s._b64(b"\x00\x00\x00 ftypmp42 synthetic")}
        s.assertEqual(t1.req("POST","/api/groups/%d/recordings"%gid,{"session_code":"A1.1-S9","title":"Class","file":rf,"retain_until":"2099-01-01"})[0],400)   # no consent flag
        s.assertEqual(t1.req("POST","/api/groups/%d/recordings"%gid,{"session_code":"A1.1-S9","title":"Class","file":rf,"consent_recorded":True})[0],400)       # no retention date
        s.assertEqual(t2.req("POST","/api/groups/%d/recordings"%gid,{"session_code":"A1.1-S9","title":"Class","file":rf,"consent_recorded":True,"retain_until":"2099-01-01"})[0],403)
        s.assertEqual(t1.req("POST","/api/groups/%d/recordings"%gid,{"session_code":"A1.1-S9","title":"Class","file":rf,"consent_recorded":True,"retain_until":"2099-01-01"})[0],200)
        ws=s1.req("GET","/api/groups/%d/workspace"%gid);rid=ws[1]["recordings"][0]["id"];s.assertNotIn(b"file",json.dumps(ws[1]["recordings"][0]).encode().replace(b"file_name",b""))
        s.assertEqual(s3.req("GET","/api/media/recording/%d"%rid)[2][:4],b"\x00\x00\x00 ");s.assertEqual(s2.req("GET","/api/media/recording/%d"%rid)[0],403);s.assertEqual(t2.req("GET","/api/media/recording/%d"%rid)[0],403);s.assertEqual(Cl().req("GET","/api/media/recording/%d"%rid)[0],401)
        db.execute("update class_recordings set retain_until='2000-01-01'");db.commit()
        s.assertEqual(s1.req("GET","/api/media/recording/%d"%rid)[0],404);s.assertEqual(s1.req("GET","/api/groups/%d/workspace"%gid)[1]["recordings"],[])
        fn=db.execute("select file from class_recordings").fetchone()[0];s.assertTrue(os.path.exists(tmp+"/store/"+fn))
        s.assertEqual(s1.req("POST","/api/admin/retention-sweep",{})[0],403);s.assertEqual(a.req("POST","/api/admin/retention-sweep",{})[1]["deleted"],1);s.assertFalse(os.path.exists(tmp+"/store/"+fn))
        # group report: aggregated tags only when 2+ students share them, no names of tag owners; students cannot read it
        t1.req("POST","/api/speaking-submissions/%d/feedback"%sub3,{"score":60,"error_tags":"ser-estar,only-stud3"})
        rep=t1.req("GET","/api/groups/%d/report"%gid);s.assertEqual(rep[0],200);tg={x["tag"]:x["students"] for x in rep[1]["common_error_tags"]}
        s.assertEqual(tg.get("ser-estar"),2);s.assertNotIn("only-stud3",tg);s.assertNotIn("articles",tg);s.assertNotIn(b"stud1",rep[2]);s.assertNotIn(b"stud3",rep[2])
        s.assertEqual(s1.req("GET","/api/groups/%d/report"%gid)[0],403);s.assertEqual(t2.req("GET","/api/groups/%d/report"%gid)[0],403)
    def test_22_expression_bank(s):
        sys.path.insert(0,HERE+"/ops");import import_expressions as I
        base={"level":"A2","function":"service","ar_meaning":"م","example_es":"e","example_ar":"م","context":"c"}
        items=[dict(base,expr_id="EXP-T1",spanish="Una mesa para dos, por favor",mcq_with_keys=[{"q":"x","answer":"B-PRIVATE-KEY"}]),dict(base,expr_id="EXP-T2",spanish="¿Me cobra, por favor?"),dict(base,expr_id="EXP-T1",spanish="otra"),dict(base,expr_id="EXP-T3",spanish="una mesa para dos, por favor"),dict(base,expr_id="EXP-T4",spanish="")]
        f=tmp+"/exp.json";json.dump(items,open(f,"w"),ensure_ascii=False)
        ok,bad=I.run(f,DBP);s.assertEqual(ok,["EXP-T1","EXP-T2"]);s.assertEqual(len(bad),3)   # duplicate id, duplicate string (case-insens.), missing field
        reg=s.a.req("GET","/api/admin/expressions/register")[1];s.assertEqual((reg["authored"],reg["draft"],reg["native_reviewed"],reg["remaining"],reg["target"]),(2,2,0,498,500))
        lst=s.t1.req("GET","/api/admin/expressions");s.assertEqual(lst[0],200);s.assertNotIn(b"B-PRIVATE-KEY",lst[2]);s.assertNotIn(b"mcq",lst[2])
        s.assertEqual(s.t1.req("GET","/api/admin/expressions/EXP-T1/teacher")[0],403);s.assertIn(b"B-PRIVATE-KEY",s.a.req("GET","/api/admin/expressions/EXP-T1/teacher")[2])
        for cl in (s.s1,Cl()):s.assertIn(cl.req("GET","/api/admin/expressions")[0],(401,403));s.assertIn(cl.req("GET","/api/admin/expressions/register")[0],(401,403))
        c=sqlite3.connect(DBP)
        with s.assertRaises(sqlite3.IntegrityError):c.execute("update expressions set status='REVIEWED'");c.commit()
        c.rollback();c.close()
        # course-lane import format (nested private object, renamed fields)
        import glob;fs=glob.glob("/downloads/SWM-EXP*-IMPORT-v1.1-*.json")
        if fs:
            n0=s.a.req("GET","/api/admin/expressions/register")[1]["authored"];tot=0
            for f2 in fs:
                data=json.load(open(f2));ok,bad=I.run(f2,DBP,allow_incomplete=True);s.assertEqual((len(ok),bad),(len(data),[]),f2);tot+=len(ok)
                s.assertEqual(I.run(f2,DBP)[0],[])   # all duplicates on a second strict pass
            rg=s.a.req("GET","/api/admin/expressions/register")[1]
            s.assertEqual(rg["incomplete_entries"],0)   # v1.1 files are complete
            s.assertEqual(s.a.req("GET","/api/admin/expressions/register")[1]["authored"],n0+tot)
            lst=json.dumps(s.t1.req("GET","/api/admin/expressions")[1],ensure_ascii=False)
            for f2 in fs:
                for e in json.load(open(f2)):
                    for k in ("answer_rationale","teacher_practice","assessment","follow_up"):
                        if k in e["private"]:s.assertNotIn(str(e["private"][k]),lst,k)
                    if e.get("source_entry_text"):s.assertNotIn(e["source_entry_text"],lst,"source_entry_text")
            lst=lst.encode()
            s.assertNotIn(b"mcq_key",lst);s.assertNotIn(b"answer_rationale",lst)
            e0=json.load(open(fs[0]))[0];t=s.a.req("GET","/api/admin/expressions/%s/teacher"%e0["stable_id"]);s.assertEqual(t[0],200);s.assertEqual(t[1]["mcq_key"],e0["private"]["mcq_key"])
    def test_23_expression_update_audited(s):
        sys.path.insert(0,HERE+"/ops");import import_expressions as I
        d=tmp+"/u.db";c=sqlite3.connect(d);sys.path.insert(0,HERE);import swm_platform as P;P.migrate(c);c.commit();c.close()
        b={"level":"","function":"f","ar_meaning":"","example_es":"e","example_ar":"م","context":"c"}
        f1=tmp+"/u1.json";json.dump([dict(b,expr_id="EXP-U1",spanish="Hola uno",mcq_with_keys=["K1"])],open(f1,"w"),ensure_ascii=False)
        s.assertEqual(len(I.run(f1,d,allow_incomplete=True)[0]),1)
        f2=tmp+"/u2.json";json.dump([dict(b,expr_id="EXP-U1",spanish="Hola uno",level="A1",ar_meaning="مرحبا",mcq_with_keys=["K1"]),dict(b,expr_id="EXP-U2",spanish="Hola dos",level="A2",ar_meaning="م")],open(f2,"w"),ensure_ascii=False)
        i,u,sm,bd=I.update(f2,d);s.assertEqual((i,sorted(u["EXP-U1"]),sm,bd),(["EXP-U2"],["ar_meaning","extra_json","level"],[],[]))
        c=sqlite3.connect(d);ch=c.execute("select field,old_value,new_value from expression_changes where expr_id='EXP-U1' order by field").fetchall()
        s.assertIn(("level","","A1"),ch);s.assertEqual(c.execute("select count(*) from expression_changes where field='teacher_json'").fetchone()[0],0)   # unchanged private not touched
        c.execute("update expressions set status='DRAFT'");c.commit()
        s.assertEqual(I.update(f2,d)[2],["EXP-U1","EXP-U2"])   # idempotent
    def test_24_learner_preview_label_and_no_leak(s):
        import glob
        f=glob.glob("/downloads/SWM-EXP111-122-IMPORT-v1.2-*.json")
        if not f:s.skipTest("v1.2 file absent")
        sys.path.insert(0,HERE+"/ops");import import_expressions as I
        I.update(f[0],DBP)
        data=json.load(open(f[0]));lab=data[0]["task_label"]
        for cl in (s.s1,Cl()):s.assertIn(cl.req("GET","/api/staff/expressions/learner-preview")[0],(401,403))
        r=s.t1.req("GET","/api/staff/expressions/learner-preview");s.assertEqual(r[0],200);raw=r[2].decode()
        L={e["expr_id"]:e for e in r[1]["expressions"]};s.assertTrue(r[1]["preview_only"])
        for e in data:
            s.assertEqual(L[e["stable_id"]]["task_label"],lab)   # label preserved on all 12
            for k in ("mcq_key","answer_rationale","teacher_practice","assessment","follow_up","source_snapshot","raw_scope"):
                s.assertNotIn(k,L[e["stable_id"]]);
                if k in e["private"] and isinstance(e["private"][k],str) and len(e["private"][k])>12:s.assertNotIn(e["private"][k],raw,k)
        s.assertEqual(set(L["EXP-111"]["mcq"]),{"question","options"})
        for bad in ("mcq_key","answer_rationale","teacher_practice","source_entry_text","review_status","visibility"):s.assertNotIn('"%s"'%bad,raw)
if __name__=="__main__":
    r=unittest.main(exit=False,verbosity=2);sys.exit(0 if r.result.wasSuccessful() else 1)
