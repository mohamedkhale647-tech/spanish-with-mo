from playwright.sync_api import sync_playwright
import pathlib
url = pathlib.Path(__file__).parent.joinpath("index.html").resolve().as_uri()
out = pathlib.Path(__file__).parent / "shots"; out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for name, vp in (("desktop", {"width":1280,"height":800}), ("mobile", {"width":390,"height":844})):
        pg = b.new_page(viewport=vp); pg.goto(url)
        assert not pg.locator(".help").evaluate("e=>e.open")
        pg.screenshot(path=str(out/f"{name}_1_ayuda_cerrada.png"), full_page=True)
        pg.click(".help summary")                      # clic real
        assert pg.locator(".help").evaluate("e=>e.open")
        assert pg.locator(".help-body").is_visible()
        pg.screenshot(path=str(out/f"{name}_2_ayuda_abierta.png"), full_page=True)
        pg.click(".help summary")
        assert not pg.locator(".help").evaluate("e=>e.open")
        print(name, "toggle OK, sin scroll horizontal:", pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    b.close()
