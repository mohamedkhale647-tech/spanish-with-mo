#!/usr/bin/env python3
"""Backup: consistent SQLite snapshot + private file store into one tar.gz. Usage: backup.py OUTDIR   (env SWM_DB, SWM_STORE as the server)
Backups contain student data and private proofs: keep them private, encrypted at rest on the host, never in a web root."""
import os,sys,sqlite3,tarfile,tempfile,hashlib,datetime,json
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB=os.environ.get("SWM_DB",HERE+"/data/platform.db");STORE=os.environ.get("SWM_STORE",HERE+"/data/store")
out=sys.argv[1];os.makedirs(out,exist_ok=True);os.chmod(out,0o700)
tmp=tempfile.mkdtemp();snap=tmp+"/platform.db"
src=sqlite3.connect(DB);dst=sqlite3.connect(snap);src.backup(dst);dst.close();src.close()
name=out+"/swm-backup-%s.tar.gz"%datetime.datetime.utcnow().strftime("%Y%m%d-%H%M%S")
files={}
with tarfile.open(name,"w:gz") as t:
    t.add(snap,"platform.db");files["platform.db"]=hashlib.sha256(open(snap,"rb").read()).hexdigest()
    if os.path.isdir(STORE):
        for f in sorted(os.listdir(STORE)):
            t.add(STORE+"/"+f,"store/"+f);files["store/"+f]=hashlib.sha256(open(STORE+"/"+f,"rb").read()).hexdigest()
    m=tmp+"/MANIFEST.json";json.dump(files,open(m,"w"),indent=1);t.add(m,"MANIFEST.json")
os.chmod(name,0o600);print(name)
