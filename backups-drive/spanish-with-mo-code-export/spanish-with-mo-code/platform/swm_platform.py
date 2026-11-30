# AGENT DRAFT. Spanish with Mo Platform Core (local/staging only). Python stdlib + SQLite.
# Not deployed. No payment gateway. No price or bank details exist anywhere in this code.
import os,sys,re,json,time,sqlite3,secrets,hashlib,hmac,base64,threading,datetime
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
HERE=os.path.dirname(os.path.abspath(__file__))
DB=os.environ.get("SWM_DB",os.path.join(HERE,"data","platform.db"))
STORE=os.environ.get("SWM_STORE",os.path.join(HERE,"data","store"))   # private files, never inside a web root
SECURE=os.environ.get("SWM_SECURE_COOKIE")=="1"
ALLOWED_ORIGIN=os.environ.get("SWM_ORIGIN","")   # exact origin allowed for cross-origin; empty = same-origin only
ITER=200000;SESSION_TTL=8*3600;MAXBODY=8*1024*1024;MAXFILE=5*1024*1024
EXT={"pdf","png","jpg","jpeg","mp3","mp4","m4a","webm","txt"}
ROLES=("student","teacher","admin","owner")
LOCK=threading.RLock()
def now():return datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
def conn():
    os.makedirs(os.path.dirname(DB),exist_ok=True);os.makedirs(STORE,exist_ok=True)
    c=sqlite3.connect(DB,check_same_thread=False,isolation_level=None);c.row_factory=sqlite3.Row;c.execute("PRAGMA foreign_keys=ON");return c
def migrate(c):
    c.execute("CREATE TABLE IF NOT EXISTS schema_migrations(name TEXT PRIMARY KEY,applied_at TEXT)")
    done={r[0] for r in c.execute("SELECT name FROM schema_migrations")}
    for f in sorted(os.listdir(os.path.join(HERE,"migrations"))):
        if f.endswith(".sql") and f not in done:
            c.executescript("BEGIN;"+open(os.path.join(HERE,"migrations",f)).read()+";COMMIT;")
            c.execute("INSERT INTO schema_migrations VALUES(?,?)",(f,now()))
def hpw(pw,salt,it=ITER):return hashlib.pbkdf2_hmac("sha256",pw.encode(),salt,it)
def audit(c,actor,action,detail):c.execute("INSERT INTO audit_log(ts,actor_id,action,detail) VALUES(?,?,?,?)",(now(),actor,action,detail[:500]))
def notify(c,uid,text):c.execute("INSERT INTO notifications(user_id,text,created_at) VALUES(?,?,?)",(uid,text[:300],now()))
def create_user(c,username,display,role,pw):
    if role not in ROLES or len(pw)<10 or not re.fullmatch(r"[A-Za-z0-9_.-]{3,40}",username):raise ValueError("bad user")
    s=secrets.token_bytes(16);c.execute("INSERT INTO users(username,display_name,role,pw_salt,pw_hash,pw_iter,created_at) VALUES(?,?,?,?,?,?,?)",(username,display[:80],role,s,hpw(pw,s),ITER,now()))
    uid=c.execute("SELECT id FROM users WHERE username=?",(username,)).fetchone()[0]
    if role=="student":c.execute("UPDATE users SET student_code=? WHERE id=?",("SWM-%05d"%uid,uid))
    return uid
class Err(Exception):
    def __init__(s,code,msg):s.code=code;s.msg=msg
def need(cond,code,msg):
    if not cond:raise Err(code,msg)
def safe_name(n):
    n=os.path.basename(str(n or "file"));ext=n.rsplit(".",1)[-1].lower() if "." in n else ""
    need(ext in EXT,400,"file type not allowed");return re.sub(r"[^A-Za-z0-9._-]","_",n)[:80]
def save_file(d):
    need(isinstance(d,dict) and "b64" in d,400,"bad file");name=safe_name(d.get("name"))
    try:raw=base64.b64decode(d["b64"],validate=True)
    except Exception:raise Err(400,"bad file")
    need(0<len(raw)<=MAXFILE,413,"file too large")
    ext=name.rsplit(".",1)[-1].lower();MG={"pdf":(b"%PDF",),"png":(b"\x89PNG",),"jpg":(b"\xff\xd8",),"jpeg":(b"\xff\xd8",)}
    need(ext not in MG or raw.startswith(MG[ext]),400,"file content does not match type");fid=secrets.token_hex(16)
    open(os.path.join(STORE,fid),"wb").write(raw);return fid,name
class H(BaseHTTPRequestHandler):
    server_version="SWM";protocol_version="HTTP/1.0"
    def log_message(s,*a):pass
    def out(s,code,obj,extra=None):
        b=json.dumps(obj,ensure_ascii=False).encode();s.send_response(code)
        for k,v in ([("Content-Type","application/json; charset=utf-8"),("Cache-Control","no-store"),("X-Content-Type-Options","nosniff"),("Content-Length",str(len(b)))]+(extra or [])):s.send_header(k,v)
        s.end_headers();s.wfile.write(b)
    def user(s):
        m=re.search(r"swm_session=([A-Za-z0-9_-]+)",s.headers.get("Cookie",""))
        if not m:return None
        th=hashlib.sha256(m.group(1).encode()).hexdigest()
        r=C.execute("SELECT u.*,s.expires_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=?",(th,)).fetchone()
        if not r or r["expires_at"]<time.time() or not r["active"]:return None
        return r
    def go(s,method):
        with LOCK:
            try:
                path=s.path.split("?")[0];body={}
                if method=="GET" and path.startswith("/app/"):return s.static(path[5:])
                if method=="POST":
                    need("application/json" in s.headers.get("Content-Type",""),415,"json required")
                    org=s.headers.get("Origin")
                    if org:need(org==ALLOWED_ORIGIN or org.split("://",1)[-1]==s.headers.get("Host"),403,"origin not allowed")
                    n=int(s.headers.get("Content-Length","0"));need(n<=MAXBODY,413,"too large")
                    try:body=json.loads(s.rfile.read(n) or b"{}")
                    except Exception:raise Err(400,"bad json")
                    need(isinstance(body,dict),400,"bad json")
                for rx,mth,roles,fn in ROUTES:
                    m=re.fullmatch(rx,path)
                    if m and mth==method:
                        u=None
                        if roles is not None:
                            u=s.user();need(u is not None,401,"login required");need(u["role"] in roles,403,"forbidden")
                        return fn(s,u,body,*m.groups())
                raise Err(404,"not found")
            except Err as e:s.out(e.code,{"error":e.msg})
            except sqlite3.IntegrityError:s.out(409,{"error":"conflict"})
            except Exception:
                if os.environ.get("SWM_DEBUG"):import traceback;traceback.print_exc()
                s.out(500,{"error":"server error"})
    def static(s,rel):
        rel=rel or "index.html";need(re.fullmatch(r"[A-Za-z0-9_.-]+",rel),404,"not found")
        if rel.startswith("teacher"):
            tu=s.user();need(tu is not None,401,"login required");need(tu["role"] in TCH,403,"forbidden")
        f=os.path.join(HERE,"web",rel);need(os.path.isfile(f),404,"not found")
        raw=open(f,"rb").read();ct={"html":"text/html; charset=utf-8","js":"application/javascript","css":"text/css"}.get(rel.rsplit(".",1)[-1],"application/octet-stream")
        s.send_response(200)
        for k,v in (("Content-Type",ct),("Content-Length",str(len(raw))),("X-Content-Type-Options","nosniff"),("X-Frame-Options","DENY"),("Referrer-Policy","no-referrer"),("Content-Security-Policy","default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'"),("Cache-Control","no-store")):s.send_header(k,v)
        s.end_headers();s.wfile.write(raw)
    def do_GET(s):s.go("GET")
    def do_POST(s):s.go("POST")
ADM=("admin","owner");TCH=("teacher","admin","owner");ANY=ROLES
def enrolled(u,cid):
    if u["role"] in ADM:return True
    if u["role"]=="teacher":return C.execute("SELECT 1 FROM courses WHERE id=? AND teacher_id=?",(cid,u["id"])).fetchone() is not None
    return C.execute("SELECT 1 FROM enrollments WHERE student_id=? AND course_id=? AND status='active'",(u["id"],cid)).fetchone() is not None
