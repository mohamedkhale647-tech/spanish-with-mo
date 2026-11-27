# Interactive pilot lesson renderer. Student UI in Spanish only. No answer keys exist in the record or the page.
import json,html,re
def esc(s):return html.escape(s,quote=True)
def inline(t):return re.sub(r"\*\*(.+?)\*\*",r"<strong>\1</strong>",esc(t))
def paras(t):
    out=[]
    for blk in t.strip().split("\n\n"):
        ls=blk.split("\n")
        if all(l.startswith("- ") for l in ls):out.append("<ul>"+"".join("<li>%s</li>"%inline(l[2:]) for l in ls)+"</ul>")
        else:out.append("<p>%s</p>"%"<br>".join(inline(l) for l in ls))
    return "".join(out)
STAGE={"story":"1","observe":"2","meaning":"3","priming":"3b","vocabulary_in_context":"6","listening":"7","reading":"8","guided_practice":"9","independent_practice":"9","speaking":"10","planning":"10b","final_task":"10b","reporting":"10c","task_repetition":"10d","reflection":"10d","writing":"11","writing_review":"11","review":"12","homework":"12"}
RMAP={"recall":"free_writing","vocabulary_recall":"free_writing"}
def task(t):
    i=t["id"];ty=t["type"];h='<div class="task" data-id="%s" data-type="%s"><p class="tq"><span class="tid">%s</span> %s</p>'%(i,ty,i,inline(t["prompt"].split("\n")[0]) if ty not in("partner_info_gap",) else "")
    if ty=="partner_info_gap":
        role=t["role"];h='<div class="task card-role" data-id="%s" data-type="%s" data-role="%s" hidden><p class="tq"><span class="tid">%s</span> %s</p>'%(i,ty,role,i,inline(t["prompt"]))
        return h+'<p class="pending">Solo lee tu tarjeta. No la enseñes a tu compañero.</p></div>'
    if ty=="choose_one":
        h+="".join('<label class="opt"><input type="radio" name="%s" value="%s"> %s</label>'%(i,k,esc(o)) for k,o in enumerate(t["options"]))
    elif ty in("fill_blank",):
        h+='<div class="blanks">'+"".join('<input type="text" class="bl" data-k="%d" aria-label="Espacio %d" autocomplete="off" autocapitalize="off" spellcheck="false">'%(k,k+1) for k in range(t["blanks"]))+"</div>"
        if t.get("hints"):h+='<details><summary>Pista</summary><ul>'+"".join("<li>%s</li>"%inline(x) for x in t["hints"])+"</ul></details>"
    elif ty in("short_answer","free_writing","planning_notes","report_back"):
        if t.get("support"):h+='<p class="sup">'+" · ".join(esc(x) for x in t["support"])+"</p>"
        h+='<textarea rows="%d" aria-label="Tu respuesta" spellcheck="false"></textarea>'%(6 if ty=="free_writing" else 3)
    elif ty=="true_false_not_said":
        for k,l in enumerate("abc"):
            h+='<div class="tf"><span>%s)</span>'%l+"".join('<label class="opt"><input type="radio" name="%s%s" value="%d"> %s</label>'%(i,l,j,esc(o)) for j,o in enumerate(t["options"]))+"</div>"
    elif ty=="self_check":
        h+="".join('<label class="opt"><input type="radio" name="%s" value="%d"> %s</label>'%(i,k,esc(o)) for k,o in enumerate(t["options"]))
    else: # open_speaking, partner_task, listen_repeat: done marker + optional note
        h+='<label class="opt"><input type="checkbox" class="done"> Hecho</label>'
    if t.get("note"):h+='<p class="sup">%s</p>'%inline(t["note"])
    return h+"</div>"
