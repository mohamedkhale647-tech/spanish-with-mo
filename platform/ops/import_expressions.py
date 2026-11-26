#!/usr/bin/env python3
"""Import expressions from a JSON file: a list of objects. Public fields: expr_id, level, function, spanish, ar_meaning, example_es, example_ar, context, pronunciation, variety_note.
Private (any of): mcq_with_keys, teacher_practice, assessment, follow_up -> stored only in expression_private. Status is always DRAFT on import. Duplicate expr_id or duplicate Spanish string is rejected (not overwritten)."""
import os,sys,json,hashlib,sqlite3,datetime
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB=("expr_id","level","function","spanish","ar_meaning","example_es","example_ar","context");OPT=("pronunciation","variety_note");PRIV=("source_entry_text","mcq_key","answer_rationale","mcq_with_keys","teacher_practice","assessment","follow_up")
ALIAS={"stable_id":"expr_id","arabic_meaning":"ar_meaning","example":"example_es","example_arabic":"example_ar","castilian_latin_note":"variety_note"}
EXTRA=("arabic_explanation","spanish_explanation","dialogue","context_question","mcq","speaking_task","writing_task","candidate_mapping","audio_status","source_version","mcq_source_text","source_id_literal","source_filename","candidate_level_note","task_label")
def norm(it):
    o={ALIAS.get(k,k):v for k,v in it.items()}
    pr=o.pop("private",None)
    if isinstance(pr,dict):
        for k,v in pr.items():o.setdefault(k,v)
    return o