def r_login(s,u,b):
    un=str(b.get("username",""));pw=str(b.get("password",""));ip=s.client_address[0]
    C.execute("DELETE FROM login_attempts WHERE ts<?",(time.time()-600,))
    need(C.execute("SELECT count(*) FROM login_attempts WHERE username=?",(un,)).fetchone()[0]<5,429,"too many attempts, wait 10 minutes")
    r=C.execute("SELECT * FROM users WHERE username=?",(un,)).fetchone()
    ok=r is not None and r["active"] and hmac.compare_digest(hpw(pw,r["pw_salt"],r["pw_iter"]),r["pw_hash"])
    if not ok:
        C.execute("INSERT INTO login_attempts VALUES(?,?,?)",(un,ip,time.time()));audit(C,None,"login_fail",un[:40]);raise Err(401,"invalid credentials")
    tok=secrets.token_urlsafe(32);C.execute("INSERT INTO sessions VALUES(?,?,?,?)",(hashlib.sha256(tok.encode()).hexdigest(),r["id"],time.time(),time.time()+SESSION_TTL))
    audit(C,r["id"],"login","")
    s.out(200,{"user":{"username":r["username"],"display_name":r["display_name"],"role":r["role"]}},[("Set-Cookie","swm_session=%s; HttpOnly; SameSite=Strict; Path=/; Max-Age=%d%s"%(tok,SESSION_TTL,"; Secure" if SECURE else ""))])
def r_logout(s,u,b):
    m=re.search(r"swm_session=([A-Za-z0-9_-]+)",s.headers.get("Cookie",""))
    if m:C.execute("DELETE FROM sessions WHERE token_hash=?",(hashlib.sha256(m.group(1).encode()).hexdigest(),))
    s.out(200,{"ok":True},[("Set-Cookie","swm_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0")])
def r_me(s,u,b):s.out(200,{"username":u["username"],"display_name":u["display_name"],"role":u["role"]})
def r_users_create(s,u,b):
    role=b.get("role");need(role in ROLES,400,"bad role");need(role!="owner" or u["role"]=="owner",403,"only owner creates owner");need(role!="admin" or u["role"]=="owner",403,"only owner creates admin")
    try:uid=create_user(C,str(b.get("username","")),str(b.get("display_name","")),role,str(b.get("password","")))
    except ValueError:raise Err(400,"bad user data (password min 10 chars)")
    audit(C,u["id"],"user_create","%s:%s"%(b.get("username"),role));s.out(200,{"id":uid})
def r_users_list(s,u,b):s.out(200,{"users":[dict(id=r["id"],username=r["username"],display_name=r["display_name"],role=r["role"],active=r["active"]) for r in C.execute("SELECT * FROM users ORDER BY id")]})
def r_course_create(s,u,b):
    C.execute("INSERT INTO courses(code,title,published,teacher_id) VALUES(?,?,?,?)",(str(b.get("code",""))[:20],str(b.get("title",""))[:120],1 if b.get("published") else 0,b.get("teacher_id")));audit(C,u["id"],"course_create",str(b.get("code")));s.out(200,{"ok":True})
def r_courses(s,u,b):
    q="SELECT id,code,title FROM courses WHERE published=1 ORDER BY code" if u["role"]=="student" else "SELECT id,code,title,published FROM courses ORDER BY code"
    s.out(200,{"courses":[dict(r) for r in C.execute(q)]})
def r_lesson_create(s,u,b,cid):
    c=C.execute("SELECT * FROM courses WHERE id=?",(cid,)).fetchone();need(c,404,"no course")
    need(u["role"] in ADM or c["teacher_id"]==u["id"],403,"not your course")
    C.execute("INSERT INTO lessons(course_id,position,title,body,teacher_notes,session_code) VALUES(?,?,?,?,?,?)",(cid,int(b.get("position",1)),str(b.get("title",""))[:120],str(b.get("body",""))[:20000],str(b.get("teacher_notes",""))[:20000],(str(b.get("session_code",""))[:30] or None)));s.out(200,{"ok":True})
def r_lessons(s,u,b,cid):
    need(enrolled(u,int(cid)),403,"not enrolled")
    cols="id,position,title,body"+(",teacher_notes" if u["role"] in TCH else "")  # teachers pass enrolled() only for own courses
    s.out(200,{"lessons":[dict(r) for r in C.execute("SELECT %s FROM lessons WHERE course_id=? ORDER BY position"%cols,(cid,))]})
def r_live_create(s,u,b,cid):
    c=C.execute("SELECT * FROM courses WHERE id=?",(cid,)).fetchone();need(c,404,"no course");need(u["role"] in ADM or c["teacher_id"]==u["id"],403,"not your course")
    C.execute("INSERT INTO live_classes(course_id,starts_at,join_info) VALUES(?,?,?)",(cid,str(b.get("starts_at",""))[:40],str(b.get("join_info",""))[:300]));s.out(200,{"ok":True})
def r_live(s,u,b,cid):
    need(enrolled(u,int(cid)),403,"not enrolled");s.out(200,{"live_classes":[dict(r) for r in C.execute("SELECT starts_at,join_info FROM live_classes WHERE course_id=? ORDER BY starts_at",(cid,))]})
def r_complete(s,u,b,lid):
    l=C.execute("SELECT course_id FROM lessons WHERE id=?",(lid,)).fetchone();need(l,404,"no lesson");need(enrolled(u,l["course_id"]) and u["role"]=="student",403,"not enrolled")
    C.execute("INSERT OR IGNORE INTO completions VALUES(?,?,?)",(u["id"],lid,now()));s.out(200,{"ok":True})
def r_progress(s,u,b):
    out=[]
    for e in C.execute("SELECT c.id,c.code FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.student_id=? AND e.status='active'",(u["id"],)):
        tot=C.execute("SELECT count(*) FROM lessons WHERE course_id=?",(e["id"],)).fetchone()[0];dn=C.execute("SELECT count(*) FROM completions k JOIN lessons l ON l.id=k.lesson_id WHERE k.student_id=? AND l.course_id=?",(u["id"],e["id"])).fetchone()[0]
        sc=[dict(assessment_id=a["assessment_id"],score=a["score"],total=a["total"]) for a in C.execute("SELECT a.assessment_id,a.score,a.total FROM attempts a JOIN assessments x ON x.id=a.assessment_id JOIN assessments y ON y.id=x.id WHERE a.student_id=? AND x.course_id=? AND a.n=x.max_attempts",(u["id"],e["id"]))]
        out.append({"course":e["code"],"lessons_total":tot,"lessons_done":dn,"final_scores":sc})
    s.out(200,{"progress":out})
def r_enroll(s,u,b):
    c=C.execute("SELECT id FROM courses WHERE id=? AND published=1",(b.get("course_id"),)).fetchone();need(c,404,"no course")
    C.execute("INSERT INTO enrollments(student_id,course_id,status,created_at) VALUES(?,?,'pending_payment',?)",(u["id"],c["id"],now()));audit(C,u["id"],"enroll_request",str(c["id"]));s.out(200,{"status":"pending_payment"})
def r_proof(s,u,b,eid):
    e=C.execute("SELECT * FROM enrollments WHERE id=? AND student_id=?",(eid,u["id"])).fetchone();need(e,404,"not found")
    need(e["status"] in("pending_payment","proof_submitted","rejected"),409,"already decided")
    fid=None
    if b.get("file"):fid,_=save_file(b["file"])
    fid=fid or e["proof_file"];need(fid,400,"a proof file is required")
    C.execute("UPDATE enrollments SET status='proof_submitted',proof_note=?,proof_file=? WHERE id=?",(str(b.get("note",""))[:500],fid,eid));audit(C,u["id"],"proof_submitted",str(eid))
    for a in C.execute("SELECT id FROM users WHERE role IN('admin','owner')"):notify(C,a["id"],"Payment proof waiting for review")
    s.out(200,{"status":"proof_submitted"})
def r_my_enr(s,u,b):s.out(200,{"enrollments":[dict(r) for r in C.execute("SELECT e.id,c.code,e.status FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.student_id=?",(u["id"],))]})
def r_admin_enr(s,u,b):s.out(200,{"enrollments":[dict(r) for r in C.execute("SELECT e.id,u.username,c.code,e.status,e.proof_note,e.proof_file IS NOT NULL AS has_file FROM enrollments e JOIN users u ON u.id=e.student_id JOIN courses c ON c.id=e.course_id ORDER BY e.id")]})
def r_decide(s,u,b,eid,act):
    e=C.execute("SELECT * FROM enrollments WHERE id=?",(eid,)).fetchone();need(e,404,"not found")
    need(e["status"]=="proof_submitted" and e["proof_file"],409,"needs a submitted proof file, or already decided")
    st="active" if act=="confirm" else "rejected"
    C.execute("UPDATE enrollments SET status=?,decided_by=?,decided_at=? WHERE id=?",(st,u["id"],now(),eid));audit(C,u["id"],"enroll_"+act,str(eid))
    notify(C,e["student_id"],"Your enrollment was "+("confirmed" if st=="active" else "not approved"));s.out(200,{"status":st})
