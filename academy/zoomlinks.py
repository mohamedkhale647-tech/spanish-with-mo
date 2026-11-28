# Public Zoom links supplied by the owner (passcode is inside the URL, so anyone with the link can join).
# Mapping S01/S04 is an ASSUMPTION from the owner's listed order, not confirmed.
ZOOM={"01":"https://us05web.zoom.us/j/86912833622?pwd=VOQaQWpV4R7xSZfl3PwGH41Ce8oyiT.1",
      "04":"https://us05web.zoom.us/j/81051688497?pwd=llmLfsdtUMm3qCEAjWOoZa4YaFOg9x.1"}
def btn(s,label="Entrar a Zoom",cls=""):
    return '<a class="%s" href="%s" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#2d8cff;color:#fff;font-weight:700;padding:12px 22px;border-radius:10px;text-decoration:none;margin:10px 0">%s</a>'%(cls,ZOOM[s],label)
def inject(html,s):
    row='<div class="zoomrow" style="margin:6px 0 10px">%s <small style="opacity:.75">Se abre en una pestaña nueva (Zoom).</small></div>'%btn(s)
    return html.replace('<header class="hero">','<header class="hero">'+row,1) if '<header class="hero">' in html else html
def bar(s,who="profesor"):
    """Sticky blue bar with the Zoom button (teacher pages)."""
    return ('<div class="zoombar" style="position:sticky;top:0;z-index:50;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#0b2a55;color:#fff;padding:10px 16px;border-radius:0 0 14px 14px;margin:0 0 10px;box-shadow:0 4px 14px rgba(0,0,0,.18)">'
            '<span style="font-weight:700">Clase en directo por Zoom</span>'+btn(s,"▶ Entrar a Zoom").replace("margin:10px 0","margin:0")+
            '<small style="opacity:.8">Se abre en una pestaña nueva. Mismo enlace que ven los alumnos.</small></div>')
def inject_teacher(html,s):
    return html.replace('<p class="prev">',bar(s)+'<p class="prev">',1) if '<p class="prev">' in html else print("NO PREV") or html
