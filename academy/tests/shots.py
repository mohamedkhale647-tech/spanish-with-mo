import asyncio,sys
from playwright.async_api import async_playwright
pages=["index","course-a11","lesson","library","videos","courses","career","lesson-s2","lesson-s3","lesson-s4","lesson-s5","lesson-s6","lesson-s7","lesson-s8","lesson-s08","lesson-s09"]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/opt/google/chrome/chrome",args=["--no-sandbox"])
        for L in ("ar","en","es"):
            for tag,vp,full in (("d",{"width":1440,"height":900},True),("m",{"width":390,"height":844},True)):
                c=await b.new_context(viewport=vp);pg=await c.new_page()
                for n in pages:
                    await pg.goto("file:///downloads/site/academy/dist/%s/%s.html"%(L,n))
                    ov=await pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
                    await pg.screenshot(path="/downloads/proof/academy/%s-%s-%s.png"%(L,n,tag),full_page=full)
                    if ov>0:print("OVERFLOW",L,n,tag,ov)
                await c.close()
        await b.close()
import os;os.makedirs("/downloads/proof/academy",exist_ok=True);asyncio.run(main())