def r_audit(s,u,b):s.out(200,{"audit":[dict(r) for r in C.execute("SELECT ts,actor_id,action,detail FROM audit_log ORDER BY id DESC LIMIT 200")]})
def r_file(s,u,b,kind,xid):
    if kind=="proof":
        r=C.execute("SELECT proof_file f,student_id sid FROM enrollments WHERE id=?",(xid,)).fetchone()
    else:r=C.execute("SELECT file f,student_id sid FROM submissions WHERE id=?",(xid,)).fetchone()
    need(r and r["f"],404,"no file");ok=r["sid"]==u["id"] or u["role"] in ADM
    if not ok and kind=="submission" and u["role"]=="teacher":ok=C.execute("SELECT 1 FROM submissions s JOIN assignments a ON a.id=s.assignment_id JOIN courses c ON c.id=a.course_id WHERE s.id=? AND c.teacher_id=?",(xid,u["id"])).fetchone() is not None
    need(ok,403,"forbidden")
    if kind=="proof":need(u["role"] in ADM or r["sid"]==u["id"],403,"forbidden")
    raw=open(os.path.join(STORE,r["f"]),"rb").read();s.send_response(200);s.send_header("Content-Type","application/octet-stream");s.send_header("Content-Disposition","attachment");s.send_header("X-Content-Type-Options","nosniff");s.send_header("Content-Length",str(len(raw)));s.end_headers();s.wfile.write(raw)
def r_asg_create(s,u,b,cid):
    c=C.execute("SELECT * FROM courses WHERE id=?",(cid,)).fetchone();need(c,404,"no course");need(u["role"] in ADM or c["teacher_id"]==u["id"],403,"not your course")
    C.execute("INSERT INTO assignments(course_id,title,instructions) VALUES(?,?,?)",(cid,str(b.get("title",""))[:120],str(b.get("instructions",""))[:5000]));s.out(200,{"ok":True})
def r_asgs(s,u,b,cid):
    need(enrolled(u,int(cid)),403,"not enrolled");s.out(200,{"assignments":[dict(r) for r in C.execute("SELECT id,title,instructions FROM assignments WHERE course_id=?",(cid,))]})
def r_submit(s,u,b,aid):
    a=C.execute("SELECT * FROM assignments WHERE id=?",(aid,)).fetchone();need(a,404,"no assignment");need(enrolled(u,a["course_id"]),403,"not enrolled")
    fid=fname=None
    if b.get("file"):fid,fname=save_file(b["file"])
    need(fid or b.get("text"),400,"empty submission")
    C.execute("INSERT INTO submissions(assignment_id,student_id,text,file,file_name,created_at) VALUES(?,?,?,?,?,?)",(aid,u["id"],str(b.get("text",""))[:10000],fid,fname,now()));s.out(200,{"ok":True})
def r_my_sub(s,u,b,aid):
    r=C.execute("SELECT id,text,file_name,created_at,feedback,mark FROM submissions WHERE assignment_id=? AND student_id=?",(aid,u["id"])).fetchone();need(r,404,"none");s.out(200,{"submission":dict(r)})
def r_subs(s,u,b,aid):
    a=C.execute("SELECT c.teacher_id t FROM assignments a JOIN courses c ON c.id=a.course_id WHERE a.id=?",(aid,)).fetchone();need(a,404,"no assignment");need(u["role"] in ADM or a["t"]==u["id"],403,"not your course")
    s.out(200,{"submissions":[dict(r) for r in C.execute("SELECT s.id,u.username,s.text,s.file_name,s.feedback,s.mark FROM submissions s JOIN users u ON u.id=s.student_id WHERE s.assignment_id=?",(aid,))]})
def r_mark(s,u,b,sid):
    r=C.execute("SELECT s.student_id,c.teacher_id t FROM submissions s JOIN assignments a ON a.id=s.assignment_id JOIN courses c ON c.id=a.course_id WHERE s.id=?",(sid,)).fetchone();need(r,404,"none");need(u["role"] in ADM or r["t"]==u["id"],403,"not your course")
    m=b.get("mark");need(m is None or (isinstance(m,int) and not isinstance(m,bool) and 0<=m<=100),400,"mark 0-100")
    C.execute("UPDATE submissions SET feedback=?,mark=?,marked_by=? WHERE id=?",(str(b.get("feedback",""))[:2000],m,u["id"],sid));notify(C,r["student_id"],"Teacher feedback is ready");audit(C,u["id"],"mark",str(sid));s.out(200,{"ok":True})
def r_asm_create(s,u,b,cid):
    c=C.execute("SELECT * FROM courses WHERE id=?",(cid,)).fetchone();need(c,404,"no course");need(u["role"] in ADM or c["teacher_id"]==u["id"],403,"not your course")
    qs=b.get("questions");need(isinstance(qs,list) and 1<=len(qs)<=100,400,"questions")
    C.execute("INSERT INTO assessments(course_id,title,max_attempts) VALUES(?,?,?)",(cid,str(b.get("title",""))[:120],2));aid=C.execute("SELECT last_insert_rowid()").fetchone()[0]
    for i,q in enumerate(qs):
        o=q.get("options");ci=q.get("correct_index");need(isinstance(o,list) and 2<=len(o)<=6 and isinstance(ci,int) and 0<=ci<len(o),400,"bad question")
        C.execute("INSERT INTO questions(assessment_id,position,prompt,options_json) VALUES(?,?,?,?)",(aid,i,str(q.get("prompt",""))[:500],json.dumps([str(x)[:200] for x in o],ensure_ascii=False)));qid=C.execute("SELECT last_insert_rowid()").fetchone()[0]
        C.execute("INSERT INTO assessment_keys VALUES(?,?,?)",(qid,ci,str(q.get("rationale",""))[:1000]))
    audit(C,u["id"],"assessment_create",str(aid));s.out(200,{"id":aid})
def r_asm(s,u,b,aid):
    a=C.execute("SELECT * FROM assessments WHERE id=?",(aid,)).fetchone();need(a,404,"none");need(enrolled(u,a["course_id"]),403,"not enrolled")
    s.out(200,{"id":a["id"],"title":a["title"],"questions":[{"id":q["id"],"prompt":q["prompt"],"options":json.loads(q["options_json"])} for q in C.execute("SELECT * FROM questions WHERE assessment_id=? ORDER BY position",(aid,))]})
def r_asm_key(s,u,b,aid):
    a=C.execute("SELECT c.teacher_id t FROM assessments x JOIN courses c ON c.id=x.course_id WHERE x.id=?",(aid,)).fetchone();need(a,404,"none");need(u["role"] in ADM or a["t"]==u["id"],403,"not your course")
    s.out(200,{"keys":[dict(r) for r in C.execute("SELECT q.id,k.correct_index,k.rationale FROM questions q JOIN assessment_keys k ON k.question_id=q.id WHERE q.assessment_id=?",(aid,))]})
def r_asm_submit(s,u,b,aid):
    a=C.execute("SELECT * FROM assessments WHERE id=?",(aid,)).fetchone();need(a,404,"none");need(u["role"]=="student" and enrolled(u,a["course_id"]),403,"not enrolled")
    used=C.execute("SELECT count(*) FROM attempts WHERE assessment_id=? AND student_id=?",(aid,u["id"])).fetchone()[0]
    if used>=a["max_attempts"]:return s.out(409,{"error":"attempts finished","attempts_used":used,"attempts_left":0,"done":True})
    qs=list(C.execute("SELECT q.id,k.correct_index FROM questions q JOIN assessment_keys k ON k.question_id=q.id WHERE q.assessment_id=? ORDER BY q.position",(aid,)))
    ans=b.get("answers");need(isinstance(ans,dict) and all(str(q["id"]) in ans for q in qs),400,"answer every question")
    sc=0
    for q in qs:
        v=ans[str(q["id"])];need(isinstance(v,int) and not isinstance(v,bool),400,"bad answer");sc+=(v==q["correct_index"])
    used+=1;C.execute("INSERT INTO attempts VALUES(?,?,?,?,?,?)",(aid,u["id"],used,sc,len(qs),now()))
    if used>=a["max_attempts"]:s.out(200,{"score":sc,"total":len(qs),"attempts_used":used,"attempts_left":0,"done":True})
    else:s.out(200,{"score":None,"total":len(qs),"attempts_used":used,"attempts_left":a["max_attempts"]-used,"done":False})
