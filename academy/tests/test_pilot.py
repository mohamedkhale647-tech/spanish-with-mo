# Pilot lesson: static checks on built page + real-browser behaviour (progress saved, reload restores, no keys, role cards).
import os,re,json,unittest,asyncio
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"dist")
REC=json.load(open(os.path.join(os.path.dirname(D),"src","pilot","A2.2-S1.json"),encoding="utf-8"))
class S(unittest.TestCase):
    def page(self):return open(D+"/es/lessons.html",encoding="utf-8").read()
    def test_static(self):
        t=self.page()
        for bad in("<video","<audio","<iframe","<script src","answer_key","correct_index","teacher_notes","NO_INCLUDAS"):self.assertNotIn(bad,t)
        self.assertEqual(len(re.findall(r'class="task[ "]',t)),len(REC["tasks"])+len(REC["spaced_review"]))
        self.assertIn("Nora y Leo",t);self.assertIn("no hay vídeo verificado",t)
        self.assertEqual(sum(1 for s in REC["steps"] if s.get("arabic_hint")),t.count('class="ar" lang="ar"'))
    def test_no_english_in_pilot_body(self):
        t=self.page();b=t[t.index('class="blk pil'):t.index("</section><script>")]
        b=re.sub(r"<[^>]+>"," ",b)
        for w in(" the "," and "," answer "," please "," your "," Click "," Save "):self.assertNotIn(w,b)
    def test_old_lessons_gone(self):
        for L in("ar","en","es"):
            self.assertFalse([f for f in os.listdir(D+"/"+L) if f.startswith("l-")])
    def test_browser(self):
        from playwright.async_api import async_playwright
        async def run():
            async with async_playwright() as p:
                b=await p.chromium.launch(executable_path="/opt/google/chrome/chrome",args=["--no-sandbox"]);c=await b.new_context(viewport={"width":390,"height":844});pg=await c.new_page()
                u="file://"+D+"/es/lessons.html";await pg.goto(u)
                await pg.check('[data-id=T2] input[value="1"]');await pg.fill('[data-id=T4] .bl[data-k="0"]',"vivía");await pg.fill('[data-id=T21] textarea',"Antes vivía cerca.")
                await pg.check('[data-id=T16] input[name=T16b][value="1"]');await pg.check('[data-id=T17] .done')
                await pg.click('[data-role-btn=B]')
                self.assertTrue(await pg.is_visible('[data-id=T18b]'));self.assertFalse(await pg.is_visible('[data-id=T18a]'))
                st=json.loads(await pg.evaluate('localStorage.getItem("swm_pilot_A2.2-S1_v1")'));self.assertEqual(st["T2"],"1");self.assertEqual(st["T4"][0],"vivía");self.assertEqual(st["T16"],{"b":"1"})
                self.assertEqual((await pg.inner_text("#pn")).strip(),"5 de 29")
                await pg.reload()
                self.assertTrue(await pg.is_checked('[data-id=T2] input[value="1"]'));self.assertEqual(await pg.input_value('[data-id=T21] textarea'),"Antes vivía cerca.");self.assertTrue(await pg.is_visible('[data-id=T18b]'))
                self.assertEqual((await pg.inner_text("#pn")).strip(),"5 de 29")
                self.assertEqual(await pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth"),0)
                await pg.click('#rs');self.assertIn("Empezaste",await pg.inner_text('#rd'));await pg.fill('[data-id=R1] textarea',"Antes había.")
                self.assertIn("(desde",await pg.inner_text('[data-id=R1] .due'));self.assertIn("(desde",await pg.inner_text('[data-id=R3] .due'))
                await pg.fill('[data-id=T22b] textarea',"ideas");await pg.fill('[data-id=T23b] textarea',"informe")
                await pg.reload();self.assertEqual(await pg.input_value('[data-id=R1] textarea'),"Antes había.");self.assertEqual(await pg.input_value('[data-id=T23b] textarea'),"informe");self.assertEqual((await pg.inner_text("#pn")).strip(),"7 de 29")
                await pg.evaluate('(function(){var k="swm_pilot_A2.2-S1_v1",d=JSON.parse(localStorage.getItem(k));d._start=Date.now()-8*864e5;localStorage.setItem(k,JSON.stringify(d))})()');await pg.reload()
                self.assertIn("(listo",await pg.inner_text('[data-id=R5] .due'));self.assertIn("(listo",await pg.inner_text('[data-id=R1] .due'))
                pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()));await pg.click("#clr");await pg.wait_for_load_state()
                self.assertIsNone(await pg.evaluate('localStorage.getItem("swm_pilot_A2.2-S1_v1")'))
                await b.close()
        asyncio.run(run())
if __name__=="__main__":unittest.main()
