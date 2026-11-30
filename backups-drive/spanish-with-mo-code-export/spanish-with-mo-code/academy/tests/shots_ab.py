import asyncio
from playwright.async_api import async_playwright
P=["lessons","l-A2.2-S1","l-A2.2-S08","l-A2.3-S1","l-B1.1-S1"]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/opt/google/chrome/chrome",args=["--no-sandbox"])
        for L in ("ar","en","es"):
            for tag,vp in (("d",{"width":1440,"height":900}),("m",{"width":390,"height":844})):
                c=await b.new_context(viewport=vp);pg=await c.new_page()
                for n in P:
                    await pg.goto("file:///downloads/site/academy/dist/%s/%s.html"%(L,n))
                    ov=await pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
                    await pg.screenshot(path="/downloads/proof/preview/ab-%s-%s-%s.png"%(L,n,tag),full_page=True)
                    if ov>0:print("OVERFLOW",L,n,tag,ov)
                await c.close()
        await b.close()
asyncio.run(main())
