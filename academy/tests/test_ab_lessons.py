# Checks the real built A2/B1 lesson pages: links, no media tags, no key/teacher leakage, every session page exists.
import os,re,json,glob,unittest
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"dist");SRC=os.path.join(os.path.dirname(D),"src","lessons-a2b1")
class T(unittest.TestCase):
    def test_pages(self):
        recs=[json.load(open(f,encoding="utf-8")) for f in glob.glob(SRC+"/*.json")];self.assertEqual(len(recs),30)
        for L in ("ar","en","es"):
            for r in recs:
                p="%s/%s/l-%s.html"%(D,L,r["session_id"]);self.assertTrue(os.path.exists(p),p)
                t=open(p,encoding="utf-8").read()
                for tag in ("<video","<audio","<iframe","<script src"):self.assertNotIn(tag,t)
                self.assertNotIn("teacher_notes",t);self.assertNotIn("correct_index",t);self.assertNotIn("answer_key",t)
                for h in re.findall(r'(?:href|src)="([^"#]+)"',t):self.assertTrue(h.startswith(("http","mailto")) is False and os.path.exists(os.path.normpath(os.path.join(os.path.dirname(p),h))),(p,h))
            self.assertIn("l-A2.2-S1.html",open("%s/%s/lessons.html"%(D,L),encoding="utf-8").read())
    def test_no_leak_of_flag_fields(self):
        for f in glob.glob(SRC+"/*.json"):
            d=json.load(open(f,encoding="utf-8"));self.assertEqual(d["exercise_answers"][:12],"NOT_INCLUDED");self.assertTrue(all(e["number"]<=16 for e in d["elements"]))
if __name__=="__main__":unittest.main()