def r_notes(s,u,b):s.out(200,{"notifications":[dict(r) for r in C.execute("SELECT id,text,read,created_at FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 50",(u["id"],))]})
def r_note_read(s,u,b,nid):C.execute("UPDATE notifications SET read=1 WHERE id=? AND user_id=?",(nid,u["id"]));s.out(200,{"ok":True})
def r_teacher_students(s,u,b):
    q="SELECT DISTINCT u.username,u.display_name,c.code FROM enrollments e JOIN users u ON u.id=e.student_id JOIN courses c ON c.id=e.course_id WHERE e.status='active'"+("" if u["role"] in ADM else " AND c.teacher_id=%d"%u["id"])
    s.out(200,{"students":[dict(r) for r in C.execute(q)]})
def setpw(uid,pw):
    need(len(pw)>=10,400,"password min 10 chars");sl=secrets.token_bytes(16)
    C.execute("UPDATE users SET pw_salt=?,pw_hash=?,pw_iter=? WHERE id=?",(sl,hpw(pw,sl),ITER,uid));C.execute("DELETE FROM sessions WHERE user_id=?",(uid,))
def r_reset_issue(s,u,b,uid):
    t=C.execute("SELECT * FROM users WHERE id=?",(uid,)).fetchone();need(t,404,"no user")
    need(t["role"] in ("student","teacher") or u["role"]=="owner",403,"only owner resets staff accounts")
    code=secrets.token_urlsafe(9);C.execute("DELETE FROM reset_codes WHERE user_id=?",(uid,))
    C.execute("INSERT INTO reset_codes(user_id,code_hash,expires_at,issued_by) VALUES(?,?,?,?)",(uid,hashlib.sha256(code.encode()).hexdigest(),time.time()+1800,u["id"]));audit(C,u["id"],"reset_code_issued",str(uid))
    s.out(200,{"code":code,"expires_in_minutes":30,"note":"give this code to the user by a channel you trust; it is shown once"})
def r_reset_use(s,u,b):
    un=str(b.get("username",""));C.execute("DELETE FROM login_attempts WHERE ts<?",(time.time()-600,))
    need(C.execute("SELECT count(*) FROM login_attempts WHERE username=?",(un,)).fetchone()[0]<5,429,"too many attempts, wait 10 minutes")
    r=C.execute("SELECT u.id uid,c.id cid FROM users u JOIN reset_codes c ON c.user_id=u.id WHERE u.username=? AND u.active=1 AND c.used=0 AND c.expires_at>? AND c.code_hash=?",(un,time.time(),hashlib.sha256(str(b.get("code","")).encode()).hexdigest())).fetchone()
    if not r:
        C.execute("INSERT INTO login_attempts VALUES(?,?,?)",(un,s.client_address[0],time.time()));audit(C,None,"reset_fail",un[:40]);raise Err(400,"invalid or expired code")
    setpw(r["uid"],str(b.get("new_password","")));C.execute("UPDATE reset_codes SET used=1 WHERE id=?",(r["cid"],));audit(C,r["uid"],"password_reset","");s.out(200,{"ok":True})
def r_change_pw(s,u,b):
    need(hmac.compare_digest(hpw(str(b.get("old_password","")),u["pw_salt"],u["pw_iter"]),u["pw_hash"]),403,"wrong current password")
    setpw(u["id"],str(b.get("new_password","")));audit(C,u["id"],"password_change","");s.out(200,{"ok":True,"note":"all sessions ended, log in again"})
def r_active(s,u,b,uid):
    t=C.execute("SELECT role FROM users WHERE id=?",(uid,)).fetchone();need(t,404,"no user");need(int(uid)!=u["id"],400,"not yourself")
    need(t["role"] in ("student","teacher") or u["role"]=="owner",403,"only owner changes staff accounts")
    a=1 if b.get("active") else 0;C.execute("UPDATE users SET active=? WHERE id=?",(a,uid))
    if not a:C.execute("DELETE FROM sessions WHERE user_id=?",(uid,))
    audit(C,u["id"],"user_active_%d"%a,str(uid));s.out(200,{"ok":True})
def r_my_courses(s,u,b):s.out(200,{"courses":[dict(r) for r in C.execute("SELECT id,code,title,published FROM courses WHERE teacher_id=? ORDER BY code",(u["id"],))]})
def r_cand_list(s,u,b):s.out(200,{"candidates":[dict(r) for r in C.execute("SELECT id,batch,title,status,source_name,source_sha256,imported_at FROM candidate_units ORDER BY id")]})
def r_cand(s,u,b,cid):
    r=C.execute("SELECT id,batch,title,status,student_md,video_md,meta_md FROM candidate_units WHERE id=?",(cid,)).fetchone();need(r,404,"none");s.out(200,dict(r))
def r_cand_private(s,u,b,cid):
    r=C.execute("SELECT private_md FROM candidate_private WHERE unit_id=?",(cid,)).fetchone();need(r,404,"none");audit(C,u["id"],"candidate_private_read",str(cid));s.out(200,{"private_md":r["private_md"]})
MEDIA={"mp3":"audio/mpeg","m4a":"audio/mp4","webm":"video/webm","mp4":"video/mp4"}
def own_course(u,cid):
    if u["role"] in ADM:return True
    return u["role"]=="teacher" and C.execute("SELECT 1 FROM courses WHERE id=? AND teacher_id=?",(cid,u["id"])).fetchone() is not None
def grp_teacher(u,g):return u["role"] in ADM or (u["role"]=="teacher" and g["teacher_id"]==u["id"])
def grp_access(u,g):
    if grp_teacher(u,g):return True
    return u["role"]=="student" and C.execute("SELECT 1 FROM group_members WHERE group_id=? AND student_id=?",(g["id"],u["id"])).fetchone() is not None and C.execute("SELECT 1 FROM enrollments WHERE student_id=? AND course_id=? AND status='active'",(u["id"],g["course_id"])).fetchone() is not None
def staff_sees_student(u,sid):
    if u["role"] in ADM:return True
    return u["role"]=="teacher" and C.execute("SELECT 1 FROM group_members m JOIN groups g ON g.id=m.group_id WHERE m.student_id=? AND g.teacher_id=? UNION SELECT 1 FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.student_id=? AND c.teacher_id=? AND e.status='active'",(sid,u["id"],sid,u["id"])).fetchone() is not None
def r_media(s,u,b,kind,xid):
    if kind=="speaking":
        r=C.execute("SELECT x.file f,x.file_name n,x.student_id sid,t.course_id cid FROM speaking_submissions x JOIN speaking_tasks t ON t.id=x.task_id WHERE x.id=?",(xid,)).fetchone();need(r,404,"none")
        need(r["sid"]==u["id"] or own_course(u,r["cid"]) or staff_sees_student(u,r["sid"]) and u["role"]!="student",403,"forbidden")
    else:
        r=C.execute("SELECT f.file f,f.file_name n,f.deleted d,g.id id,g.teacher_id teacher_id,g.course_id course_id FROM class_recordings f JOIN groups g ON g.id=f.group_id WHERE f.id=?",(xid,)).fetchone();need(r and r["f"] and not r["d"],404,"none");need(grp_access(u,r),403,"forbidden")
        rec=C.execute("SELECT retain_until,consent_recorded FROM class_recordings WHERE id=?",(xid,)).fetchone();need(rec["consent_recorded"] and rec["retain_until"]>=now()[:10],404,"expired or no consent recorded")
    ext=r["n"].rsplit(".",1)[-1].lower();need(ext in MEDIA,404,"not playable")
    audit(C,u["id"],"media_play_"+kind,str(xid));raw=open(os.path.join(STORE,r["f"]),"rb").read()
    s.send_response(200)
    for k,v in (("Content-Type",MEDIA[ext]),("Content-Length",str(len(raw))),("X-Content-Type-Options","nosniff"),("Cache-Control","private, no-store"),("Content-Security-Policy","sandbox"),("Content-Disposition","inline")):s.send_header(k,v)
    s.end_headers();s.wfile.write(raw)
def r_group_create(s,u,b):
    c=C.execute("SELECT id FROM courses WHERE id=?",(b.get("course_id"),)).fetchone();need(c,404,"no course")
    C.execute("INSERT INTO groups(code,name,course_id,teacher_id,created_at) VALUES(?,?,?,?,?)",(str(b.get("code",""))[:30],str(b.get("name",""))[:100],c["id"],b.get("teacher_id"),now()));audit(C,u["id"],"group_create",str(b.get("code")));s.out(200,{"ok":True})
def r_group_member(s,u,b,gid):
    need(C.execute("SELECT 1 FROM groups WHERE id=?",(gid,)).fetchone(),404,"no group");st=C.execute("SELECT id FROM users WHERE id=? AND role='student'",(b.get("student_id"),)).fetchone();need(st,404,"no student")
    C.execute("INSERT OR IGNORE INTO group_members VALUES(?,?)",(gid,st["id"]));audit(C,u["id"],"group_member_add","%s:%s"%(gid,st["id"]));s.out(200,{"ok":True})
