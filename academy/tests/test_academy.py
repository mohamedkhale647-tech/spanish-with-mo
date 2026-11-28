#!/usr/bin/env python3
import os,sys,re,json,glob,shutil,subprocess,tempfile,unittest
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,H)
import build
def lum(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)];c=[x/12.92 if x<=.03928 else ((x+.055)/1.055)**2.4 for x in c];return .2126*c[0]+.7152*c[1]+.0722*c[2]
def ratio(a,b):
    x,y=sorted([lum(a),lum(b)],reverse=True);return (x+.05)/(y+.05)
def verify(out,data=H+"/data",src=H+"/src"):
    """returns list of error strings"""
    E=[];S=json.load(open(data+"/strings.json"));B=json.load(open(data+"/brand.json"))
    for k,v in S.items():
        for l in build.LANGS:
            if not str(v.get(l,"")).strip():E.append("string %s missing %s"%(k,l))
    for ln in sorted(os.path.basename(x) for x in glob.glob(data+"/lesson-A11-*.json")):
      les=json.load(open(data+"/"+ln))
      if list(les["stages"])!=build.STAGES:E.append("stage order "+ln)
      for k,v in les["stages"].items():
        if len(v["md"].strip())<50:E.append("empty stage "+k)
    pages=glob.glob(out+"/*/*.html");
    if len(pages)<54:E.append("page count %d"%len(pages))
    priv=[]
    for f in (H+"/tests/fixtures/SYNTHETIC_PRIVATE.md",H+"/tests/private_fixtures/PRIVATE_ANSWER_KEY.md",src+"/03_SAMPLE_LESSON_TEACHER_GUIDE.md",src+"/ROLE_A_STUDENT.md",src+"/ROLE_B_STUDENT.md"):
        if os.path.exists(f):
            for l in open(f,encoding="utf-8").read().split("\n"):
                l=l.strip()
                if len(l)>=40 and not l.startswith(("#","|","25 November")) and "DRAFT_NOT_APPROVED" not in l:priv.append(l)
    allc=""
    for p in pages:
        t=open(p,encoding="utf-8").read();allc+=t;nm=os.path.basename(p)
        for tag in ("<video","<iframe","<audio","<embed","<object"):
            if tag in t:E.append("%s in %s"%(tag,p))
        for w in ("lorem ipsum","coming soon","placeholder","TODO","TBD"):
            if re.search(r"\b%s\b"%w,re.sub(r"<[^>]+>","",t),0 if w.isupper() else re.I):E.append("placeholder text %r in %s"%(w,p))
        if re.search(r"certificate|شهادة|certificado|recording|تسجيل|grabaci",re.sub(r"<[^>]+>","",t),re.I):
            if not t.count("not")+t.count("غير")+t.count("no ")+t.count("لم"):E.append("claim risk in "+p)
        pt=re.sub(r"<[^>]+>"," ",t)
        for m in re.findall(r"EGP\s*(\d[\d,\.]*)|(?<![A-Za-z\d])(\d[\d,\.]*)\s*(?:EGP|جنيه)",pt):
            v=(m[0] or m[1]).replace(",","").replace(".","")
            if v not in ("900","1000","1200"):E.append("price unapproved "+v+" in "+p)
        if re.search(r"\d+\s*%\s*(off|discount|خصم|descuento)",t,re.I):E.append("discount claim invented in "+p)
        for h in re.findall(r'(?:href|src)="([^"#]+)"',t):
            if p.endswith("b11-s1.html") and re.fullmatch(r"https://i\.ytimg\.com/vi/(4nvLqyTiJjA|ZDEwvFUuugM|slO3tu5TftY|LILw0QKfe98)/hqdefault\.jpg",h):continue
            if p.endswith(("b11-s1.html","b11-s3.html","b11-s4.html")) and h in ("https://www.youtube.com/watch?v=%s"%x for x in ("4nvLqyTiJjA","ZDEwvFUuugM","slO3tu5TftY","LILw0QKfe98","9GLutD_T_eM","GBRB4IeUCPw")):continue
            if p.endswith(("b11-s4.html","b11-s1-zoom.html")) and h in ("https://www.dailymotion.com/video/xa2jbwo","https://www.rtve.es/play/videos/y-si-si/consejo-sabios-sketch-si-si-pedro-sanchez-fernando-simon/6054842/","https://cortosdemetraje.com/cortometrajes/somos-amigos/"):continue
            if re.fullmatch(r"https://us05web\.zoom\.us/j/(86912833622|81051688497)\?pwd=[A-Za-z0-9.]+",h):continue  # owner-supplied Zoom links
            if h.startswith(("http","mailto")):E.append("external link %s in %s"%(h,p));continue
            if not os.path.exists(os.path.normpath(os.path.join(os.path.dirname(p),h))):E.append("broken link %s in %s"%(h,p))
    flat=re.sub(r"\s+"," ",allc)
    for l in priv:
        if re.sub(r"\s+"," ",l) in flat:E.append("PRIVATE LINE LEAK: "+l[:30])
    if "Teacher" in open(src+"/03_SAMPLE_LESSON_STUDENT.md").read() and False:pass
    for k in ("A","B"):
        if B["promises"][k] not in allc:E.append("promise %s missing"%k)
    if os.path.exists("/tmp/own1148.txt"):
        o=open("/tmp/own1148.txt",encoding="utf-8").read()
        for k in ("A","B"):
            if B["promises"][k] not in o:E.append("promise %s not exact vs owner message"%k)
    for fg,bg in (("navy","white"),("navy","cloud"),("navy","amber"),("navy","sage"),("white","navy")):
        if ratio(B["tokens"][fg],B["tokens"][bg])<4.5:E.append("contrast %s/%s"%(fg,bg))
    if not os.path.exists(out+"/assets/logo-draft.svg"):E.append("logo")
    ok={v.upper() for v in B["tokens"].values()}
    for f in glob.glob(out+"/assets/*"):
        for h in set(re.findall(r"#[0-9a-fA-F]{6}\b",open(f,encoding="utf-8").read())):
            if h.upper() not in ok:E.append("off-palette %s in %s"%(h,os.path.basename(f)))
    for l in build.LANGS:
        if 'dir="%s"'%build.DIR[l] not in open(out+"/%s/index.html"%l).read():E.append("dir "+l)
    return E
