import os,sys,json,time,subprocess,tempfile,urllib.request,http.cookiejar,urllib.error
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));tmp=tempfile.mkdtemp();P=8841
env=dict(os.environ,SWM_DB=tmp+"/p.db",SWM_STORE=tmp+"/s",SWM_PORT=str(P));PW="Synthetic-pass-123"
subprocess.run([sys.executable,HERE+"/swm_platform.py","migrate"],env=env,check=True)
for u,r in (("owner1","owner"),("teach1","teacher"),("teach2","teacher"),("stud1","student"),("stud2","student")):
    assert subprocess.run([sys.executable,HERE+"/swm_platform.py","create-user",u,u,r],env=dict(env,SWM_NEW_PASSWORD=PW),capture_output=True).returncode==0
p=subprocess.Popen([sys.executable,HERE+"/swm_platform.py"],env=env);time.sleep(1.2);R=[]
def cl(u):
    j=http.cookiejar.CookieJar();o=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(j))
    def r(m,path,b=None):
        q=urllib.request.Request("http://127.0.0.1:%d%s"%(P,path),method=m,data=json.dumps(b).encode() if b is not None else None,headers={"Content-Type":"application/json"})
        try:x=o.open(q);return x.status,json.loads(x.read() or b"{}")
        except urllib.error.HTTPError as e:return e.code,{}
    assert r("POST","/api/auth/login",{"username":u,"password":PW})[0]==200;return r
ck=lambda n,c:R.append((n,bool(c)))
try:
    o=cl("owner1");us={x["username"]:x["id"] for x in o("GET","/api/admin/users")[1]["users"]}
    o("POST","/api/admin/courses",{"code":"A2.1","title":"Synthetic","published":True,"teacher_id":us["teach1"]});cid=o("GET","/api/courses")[1]["courses"][0]["id"]
    o("POST","/api/admin/groups",{"code":"G1","name":"G1","course_id":cid,"teacher_id":us["teach1"]});g=o("GET","/api/groups")[1]["groups"][0]["id"]
    for s in ("stud1",):o("POST","/api/admin/groups/%d/members"%g,{"student_id":us[s]})
    t1=cl("teach1");t2=cl("teach2");s1=cl("stud1");s2=cl("stud2")
    ck("teacher marks",t1("POST","/api/groups/%d/attendance"%g,{"session_date":"2026-11-26","marks":[{"student_id":us["stud1"],"status":"late"}]})[0]==200)
    ck("upsert",t1("POST","/api/groups/%d/attendance"%g,{"session_date":"2026-11-26","marks":[{"student_id":us["stud1"],"status":"present"}]})[0]==200)
    ck("other teacher refused",t2("POST","/api/groups/%d/attendance"%g,{"session_date":"2026-11-26","marks":[{"student_id":us["stud1"],"status":"present"}]})[0]==403)
    ck("student cannot mark",s1("POST","/api/groups/%d/attendance"%g,{"session_date":"2026-11-26","marks":[]})[0]==403)
    ck("bad status",t1("POST","/api/groups/%d/attendance"%g,{"session_date":"2026-11-26","marks":[{"student_id":us["stud1"],"status":"x"}]})[0]==400)
    ck("bad date",t1("POST","/api/groups/%d/attendance"%g,{"session_date":"2026-13-45","marks":[{"student_id":us["stud1"],"status":"present"}]})[0]==400)
    ck("non-member refused",t1("POST","/api/groups/%d/attendance"%g,{"session_date":"2026-11-26","marks":[{"student_id":us["stud2"],"status":"present"}]})[0]==400)
    st,b=t1("GET","/api/groups/%d/attendance"%g);ck("teacher reads 1 row present",st==200 and len(b["attendance"])==1 and b["attendance"][0]["status"]=="present")
    ck("non-member student refused",s2("GET","/api/groups/%d/attendance"%g)[0]==403)
    ck("overview owner ok",o("GET","/api/admin/overview")[0]==200 and o("GET","/api/admin/overview")[1]["attendance"]=={"present":1})
    ck("overview teacher refused",t1("GET","/api/admin/overview")[0]==403);ck("overview student refused",s1("GET","/api/admin/overview")[0]==403)
    w=s1("GET","/api/groups/%d/workspace"%g);ck("student never gets member list",w[0]==403 or w[1].get("members")==[])
finally:p.terminate()
for n,c in R:print("PASS" if c else "FAIL",n)
print(json.dumps({"total":len(R),"passed":sum(c for _,c in R)}))