def r_groups(s,u,b):
    if u["role"] in ADM:q,a="SELECT * FROM groups ORDER BY code",()
    elif u["role"]=="teacher":q,a="SELECT * FROM groups WHERE teacher_id=? ORDER BY code",(u["id"],)
    else:q,a="SELECT g.* FROM groups g JOIN group_members m ON m.group_id=g.id WHERE m.student_id=? ORDER BY g.code",(u["id"],)
    s.out(200,{"groups":[{"id":g["id"],"code":g["code"],"name":g["name"],"course_id":g["course_id"]} for g in C.execute(q,a)]})
def r_workspace(s,u,b,gid):
    g=C.execute("SELECT * FROM groups WHERE id=?",(gid,)).fetchone();need(g,404,"no group");need(grp_access(u,g),403,"forbidden");cid=g["course_id"]
    rec=[dict(r) for r in C.execute("SELECT id,session_code,title,recorded_on FROM class_recordings WHERE group_id=? AND deleted=0 AND consent_recorded=1 AND retain_until>=? ORDER BY recorded_on",(gid,now()[:10]))]
    s.out(200,{"group":{"id":g["id"],"code":g["code"],"name":g["name"]},
     "members":([dict(r) for r in C.execute("SELECT us.id,us.display_name,us.username FROM group_members gm JOIN users us ON us.id=gm.student_id WHERE gm.group_id=? ORDER BY us.display_name",(gid,))] if grp_teacher(u,g) else []),
     "live_classes":[dict(r) for r in C.execute("SELECT starts_at,join_info FROM live_classes WHERE course_id=? ORDER BY starts_at",(cid,))],"recordings":rec,
     "announcements":[dict(r) for r in C.execute("SELECT text,created_at FROM announcements WHERE group_id=? ORDER BY id DESC LIMIT 30",(gid,))],
     "assignments":[dict(r) for r in C.execute("SELECT id,title,instructions FROM assignments WHERE course_id=?",(cid,))],
     "speaking_tasks":[dict(r) for r in C.execute("SELECT id,session_code,level,title,instructions FROM speaking_tasks WHERE course_id=?",(cid,))]})
def r_announce(s,u,b,gid):
    g=C.execute("SELECT * FROM groups WHERE id=?",(gid,)).fetchone();need(g,404,"no group");need(grp_teacher(u,g),403,"not your group");need(str(b.get("text","")).strip(),400,"empty")
    C.execute("INSERT INTO announcements(group_id,author_id,text,created_at) VALUES(?,?,?,?)",(gid,u["id"],str(b["text"])[:2000],now()));s.out(200,{"ok":True})
def r_rec_upload(s,u,b,gid):
    g=C.execute("SELECT * FROM groups WHERE id=?",(gid,)).fetchone();need(g,404,"no group");need(grp_teacher(u,g),403,"not your group")
    need(b.get("consent_recorded") is True,400,"consent must be recorded before a class recording is stored");ru=str(b.get("retain_until",""));need(re.fullmatch(r"\d{4}-\d\d-\d\d",ru),400,"retain_until YYYY-MM-DD required")
    fid,fn=save_file(b.get("file"));need(fn.rsplit(".",1)[-1].lower() in MEDIA,400,"audio/video only")
    C.execute("INSERT INTO class_recordings(group_id,session_code,title,recorded_on,file,file_name,consent_recorded,retain_until,uploaded_by,created_at) VALUES(?,?,?,?,?,?,1,?,?,?)",(gid,str(b.get("session_code",""))[:30],str(b.get("title",""))[:120],str(b.get("recorded_on",now()[:10]))[:10],fid,fn,ru,u["id"],now()));audit(C,u["id"],"recording_upload",str(gid));s.out(200,{"ok":True})
def r_rec_delete(s,u,b,rid):
    r=C.execute("SELECT r.*,g.teacher_id t FROM class_recordings r JOIN groups g ON g.id=r.group_id WHERE r.id=?",(rid,)).fetchone();need(r,404,"none");need(u["role"] in ADM or r["t"]==u["id"],403,"not your group")
    if r["file"]:
        try:os.remove(os.path.join(STORE,r["file"]))
        except OSError:pass
    C.execute("UPDATE class_recordings SET deleted=1,file=NULL WHERE id=?",(rid,));audit(C,u["id"],"recording_delete",str(rid));s.out(200,{"ok":True})
def r_retention_sweep(s,u,b):
    n=0
    for r in list(C.execute("SELECT id,file FROM class_recordings WHERE deleted=0 AND retain_until<?",(now()[:10],))):
        try:os.remove(os.path.join(STORE,r["file"]))
        except (OSError,TypeError):pass
        C.execute("UPDATE class_recordings SET deleted=1,file=NULL WHERE id=?",(r["id"],));n+=1
    audit(C,u["id"],"retention_sweep",str(n));s.out(200,{"deleted":n})
def r_spk_create(s,u,b,cid):
    need(C.execute("SELECT 1 FROM courses WHERE id=?",(cid,)).fetchone(),404,"no course");need(own_course(u,int(cid)),403,"not your course")
    C.execute("INSERT INTO speaking_tasks(course_id,session_code,level,title,instructions,max_attempts,created_by,created_at) VALUES(?,?,?,?,?,?,?,?)",(cid,str(b.get("session_code",""))[:30],str(b.get("level",""))[:10],str(b.get("title",""))[:120],str(b.get("instructions",""))[:3000],3,u["id"],now()));s.out(200,{"ok":True})
def r_spk_submit(s,u,b,tid):
    t=C.execute("SELECT * FROM speaking_tasks WHERE id=?",(tid,)).fetchone();need(t,404,"none");need(enrolled(u,t["course_id"]),403,"not enrolled")
    fid,fn=save_file(b.get("file"));need(fn.rsplit(".",1)[-1].lower() in MEDIA,400,"audio/video only")
    n=C.execute("SELECT count(*) FROM speaking_submissions WHERE task_id=? AND student_id=?",(tid,u["id"])).fetchone()[0];need(n<t["max_attempts"],409,"attempts finished")
    g=C.execute("SELECT g.id FROM groups g JOIN group_members m ON m.group_id=g.id WHERE m.student_id=? AND g.course_id=?",(u["id"],t["course_id"])).fetchone()
    C.execute("INSERT INTO speaking_submissions(task_id,student_id,group_id,session_code,level,attempt,file,file_name,created_at) VALUES(?,?,?,?,?,?,?,?,?)",(tid,u["id"],g["id"] if g else None,t["session_code"],t["level"],n+1,fid,fn,now()));s.out(200,{"attempt":n+1,"attempts_left":t["max_attempts"]-n-1})
def r_spk_list(s,u,b,tid):
    t=C.execute("SELECT course_id FROM speaking_tasks WHERE id=?",(tid,)).fetchone();need(t,404,"none");need(own_course(u,t["course_id"]),403,"not your course")
    s.out(200,{"submissions":[dict(r) for r in C.execute("SELECT x.id,x.attempt,x.session_code,x.level,x.created_at,u.username,u.student_code FROM speaking_submissions x JOIN users u ON u.id=x.student_id WHERE x.task_id=? ORDER BY x.id",(tid,))]})
def r_fb_save(s,u,b,sid):
    x=C.execute("SELECT x.*,t.course_id cid FROM speaking_submissions x JOIN speaking_tasks t ON t.id=x.task_id WHERE x.id=?",(sid,)).fetchone();need(x,404,"none");need(own_course(u,x["cid"]),403,"not your course")
    sc=b.get("score");need(sc is None or (isinstance(sc,int) and not isinstance(sc,bool) and 0<=sc<=100),400,"score 0-100")
    cr=b.get("criteria") or {};need(isinstance(cr,dict) and all(isinstance(k,str) and isinstance(v,int) and not isinstance(v,bool) and 0<=v<=100 for k,v in cr.items()),400,"criteria must be name:0-100")
    tags=",".join(t.strip()[:40] for t in str(b.get("error_tags","")).split(",") if t.strip())[:300]
    C.execute("INSERT INTO feedback(submission_id,student_id,author_id,source,status,score,criteria_json,comments,explanation_es,note_ar,practice,error_tags,created_at) VALUES(?,?,?,'teacher','draft',?,?,?,?,?,?,?,?)",(sid,x["student_id"],u["id"],sc,json.dumps(cr),str(b.get("comments",""))[:3000],str(b.get("explanation_es",""))[:3000],str(b.get("note_ar",""))[:3000],str(b.get("practice",""))[:2000],tags,now()))
    fid=C.execute("SELECT last_insert_rowid()").fetchone()[0];audit(C,u["id"],"feedback_draft",str(fid));s.out(200,{"id":fid,"status":"draft"})
