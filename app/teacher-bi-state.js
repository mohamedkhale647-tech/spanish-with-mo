// teacher-bi-state.js — single normalized data source + sanitization
export const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function clean(v){let s=String(v??"");try{s=s.replace(/\uFFFD/g,"").replace(/«ل\/ل»/g,"").replace(/Ã¡/g,"á").replace(/Ã©/g,"é").replace(/Ã­/g,"í").replace(/Ã³/g,"ó").replace(/Ãº/g,"ú").replace(/Ã±/g,"ñ").replace(/Â¿/g,"¿").replace(/Â¡/g,"¡")}catch(e){}return s}
export const ts=v=>{try{if(!v)return 0;if(typeof v==="number")return v;if(v.toMillis)return v.toMillis();if(v.seconds)return v.seconds*1000;const n=Date.parse(v);return isNaN(n)?0:n}catch(e){return 0}};
export const dayKey=t=>t?new Date(t).toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"}):"";
export const nameOf=s=>clean(s.name||s.nombre||s.displayName||(s.email||"").split("@")[0]||s.id);
export const emailOf=s=>(s.email||s.correo||"").toLowerCase();
export const levelOf=s=>s.level||s.nivel||"B1.1";
export const groupOf=s=>s.group||s.grupo||s.groupId||"";
export const isTest=s=>/test|prueba|example/i.test(nameOf(s)+" "+emailOf(s));
export const normGroup=g=>String(g||"").trim().replace(/^grupo\s+/i,"").toUpperCase();
export const groupKey=s=>normGroup(groupOf(s));
// One normalized store: groups/students/attendance/submissions (+absences)
export const store={groups:[],students:[],attendance:[],submissions:[],absences:[],studentCol:"students"};
export function setData({students=[],submissions=[],attendance=[],absences=[],studentCol="students"}={}){
  store.students=students.filter(s=>!isTest(s));store.submissions=submissions;store.attendance=attendance;store.absences=absences;store.studentCol=studentCol;
  store.groups=[...new Set(store.students.map(groupKey).filter(Boolean))];return store}
