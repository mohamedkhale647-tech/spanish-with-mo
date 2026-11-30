import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/opt/google/chrome/chrome",args=["--no-sandbox"])
        for tag,vp in(("d",{"width":1440,"height":900}),("m",{"width":390,"height":844})):
            c=await b.new_context(viewport=vp);pg=await c.new_page()
            import sys;base=sys.argv[1] if len(sys.argv)>1 else "file:///downloads/site/academy/dist"
            await pg.goto(base+"/es/lessons.html");await pg.check('[data-id=T2] input[value="1"]');await pg.fill('[data-id=T4] .bl[data-k="0"]',"vivía");await pg.click('[data-role-btn=A]')
            print(tag,"overflow",await pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth"))
            await pg.screenshot(path="/downloads/proof/preview/pilot-%s.png"%tag,full_page=True)
            await pg.screenshot(path="/downloads/proof/preview/pilot-%s-top.png"%tag)
asyncio.run(main())