def make(tmp,mut=None):
    d=tmp+"/data";s=tmp+"/src";shutil.copytree(H+"/data",d);shutil.copytree(H+"/src",s);o=tmp+"/dist"
    if mut=="dropstr":
        j=json.load(open(d+"/strings.json"));j["nav_home"]["es"]="";json.dump(j,open(d+"/strings.json","w"),ensure_ascii=False)
    build.Site(d,s,o).build()
    if mut=="video":
        p=o+"/en/videos.html";open(p,"a").write("<video src=x></video>")
    if mut=="leak":
        l=[x for x in open(H+"/tests/fixtures/SYNTHETIC_PRIVATE.md",encoding="utf-8") if len(x.strip())>=60 and not x.startswith("#")][0]
        open(o+"/en/lesson.html","a").write("<p>%s</p>"%l)
    if mut=="price":open(o+"/en/index.html","a").write("<p>EGP 1500</p>")
    if mut=="emptystage":
        j=json.load(open(d+"/lesson-A11-SAMPLE-01.json"));j["stages"]["REVIEW"]["md"]="";json.dump(j,open(d+"/lesson-A11-SAMPLE-01.json","w"))
    return o,d,s
class T(unittest.TestCase):
    def run_m(self,m):
        with tempfile.TemporaryDirectory() as t:
            o,d,s=make(t,m);return verify(o,d,s)
    def test_clean(self):self.assertEqual(self.run_m(None),[])
    def test_mut_dropstr(self):self.assertTrue(self.run_m("dropstr"))
    def test_mut_video(self):self.assertTrue(any("<video" in e for e in self.run_m("video")))
    def test_mut_leak(self):self.assertTrue(any("LEAK" in e for e in self.run_m("leak")))
    def test_mut_price(self):self.assertTrue(any("price" in e for e in self.run_m("price")))
    def test_mut_emptystage(self):self.assertTrue(any("empty stage" in e for e in self.run_m("emptystage")))
    def test_mut_offpalette(self):
        with tempfile.TemporaryDirectory() as t:
            o,d,s=make(t);open(o+"/assets/style.css","a").write("a{color:#123456}");self.assertTrue(any("off-palette" in e for e in verify(o,d,s)))
    def test_leak_fixture_self_contained(self):
        self.assertTrue(os.path.exists(H+"/tests/fixtures/SYNTHETIC_PRIVATE.md"))
    def test_a11_has_elements(self):
        m=json.load(open(H+"/data/lesson-A11-SAMPLE-01.json"))["elements"];self.assertEqual(len(m),17);self.assertEqual([e["n"] for e in m if e["status"]=="TEACHER_ONLY"],[17])
if __name__=="__main__":unittest.main(verbosity=2)
