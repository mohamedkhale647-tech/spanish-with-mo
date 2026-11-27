# -*- coding: utf-8 -*-
# Panel de demostración ESTÁTICO. Datos sintéticos. Sin inicio de sesión, sin alumnos reales.
import calendar,html
E=html.escape
SES=[("01","Decisiones y oportunidades","b11-s1.html","Completada"),("02","Experiencias y cambios","","Próxima"),("03","Decisiones, oportunidades y arrepentimientos","b11-s3.html","En curso"),("04","Pendiente de definir","","Bloqueada"),]
def page():
    # Diciembre 2026 (1 dic = martes). Clases de ejemplo: martes y jueves.
    cal=calendar.Calendar(0);days="".join("<div class=dn>%s</div>"%d for d in ("L","M","X","J","V","S","D"))
    cells=""
    for d in cal.itermonthdays(2026,12):
        if d==0:cells+="<div class=c></div>";continue
        wd=calendar.weekday(2026,12,d);ev=""
        cls="c"
        if wd in (1,3):ev="<span class=ev>Clase B1.1 · 19:00</span>";cls="c cl"
        if d==10:ev="<span class=ev>Clase B1.1 · 19:00</span><span class=ev2>Entrega: borrador</span>"
        cells+="<div class='%s'><b>%d</b>%s</div>"%(cls,d,ev)
    prog=""
    for n,t,h,s in SES:
        st={"Completada":"ok","En curso":"now","Próxima":"nx","Bloqueada":"lk"}[s]
        a="<a href='%s'>Abrir sesión</a>"%h if h else ""
        prog+="<li class='%s'><b>%s</b><span><strong>%s</strong><small>%s</small></span>%s</li>"%(st,n,E(t),s,a)
    return """<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Panel del alumno (DEMO) | Spanish with Mo</title>
<style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#faf6ee;color:#14284b;line-height:1.5}.w{max-width:1100px;margin:0 auto;padding:12px}
.demo{background:#e8702a;color:#fff;font-weight:700;text-align:center;padding:10px;border-radius:12px;margin-bottom:12px}
.hd{background:#14284b;color:#fff;border-radius:16px;padding:20px}.hd h1{margin:0 0 4px;font-size:1.7rem}.hd p{margin:0;color:#d5def0}
.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:12px 0}.k{background:#fff;border:1px solid #e3dccb;border-radius:14px;padding:16px}.k small{color:#53607a}.k .n{font-size:2rem;font-weight:800;display:block}
.bar{height:12px;background:#e8e2d3;border-radius:99px;overflow:hidden;margin:8px 0}.bar i{display:block;height:100%;width:25%;background:#e8702a}
h2{font-size:1.2rem;margin:0 0 10px}.p{background:#fff;border:1px solid #e3dccb;border-radius:14px;padding:16px;margin:12px 0}
ul.s{list-style:none;margin:0;padding:0}ul.s li{display:flex;gap:12px;align-items:center;padding:10px;border-radius:10px;border:1px solid #eee5d2;margin:6px 0}ul.s b{background:#14284b;color:#fff;border-radius:8px;min-width:36px;text-align:center;padding:6px}ul.s span{flex:1;min-width:0}ul.s small{display:block;color:#53607a}ul.s li.now{border-color:#e8702a;background:#fff4ec}ul.s li.ok b{background:#2f8a5b}ul.s li.lk{opacity:.6}
a{color:#b5470b;font-weight:700}
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.dn{text-align:center;font-weight:700;color:#53607a}.c{min-height:74px;border:1px solid #eee5d2;border-radius:8px;padding:4px;background:#fff;font-size:.8rem;overflow:hidden}.c.cl{background:#fff4ec}.ev,.ev2{display:block;font-size:.7rem;border-radius:6px;padding:1px 4px;margin-top:2px;background:#14284b;color:#fff}.ev2{background:#e8702a}
.at{display:flex;gap:6px;flex-wrap:wrap}.at span{padding:6px 10px;border-radius:8px;font-size:.85rem;background:#e7f3ec}.at span.x{background:#fbe6e0}
.nt{font-size:.85rem;color:#53607a}
@media(max-width:700px){.g{grid-template-columns:1fr}.c{min-height:56px;font-size:.7rem}.ev,.ev2{font-size:0;padding:3px;border-radius:99px;width:10px;height:10px;display:inline-block;margin-right:2px}.hd h1{font-size:1.35rem}}
</style></head><body><div class="w">
<div class="demo">DEMO · datos sintéticos · sin inicio de sesión · no hay alumnos reales</div>
<header class="hd"><h1>Hola, Alumna de ejemplo</h1><p>Grupo: B1.1 Demo · Profesor: Mo (ejemplo)</p></header>
<div class="g"><div class="k"><small>Progreso del programa B1.1</small><span class="n">1 de 4 sesiones</span><div class="bar"><i></i></div><small>Ejemplo ilustrativo</small></div>
<div class="k"><small>Próxima clase en directo</small><span class="n">Jue 10 dic · 19:00</span><small>Fecha de ejemplo. El enlace de Zoom se publicará aquí cuando exista.</small></div>
<div class="k"><small>Asistencia (ejemplo)</small><span class="n">4 de 5</span><div class="at"><span>S1</span><span>S2</span><span class="x">S3</span><span>S4</span><span>S5</span></div></div></div>
<section class="p"><h2>Tu ruta</h2><ul class="s">"""+prog+"""</ul></section>
<section class="p"><h2>Calendario del grupo · diciembre 2026 (ejemplo)</h2><div class="cal">"""+days+cells+"""</div><p class="nt">Las fechas son de demostración. La versión real mostrará las clases que publique el profesor.</p></section>
<section class="p"><h2>Tareas</h2><ul class="s"><li class="now"><b>9a</b><span><strong>Borrador: una decisión que cambiaría mi vida</strong><small>Sesión 03 · entrega de ejemplo: 10 dic</small></span><a href="b11-s3.html#s09">Abrir</a></li></ul></section>
<p class="nt">Esta página es una vista previa estática. No guarda datos, no tiene cuentas y no es un panel real todavía. <a href="../en/b1.html">Volver al programa B1</a></p>
</div></body></html>"""
