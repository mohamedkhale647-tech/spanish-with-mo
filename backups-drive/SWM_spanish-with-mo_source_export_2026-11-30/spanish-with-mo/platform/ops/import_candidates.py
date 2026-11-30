#!/usr/bin/env python3
"""Import content batch files as DRAFT candidate units. Usage: import_candidates.py FILE.md [...]   (env SWM_DB as the server)
Splits each file by its ## sections: student -> student_md; video/production -> video_md; teacher guide/keys/read-aloud/integration -> candidate_private (separate table);
source notes/scope/pathway proposals -> meta_md. Never attaches to courses, never publishes, status is locked to DRAFT by a CHECK constraint.
Unknown section kinds go to PRIVATE (fail closed)."""
import os,sys,re,hashlib,sqlite3,datetime
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB=os.environ.get("SWM_DB",HERE+"/data/platform.db")
PILOT=False   # set per file: 16-part pilot format (parts 01-15 learner, 16+ private)
def kind(h):
    l=h.lower()
    if PILOT:
        m=re.match(r"(\d\d)\. ",re.sub(r"^## ","",h))
        if m and int(m.group(1))<=15:return "student"
        if re.match(r"(authority|curriculum id|student extract boundary)",l.replace("## ","")):return "meta"
    if "private" in l or "teacher" in l or "key" in l or "openhands" in l or "integration" in l or "manifest" in l or "handoff" in l:return "private"
    if "video" in l:return "video"
    if "student" in l:return "student"
    if re.match(r"(source|scope|provisional|version)",re.sub(r"^\d+\.\s*","",l)):return "meta"
    return "private"
def split(txt):
    global PILOT;PILOT="PRIVATE EXTRACT BOUNDARY" in txt and "## 16." in txt
    parts=re.split(r"(?m)^(?=## )",txt);out={"student":[],"video":[],"private":[],"meta":[]}
    title=re.search(r"(?m)^# (.+)$",txt);title=title.group(1).strip() if title else "untitled"
    for i,p in enumerate(parts):
        h=p.split("\n",1)[0]
        if i==0:out["meta"].append(p);continue
        out[kind(h)].append(p)
    return title,{k:"".join(v) for k,v in out.items()}
def run(files,db=DB):
    c=sqlite3.connect(db,isolation_level=None);res=[]
    for f in files:
        raw=open(f,"rb").read();sha=hashlib.sha256(raw).hexdigest();title,s=split(raw.decode("utf-8"))
        if c.execute("SELECT 1 FROM candidate_units WHERE source_sha256=?",(sha,)).fetchone():res.append((f,"already imported",None));continue
        m=re.search(r"BATCH-(\d+)",os.path.basename(f));b="EDU-"+(m.group(1) if m else "?")
        c.execute("INSERT INTO candidate_units(batch,title,source_name,source_sha256,student_md,video_md,meta_md,imported_at) VALUES(?,?,?,?,?,?,?,?)",(b,title[:200],os.path.basename(f),sha,s["student"],s["video"],s["meta"],datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")))
        uid=c.execute("SELECT last_insert_rowid()").fetchone()[0];c.execute("INSERT INTO candidate_private VALUES(?,?)",(uid,s["private"]));res.append((f,"imported",uid))
    return res
if __name__=="__main__":
    for r in run(sys.argv[1:]):print(*r)
