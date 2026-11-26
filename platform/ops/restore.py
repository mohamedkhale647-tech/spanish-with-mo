#!/usr/bin/env python3
"""Restore: restore.py BACKUP.tar.gz TARGETDIR  -> TARGETDIR/platform.db and TARGETDIR/store/. Verifies every SHA-256 and the DB integrity first.
Refuses to write into a non-empty target. Point SWM_DB/SWM_STORE at the restored paths and start the server."""
import os,sys,tarfile,hashlib,json,sqlite3
b,d=sys.argv[1],sys.argv[2]
if os.path.exists(d) and os.listdir(d):sys.exit("target not empty")
os.makedirs(d,exist_ok=True)
with tarfile.open(b) as t:
    for m in t.getmembers():
        if m.name.startswith("/") or ".." in m.name or not (m.isfile() or m.isdir()):sys.exit("unsafe archive")
    t.extractall(d)
man=json.load(open(d+"/MANIFEST.json"))
for f,h in man.items():
    if hashlib.sha256(open(d+"/"+f,"rb").read()).hexdigest()!=h:sys.exit("HASH MISMATCH "+f)
if sqlite3.connect(d+"/platform.db").execute("PRAGMA integrity_check").fetchone()[0]!="ok":sys.exit("db integrity failed")
os.remove(d+"/MANIFEST.json");print("restored",len(man),"files, hashes and integrity ok")