def r_fb_decide(s,u,b,fid,act):
    f=C.execute("SELECT f.*,t.course_id cid FROM feedback f JOIN speaking_submissions x ON x.id=f.submission_id JOIN speaking_tasks t ON t.id=x.task_id WHERE f.id=?",(fid,)).fetchone();need(f,404,"none");need(own_course(u,f["cid"]),403,"not your course")
    need(f["status"]=="draft",409,"already decided")
    if act=="approve":
        need(f["source"]=="teacher" or u["role"] in TCH,403,"teacher approval required");need(f["score"] is not None,409,"a score is required before approval")
        C.execute("UPDATE feedback SET status='approved',approved_by=?,approved_at=? WHERE id=?",(u["id"],now(),fid));notify(C,f["student_id"],"Feedback on your speaking task is ready")
    else:C.execute("UPDATE feedback SET status='rejected' WHERE id=?",(fid,))
    audit(C,u["id"],"feedback_"+act,str(fid));s.out(200,{"status":"approved" if act=="approve" else "rejected"})
def r_fb_staff(s,u,b,sid):
    x=C.execute("SELECT x.student_id,t.course_id cid FROM speaking_submissions x JOIN speaking_tasks t ON t.id=x.task_id WHERE x.id=?",(sid,)).fetchone();need(x,404,"none");need(own_course(u,x["cid"]),403,"not your course")
    s.out(200,{"feedback":[dict(r) for r in C.execute("SELECT id,source,status,score,criteria_json,comments,explanation_es,note_ar,practice,error_tags,created_at,approved_at FROM feedback WHERE submission_id=? ORDER BY id",(sid,))]})
def own_profile(uid):
    st=C.execute("SELECT username,display_name,student_code FROM users WHERE id=?",(uid,)).fetchone()
    return {"student":dict(st),
     "enrollments":[dict(r) for r in C.execute("SELECT c.code course,e.status FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.student_id=?",(uid,))],
     "groups":[dict(r) for r in C.execute("SELECT g.code,g.name FROM groups g JOIN group_members m ON m.group_id=g.id WHERE m.student_id=?",(uid,))],
     "session_history":[dict(r) for r in C.execute("SELECT l.session_code,l.title,k.ts completed_at FROM completions k JOIN lessons l ON l.id=k.lesson_id WHERE k.student_id=? ORDER BY k.ts",(uid,))],
     "final_scores":[dict(r) for r in C.execute("SELECT x.title,a.score,a.total,a.ts FROM attempts a JOIN assessments x ON x.id=a.assessment_id WHERE a.student_id=? AND a.n=x.max_attempts",(uid,))],
     "writing_and_files":[dict(r) for r in C.execute("SELECT a.title,s.created_at,s.feedback,s.mark FROM submissions s JOIN assignments a ON a.id=s.assignment_id WHERE s.student_id=?",(uid,))],
     "speaking":[{"id":r["id"],"task":r["title"],"session_code":r["session_code"],"level":r["level"],"attempt":r["attempt"],"submitted_at":r["created_at"],
        "released_feedback":[dict(f) for f in C.execute("SELECT score,criteria_json,comments,explanation_es,note_ar,practice,approved_at FROM feedback WHERE submission_id=? AND status='approved' ORDER BY id DESC LIMIT 1",(r["id"],))]} for r in C.execute("SELECT x.*,t.title FROM speaking_submissions x JOIN speaking_tasks t ON t.id=x.task_id WHERE x.student_id=? ORDER BY x.id",(uid,))]}
def r_my_profile(s,u,b):s.out(200,own_profile(u["id"]))
def r_students(s,u,b):
    q=str(s.path.split("q=",1)[1]) if "q=" in s.path else "";import urllib.parse;q=urllib.parse.unquote_plus(q).strip()[:50]
    rows=C.execute("SELECT id,username,display_name,student_code FROM users WHERE role='student' AND (?='' OR username LIKE ? OR display_name LIKE ? OR student_code LIKE ?) ORDER BY id LIMIT 200",(q,"%"+q+"%","%"+q+"%","%"+q+"%")).fetchall()
    out=[dict(r) for r in rows if staff_sees_student(u,r["id"])];audit(C,u["id"],"student_directory_search",q[:40]);s.out(200,{"students":out})
def r_staff_profile(s,u,b,sid):
    t=C.execute("SELECT id FROM users WHERE id=? AND role='student'",(sid,)).fetchone();need(t,404,"none");need(staff_sees_student(u,t["id"]),403,"not your student")
    p=own_profile(t["id"]);p["speaking_all_feedback"]=[dict(r) for r in C.execute("SELECT f.id,f.submission_id,f.source,f.status,f.score,f.error_tags,f.created_at FROM feedback f WHERE f.student_id=? ORDER BY f.id",(t["id"],))]
    p["submission_files"]=[dict(r) for r in C.execute("SELECT s.id,a.title,s.file_name FROM submissions s JOIN assignments a ON a.id=s.assignment_id WHERE s.student_id=?",(t["id"],))]
    audit(C,u["id"],"student_profile_read",str(sid));s.out(200,p)
def r_group_report(s,u,b,gid):
    g=C.execute("SELECT * FROM groups WHERE id=?",(gid,)).fetchone();need(g,404,"none");need(grp_teacher(u,g),403,"not your group")
    n=C.execute("SELECT count(*) FROM group_members WHERE group_id=?",(gid,)).fetchone()[0]
    tags={}
    for r in C.execute("SELECT f.error_tags,f.student_id FROM feedback f JOIN speaking_submissions x ON x.id=f.submission_id WHERE x.group_id=? AND f.status IN('draft','approved') AND f.error_tags<>''",(gid,)):
        for t in r["error_tags"].split(","):tags.setdefault(t,set()).add(r["student_id"])
    common=sorted(({"tag":t,"students":len(v)} for t,v in tags.items() if len(v)>=2),key=lambda z:-z["students"])
    sub=C.execute("SELECT count(DISTINCT student_id) FROM speaking_submissions WHERE group_id=?",(gid,)).fetchone()[0]
    s.out(200,{"group":g["code"],"members":n,"students_with_speaking_submission":sub,"common_error_tags":common,"note":"Counts come from teacher-entered error tags only (no automated analysis). Tags seen for fewer than 2 students are hidden so no single student's mistakes are exposed in the group view.","individual_attention":[dict(r) for r in C.execute("SELECT u.student_code,u.display_name FROM group_members m JOIN users u ON u.id=m.student_id WHERE m.group_id=? AND m.student_id NOT IN(SELECT student_id FROM speaking_submissions WHERE group_id=?)",(gid,gid))] if u["role"]!="student" else []})
TARGET_EXPR=500
def r_expr_register(s,u,b):
    r={x["status"]:x["n"] for x in C.execute("SELECT status,count(*) n FROM expressions GROUP BY status")};tot=sum(r.values())
    lv={x["level"]:x["n"] for x in C.execute("SELECT level,count(*) n FROM expressions GROUP BY level")}
    s.out(200,{"target":TARGET_EXPR,"authored":tot,"draft":r.get("DRAFT",0),"internal_reviewed":r.get("INTERNAL_REVIEWED",0),"native_reviewed":r.get("NATIVE_REVIEWED",0),"remaining":TARGET_EXPR-tot,"incomplete_entries":C.execute("SELECT count(*) FROM expressions WHERE extra_json LIKE '%incomplete_fields%'").fetchone()[0],"by_level":lv,"note":"'authored' counts imported DRAFT entries; reviewed counts change only by staff review actions, never by import"})
def r_expr_list(s,u,b):s.out(200,{"expressions":[dict(r) for r in C.execute("SELECT expr_id,level,function,spanish,ar_meaning,example_es,example_ar,context,pronunciation,variety_note,extra_json,status FROM expressions ORDER BY expr_id")]})

LEARNER_EXTRA=("arabic_explanation","spanish_explanation","dialogue","context_question","speaking_task","writing_task","task_label","audio_status")
LEARNER_BASE=("expr_id","level","function","spanish","ar_meaning","example_es","example_ar","context","pronunciation","variety_note")
def learner_view(r):
    """Allowlist only. Keys, rationales, teacher fields are never read here. MCQ is rebuilt as question+options only."""
    x=json.loads(r["extra_json"] or "{}");o={k:r[k] for k in LEARNER_BASE}
    for k in LEARNER_EXTRA:
        if k in x:o[k]=x[k]
    m=x.get("mcq")
    if isinstance(m,dict):o["mcq"]={"question":str(m.get("question","")),"options":{str(k):str(v) for k,v in (m.get("options") or {}).items()}}
    return o