def run(path,db=os.environ.get("SWM_DB",HERE+"/data/platform.db"),allow_incomplete=False):
    raw=open(path,"rb").read();sha=hashlib.sha256(raw).hexdigest();items=json.loads(raw);c=sqlite3.connect(db,isolation_level=None);ok=[];bad=[]
    for it in map(norm,items):
        miss=[k for k in PUB if str(it.get(k) or "").strip() in ("","None")]
        if miss and not allow_incomplete:bad.append((it.get("expr_id"),"missing "+",".join(miss)));continue
        if miss and "expr_id" in miss or "spanish" in miss:bad.append((it.get("expr_id"),"id and Spanish are always required"));continue
        for k in miss:it[k]=""
        if miss:it["incomplete_fields"]=miss
        try:
            c.execute("INSERT INTO expressions(expr_id,level,function,spanish,ar_meaning,example_es,example_ar,context,pronunciation,variety_note,extra_json,source_name,source_sha256,imported_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",[str(it[k]) for k in PUB]+[str(it.get(k) or "") for k in OPT]+[json.dumps({k:it[k] for k in EXTRA+("incomplete_fields",) if k in it},ensure_ascii=False),os.path.basename(path),sha,datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")])
            c.execute("INSERT INTO expression_private VALUES(?,?)",(it["expr_id"],json.dumps({k:it[k] for k in PRIV if k in it},ensure_ascii=False)));ok.append(it["expr_id"])
        except sqlite3.IntegrityError as e:bad.append((it["expr_id"],"duplicate id or Spanish string"))
    return ok,bad

def update(path,db=os.environ.get("SWM_DB",HERE+"/data/platform.db"),allow_incomplete=False):
    """Update existing entries (same expr_id) from a newer file. Every changed field is recorded in expression_changes (old value, new value, source). Entries not in the DB are inserted as DRAFT. If an entry was reviewed and its content changes it returns to DRAFT (recorded). Returns (inserted, updated{expr_id:[fields]}, unchanged, rejected)."""
    raw=open(path,"rb").read();sha=hashlib.sha256(raw).hexdigest();items=[norm(x) for x in json.loads(raw)];c=sqlite3.connect(db,isolation_level=None);c.row_factory=sqlite3.Row
    now=datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S");ins=[];upd={};same=[];bad=[]
    for it in items:
        miss=[k for k in PUB if str(it.get(k) or "").strip() in ("","None")]
        if miss and not allow_incomplete:bad.append((it.get("expr_id"),"missing "+",".join(miss)));continue
        for k in miss:it[k]=""
        if miss:it["incomplete_fields"]=miss
        new={k:str(it[k]) for k in PUB};new.update({k:str(it.get(k) or "") for k in OPT});new["extra_json"]=json.dumps({k:it[k] for k in EXTRA+("incomplete_fields",) if k in it},ensure_ascii=False)
        newpriv=json.dumps({k:it[k] for k in PRIV if k in it},ensure_ascii=False)
        old=c.execute("SELECT * FROM expressions WHERE expr_id=?",(it["expr_id"],)).fetchone()
        if not old:
            r=run_one(c,it,new,newpriv,path,sha,now)
            (ins if r is True else bad).append(it["expr_id"] if r is True else (it["expr_id"],r));continue
        oldpriv=c.execute("SELECT teacher_json FROM expression_private WHERE expr_id=?",(it["expr_id"],)).fetchone()[0]
        ch=[(k,old[k],new[k]) for k in new if old[k]!=new[k]]+([("teacher_json",oldpriv,newpriv)] if oldpriv!=newpriv else [])
        if not ch:same.append(it["expr_id"]);continue
        if any(k=="spanish" for k,_,_ in ch) and c.execute("SELECT 1 FROM expressions WHERE lower(spanish)=lower(?) AND expr_id<>?",(new["spanish"],it["expr_id"])).fetchone():bad.append((it["expr_id"],"spanish string collides with another entry"));continue
        c.execute("BEGIN")
        for k,o,n in ch:c.execute("INSERT INTO expression_changes(expr_id,field,old_value,new_value,source_name,source_sha256,ts) VALUES(?,?,?,?,?,?,?)",(it["expr_id"],k,o,n,os.path.basename(path),sha,now))
        if old["status"]!="DRAFT":
            c.execute("INSERT INTO expression_changes(expr_id,field,old_value,new_value,source_name,source_sha256,ts) VALUES(?,?,?,?,?,?,?)",(it["expr_id"],"status",old["status"],"DRAFT",os.path.basename(path),sha,now))
        sets=",".join(k+"=?" for k in new)+",status='DRAFT',source_name=?,source_sha256=?"
        c.execute("UPDATE expressions SET "+sets+" WHERE expr_id=?",list(new.values())+[os.path.basename(path),sha,it["expr_id"]]);c.execute("UPDATE expression_private SET teacher_json=? WHERE expr_id=?",(newpriv,it["expr_id"]));c.execute("COMMIT")
        upd[it["expr_id"]]=[k for k,_,_ in ch]
    return ins,upd,same,bad
def run_one(c,it,new,newpriv,path,sha,now):
    try:
        c.execute("INSERT INTO expressions(expr_id,level,function,spanish,ar_meaning,example_es,example_ar,context,pronunciation,variety_note,extra_json,source_name,source_sha256,imported_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",[it["expr_id"]]+[new[k] for k in ("level","function","spanish","ar_meaning","example_es","example_ar","context","pronunciation","variety_note","extra_json")]+[os.path.basename(path),sha,now])
        c.execute("INSERT INTO expression_private VALUES(?,?)",(it["expr_id"],newpriv));return True
    except sqlite3.IntegrityError:return "duplicate Spanish string"

if __name__=="__main__" and "--update" in sys.argv:
    i,u,sm,b=update(sys.argv[1],allow_incomplete="--allow-incomplete" in sys.argv);print("inserted",len(i),"updated",len(u),"unchanged",len(sm),"rejected",len(b));[print(" ",k,v) for k,v in u.items()];[print(" REJECT",x) for x in b]
elif __name__=="__main__":
    ok,bad=run(sys.argv[1],allow_incomplete="--allow-incomplete" in sys.argv);print("imported",len(ok),"rejected",len(bad));[print(" ",b) for b in bad]
