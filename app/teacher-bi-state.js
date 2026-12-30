// teacher-bi-state.js — single normalized data source + sanitization
// swm-bi-state-shape-visible-20261229: los ayudantes compartidos del profesor
// (Tareas/Rendimiento/Herramientas/Acceso) validan la forma antes de pintar:
// un objeto nunca sale como [object Object], el nivel ausente no se inventa
// B1.1 y «latest@» ya no se esconde como cuenta de prueba.
const objB=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:null;
const txtB=v=>typeof v==="string"?v.trim():"";
export const esc=v=>(typeof v==="string"||typeof v==="number"?String(v):"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function clean(v){if(typeof v!=="string")return "";let s=v;try{s=s.replace(/\uFFFD/g,"").replace(/«ل\/ل»/g,"").replace(/Ã¡/g,"á").replace(/Ã©/g,"é").replace(/Ã­/g,"í").replace(/Ã³/g,"ó").replace(/Ãº/g,"ú").replace(/Ã±/g,"ñ").replace(/Â¿/g,"¿").replace(/Â¡/g,"¡")}catch(e){}return s}
// swm-fecha-visible-20261229: marcas del servidor en UTC sin zona; sin la
// Z se leían como hora local y «hace N días»/orden salían corridos.
export const ts=v=>{try{if(!v)return 0;
 if(typeof v==="number")return Number.isFinite(v)&&v>0?v:0;
 if(typeof v==="object"){if(typeof v.toMillis==="function"){const n=v.toMillis();return Number.isFinite(n)&&n>0?n:0}
  const sec=typeof v.seconds==="number"?v.seconds:Number(txtB(v.seconds));
  return Number.isFinite(sec)&&sec>0?sec*1000:0}
 let s=txtB(v);if(!s)return 0;const m=s.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)(\.\d+)?$/);
 if(m)s=m[1]+"T"+m[2]+(m[3]||"")+"Z";
 const n=Date.parse(s);return isNaN(n)||n<=0?0:n}catch(e){return 0}};
export const dayKey=t=>{const n=typeof t==="number"&&Number.isFinite(t)&&t>0?t:0;
 if(!n)return "";try{const k=new Date(n).toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 return /^\d{4}-\d{2}-\d{2}$/.test(k)?k:""}catch(e){return ""}};
export const emailOf=s=>{const o=objB(s)||{};return (txtB(o.email)||txtB(o.correo)).toLowerCase()};
export const nameOf=s=>{const o=objB(s)||{};
 return clean(txtB(o.name)||txtB(o.nombre)||txtB(o.displayName)).trim()
  ||emailOf(o).split("@")[0]
  ||(typeof o.id==="string"||typeof o.id==="number"?String(o.id).trim():"")
  ||"Alumno"};
export const levelOf=s=>{const o=objB(s)||{};const x=(txtB(o.level)||txtB(o.nivel)).toUpperCase();
 return x==="B1"?"B1.1":/^(A1|A2|B1|B2)\.[123]$/.test(x)?x:"Nivel sin confirmar"};
export const groupOf=s=>{const o=objB(s)||{};
 return clean(txtB(o.group)||txtB(o.grupo)||(typeof o.groupId==="string"||typeof o.groupId==="number"?String(o.groupId).trim():"")).trim()};
export const isTest=s=>{const e=emailOf(s),local=e.split("@")[0]||"";
 return /(^|[._+-])(test|prueba|example)\d*([._+-]|$)/.test(local)
  ||/@example\./.test(e)
  ||/^(test|prueba|example)\b/i.test(nameOf(s))};
export const normGroup=g=>txtB(g).replace(/^grupo\s+/i,"").toUpperCase();
export const groupKey=s=>normGroup(groupOf(s));
// One normalized store: groups/students/attendance/submissions (+absences)
export const store={groups:[],students:[],attendance:[],submissions:[],absences:[],studentCol:"students"};
const rowsB=v=>Array.isArray(v)?v.filter(x=>objB(x)):[];
export function setData(input={}){
  const o=objB(input)||{};
  const seen=new Set();
  store.students=rowsB(o.students).filter(s=>!isTest(s)).filter(s=>{
    const k=emailOf(s)||(typeof s.id==="string"||typeof s.id==="number"?String(s.id).trim():"");
    if(!k)return true;if(seen.has(k))return false;seen.add(k);return true});
  store.submissions=rowsB(o.submissions);store.attendance=rowsB(o.attendance);store.absences=rowsB(o.absences);
  store.studentCol=txtB(o.studentCol)||"students";
  store.groups=[...new Set(store.students.map(groupKey).filter(Boolean))];return store}