def r_expr_lpreview(s,u,b):s.out(200,{"preview_only":True,"note":"Staff preview of the learner view. Not published to students.","expressions":[learner_view(r) for r in C.execute("SELECT * FROM expressions ORDER BY expr_id")]})
def r_expr_private(s,u,b,eid):
    r=C.execute("SELECT teacher_json FROM expression_private WHERE expr_id=?",(eid,)).fetchone();need(r,404,"none");audit(C,u["id"],"expression_private_read",eid);s.out(200,json.loads(r["teacher_json"]))
def r_att_mark(s,u,b,gid):
    g=C.execute("SELECT * FROM groups WHERE id=?",(gid,)).fetchone();need(g,404,"no group");need(grp_teacher(u,g),403,"forbidden")
    d=b.get("session_date");need(isinstance(d,str) and re.fullmatch(r"\d{4}-\d\d-\d\d",d),400,"session_date YYYY-MM-DD");import datetime as _dt
    try:_dt.date.fromisoformat(d)
    except ValueError:raise Err(400,"bad date")
    rows=b.get("marks");need(isinstance(rows,list) and 0<len(rows)<=50,400,"marks list required")
    for m in rows:
        need(isinstance(m,dict) and m.get("status") in ("present","late","absent","excused"),400,"bad status");sid=m.get("student_id")
        need(isinstance(sid,int) and C.execute("SELECT 1 FROM group_members WHERE group_id=? AND student_id=?",(gid,sid)).fetchone(),400,"student not in group")
        C.execute("INSERT INTO attendance(group_id,student_id,session_date,status,marked_by,ts) VALUES(?,?,?,?,?,?) ON CONFLICT(group_id,student_id,session_date) DO UPDATE SET status=excluded.status,marked_by=excluded.marked_by,ts=excluded.ts",(gid,sid,d,m["status"],u["id"],now()))
    audit(C,u["id"],"attendance_mark","%s:%s:%d"%(gid,d,len(rows)));s.out(200,{"ok":True,"count":len(rows)})
def r_att_get(s,u,b,gid):
    g=C.execute("SELECT * FROM groups WHERE id=?",(gid,)).fetchone();need(g,404,"no group");need(grp_access(u,g),403,"forbidden")
    q="SELECT a.session_date,a.status,a.student_id,us.display_name FROM attendance a JOIN users us ON us.id=a.student_id WHERE a.group_id=?"+("" if u["role"]!="student" else " AND a.student_id=%d"%u["id"])+" ORDER BY a.session_date DESC,us.display_name LIMIT 500"
    s.out(200,{"attendance":[dict(r) for r in C.execute(q,(gid,))]})
def r_overview(s,u,b):
    one=lambda q,a=():C.execute(q,a).fetchone()[0]
    s.out(200,{"read_only":True,"users":{r["role"]:r["n"] for r in C.execute("SELECT role,count(*) n FROM users WHERE active=1 GROUP BY role")},
     "courses":one("SELECT count(*) FROM courses"),"groups":one("SELECT count(*) FROM groups"),
     "enrollments":{r["status"]:r["n"] for r in C.execute("SELECT status,count(*) n FROM enrollments GROUP BY status")},
     "attendance":{r["status"]:r["n"] for r in C.execute("SELECT status,count(*) n FROM attendance GROUP BY status")},
     "lessons_completed":one("SELECT count(*) FROM lesson_progress") if C.execute("SELECT 1 FROM sqlite_master WHERE name='lesson_progress'").fetchone() else None,
     "note":"Counts only. No payment amounts are stored in the platform."})
# ---- Student dashboard + group calendar (local build). Student routes use an allowlist of fields. No teacher notes, keys or other students' data. ----
SESSION_TZ="Africa/Cairo";SESSIONS_PER_LEVEL=12   # 12 comes from the owner wireframe "Completed sessions 0 / 12"
def local_now():
    try:
        from zoneinfo import ZoneInfo;return datetime.datetime.now(ZoneInfo(SESSION_TZ)).replace(tzinfo=None)
    except Exception:return datetime.datetime.utcnow()+datetime.timedelta(hours=2)
def qs(s):
    import urllib.parse;return {k:v[0] for k,v in urllib.parse.parse_qs(urllib.parse.urlparse(s.path).query).items()}
def my_groups(uid):
    return C.execute("SELECT g.id,g.code,g.name,g.course_id,c.code AS level FROM group_members m JOIN groups g ON g.id=m.group_id JOIN courses c ON c.id=g.course_id JOIN enrollments e ON e.course_id=g.course_id AND e.student_id=m.student_id AND e.status='active' WHERE m.student_id=? ORDER BY g.code",(uid,)).fetchall()
def sess_out(r,full=True):
    d={"id":r["id"],"starts_at":r["starts_at"],"duration_min":r["duration_min"],"session_code":r["session_code"],"title":r["title"],"group_id":r["group_id"]}
    d["join_info"]=r["join_info"]
    return d
def r_stu_dash(s,u,b):
    gs=my_groups(u["id"]);gids=[g["id"] for g in gs];ph=",".join("?"*len(gids)) or "NULL"
    done=C.execute("SELECT count(*) FROM attendance WHERE student_id=? AND status IN('present','late') AND group_id IN (%s)"%ph,[u["id"]]+gids).fetchone()[0] if gids else 0
    ns=None
    if gids:
        r=C.execute("SELECT * FROM group_sessions WHERE group_id IN (%s) AND starts_at>=? ORDER BY starts_at LIMIT 1"%ph,gids+[local_now().strftime("%Y-%m-%d %H:%M")]).fetchone()
        if r:ns=sess_out(r);ns["group_code"]=[g["code"] for g in gs if g["id"]==r["group_id"]][0]
    tasks=[]
    cids=[g["course_id"] for g in gs]
    for cid in cids:
        for a in C.execute("SELECT a.id,a.title,(SELECT 1 FROM submissions x WHERE x.assignment_id=a.id AND x.student_id=?) AS d FROM assignments a WHERE a.course_id=?",(u["id"],cid)):tasks.append({"kind":"assignment","title":a["title"],"done":bool(a["d"])})
        for t in C.execute("SELECT t.id,t.title,(SELECT 1 FROM speaking_submissions x WHERE x.task_id=t.id AND x.student_id=?) AS d FROM speaking_tasks t WHERE t.course_id=?",(u["id"],cid)):tasks.append({"kind":"speaking","title":t["title"],"done":bool(t["d"])})
    fb=C.execute("SELECT count(*) FROM feedback WHERE student_id=? AND status='approved'",(u["id"],)).fetchone()[0]
    s.out(200,{"name":u["display_name"],"level":gs[0]["level"] if gs else None,"completed":done,"total":SESSIONS_PER_LEVEL,"groups":[{"id":g["id"],"code":g["code"],"name":g["name"]} for g in gs],"next_session":ns,"tasks":tasks,"feedback_released":fb,"timezone":SESSION_TZ})
def month_range(m):
    need(m and re.fullmatch(r"\d{4}-(0[1-9]|1[0-2])",m),400,"month YYYY-MM");y,mo=int(m[:4]),int(m[5:]);n=datetime.date(y+(mo==12),mo%12+1,1)
    return "%s-01 00:00"%m,n.strftime("%Y-%m-01 00:00")
def r_stu_cal(s,u,b):
    q=qs(s);m=q.get("month") or local_now().strftime("%Y-%m");a,z=month_range(m);gs=my_groups(u["id"]);ids=[g["id"] for g in gs]
    gid=q.get("group_id")
    if gid:
        need(gid.isdigit() and int(gid) in ids,403,"not your group");ids=[int(gid)]
    rows=C.execute("SELECT * FROM group_sessions WHERE group_id IN (%s) AND starts_at>=? AND starts_at<? ORDER BY starts_at"%(",".join("?"*len(ids)) or "NULL"),ids+[a,z]).fetchall() if ids else []
    s.out(200,{"month":m,"groups":[{"id":g["id"],"code":g["code"],"name":g["name"]} for g in gs],"sessions":[sess_out(r) for r in rows],"timezone":SESSION_TZ})