CSS="""<style>
.pil .story{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px;margin:12px 0}
.pil .step{border:1px solid var(--line);border-radius:12px;padding:14px;margin:14px 0;background:#fff}
.pil .task{border-top:1px dashed var(--line);margin-top:12px;padding-top:10px}
.pil .tid{display:inline-block;background:var(--sage);border-radius:6px;padding:0 6px;font-size:.8em;margin-inline-end:6px}
.pil .opt{display:block;padding:10px 6px;min-height:44px}.pil .opt input{margin-inline-end:8px;transform:scale(1.3)}
.pil .bl{font:inherit;padding:10px;margin:4px 6px 4px 0;width:min(11em,45%);border:1px solid var(--line);border-radius:8px}
.pil textarea{width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid var(--line);border-radius:8px}
.pil .bar{height:12px;background:var(--sage);border-radius:6px;overflow:hidden}.pil .bar i{display:block;height:100%;width:0;background:var(--green,#2d6a4f)}
.pil .tf{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px}.pil .sup{color:#555;font-size:.92em}
.pil .ar{direction:rtl;text-align:right;font-family:'Tajawal','IBM Plex Sans Arabic',sans-serif}
.pil button{min-height:44px;padding:8px 14px;font:inherit;border-radius:8px;border:1px solid var(--line);background:#fff;cursor:pointer;margin:4px 6px 4px 0}
.pil .sticky{position:sticky;top:0;background:var(--bg,#fff);padding:8px 0;z-index:2}
</style>"""
JS="""<script>(function(){var K="swm_pilot_A2.2-S1_v1",D={};try{D=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
var root=document.querySelector(".pil"),tasks=[].slice.call(root.querySelectorAll(".task")),msg=root.querySelector("#sv");
function val(t){var id=t.dataset.id,ty=t.dataset.type;
 if(ty=="choose_one"||ty=="self_check"){var r=t.querySelector("input:checked");return r?r.value:null}
 if(ty=="fill_blank"){var b=[].map.call(t.querySelectorAll(".bl"),function(x){return x.value});return b.some(function(x){return x.trim()})?b:null}
 if(ty=="short_answer"||ty=="free_writing"||ty=="planning_notes"||ty=="report_back"){var a=t.querySelector("textarea").value;return a.trim()?a:null}
 if(ty=="true_false_not_said"){var o={},n=0;["a","b","c"].forEach(function(l){var r=t.querySelector("input[name="+id+l+"]:checked");if(r){o[l]=r.value;n++}});return n?o:null}
 if(ty=="partner_info_gap")return null;
 return t.querySelector(".done").checked?true:null}
function put(t,v){var id=t.dataset.id,ty=t.dataset.type;if(v==null)return;
 if(ty=="choose_one"||ty=="self_check"){var r=t.querySelector("input[value='"+v+"']");if(r)r.checked=true}
 else if(ty=="fill_blank"){[].forEach.call(t.querySelectorAll(".bl"),function(x,i){x.value=v[i]||""})}
 else if(ty=="short_answer"||ty=="free_writing"||ty=="planning_notes"||ty=="report_back")t.querySelector("textarea").value=v;
 else if(ty=="true_false_not_said"){for(var l in v){var r=t.querySelector("input[name="+id+l+"][value='"+v[l]+"']");if(r)r.checked=true}}
 else t.querySelector(".done").checked=true}
function bar(){var n=0,tot=0;tasks.forEach(function(t){if(t.dataset.type=="partner_info_gap"||t.dataset.rev)return;tot++;if(D[t.dataset.id]!=null)n++});
 root.querySelector("#pn").textContent=n+" de "+tot;root.querySelector(".bar i").style.width=(tot?100*n/tot:0)+"%"}
function save(){try{localStorage.setItem(K,JSON.stringify(D));msg.textContent="Guardado en este dispositivo."}catch(e){msg.textContent="No se pudo guardar en este dispositivo."}bar()}
tasks.forEach(function(t){if(t.dataset.type=="partner_info_gap")return;put(t,D[t.dataset.id]);
 t.addEventListener("input",function(){var v=val(t);if(v==null)delete D[t.dataset.id];else D[t.dataset.id]=v;save()});
 t.addEventListener("change",function(){var v=val(t);if(v==null)delete D[t.dataset.id];else D[t.dataset.id]=v;save()})});
function role(r){[].forEach.call(root.querySelectorAll(".card-role"),function(c){c.hidden=c.dataset.role!=r});D._role=r;try{localStorage.setItem(K,JSON.stringify(D))}catch(e){}}
[].forEach.call(root.querySelectorAll("[data-role-btn]"),function(b){b.addEventListener("click",function(){role(b.dataset.roleBtn)})});if(D._role)role(D._role);
root.querySelector("#clr").addEventListener("click",function(){if(confirm("¿Borrar todas tus respuestas de este dispositivo?")){try{localStorage.removeItem(K)}catch(e){}location.reload()}});
root.querySelector("#dl").addEventListener("click",function(){var s="Mis respuestas: A2.2-S1 Antes y ahora (borrador)\\n\\n";tasks.forEach(function(t){var v=D[t.dataset.id];if(v!=null)s+=t.dataset.id+": "+(typeof v=="object"?JSON.stringify(v):v)+"\\n"});
 var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([s],{type:"text/plain;charset=utf-8"}));a.download="mis-respuestas-A2.2-S1.txt";document.body.appendChild(a);a.click();a.remove()});
var rs=root.querySelector("#rs");function dues(){var st=D._start;root.querySelector("#rd").textContent=st?"Empezaste el "+new Date(st).toLocaleDateString("es"):"";[].forEach.call(root.querySelectorAll("[data-rev]"),function(t){var e=t.querySelector(".due"),n=+t.dataset.due;if(!st){e.textContent="(día "+n+")";return}var at=st+n*864e5;e.textContent=Date.now()>=at?"(listo: día "+n+")":"(desde el "+new Date(at).toLocaleDateString("es")+")"})}
if(rs)rs.addEventListener("click",function(){D._start=Date.now();save();dues()});dues();
bar()})()</script>"""
def render(rec):
    by={}
    for t in rec["tasks"]:by.setdefault(STAGE[t["stage"]],[]).append(t)
    h='<section class="blk pil lesson"><h1>%s</h1><p><span class="badge">%s</span> <span class="badge s">Borrador: sin revisión académica independiente</span></p>'%(esc(rec["title"]),esc(rec["session_id"]))
    h+='<p class="pending">Tus respuestas se guardan solo en este dispositivo. No hay corrección automática: tu profesor revisa y da la puntuación. No escribas datos privados.</p>'
    h+='<div class="sticky"><div class="bar" role="progressbar" aria-label="Progreso"><i></i></div><p>Respondidas: <strong id="pn"></strong> · <span id="sv" aria-live="polite"></span></p></div>'
    h+='<div class="story">%s</div>'%paras(rec["story"])
    for s in rec["steps"]:
        k=re.match(r"(\d+[a-z]?)\.",s["title"]).group(1)
        h+='<section class="step" id="p%s"><h2>%s</h2>'%(k,esc(s["title"]))
        txt=s["text"]
        h+=paras(txt)
        if s.get("arabic_hint"):h+='<details><summary>Ayuda en árabe</summary><p class="ar" lang="ar" dir="rtl">%s</p></details>'%esc(s["arabic_hint"])
        if k=="7":h+='<div class="pending"><strong>Estado del vídeo:</strong> no hay vídeo verificado. %s</div>'%esc(rec["video"]["note"])
        if k=="8":h+='<div class="story">%s</div>'%paras(rec["reading"]["text"])
        if k=="10":h+='<p>Elige tu papel:</p><button type="button" data-role-btn="A">Soy estudiante A</button><button type="button" data-role-btn="B">Soy estudiante B</button>'
        for t in by.get(k,[]):h+=task(t)
        h+="</section>"
    rv=rec.get("spaced_review",[])
    if rv:
        h+='<section class="step" id="rev"><h2>Repaso espaciado</h2><p>%s</p><p><button type="button" id="rs">Empezar mis repasos hoy</button> <span id="rd" class="sup"></span></p>'%esc(rec.get("spaced_review_note",""))
        for r in rv:
            t=dict(r);t["type"]=RMAP.get(t["type"],t["type"]);x=task(t).replace('<div class="task"','<div class="task" data-rev="1" data-due="%d"'%r["due_after_days"],1)
            h+=x.replace('<p class="tq">','<p class="tq"><em class="due"></em> ',1)
        h+="</section>"
    h+='<p><button type="button" id="dl">Descargar mis respuestas (.txt)</button><button type="button" id="clr">Borrar mis respuestas</button></p>'
    return CSS+h+"</section>"+JS
