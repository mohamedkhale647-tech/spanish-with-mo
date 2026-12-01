(function(){
var L="es";try{L=localStorage.getItem("swm_lang")||"es"}catch(e){}
if(L!=="en"&&L!=="ar")return;
var D=null,LC=null,busy=false;
function norm(s){return s.replace(/\s+/g," ").trim()}
function tr(s){if(!D)return null;var k=norm(s);if(!k)return null;var r=D[k];if(r==null){r=LC[k.toLowerCase()]}
 if(r==null){var m=/^Demasiados intentos\. Espera (\d+) min e inténtalo otra vez\.$/.exec(k);if(m)r=L==="ar"?"محاولات كتير. استنى "+m[1]+" دقيقة وحاول تاني.":"Too many attempts. Wait "+m[1]+" min and try again."}
 if(r==null){var m2=/^Entraste como (.+)\. $/.exec(s)}
 return r}
var AT=["placeholder","aria-label","title","alt"];
function walk(n){
 if(n.nodeType===3){var p=n.parentNode;if(p&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;var v=n.nodeValue,r=tr(v);if(r!=null&&r!==v.trim()){var m=/^(\s*)[\s\S]*?(\s*)$/.exec(v);n.nodeValue=m[1]+r+m[2]}return}
 if(n.nodeType!==1)return;
 AT.forEach(function(a){if(n.hasAttribute&&n.hasAttribute(a)){var r=tr(n.getAttribute(a));if(r!=null)n.setAttribute(a,r)}});
 for(var c=n.firstChild;c;c=c.nextSibling)walk(c)}
function run(){if(!D||busy)return;busy=true;try{walk(document.body)}finally{busy=false}}
var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,30)}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});
fetch("/app/ui-i18n.json").then(function(r){return r.json()}).then(function(j){D=j[L]||{};LC={};Object.keys(D).forEach(function(k){LC[k.toLowerCase()]=D[k]});run()});
})();