def r_tch_cal(s,u,b):
    q=qs(s);m=q.get("month") or local_now().strftime("%Y-%m");a,z=month_range(m)
    gs=C.execute("SELECT * FROM groups ORDER BY code").fetchall() if u["role"] in ADM else C.execute("SELECT * FROM groups WHERE teacher_id=? ORDER BY code",(u["id"],)).fetchall()
    ids=[g["id"] for g in gs];gid=q.get("group_id")
    if gid:need(gid.isdigit() and int(gid) in ids,403,"not your group");ids=[int(gid)]
    rows=C.execute("SELECT * FROM group_sessions WHERE group_id IN (%s) AND starts_at>=? AND starts_at<? ORDER BY starts_at"%(",".join("?"*len(ids)) or "NULL"),ids+[a,z]).fetchall() if ids else []
    members={g["id"]:C.execute("SELECT count(*) FROM group_members WHERE group_id=?",(g["id"],)).fetchone()[0] for g in gs}
    s.out(200,{"month":m,"groups":[{"id":g["id"],"code":g["code"],"name":g["name"],"students":members[g["id"]]} for g in gs],"sessions":[sess_out(r) for r in rows],"timezone":SESSION_TZ})
def r_tch_sess_add(s,u,b,gid):
    g=C.execute("SELECT * FROM groups WHERE id=?",(gid,)).fetchone();need(g,404,"no group");need(grp_teacher(u,g),403,"not your group")
    d,t=str(b.get("date","")),str(b.get("time",""));need(re.fullmatch(r"\d{4}-\d\d-\d\d",d) and re.fullmatch(r"\d\d:\d\d",t),400,"date YYYY-MM-DD and time HH:MM")
    try:datetime.datetime.strptime(d+" "+t,"%Y-%m-%d %H:%M")
    except ValueError:raise Err(400,"bad date")
    title=str(b.get("title","")).strip()[:120];need(title,400,"title required")
    dur=b.get("duration_min",60);need(isinstance(dur,int) and 15<=dur<=240,400,"duration 15-240")
    C.execute("INSERT INTO group_sessions(group_id,starts_at,duration_min,session_code,title,join_info,created_by,created_at) VALUES(?,?,?,?,?,?,?,?)",(g["id"],d+" "+t,dur,str(b.get("session_code",""))[:20],title,str(b.get("join_info",""))[:300],u["id"],now()));audit(C,u["id"],"group_session_add","%s %s %s"%(gid,d,t));s.out(200,{"ok":True})
def r_tch_sess_del(s,u,b,sid):
    r=C.execute("SELECT x.id,g.teacher_id FROM group_sessions x JOIN groups g ON g.id=x.group_id WHERE x.id=?",(sid,)).fetchone();need(r,404,"none");need(u["role"] in ADM or r["teacher_id"]==u["id"],403,"not your group")
    C.execute("DELETE FROM group_sessions WHERE id=?",(sid,));audit(C,u["id"],"group_session_delete",str(sid));s.out(200,{"ok":True})
ROUTES=[
(r"/api/student/dashboard","GET",("student",),r_stu_dash),(r"/api/student/calendar","GET",("student",),r_stu_cal),(r"/api/teacher/calendar","GET",TCH,r_tch_cal),(r"/api/teacher/groups/(\d+)/sessions","POST",TCH,r_tch_sess_add),(r"/api/teacher/sessions/(\d+)/delete","POST",TCH,r_tch_sess_del),
(r"/api/groups/(\d+)/attendance","POST",TCH,r_att_mark),(r"/api/groups/(\d+)/attendance","GET",ANY,r_att_get),(r"/api/admin/overview","GET",ADM,r_overview),
(r"/api/health","GET",None,lambda s,u,b:s.out(200,{"ok":True})),
(r"/api/auth/login","POST",None,r_login),(r"/api/auth/logout","POST",ANY,r_logout),(r"/api/me","GET",ANY,r_me),
(r"/api/admin/users","POST",ADM,r_users_create),(r"/api/admin/users","GET",ADM,r_users_list),(r"/api/admin/courses","POST",ADM,r_course_create),
(r"/api/admin/enrollments","GET",ADM,r_admin_enr),(r"/api/admin/enrollments/(\d+)/(confirm|reject)","POST",ADM,r_decide),(r"/api/admin/audit","GET",ADM,r_audit),
(r"/api/admin/groups","POST",ADM,r_group_create),(r"/api/admin/groups/(\d+)/members","POST",ADM,r_group_member),(r"/api/groups","GET",ANY,r_groups),(r"/api/groups/(\d+)/workspace","GET",ANY,r_workspace),
(r"/api/groups/(\d+)/announcements","POST",TCH,r_announce),(r"/api/groups/(\d+)/recordings","POST",TCH,r_rec_upload),(r"/api/recordings/(\d+)/delete","POST",TCH,r_rec_delete),(r"/api/admin/retention-sweep","POST",ADM,r_retention_sweep),
(r"/api/courses/(\d+)/speaking-tasks","POST",TCH,r_spk_create),(r"/api/speaking-tasks/(\d+)/submit","POST",("student",),r_spk_submit),(r"/api/speaking-tasks/(\d+)/submissions","GET",TCH,r_spk_list),
(r"/api/speaking-submissions/(\d+)/feedback","POST",TCH,r_fb_save),(r"/api/speaking-submissions/(\d+)/feedback","GET",TCH,r_fb_staff),(r"/api/feedback/(\d+)/(approve|reject)","POST",TCH,r_fb_decide),
(r"/api/me/profile","GET",("student",),r_my_profile),(r"/api/staff/students","GET",TCH,r_students),(r"/api/staff/students/(\d+)","GET",TCH,r_staff_profile),(r"/api/groups/(\d+)/report","GET",TCH,r_group_report),
(r"/api/admin/expressions/register","GET",TCH,r_expr_register),(r"/api/staff/expressions/learner-preview","GET",TCH,r_expr_lpreview),(r"/api/admin/expressions","GET",TCH,r_expr_list),(r"/api/admin/expressions/([A-Za-z0-9_.-]+)/teacher","GET",ADM,r_expr_private),(r"/api/courses","GET",ANY,r_courses),(r"/api/admin/candidates","GET",ADM,r_cand_list),(r"/api/admin/candidates/(\d+)","GET",ADM,r_cand),(r"/api/admin/candidates/(\d+)/private","GET",ADM,r_cand_private),(r"/api/auth/reset","POST",None,r_reset_use),(r"/api/me/password","POST",ANY,r_change_pw),
(r"/api/admin/users/(\d+)/reset-code","POST",ADM,r_reset_issue),(r"/api/admin/users/(\d+)/active","POST",ADM,r_active),(r"/api/teacher/courses","GET",("teacher",),r_my_courses),
(r"/api/courses/(\d+)/lessons","POST",TCH,r_lesson_create),(r"/api/courses/(\d+)/lessons","GET",ANY,r_lessons),
(r"/api/courses/(\d+)/live","POST",TCH,r_live_create),(r"/api/courses/(\d+)/live","GET",ANY,r_live),
(r"/api/lessons/(\d+)/complete","POST",("student",),r_complete),(r"/api/me/progress","GET",("student",),r_progress),
(r"/api/enrollments","POST",("student",),r_enroll),(r"/api/enrollments/(\d+)/proof","POST",("student",),r_proof),(r"/api/me/enrollments","GET",("student",),r_my_enr),
(r"/api/files/(proof|submission)/(\d+)","GET",ANY,r_file),(r"/api/media/(speaking|recording)/(\d+)","GET",ANY,r_media),
(r"/api/courses/(\d+)/assignments","POST",TCH,r_asg_create),(r"/api/courses/(\d+)/assignments","GET",ANY,r_asgs),
(r"/api/assignments/(\d+)/submit","POST",("student",),r_submit),(r"/api/assignments/(\d+)/mine","GET",("student",),r_my_sub),
(r"/api/assignments/(\d+)/submissions","GET",TCH,r_subs),(r"/api/submissions/(\d+)/mark","POST",TCH,r_mark),
(r"/api/courses/(\d+)/assessments","POST",TCH,r_asm_create),(r"/api/assessments/(\d+)","GET",ANY,r_asm),(r"/api/assessments/(\d+)/key","GET",TCH,r_asm_key),(r"/api/assessments/(\d+)/submit","POST",("student",),r_asm_submit),
(r"/api/notifications","GET",ANY,r_notes),(r"/api/notifications/(\d+)/read","POST",ANY,r_note_read),
(r"/api/teacher/students","GET",TCH,r_teacher_students)]
C=None
def main():
    global C
    C=conn();migrate(C)
    cmd=sys.argv[1] if len(sys.argv)>1 else "serve"
    if cmd=="migrate":print("migrated");return
    if cmd=="create-user":   # password only from env SWM_NEW_PASSWORD, never argv or output
        create_user(C,sys.argv[2],sys.argv[3],sys.argv[4],os.environ["SWM_NEW_PASSWORD"]);print("created",sys.argv[2],sys.argv[4]);return
    class S(ThreadingHTTPServer):request_queue_size=128;daemon_threads=True
    S(("127.0.0.1",int(os.environ.get("SWM_PORT","8830"))),H).serve_forever()
if __name__=="__main__":main()
