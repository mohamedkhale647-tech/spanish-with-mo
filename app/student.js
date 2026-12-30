import{initializeApp,getApps,getApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getAuth,onAuthStateChanged,signOut,updateProfile,sendPasswordResetEmail}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{getFirestore,collection,getDocs,doc,getDoc,setDoc,addDoc,updateDoc,serverTimestamp,query,where}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const cfg={"apiKey": "AIzaSyBkmGEDq2y5RAfosAa2s8s-CXZB5AcCJ_8", "authDomain": location.hostname, "projectId": "spanish-with-mo", "storageBucket": "spanish-with-mo.firebasestorage.app", "messagingSenderId": "85190649792", "appId": "1:85190649792:web:e94c558f052ca5ef8bca25"};
const app=getApps().length?getApp():initializeApp(cfg),auth=getAuth(app),db=getFirestore(app);
const $=id=>document.getElementById(id);
// swm-install-visible-20261229: capture the browser install offer as soon as
// this module loads. The button itself lives in Configuración; wiring it in
// Perfil (where #installApp does not exist) threw and killed Perfil save.
let deferredInstallPrompt=null;
const installStandalone=()=>window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
const paintInstallStatus=msg=>{const st=$("installStatus");if(st&&msg)st.textContent=msg};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstallPrompt=e;paintInstallStatus("Tu navegador permite añadir Spanish with Mo ahora: pulsa el botón.")});
window.addEventListener("appinstalled",()=>{deferredInstallPrompt=null;paintInstallStatus("Spanish with Mo ya está en tu pantalla de inicio ✓")});
export const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean=v=>String(v??"").replace(/�/g,"").replace(/«ل\/ل»/g,"");
// swm-score-visible-20261229: una entrega sin nota (null/"") no es un 0.
// Number(null)===0 bajaba la nota media y contaba como "con nota".
const scoreOf=x=>{const v=x&&x.score;if(v===null||v===undefined||v===""||typeof v==="boolean")return null;const n=Number(v);return Number.isFinite(n)&&n>=0&&n<=10?n:null};
const scoresOf=arr=>(arr||[]).map(scoreOf).filter(n=>n!==null);
// swm-home-counts-visible-20261229: un conteo roto del servidor no es un
// número real: NaN/negativo/booleano = no cargado, nunca «NaN avisos» ni
// más de 8/8 sesiones. Los enlaces de aviso solo pueden ser del sitio.
const countOf=v=>{if(v===null||v===undefined||v===""||typeof v==="boolean")return null;const n=Number(v);return Number.isFinite(n)&&n>=0?Math.floor(n):null};
// swm-open-sessions-visible-20261229: una fila rota de group_content no
// abre ni bloquea sesiones reales. Antes session=99 contaba en el «/8» y
// hacía que las 8 sesiones parecieran «Aún no», visible="false" (texto)
// contaba como abierta y locked se ignoraba. Solo cuentan sesiones
// enteras 1-8 del grupo propio; un bloqueo explícito gana a una copia
// abierta duplicada.
const flagOff=v=>v===false||v===0||(typeof v==="string"&&/^(false|no|0)$/i.test(v.trim()));
const flagOn=v=>v===true||v===1||(typeof v==="string"&&/^(true|si|sí|1)$/i.test(v.trim()));
const openSessionsOf=(rows,grp)=>{const g=typeof grp==="string"?grp.trim():"";const open=new Set(),blocked=new Set();if(!g||!Array.isArray(rows))return open;for(const x of rows){if(!x||typeof x!=="object")continue;const xgRaw=x.group??x.grupo;const xg=typeof xgRaw==="string"?xgRaw.trim():"";if(xg!==g)continue;const raw=x.session??x.sesion??x.session_num;if(typeof raw==="boolean"||raw===null||raw===undefined||raw==="")continue;const n=Number(raw);if(!Number.isInteger(n)||n<1||n>8)continue;if(flagOff(x.visible)||flagOn(x.locked)||flagOff(x.assigned))blocked.add(n);else open.add(n)}blocked.forEach(n=>open.delete(n));return open};
// swm-session-state-visible-20261229: «no cargado» no es «abierta» y
// «aún no» no ofrece Abrir. Antes, si group_content fallaba, Inicio,
// Recursos, Biblioteca y Mi aprendizaje pintaban la etiqueta verde y el
// enlace activo como si Mo hubiera abierto la sesión; Progreso decía
// «Pendiente» sin haberlo comprobado. Sin ninguna sesión abierta se
// mantiene el comportamiento anterior (sin ritmo asignado = disponible).
const profileText=v=>typeof v==="string"?clean(v).trim():"";
const levelOf=p=>{const t=profileText(p&&(p.level||p.nivel)).toUpperCase();return /^[AB][12]\.[123]$/.test(t)?t:""};
const groupOf=p=>profileText(p&&(p.group||p.grupo));
const sessionStateOf=(open,error,n)=>error?"sin-cargar":(open.has(n)||!open.size)?"abierta":"cerrada";
const sessionTagOf=(open,error,n,openLabel)=>{const st=sessionStateOf(open,error,n);return st==="sin-cargar"?" · Estado no cargado":st==="cerrada"?" · Aún no":open.size?" · "+(openLabel||"Abierta"):""};
// swm-session-links-visible-20261229: ningún enlace de sesión promete abrir
// lo que Mo aún no abrió para el grupo ni lo que no se pudo comprobar. Si el
// alumno ya empezó esa sesión (actividad/entrega/asistencia confirmada), la
// revisión sigue disponible; el resto sale desactivado con el motivo visible.
const sessionActionOf=(open,error,x,cls,label,started=false)=>{const st=sessionStateOf(open,error,x.n);
 const aria=label==="Abrir sesión"||label==="Abrir"||label==="Repasar"||label==="Repasar esta sesión"?`${label==="Abrir"?"Abrir sesión":label==="Repasar"||label==="Repasar esta sesión"?"Repasar sesión":label} 0${x.n}: ${esc(x.t)}`:label==="Continuar"?`Continuar con la sesión 0${x.n}: ${esc(x.t)}`:label==="Abrir material"?`Abrir material de la sesión 0${x.n}: ${esc(x.t)}`:`${label} · Sesión 0${x.n}: ${esc(x.t)}`;
 if(started||st==="abierta")return `<a class="btn ${cls}" href="/sesiones/b1/b1-1/0${x.n}/" aria-label="${aria}">${label} <span aria-hidden="true">→</span></a>`;
 return `<button class="btn ${cls} is-locked" type="button" disabled aria-disabled="true" aria-label="Sesión 0${x.n}: ${st==="sin-cargar"?"estado no cargado":"aún no abierta"}">${st==="sin-cargar"?"Estado no cargado":"Aún no abierta"}</button>`};
const sessionNoteOf=(open,error,n,started=false)=>started||sessionStateOf(open,error,n)==="abierta"?"":`<span class="session-locked-note">${error?"No pudimos comprobar si Mo la abrió. Recarga la página.":"Mo la abre para tu grupo paso a paso."}</span>`;
const sessionAccessOf=(u,p)=>{if(isTeacherUser(u))return"staff";const a=p&&p.access;if(a&&a.state==="active_b11"&&a.sessions==="b1-1")return"active";if(a&&["owner","teacher"].includes(a.state)&&a.sessions==="all")return"staff";if(a&&a.state==="assistant"&&a.sessions==="groups")return"assistant";return"none"};
const sessionResultNumOf=url=>{const m=String(url||"").match(/^\/(?:sesiones\/b1\/b1-1\/0([1-8])|es\/clase\/b11-s0([1-8])-[a-z0-9-]+)\/?(?:[?#].*)?$/);return m?Number(m[1]||m[2]):0};
// swm-pagos-visible-20261229 + swm-pagos-demo-visible-20261229 + swm-task1-closure-20261229: un monto
// roto no es un precio y «no pagado» no es pagado. El plan solo se pinta
// con total real >0; la cuota demo es la mitad de ese total, pero Mohamed
// decidió el 2026-12-29 no aprobarla todavía: se etiqueta demo/por
// confirmar, nunca como política aprobada. Un estado desconocido es
// «Sin confirmar», nunca el texto crudo ni un verde inventado.
const moneyOf=v=>{if(v===null||v===undefined||v===""||typeof v==="boolean"||typeof v==="object")return null;const n=Number(v);return Number.isFinite(n)&&n>0?Math.round(n*100)/100:null};
const moneyTxt=n=>Number.isInteger(n)?String(n):n.toFixed(2);
const currencyOf=v=>{const t=typeof v==="string"?v.trim().slice(0,12):"";return /^[\p{L}$€£¥. ]+$/u.test(t)?t:""};
const payStateOf=(v,fallback)=>{const fb=fallback||"Pendiente";const fbCls=fb==="Registrado"?"is-paid":"is-pending";
 if(v===null||v===undefined||(typeof v==="string"&&!v.trim()))return{label:fb,cls:fbCls};
 if(typeof v!=="string")return{label:"Sin confirmar",cls:"is-neutral"};
 const t=v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
 if(/^(no pagad|sin pagar|impag|no pago|por pagar|pend|en espera)/.test(t))return{label:"Pendiente",cls:"is-pending"};
 if(/^(vencid|atrasad)/.test(t))return{label:"Vencido",cls:"is-pending"};
 if(/^parcial/.test(t))return{label:"Parcial",cls:"is-pending"};
 if(/^registrad/.test(t))return{label:"Registrado",cls:"is-paid"};
 if(/^(pagad|complet|confirmad|ok$)/.test(t))return{label:"Pagado",cls:"is-paid"};
 return{label:"Sin confirmar",cls:"is-neutral"}};
const safeSiteLink=v=>{const t=String(v||"").trim();return /^\/(?!\/)/.test(t)&&!/[\s\\]/.test(t)?t:""};
/* swm-schedule-visible-20261229: el catálogo no lleva fechas. La próxima
   clase sale solo de una clase real programada para el grupo; sin clase
   programada se dice «Fecha por confirmar», nunca una fecha inventada. */
export const SESSIONS=[{n:1,t:"Anécdotas",slug:"b11-s01-anecdotas"},{n:2,t:"Antes y ahora",slug:"b11-s02-antes-y-ahora"},{n:3,t:"Metas y sueños",slug:"b11-s03-metas-y-suenos"},{n:4,t:"¿Qué harías tú?",slug:"b11-s04-harias-tu"},{n:5,t:"Una oportunidad inesperada",slug:"b11-s05-oportunidad"},{n:6,t:"Quiero que…",slug:"b11-s06-quiero-que"},{n:7,t:"Te recomiendo que…",slug:"b11-s07-te-recomiendo-que"},{n:8,t:"Mi evaluación B1.1",slug:"b11-s08-evaluacion"}];
const slotText=v=>typeof v==="string"?clean(v).trim():"";
const slotDayOf=x=>validDayStr(x&&(x.date||x.fecha||x.start_at||x.starts_at));
const slotTimeOf=x=>{const m=(slotText(x&&(x.time||x.hora))||slotText(x&&(x.start_at||x.starts_at)).slice(11,16)).match(/^([01]\d|2[0-3]):[0-5]\d/);return m?m[0]:""};
const slotStateOf=x=>{const st=(slotText(x&&(x.status||x.estado))).toLowerCase();return /cancel/.test(st)?"cancelada":/aplaz|pospuest|postpon/.test(st)?"aplazada":/hecha|realizada|complet|done|finaliz/.test(st)?"hecha":/vivo|live|curso/.test(st)?"en vivo":(!st||/program|scheduled|pendiente|activa|active/.test(st))?"programada":"sin confirmar"};
const slotSessionOf=x=>{const raw=x&&(x.session??x.sesion??x.session_num);const n=typeof raw==="boolean"||raw===""||raw==null?null:Number(raw);if(Number.isInteger(n)&&n>=1&&n<=8)return n;const m=String((x&&(x.title||x.titulo||x.topic))||"").match(/Sesión 0?([1-8])\b/);return m?Number(m[1]):null};
const slotEndOf=x=>{const e=slotText(x&&(x.ends_at||x.end_at));const m=e.slice(11,16).match(/^([01]\d|2[0-3]):[0-5]\d/);return m?m[0]:""};
const classSlotsOf=(rows,group)=>{const g=slotText(group);if(!g||!Array.isArray(rows))return[];
 const mapped=rows.filter(x=>x&&typeof x==="object"&&!Array.isArray(x)).map(x=>({id:slotText(x.id),day:slotDayOf(x),time:slotTimeOf(x),end:slotEndOf(x),title:slotText(x.title)||slotText(x.titulo)||"Clase Zoom",group:slotText(x.group)||slotText(x.grupo),state:slotStateOf(x),session:slotSessionOf(x),zoom:slotText(x.zoom_url1)||slotText(x.zoom_url)||""})).filter(x=>x.day&&x.group===g);
 const active=new Set(mapped.filter(x=>x.state!=="cancelada").map(x=>[x.day,x.time,x.title,x.group].join("|")));
 const seen=new Set();
 return mapped.filter(x=>{const base=[x.day,x.time,x.title,x.group].join("|");if(x.state==="cancelada"&&active.has(base))return false;const key=x.id?"id:"+x.id:base+"|"+x.state+"|"+(x.session||"");if(seen.has(key))return false;seen.add(key);return true})
  .sort((a,b)=>a.day.localeCompare(b.day)||a.time.localeCompare(b.time)||(a.state==="cancelada")-(b.state==="cancelada")||a.title.localeCompare(b.title))};
// D38: próxima = fecha Y hora (Cairo). Una clase de hoy ya terminada
// (fin = ends_at o inicio+120min) deja de ser «próxima»; la que está
// en curso sigue siendo la próxima/actual. Aplazada con fecha futura sí.
const cairoNowStr=()=>{try{const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;return `${g("year")}-${g("month")}-${g("day")}T${g("hour")==="24"?"00":g("hour")}:${g("minute")}`}catch(e){return new Date().toISOString().slice(0,16)}};
const slotEndStr=x=>{if(!x||!x.day)return"";const addDays=(d,n)=>{const t=new Date(d+"T12:00:00Z");t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
 if(x.end)return (x.time&&x.end<=x.time?addDays(x.day,1):x.day)+"T"+x.end;
 if(!x.time)return x.day+"T23:59";const[h,m]=x.time.split(":").map(Number);const t=h*60+m+120;
 return addDays(x.day,Math.floor(t/1440))+"T"+String(Math.floor(t/60)%24).padStart(2,"0")+":"+String(t%60).padStart(2,"0")};
const slotUpcoming=(x,now)=>["programada","en vivo","aplazada"].includes(x.state)&&slotEndStr(x)>now;
const nextClassOf=(slots,today,now=cairoNowStr())=>(Array.isArray(slots)?slots:[]).find(x=>slotUpcoming(x,now))||null;
const sessionClassOf=(slots,n,today,now=cairoNowStr())=>{const mine=(Array.isArray(slots)?slots:[]).filter(x=>x.session===n&&x.state!=="cancelada");
 return mine.find(x=>slotUpcoming(x,now))||mine.filter(x=>slotEndStr(x)<=now).at(-1)||mine[0]||null};
const classWhenOf=x=>x?x.day.slice(8)+"/"+x.day.slice(5,7)+(x.time?" · "+x.time:""):"";
const classTitleOf=x=>x&&x.session?`Sesión 0${x.session} · ${SESSIONS[x.session-1].t}`:(x?x.title:"");
// swm-comunidad-nombre-visible-20261229: destino Comunidad (comunidad del grupo, envío desactivado); Conversación es la práctica oral de la sesión, no esta pantalla.
const NAV=[["Inicio","/panel/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 11l9-8 9 8M5 10v10h14V10\"/></svg>","inicio"],["Mi aprendizaje","/aprendizaje/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Zm0 0a2 2 0 0 0 2 2h13\"/></svg>","aprendizaje"],["Niveles","/niveles/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 20V10M10 20V4M16 20v-7M2 20h20\"/></svg>","niveles"],["Unidades","/unidades/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v7H4zM13 14h7v7h-7z\"/></svg>","unidades"],["Mis sesiones","/sesiones/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 6h16M4 12h16M4 18h10\"/></svg>","sesiones"],["Calendario","/calendario/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 5h18v16H3zM3 10h18M8 3v4M16 3v4\"/></svg>","calendario"],["Tareas","/mis-tareas/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 3h12v18H6zM9 11h6M9 15h4\"/></svg>","tareas"],["Progreso","/progreso/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 20V10M10 20V4M16 20v-7M22 20H2\"/></svg>","progreso"],["Repaso","/repaso/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 12a8 8 0 1 1 2.3 5.6M4 22v-5h5\"/></svg>","repaso"],["Notificaciones","/notificaciones/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 16v-5a6 6 0 0 1 12 0v5l2 3H4zM10 21a2 2 0 0 0 4 0\"/></svg>","notificaciones"],["Comunidad","/comunidad/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z\"/></svg>","conversacion"],["Asistente","/asistente/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3v3M5 8h14v11H5zM9 13h.01M15 13h.01M9 17h6\"/></svg>","asistente"],["Perfil","/perfil/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c1-4 4-6 8-6s7 2 8 6\"/></svg>","perfil"],["Configuración","/configuracion/","<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z\"/></svg>","configuracion"]];
// swm-fecha-visible-20261229: las marcas del servidor vienen en UTC
// («2026-12-29 10:00:00» o ISO sin zona). Sin la Z el navegador las leía
// como hora local y luego fmt las movía otra vez a El Cairo: la fecha de
// una entrega/aviso podía salir corrida un día. Fecha sola = ese día.
const ts=v=>{if(!v)return null;if(v.toDate)return v.toDate();if(v.seconds!=null)return new Date(v.seconds*1000);
 let s=String(v).trim();const m=s.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)(\.\d+)?$/);
 if(m)s=m[1]+"T"+m[2]+(m[3]||"")+"Z";
 const d=new Date(s);return isNaN(d)?null:d};
const fmt=v=>{const d=ts(v);return d?d.toLocaleDateString("es-ES",{timeZone:"Africa/Cairo",day:"2-digit",month:"2-digit",year:"numeric"}):"—"};
const mine=(x,u)=>{const e=String(u&&u.email||"").trim().toLowerCase(),uid=String(u&&u.uid||"");
 return (!!e&&[x.student_email,x.email,x.studentEmail].some(v=>String(v||"").trim().toLowerCase()===e))||
 (!!uid&&[x.student_id,x.studentId,x.uid,x.created_by_id].some(v=>String(v||"")===uid))};
// swm-notify-shape-visible-20261229: un aviso roto no es un aviso vacío
// ni leído. items que no es lista = no cargado (alerta), nunca «sin
// avisos»; duplicados cuentan una vez; título/cuerpo/tipo solo texto
// (nunca [object Object]); read_at="false" o fecha inválida = sin leer.
const notifyText=v=>typeof v==="string"?clean(v).trim():"";
const notifyId=v=>(typeof v==="string"||typeof v==="number")&&String(v).trim()?String(v).trim():"";
const notifyRead=v=>v===true||!!ts(v);
const notifyItemsOf=rows=>{if(!Array.isArray(rows))return null;const seen=new Set(),out=[];
 for(const n of rows){if(!n||typeof n!=="object"||Array.isArray(n))continue;const id=notifyId(n.id);
  if(id&&seen.has(id))continue;if(id)seen.add(id);
  out.push({...n,_id:id,_title:notifyText(n.title)||"Aviso de Mo",_body:notifyText(n.body),_type:notifyText(n.type),_read:notifyRead(n.read_at)})}
 return out};

// swm-directorio-visible-20261229: el directorio no inventa nivel ni
// cuenta dos veces a la misma persona. Una fila rota no se pinta como
// [object Object], un pendiente/suspendido no parece activo y, si la
// tarjeta propia no aparece, no se dice que no hay estudiantes.
const directoryText=(v,max=80)=>typeof v==="string"?clean(v).trim().slice(0,max):"";
const directoryLevel=v=>{const t=directoryText(v,12).toUpperCase().replace(/\s+/g,"");return /^[AB][12](\.[123])?$/.test(t)?t:""};
const directoryStatus=v=>{const t=directoryText(v,40).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 if(/^(active|activo|activa|activado|activada)$/.test(t))return{label:"Activo",cls:"is-active"};
 if(/^(pending|pendiente|en espera|por aprobar)$/.test(t))return{label:"Pendiente",cls:"is-pending"};
 if(/^(suspended|suspendido|suspendida|bloqueado|bloqueada)$/.test(t))return{label:"Suspendido",cls:"is-pending"};
 if(/^(inactive|inactivo|inactiva)$/.test(t))return{label:"Inactivo",cls:"is-neutral"};
 return{label:"Sin confirmar",cls:"is-neutral"}};
const directoryTestEmail=v=>{const e=directoryText(v,160).toLowerCase();return /(^|[._+-])(test|prueba)\d*([._+-]|@|$)/.test(e)||/@example\./.test(e)};
const directoryStudentsOf=(rows,teacherView,u)=>{if(!Array.isArray(rows))return null;const byKey=new Map();
 for(const x of rows){if(!x||typeof x!=="object"||Array.isArray(x))continue;
  if(directoryTestEmail(x.email)||(!teacherView&&!mine(x,u)))continue;
  const name=directoryText(x.name||x.nombre)||"Estudiante";
  const level=directoryLevel(x.level||x.nivel),group=directoryText(x.group||x.grupo,60);
  const status=directoryStatus(x.status??x.estado);
  const email=directoryText(x.email,160).toLowerCase(),uid=directoryText(x.uid||x.student_id||x.studentId,120),id=directoryText(x.id,120);
  const key=email?`e:${email}`:uid?`u:${uid}`:id?`i:${id}`:`n:${name.toLowerCase()}|${level}|${group.toLowerCase()}`;
  const item={name,level,group,status,search:[name,level,group,status.label].join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()};
  const prev=byKey.get(key);
  if(!prev)byKey.set(key,item);
  else{const merged={name:prev.name!=="Estudiante"?prev.name:item.name,level:prev.level||item.level,group:prev.group||item.group,status:prev.status.label!=="Sin confirmar"?prev.status:item.status};
   merged.search=[merged.name,merged.level,merged.group,merged.status.label].join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();byKey.set(key,merged)}}
 return[...byKey.values()].sort((a,b)=>(a.group||"~").localeCompare(b.group||"~","es")||a.name.localeCompare(b.name,"es"))};

// swm-asistencia-visible-20261229: asistencia, historial y progreso cuentan
// lo mismo. Duplicados de una sesión cuentan una vez; presente+ausente en la
// misma sesión es «Sin confirmar», nunca una ausencia inventada; un registro
// de una sesión futura todavía no cuenta como asistencia ni ausencia.
const validDayStr=v=>{const m=String(v||"").match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return"";const y=+m[1],mo=+m[2],d=+m[3],dt=new Date(Date.UTC(y,mo-1,d));return dt.getUTCFullYear()===y&&dt.getUTCMonth()===mo-1&&dt.getUTCDate()===d?`${m[1]}-${m[2]}-${m[3]}`:""};
const attendanceDay=x=>validDayStr(x&&(x.date||x.fecha))||(()=>{const d=ts(x&&(x.created_at||x.submitted_at));return d?d.toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"}):""})();
const attendanceSession=x=>{const raw=x&&(x.session??x.sesion);const n=typeof raw==="boolean"||raw===""||raw==null?null:Number(raw);return Number.isInteger(n)&&n>=1&&n<=8?n:null};
const attendanceState=(x,absence)=>{const raw=x&&(x.status??x.estado);const t=typeof raw==="string"?raw.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase():"";
 if(/^(presente|present|asistio|asistencia)$/.test(t))return absence?"Sin confirmar":"Presente";
 if(/^(tarde|late|retraso|con retraso)$/.test(t))return absence?"Sin confirmar":"Tarde";
 if(/^(ausente|absent|falta|no asistio|ausencia)$/.test(t))return"Ausente";
 if(raw==null||(typeof raw==="string"&&!t))return absence?"Ausente":"Presente";
 return"Sin confirmar"};
const attendanceSummary=(attRows,absRows,today)=>{
 const bySession=new Map();let unassigned=0;
 const add=(rows,absence)=>{(Array.isArray(rows)?rows:[]).filter(x=>x&&typeof x==="object").forEach(x=>{const n=attendanceSession(x);if(!n){unassigned++;return}
  const cur=bySession.get(n)||{states:new Set(),futureStates:new Set(),days:[],when:null,whenTs:0};
  const day=attendanceDay(x),state=attendanceState(x,absence);
  if(day&&day>today)cur.futureStates.add(state);else cur.states.add(state);
  if(day)cur.days.push(day);
  const d=ts(x.created_at||x.date||x.fecha);if(d&&d.getTime()>=cur.whenTs){cur.whenTs=d.getTime();cur.when=fmt(d)}
  bySession.set(n,cur)})};
 add(attRows,false);add(absRows,true);
 let present=0,absent=0,conflicts=0,futureRecords=0;
 const rows=SESSIONS.map(s=>{const rec=bySession.get(s.n),states=rec?rec.states:new Set();
  const hasPresent=states.has("Presente")||states.has("Tarde"),hasAbsent=states.has("Ausente");
  let st;
  if(!states.size&&rec&&rec.futureStates.size){st="Próxima · registro anticipado";futureRecords++}
  else if(hasPresent&&hasAbsent){st="Sin confirmar";conflicts++}
  else if(hasAbsent){st="Ausente";absent++}
  else if(states.has("Tarde")){st="Tarde";present++}
  else if(states.has("Presente")){st="Presente";present++}
  else if(states.has("Sin confirmar"))st="Sin confirmar";
  else st="Sin registro";
  const days=rec?[...new Set(rec.days)].sort():[];
  const day=days.filter(d=>d<=today).at(-1)||days[0]||"";
  return{...s,st,day,when:rec&&rec.when?rec.when:""}});
 const registered=present+absent;
 return{rows,present,absent,registered,past:registered,pct:registered?Math.round(100*present/registered):null,conflicts,unassigned,futureRecords}};
// swm-student-error-visible-20261229: el servidor puede devolver códigos,
// nombres internos (D1/Firebase/token) o texto en inglés. Al alumno solo le
// llega una frase útil en español; la guía de validación sí se conserva.
const knownApiMsg=(raw,status)=>{
 const m=String(raw||"").trim().replace(/^\d{3}:\s*/,"").replace(/^Error:\s*/i,"");
 const util=/^(escribe|falta|elige|completa|tu cuenta|no hay cambios|la grabación|formato de audio|audio vacío|solo alumnos|solo entras|solo escribes|esta tarea|tarea de sesión|la entrega|esta grabación|el audio ya|tus tareas aparecen|la comunidad|las notificaciones|zoom es|demasiada|demasiadas|vas muy rápido|espera|ya recibimos|llegaste al límite|no se entendió|la voz ia|la ia no|mensaje muy largo|la foto|foto no válida|máximo 20 fotos|almacenamiento de audios|no se recibió un audio válido)/i.test(m)
  ||/no válid[oa]\b/i.test(m)||/no está publicada para tu grupo/i.test(m)||/no existe$/i.test(m);
 if(m&&util&&!/\b(D1|binding|Firebase|Firestore|token|ruta|método|Workers|settings_|tabla|interno|Failed|Network|fetch|undefined|null|CHAT_ROOMS|AI Search)\b/i.test(m))return m;
 if(status===401)return"vuelve a entrar con tu cuenta";
 if(status===403)return"tu cuenta todavía no tiene acceso a esta parte; Mo activa tu nivel y tu grupo";
 if(status===404)return"esto ya no está disponible";
 if(status===410)return"esto ya se borró; quedan tu nota y los comentarios";
 if(status===429)return"vas muy rápido; espera un minuto y prueba otra vez";
 return"no se confirmó la acción; revisa tu conexión e inténtalo otra vez"};
// swm-server-message-visible-20261229: mensajes de éxito del servidor
// también se validan; nunca se muestra D1/Firebase/token ni inglés crudo.
const knownOkMsg=(raw,fallback)=>{const m=String(raw||"").trim();return m&&m.length<=180&&/^(guardad|enviad|recibid|solicitud|tu |mo |ya |listo|actualizad|marcad|eliminad|publicad)/i.test(m)&&!/\b(D1|binding|Firebase|Firestore|token|ruta|método|Workers|settings_|tabla|interno|Failed|Network|fetch|undefined|null|CHAT_ROOMS|AI Search)\b/i.test(m)?m:fallback};
// swm-api-timeout-visible-20261229: ninguna carga ni envío se queda
// colgado para siempre. La IA tiene más margen; un timeout de escritura
// NO prueba que no llegó, así que se dice «no se confirmó».
async function apiD1(u,method,path,body){
 const ms=String(path).includes("/api/ai/")?45000:15000;
 const ctl=("AbortController" in window)?new AbortController():null;
 let timedOut=false;const timer=ctl?setTimeout(()=>{timedOut=true;ctl.abort()},ms):null;
 try{const t=await Promise.race([u.getIdToken(),
   new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),ms))]);
  const r=await fetch(path,{method,signal:ctl?ctl.signal:undefined,
   headers:{Authorization:"Bearer "+t,"content-type":"application/json"},
   body:body===undefined?undefined:JSON.stringify(body)});
  if(timer)clearTimeout(timer);
  const j=await r.json().catch(()=>({}));
  return r.ok&&j.ok!==false?{ok:true,...j}:{...j,ok:false,error:knownApiMsg(j.error,r.status)}}
 catch(e){if(timer)clearTimeout(timer);
  if(timedOut||(e&&e.message==="timeout"))return{ok:false,timeout:true,
   error:method==="GET"?"la carga tardó demasiado; revisa tu conexión e inténtalo otra vez"
    :"no se confirmó la acción: puede haber llegado; revisa antes de repetirla"};
  return{ok:false,error:"sin conexión ahora; revisa tu internet e inténtalo otra vez"}}}
const withTimeout=(p,ms=10000)=>Promise.race([p,
 new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),ms))]);
async function allInfo(name){try{const s=await withTimeout(getDocs(collection(db,name)));return{rows:s.docs.map(d=>({id:d.id,...d.data()})),error:false}}catch(e){return{rows:[],error:true}}}
async function all(name){return (await allInfo(name)).rows}
const OWNER_EMAILS=["mohammed.kh01093@gmail.com","spanishwithmo.egy@gmail.com"];const TEACHER_EMAILS=OWNER_EMAILS;
export const isTeacherUser=u=>!!u&&(u.emailVerified||
 (u.providerData||[]).some(x=>x.providerId==="google.com"))&&
 TEACHER_EMAILS.includes(String(u.email||"").toLowerCase().replace(/@googlemail\.com$/,"@gmail.com"));
// Consultas propias SIEMPRE: ni el profesor en vista alumno lee
// entregas/notas de otros desde páginas de estudiante. Las páginas
// de gestión del profesor piden la colección explícitamente con all().
async function ownAllInfo(name,u,fields=["student_email","email","student_id","uid","created_by_id"]){
 const seen=new Map(),email=String(u.email||"").toLowerCase();let tries=0,ok=0;
 for(const f of fields){
  for(const v of (f==="student_id"||f==="uid"||f==="created_by_id")?[u.uid]:[email,u.email]){
   tries++;
   try{const s=await withTimeout(getDocs(query(collection(db,name),where(f,"==",v))));ok++;
    s.docs.forEach(d=>seen.set(d.id,{id:d.id,...d.data()}))}catch(e){}
  }
 }
 return{rows:[...seen.values()].filter(x=>mine(x,u)),error:tries>0&&ok===0};
}
async function ownAll(name,u,fields){return (await ownAllInfo(name,u,fields)).rows}
async function groupAllInfo(name,u,group){
 // Sin grupo no se lee toda la colección: eso exponía avisos/contenido de
 // otros grupos. Solo se consulta el grupo propio ya asignado.
 if(!group)return{rows:[],error:false};
 const seen=new Map();let ok=0;
 for(const f of ["group","grupo"]){
  try{const s=await withTimeout(getDocs(query(collection(db,name),where(f,"==",String(group)))));ok++;
   s.docs.forEach(d=>seen.set(d.id,{id:d.id,...d.data()}))}catch(e){}
 }
 return{rows:[...seen.values()],error:ok===0};
}
async function groupAll(name,u,group){return (await groupAllInfo(name,u,group)).rows}
// D36 canonical scheduling: D1 /api/my-sessions (teacher calendario source)
// merged with legacy Firestore ent_ClassSlot until migration; D1 wins dedupe.
async function slotsInfo(u,group){
 const [d1,legacy]=await Promise.all([apiD1(u,"GET","/api/my-sessions"),groupAllInfo("ent_ClassSlot",u,group)]);
 const d1rows=d1.ok&&Array.isArray(d1.items)?d1.items.map(x=>({...x,id:"d1-"+x.id,group:x.grupo||x.group||group,title:x.topic||x.title})):[];
 const seen=new Set(d1rows.map(x=>[String(x.starts_at||"").slice(0,16),x.title].join("|")));
 const rows=[...d1rows,...legacy.rows.filter(x=>!seen.has([String(x.date||x.starts_at||"").slice(0,10)+"T"+String(x.time||String(x.starts_at||"").slice(11,16)),x.title].join("|")))];
 return{rows,error:!d1.ok&&legacy.error};
}
// Aviso honesto: un fallo de carga nunca se presenta como cero real.
function loadAlert(names){return names.length?`<p class="load-alert" role="alert"><b>No se pudo cargar: ${names.join(", ")}.</b> Los conteos visibles pueden estar incompletos; no son ceros reales. Recarga la página o avisa a Mo.</p>`:""}
// swm-config-visible-20261229: Perfil y Configuración leen/guardan las
// mismas preferencias D1; valores raros nunca dejan un select en blanco.
const normalizePrefs=(raw={})=>({lang:["ar","es","en"].includes(raw&&raw.lang)?raw.lang:"ar",notif:raw&&raw.notif==="no"?"no":"si",goal:String(raw&&raw.goal||"").slice(0,500)});
async function me(u){
 // D1 es la fuente de verdad; Firebase solo identifica (login).
 if(isTeacherUser(u)&&
   new URLSearchParams(location.search).get("preview")!=="alumno")
  return{name:u.displayName||"Mo",level:"B1.1",group:"",status:"active",_teacher:true};
 const r=await apiD1(u,"GET","/api/me");
 // swm-student-access-check-visible-20261229: un fallo de red/D1 no es
 // una cuenta pendiente. Solo un /api/me correcto sin student es pendiente.
 if(!r.ok)return{name:u.displayName||"",status:"error",access:{state:"error"},_error:true,error:r.error||"sin conexión ahora; revisa tu internet e inténtalo otra vez"};
 if(r.student)return{name:r.student.full_name||r.profile&&r.profile.name||u.displayName||"",
  email:r.student.email,level:r.access&&r.access.level||r.student.level,
  group:r.student.grupo||"",group_id:r.student.group_id,
  status:r.student.status,access:r.access,phone:r.profile&&r.profile.phone||"",_d1:true};
 return{name:r.profile&&r.profile.name||u.displayName||"",status:"pending",access:r.access||{state:"unassigned"}};
}

let bellTimer=null;
// D38: pendiente/sin acceso no ve menú completo ni campana (antes menú
// entero + campana muerta + rebote de puerta). Solo Panel/Perfil/Ayuda.
function restrictPendingNav(){
 document.querySelectorAll(".side .nav a,.mobile-nav a").forEach(a=>{
  const h=a.getAttribute("href")||"";
  if(!["/panel/","/perfil/","/preguntas/","/contacto/","/metodo/","/niveles/"].includes(h))a.remove();});
 document.querySelectorAll(".ia-group").forEach(g=>g.remove());
 const bw=document.querySelector(".bellwrap");if(bw)bw.hidden=true;
 const nl=$("nextLbl");if(nl){nl.hidden=true;nl.textContent=""}
}
async function bellRefresh(u){
 const r=await apiD1(u,"GET","/api/my-notifications");
 const badge=$("bellBadge"),list=$("bellList");if(!badge||!list)return;
 if(!r.ok){badge.hidden=false;badge.textContent="!";badge.setAttribute("aria-label","Notificaciones no cargadas");list.innerHTML=`<p role="alert"><b>No se pudieron cargar tus notificaciones.</b> No significa que tengas cero avisos.</p><p><button class="btn" type="button" id="bellRetry">Reintentar</button> <a href="/notificaciones/">Ver notificaciones</a></p>`;const rb=$("bellRetry");if(rb)rb.onclick=()=>bellRefresh(u);return}
 const unread=countOf(r.unread);
 const items=notifyItemsOf(r.items);
 if(unread===null||items===null){badge.hidden=false;badge.textContent="!";badge.setAttribute("aria-label","Notificaciones no cargadas");list.innerHTML=`<p role="alert"><b>No se pudieron cargar tus notificaciones.</b> No significa que tengas cero avisos.</p><p><button class="btn" type="button" id="bellRetry">Reintentar</button> <a href="/notificaciones/">Ver notificaciones</a></p>`;const rb=$("bellRetry");if(rb)rb.onclick=()=>bellRefresh(u);return}
 badge.removeAttribute("aria-label");
 badge.hidden=!unread;badge.textContent=unread>9?"9+":String(unread);badge.setAttribute("aria-label",unread?`${unread} aviso${unread===1?"":"s"} sin leer`:"Sin avisos sin leer");
 list.innerHTML=items.length?items.map(n=>{const href=safeSiteLink(n.link);return `<div class="bellitem${n._read?"":" unread"}"><b>${esc(n._title)}</b>${n._body?`<p>${esc(n._body)}</p>`:""}<small>${fmt(n.created_at)}</small>${href?` <a href="${esc(href)}"${n._id?` data-bellread="${esc(n._id)}"`:""} aria-label="Abrir aviso: ${esc(n._title)}">Abrir</a>`:""}</div>`}).join(""):"<p>Sin notificaciones todavía.</p>";
 list.querySelectorAll("[data-bellread]").forEach(a=>a.onclick=()=>{apiD1(u,"PATCH","/api/my-notifications/"+encodeURIComponent(a.dataset.bellread)+"/read",{})});
}
function bellInit(u){
 const btn=$("bellBtn"),panel=$("bellPanel");if(!btn||!panel)return;
 // D38: campana muerta antes de auth -> deshabilitada hasta aquí
 btn.disabled=false;btn.removeAttribute("aria-disabled");btn.removeAttribute("title");btn.setAttribute("aria-label","Notificaciones");
 const setBell=open=>{panel.hidden=!open;btn.setAttribute("aria-expanded",String(open));if(open)bellRefresh(u)};
 btn.onclick=e=>{e.stopPropagation();setBell(panel.hidden)};
 document.addEventListener("click",e=>{if(!panel.hidden&&!panel.contains(e.target))setBell(false)});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){setBell(false);btn.focus()}});
 $("bellReadAll").onclick=async()=>{const b=$("bellReadAll");if(b.disabled)return;b.disabled=true;b.setAttribute("aria-busy","true");const r=await apiD1(u,"POST","/api/my-notifications/read-all",{});b.disabled=false;b.removeAttribute("aria-busy");if(!r.ok){const list=$("bellList");if(list)list.innerHTML=`<p role="alert"><b>No se pudieron marcar como leídas.</b> Tus avisos siguen como estaban.</p>`;return}bellRefresh(u)};
 bellRefresh(u);
 if(bellTimer)clearInterval(bellTimer);
 bellTimer=setInterval(()=>{if(!document.hidden)bellRefresh(u)},60000);
}

// Ningun placeholder tecnico visible: si una capa vieja inyecta un
// elemento tecnico en el menu, se quita al momento.
function cleanPlaceholders(){
 document.querySelectorAll(".nav a,.sidebar a,.side a,nav a").forEach(a=>{
  if(/^__[A-Z][A-Z_]*__$/.test(a.textContent.trim()))a.remove()});
}
export function init(page,title,sub){
 document.title="Spanish with Mo · "+title;
 document.body.innerHTML=`<a class="skip-link" href="#contenido">Saltar al contenido</a><div class="shell" id="shell"><aside class="side" id="sideNav"><div class="side-top">
 <a class="brand" href="/"><img src="/assets/logo-mo.png" alt="" width="120" height="120"><span><b>Spanish with Mo</b><br><small style="color:#C9D4E2">Panel del estudiante</small></span></a>
 <nav class="nav" aria-label="Principal">${NAV.map((n,i)=>{const grp=i===0?'<span class="ia-group">Aprende</span>':i===5?'<span class="ia-group">Tu curso</span>':i===12?'<span class="ia-group">Cuenta</span>':"";const on=n[3]===({panel:"inicio",biblioteca:"aprendizaje",recursos:"aprendizaje",metodo:"repaso",sesiones:"sesiones","mis-tareas":"tareas",comunidad:"conversacion"}[page]||page);return grp+`<a href="${n[1]}" class="${on?"on":""}"${on?' aria-current="page"':""}>${n[2]}<span>${n[0]}</span></a>`}).join("")}</nav></div>
 <div class="foot"><button type="button" class="logout" id="logout"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v8"/><path d="M6.3 6.3a8 8 0 1 0 11.4 0"/></svg> Salir · Cerrar sesión</button>Spanish with Mo</div></aside>
 <div class="main"><header class="top"><button type="button" class="btn" id="burger" aria-label="Abrir menú" aria-expanded="false" aria-controls="sideNav"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><span id="teacherSlot"></span><span class="sp"></span><span id="nextLbl" class="tag" hidden></span><span class="bellwrap"><button class="btn bell" id="bellBtn" type="button" disabled aria-disabled="true" aria-label="Notificaciones: entra con tu cuenta activada" title="Notificaciones: entra con tu cuenta activada" aria-haspopup="true" aria-expanded="false" aria-controls="bellPanel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 3H4zM10 21a2 2 0 0 0 4 0"/></svg><span class="bellbadge" id="bellBadge" hidden>0</span></button><div class="bellpanel" id="bellPanel" hidden><div class="bellhead"><b>Notificaciones</b><button class="btn" id="bellReadAll" type="button">Marcar leídas</button></div><div id="bellList"><p>Sin notificaciones todavía.</p></div><p><a href="/notificaciones/">Ver todas</a></p></div></span><div class="ava" id="ava">?</div><div><b id="uName">…</b><div style="color:#5B7186;font-size:12px" id="uMeta">Estudiante</div></div></header>
 <main class="content" id="contenido"><nav class="crumb" aria-label="Ruta de navegación"><a href="/panel/">Panel del estudiante</a> <span class="ia-arrow" aria-hidden="true">›</span> <span aria-current="page">${esc(title)}</span></nav><div class="head"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div id="body"><div class="msg">Cargando tus datos reales…</div></div></main></div><nav class="mobile-nav" aria-label="Accesos principales">${[["Inicio","/panel/","inicio","M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"],["Niveles","/niveles/","niveles","M4 20V10M10 20V4M16 20v-7M2 20h20"],["Sesiones","/sesiones/","sesiones","M4 5h16v14H4zM8 3v4M16 3v4M4 10h16"],["Tareas","/mis-tareas/","tareas","M5 4h14v16H5zM9 9l2 2 4-4M9 16h6"]].map(n=>{const on=n[2]===({panel:"inicio","mis-tareas":"tareas"}[page]||page);return `<a href="${n[1]}" class="${on?"on":""}"${on?' aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${n[3]}"/></svg><span>${n[0]}</span></a>`}).join("")}<button type="button" id="mobileMore" aria-expanded="false" aria-controls="sideNav"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg><span>Más</span></button></nav></div>`;
 document.dispatchEvent(new Event('swm:shell'));
 cleanPlaceholders();
 /* mandatory-20261230: drawer cerrado = inert+aria-hidden+visibility,
    scrim, scroll-lock, foco atrapado, burger/Más sincronizados. */
 const _burger=$("burger"),_shell=$("shell"),_side=_shell.querySelector(".side"),_more=$("mobileMore");
 const _mq=window.matchMedia("(max-width:900px)");let _scrim=null,_lastFocus=null;
 const _setMenu=open=>{
  _shell.classList.toggle("open",!!open&&_mq.matches);
  const isOpen=_shell.classList.contains("open");
  [_burger,_more].forEach(x=>{if(x)x.setAttribute("aria-expanded",String(isOpen))});
  _burger.setAttribute("aria-label",isOpen?"Cerrar menú":"Abrir menú");
  if(_mq.matches&&!isOpen){_side.setAttribute("inert","");_side.setAttribute("aria-hidden","true")}
  else{_side.removeAttribute("inert");_side.removeAttribute("aria-hidden")}
  document.body.style.overflow=isOpen?"hidden":"";
  if(isOpen&&!_scrim){_scrim=document.createElement("button");_scrim.type="button";_scrim.className="swm-scrim";_scrim.setAttribute("aria-label","Cerrar menú");_scrim.onclick=()=>{_setMenu(false);(_lastFocus||_burger).focus()};_shell.appendChild(_scrim)}
  if(!isOpen&&_scrim){_scrim.remove();_scrim=null}
 };
 const _toggle=from=>{_lastFocus=from;const willOpen=!_shell.classList.contains("open");_setMenu(willOpen);if(willOpen){const f=_side.querySelector("a,button");if(f)f.focus()}};
 _burger.onclick=()=>_toggle(_burger);if(_more)_more.onclick=()=>_toggle(_more);
 document.addEventListener("keydown",e=>{
  if(!_shell.classList.contains("open"))return;
  if(e.key==="Escape"){_setMenu(false);(_lastFocus||_burger).focus()}
  if(e.key==="Tab"){const f=[..._side.querySelectorAll("a[href],button:not([disabled])")].filter(x=>x.offsetParent!==null);if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 });
 if(_mq.addEventListener)_mq.addEventListener("change",()=>_setMenu(false));
 _setMenu(false);
 document.querySelectorAll(".side .nav a").forEach(a=>a.addEventListener("click",()=>_setMenu(false)));
 // swm-salir-visible-20261229: Salir siempre responde; un fallo no es un botón muerto
 // ni un cierre completo fingido.
 $("logout").onclick=async()=>{const b=$("logout");if(b.disabled)return;
  b.disabled=true;b.setAttribute("aria-busy","true");const old=b.innerHTML;b.textContent="Cerrando sesión…";
  const borrarCookie=async()=>{/* swm-authmode-timeout-visible-20261229 */const ctl=("AbortController" in window)?new AbortController():null;const timer=ctl?setTimeout(()=>ctl.abort(),8000):null;try{const r=await fetch("/api/access-cookie",{method:"DELETE",signal:ctl?ctl.signal:undefined});return!!(r&&r.ok)}catch(e){return false}finally{if(timer)clearTimeout(timer)}};
  let cookieOk=await borrarCookie();if(!cookieOk)cookieOk=await borrarCookie();
  /* swm-salir-timeout-visible-20261229: signOut sin plazo dejaba
     «Cerrando sesión…» para siempre; un timeout no prueba que siga dentro. */
  const signOutPlazo=async()=>{let timer;try{return await Promise.race([signOut(auth),new Promise((_,rej)=>{timer=setTimeout(()=>rej(Object.assign(new Error("timeout"),{swmTimeout:true})),15000)})])}finally{clearTimeout(timer)}};
  try{await signOutPlazo()}catch(e){
   b.disabled=false;b.removeAttribute("aria-busy");b.innerHTML=old;
   let m=b.parentNode.querySelector(".logout-alert");
   if(!m){m=document.createElement("p");m.className="logout-alert";m.setAttribute("role","alert");b.after(m)}
   m.textContent=e&&e.swmTimeout?"No se confirmó el cierre de sesión: puede haberse cerrado o seguir abierta. Revisa tu conexión y pulsa Salir otra vez; en un teléfono compartido no lo entregues hasta confirmar el cierre.":"No se pudo cerrar sesión. Revisa tu conexión y prueba otra vez; sigues dentro de tu cuenta.";return}
  try{localStorage.removeItem("swm_session")}catch(e){}
  if(!cookieOk){
   b.removeAttribute("aria-busy");b.textContent="Sesión cerrada";
   const m=document.createElement("p");m.className="logout-alert";m.setAttribute("role","alert");
   m.innerHTML='Saliste de tu cuenta, pero el navegador no confirmó el cierre completo. Si este móvil es compartido, cierra también el navegador. <a href="/">Ir al inicio</a>';
   b.after(m);return}
  location.href="/"};
 const _hang=setTimeout(()=>{const b=$("body");if(b&&b.textContent.includes("Cargando"))b.innerHTML=`<div class="msg" role="alert"><b>La carga tarda demasiado.</b> No significa que tu cuenta esté bloqueada ni pendiente. Revisa tu conexión y prueba otra vez. <button class="btn navy" type="button" onclick="location.reload()">Reintentar</button> <a class="btn" href="/login/">Entrar</a></div>`},12000);
 onAuthStateChanged(auth,async u=>{clearTimeout(_hang);
  if(!u&&["preguntas","metodo","contacto"].includes(page)){
    $("uName").textContent="Visitante";$("ava").textContent="?";
    $("uMeta").textContent="Spanish with Mo";restrictPendingNav();
    try{await PAGES[page]({email:"",displayName:"Visitante"},{});cleanPlaceholders()}catch(e){
     $("body").innerHTML=`<div class="msg" role="alert"><b>No se pudo cargar esta página.</b> Revisa tu conexión y prueba otra vez. <button class="btn navy" type="button" onclick="location.reload()">Reintentar</button> <a class="btn" href="/">Ir al inicio</a></div>`}
    return}
  if(!u){$("body").innerHTML=`<section class="msg gate-card" aria-labelledby="gateTitulo"><p class="gate-kicker">Spanish with Mo · Alumnos</p><h2 id="gateTitulo">Contenido para alumnos</h2><p>Entra con tu cuenta activada para ver tu panel. Si todavía no tienes acceso, Mo revisa tu solicitud y activa tu nivel y tu grupo.</p><div class="gate-actions"><a class="btn navy gate-action" href="/login/">Entrar</a><a class="btn gate-action" href="/register/">Solicitar acceso</a><a class="btn gate-action" href="https://wa.me/201093486391" target="_blank" rel="noopener">Pedir acceso por WhatsApp</a></div></section>`;return}
  // Un solo panel por rol: el profesor nunca cae en el panel del estudiante.
  const teacher=isTeacherUser(u);
  const previewAlumno=teacher&&new URLSearchParams(location.search).get("preview")==="alumno";
  if(teacher&&!previewAlumno){
    const dest={solicitudes:"/app/alumnos/",gestion:"/app/alumnos/"}[page]||"/app/profesor/";
    // Anti-bucle: si el panel de profesor nos devuelve aquí en segundos,
    // no rebotar otra vez; quedarse con un botón claro.
    let last={};try{last=JSON.parse(sessionStorage.getItem("swm_gate_auto")||"{}")}catch(e){}
    if(last.destino===dest&&Date.now()-Number(last.at||0)<8000){
      $("body").innerHTML=`<div class="msg"><b>Eres el profesor.</b> El navegador no guardó la cookie de sesión. <a class="btn navy" href="/login/?next=${encodeURIComponent(dest)}">Entrar otra vez</a> <a class="btn" href="${dest}">Abrir mi panel</a></div>`;return}
    try{sessionStorage.setItem("swm_gate_auto",JSON.stringify({destino:dest,at:Date.now()}))}catch(e){}
    $("body").innerHTML=`<div class="msg">Eres el profesor: te llevo a tu panel…</div>`;location.replace(dest);return}
  if(previewAlumno){
    $("teacherSlot").innerHTML=`<a class="btn navy" href="/app/profesor/">← Volver al panel del profesor</a>`;
    document.querySelector(".side .brand small").textContent="Vista previa de alumno";
    const b=document.createElement("div");b.className="msg";b.setAttribute("role","status");
    b.innerHTML="<b>Vista previa de alumno.</b> Estás viendo la pantalla del estudiante con tu cuenta de profesor; no se cambia ningún dato de alumnos.";
    document.querySelector(".content").prepend(b);
  }
  const prof=await me(u);
  if(prof._error&&!previewAlumno){
   const name=clean(prof.name||u.displayName||u.email||"Estudiante");
   $("uName").textContent=name;$("ava").textContent=(name||"?").trim()[0].toUpperCase();
   $("uMeta").textContent="Acceso no comprobado";
   $("body").innerHTML=`<section class="msg gate-card" role="alert" aria-labelledby="accessErrorTitulo"><p class="gate-kicker">Spanish with Mo · Alumnos</p><h2 id="accessErrorTitulo">No se pudo comprobar tu acceso</h2><p>No significa que estés bloqueado ni pendiente de activación: puede ser tu conexión. Tu cuenta y tus datos no han cambiado.</p><div class="gate-actions"><button class="btn navy gate-action" type="button" onclick="location.reload()">Reintentar</button><a class="btn gate-action" href="/login/">Entrar otra vez</a><a class="btn gate-action" href="https://wa.me/201093486391" target="_blank" rel="noopener">Hablar con Mo por WhatsApp</a></div></section>`;return}
  const ownOnly=["panel","perfil","configuracion","preguntas","contacto","metodo"].includes(page);
  if(!teacher&&!ownOnly&&!(prof.access&&prof.access.state==="active_b11")){
    $("body").innerHTML=`<div class="msg"><b>Esta parte es para alumnos B1.1 activos con grupo.</b> Tu cuenta está ${esc(prof.status||"pendiente")} y tu nivel asignado es ${esc(prof.level||"sin asignar")}. Mo activa tu nivel y tu grupo. <a class="btn navy" href="/panel/">Mi panel</a> <a class="btn" href="/sesiones/">Ver niveles</a></div>`;
    $("uMeta").textContent="Cuenta sin acceso B1.1";restrictPendingNav();return}
  if(page==="panel"){
    let st=String(prof.status||"");
    if(teacher&&previewAlumno)st="active";
    if(st!=="active"){$("body").innerHTML=`<div class="msg"><b>Tu cuenta está pendiente de activación.</b> Mo activa tu nivel y tu grupo; cuando esté activa, aquí verás tus sesiones, tu calendario y tus tareas. <a class="btn navy" href="https://wa.me/201093486391" target="_blank" rel="noopener">Hablar con Mo por WhatsApp</a> <a class="btn" href="/sesiones/">Ver los niveles</a></div>`;$("uMeta").textContent="Cuenta pendiente de activación";restrictPendingNav();return}
  }const name=clean(prof.name||prof.nombre||u.displayName||u.email);
  $("uName").textContent=name;$("ava").textContent=(name||"?").trim()[0].toUpperCase();
  $("uMeta").textContent=teacher?"Profesor":`${prof.level||prof.nivel||"B1.1"} · ${prof.group||prof.grupo||"Sin grupo"}`;
  bellInit(u);
  if(!teacher&&prof.access&&prof.access.state==="active_b11"&&groupOf(prof)){
   slotsInfo(u,groupOf(prof)).then(slotsI=>{
    const nx=slotsI.error?null:nextClassOf(classSlotsOf(slotsI.rows,groupOf(prof)),new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"}));
    const lbl=$("nextLbl");if(!lbl)return;
    if(nx){lbl.hidden=false;lbl.textContent=`Próxima clase · ${classTitleOf(nx)} · ${classWhenOf(nx)}`}
    else{lbl.hidden=true;lbl.textContent=""}
   }).catch(()=>{});
  }
  try{await PAGES[page](u,prof);cleanPlaceholders()}catch(e){$("body").innerHTML=`<div class="msg" role="alert"><b>No se pudieron cargar los datos.</b> No significa que no tengas datos ni que tu cuenta esté pendiente. Revisa tu conexión y prueba otra vez; si sigue igual, avisa a Mo. <button class="btn navy" type="button" onclick="location.reload()">Reintentar</button> <a class="btn" href="/panel/">Mi panel</a></div>`}
 });
}
const kpi=(v,l,bar)=>`<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span>${bar!=null?`<div class="bar"><i style="width:${Math.min(100,bar)}%"></i></div>`:""}</div>`;

async function actividadHTML(u,prefetched,open=new Set(),error=false){
 const r=prefetched||await apiD1(u,"GET","/api/my-activity");
 if(!r.ok)return "";
 /* swm-actividad-visible-20261229: un conteo roto (NaN, negativo o
    aciertos>respuestas) nunca se muestra como NaN% ni más de 100%. */
 const cnt=v=>{const n=Number(v);return Number.isFinite(n)&&n>0?Math.floor(n):0};
 const s=r.resumen||{},resp=cnt(s.respuestas),ok=Math.min(resp,cnt(s.aciertos));
 const pct=resp?Math.round(100*ok/resp):0;
 const by={};(Array.isArray(r.por_sesion)?r.por_sesion:[]).forEach(x=>{if(x&&Number(x.session_num)>=1&&Number(x.session_num)<=8)by[Number(x.session_num)]=x});
 const err=(Array.isArray(r.errores_repetidos)?r.errores_repetidos:[]).filter(x=>x&&Number(x.session_num)>=1&&Number(x.session_num)<=8&&cnt(x.veces)>0).map(x=>`<p><span class="tag">Sesión 0${Number(x.session_num)}${Number(x.section)>=1&&Number(x.section)<=7?" · paso "+Number(x.section):""}</span> Una pregunta se te resiste: ${cnt(x.veces)} intento${cnt(x.veces)===1?"":"s"}. Repásala con calma y habla la respuesta en voz alta.</p>`).join("");
 return `<section class="kpis progress-kpis" aria-label="Resumen de tu actividad">${kpi(cnt(s.hoy),"Tu actividad de hoy")}${kpi(resp,"Preguntas resueltas")}${kpi(resp?pct+"%":"—","Aciertos",pct)}${kpi(cnt(s.total),"Actividad total")}</section>
 <section class="card progress-card" aria-labelledby="activityTitle"><p class="progress-kicker">Hablar y practicar</p><h2 id="activityTitle">Tu avance en cada sesión</h2><div class="grid progress-grid">${SESSIONS.map(x=>{const a=by[x.n]||{};const sec=Math.min(7,cnt(a.secciones));const done=cnt(a.completada)>0;const started=done||sec>0||cnt(a.respuestas)>0;const st=sessionStateOf(open,error,x.n);const w=done?100:Math.min(100,Math.round(100*sec/7));return `<article class="progress-session${done?" is-done":started||st==="abierta"?" is-open":" is-locked"}"><span class="progress-num" aria-hidden="true">0${x.n}</span><span class="tag${done?" ok":""}">Sesión 0${x.n}${done?" · Completada":sec?" · "+sec+"/7 pasos":st==="sin-cargar"?" · Estado no cargado":st==="cerrada"?" · Aún no abierta":" · Pendiente"}</span><h3>${esc(x.t)}</h3><div class="bar progress-bar" role="progressbar" aria-label="Avance de la sesión 0${x.n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${w}"><i style="width:${w}%"></i></div><p class="progress-meta">${cnt(a.respuestas)} preguntas · ${Math.min(cnt(a.respuestas),cnt(a.aciertos))} aciertos</p><p class="progress-open">${sessionActionOf(open,error,x,"progress-action","Abrir sesión",started)}${sessionNoteOf(open,error,x.n,started)}</p></article>`}).join("")}</div>
 ${err?`<div class="progress-review"><h3>Para repasar</h3>${err}</div>`:""}
 ${resp?"":`<p class="progress-empty">Entra a una sesión y responde: tu actividad aparece aquí al momento.</p>`}</section>`;
}

// Grabaciones de tareas: audio privado en D1 (sin R2). Solo se escucha
// con token: el alumno dueño o Mo. Se borra a los 40 días.
// swm-entregas-visible-20261229: escuchar/eliminar una entrega nunca
// finge éxito; un fallo se dice y la entrega sigue visible para reintentar.
async function playPrivateAudio(u,id,btn,slot,title){
 if(btn.dataset.loading==="1")return;
 btn.dataset.loading="1";btn.disabled=true;btn.setAttribute("aria-busy","true");
 btn.textContent="Cargando audio…";
 /* swm-gate-timeout-visible-20261229: sin timeout, «Cargando audio…»
    podía quedarse para siempre con el botón desactivado. */
 const ctl=("AbortController" in window)?new AbortController():null;
 const timer=ctl?setTimeout(()=>ctl.abort(),30000):null;
 try{const t=await Promise.race([u.getIdToken(),new Promise((_,rej)=>setTimeout(()=>rej(new Error("la carga tardó demasiado; revisa tu conexión e inténtalo otra vez")),30000))]);
  const r=await fetch("/api/submissions/"+id+"/audio",{headers:{Authorization:"Bearer "+t},signal:ctl?ctl.signal:undefined});
  if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(knownApiMsg(j.error,r.status))}
  const blob=await r.blob();const a=document.createElement("audio");
  a.controls=true;a.preload="metadata";a.className="submission-audio";
  a.setAttribute("aria-label","Mi grabación de "+(title||"esta tarea"));
  if(slot.dataset.url)URL.revokeObjectURL(slot.dataset.url);
  slot.dataset.url=URL.createObjectURL(blob);a.src=slot.dataset.url;
  const note=document.createElement("p");note.className="submission-status";
  note.setAttribute("role","status");note.setAttribute("aria-live","polite");
  slot.innerHTML="";slot.appendChild(a);slot.appendChild(note);
  btn.textContent="Escuchar mi grabación";
  a.play().catch(()=>{note.textContent="Tu grabación está lista: pulsa ▶ en el reproductor para oírla."});
 }catch(e){btn.textContent="Reintentar escuchar";
  slot.innerHTML=`<p class="submission-alert" role="alert">No se pudo cargar tu grabación: ${esc(knownApiMsg(e&&e.name==="AbortError"?"la carga tardó demasiado; revisa tu conexión e inténtalo otra vez":e&&e.message))}. Tu entrega sigue guardada; inténtalo otra vez.</p>`}
 if(timer)clearTimeout(timer);
 btn.dataset.loading="";btn.disabled=false;btn.removeAttribute("aria-busy");
}
function blobToBase64(blob){return blob.arrayBuffer().then(buf=>{
 const bytes=new Uint8Array(buf);let bin="";
 for(let i=0;i<bytes.length;i+=32768)
  bin+=String.fromCharCode(...bytes.subarray(i,i+32768));
 return btoa(bin)})}
const isAudioTask=t=>["audio","oral","grabación","grabacion"].includes(String(t.task_type||"").toLowerCase())||String(t.category||"").toLowerCase()==="conversación";
function d1SubmissionsHTML(rawSubs){
 // swm-tareas-shape-visible-20261229: una respuesta rota no tumba la
 // página ni se convierte en cero; ids repetidos no duplican entregas.
 const seen=new Set(),subs=(Array.isArray(rawSubs)?rawSubs:[]).filter(x=>x&&typeof x==="object").filter(x=>{const id=String(x.id??"");if(!id)return true;if(seen.has(id))return false;seen.add(id);return true});
 if(!subs.length)return "<p class=\"tasks-empty\">Aún no hay entregas guardadas aquí.</p>";
 return `<p class="submission-list-status" data-subs-status role="status" aria-live="polite"></p><div class="submission-list">${subs.map(x=>{const titulo=clean(x.tarea||x.task_title||"Tarea").trim()||"Tarea";const durN=Number(x.audio_duration);const dur=Number.isFinite(durN)&&durN>0&&durN<=86400?Math.round(durN)+" s":"";const exp=fmt(x.audio_expires_at);const sesN=Number(x.session_num||x.session);const nota=scoreOf(x);return `<article class="submission-card" aria-label="Entrega: ${esc(titulo)}, ${fmt(x.submitted_at)}">
 <p class="submission-head"><b>${esc(titulo)}</b>${Number.isInteger(sesN)&&sesN>=1&&sesN<=8?" · Sesión "+sesN:""} · ${fmt(x.submitted_at)} · ${x.status==="reviewed"?"Corregida ✓":"Esperando revisión"}${nota!==null?" · Nota "+nota+" / 10":""}</p>
 ${x.answer_text?`<p>${esc(x.answer_text)}</p>`:""}
 ${x.feedback?`<p><b>Comentarios de Mo:</b> ${esc(x.feedback)}</p>`:""}
 ${Number(x.audio_available)?`<p class="row"><button class="btn navy" type="button" data-play-audio="${esc(x.id??"")}" data-sub-title="${esc(titulo)}" aria-label="Escuchar mi grabación de ${esc(titulo)}">Escuchar mi grabación</button>${dur||exp!=="—"?`<span>${dur}${dur&&exp!=="—"?" · ":""}${exp!=="—"?"se borra el "+exp+" (40 días)":""}</span>`:""}</p><div data-audio-slot="${esc(x.id??"")}"></div>`
  :x.type==="audio"?`<p>Audio borrado a los 40 días; quedan tu nota y los comentarios.</p>`:""}
 <p><button class="btn" type="button" data-del-sub="${esc(x.id??"")}" data-sub-title="${esc(titulo)}" aria-label="Eliminar entrega de ${esc(titulo)}">Eliminar entrega</button></p>
 <p class="submission-status" data-del-status role="status" aria-live="polite"></p>
 </article>`}).join("")}</div>`;
}
function bindD1Submissions(u){
 document.querySelectorAll("[data-play-audio]").forEach(b=>b.onclick=()=>
  playPrivateAudio(u,b.dataset.playAudio,b,document.querySelector(`[data-audio-slot="${b.dataset.playAudio}"]`),b.dataset.subTitle));
 document.querySelectorAll("[data-del-sub]").forEach(b=>b.onclick=async()=>{
  if(b.dataset.busy==="1")return;
  const titulo=b.dataset.subTitle||"esta tarea";
  if(!confirm("¿Eliminar tu entrega de "+titulo+" y su grabación? No se puede deshacer."))return;
  const card=b.closest(".submission-card");
  const st=card?card.querySelector("[data-del-status]"):null;
  b.dataset.busy="1";b.disabled=true;b.setAttribute("aria-busy","true");
  if(st){st.className="submission-status";st.textContent="Eliminando tu entrega…"}
  const r=await apiD1(u,"DELETE","/api/my-submissions/"+b.dataset.delSub);
  if(r.ok){
   const list=card?card.parentElement:null;
   const listStatus=document.querySelector("[data-subs-status]");
   if(card)card.remove();
   if(listStatus)listStatus.textContent="Entrega de "+titulo+" eliminada ✓";
   if(list&&!list.querySelector(".submission-card"))
    list.innerHTML="<p class=\"tasks-empty\">Aún no hay entregas guardadas aquí.</p>";
  }else{
   b.dataset.busy="";b.disabled=false;b.removeAttribute("aria-busy");
   if(st){st.className="submission-alert";st.setAttribute("role","alert");
    st.textContent="No se pudo eliminar: "+(r.error||"error de conexión")+". Tu entrega sigue aquí; inténtalo otra vez."}
  }});
}
const PAGES={
async perfil(u,p){
 const subsI=await ownAllInfo("ent_Submission",u);const subs=subsI.rows.filter(x=>mine(x,u));
 const d1=await apiD1(u,"GET","/api/my-tasks");
 // swm-perfil-shape-visible-20261229: una respuesta rota no significa
 // «no tienes entregas» ni convierte datos raros en texto visible.
 const d1SubsOk=d1.ok&&Array.isArray(d1.submissions);
 const d1Subs=d1SubsOk?d1.submissions:[];
 const scores=scoresOf(subs);
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const meD1=await apiD1(u,"GET","/api/me");
 const dpRaw=meD1.ok?meD1.profile:null;
 const profileOk=!!dpRaw&&typeof dpRaw==="object"&&!Array.isArray(dpRaw);
 const dp=profileOk?dpRaw:{};
 const txt=v=>typeof v==="string"?clean(v).trim():"";
 const obj=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
 if(txt(dp.name))p.name=txt(dp.name);
 if(txt(dp.phone))p.phone=txt(dp.phone);
 const prefs=normalizePrefs({...obj(p.prefs),...obj(dp.prefs)});
 const displayName=txt(p.name)||txt(p.nombre)||txt(u.displayName);
 const levelTxt=txt(p.level)||txt(p.nivel)||"B1.1";
 const groupTxt=txt(p.group)||txt(p.grupo);
 const phoneTxt=txt(p.phone)||txt(p.telefono)||txt(p.whatsapp);
 const initial=(displayName||u.email||"E").trim().charAt(0).toUpperCase();
 $("body").innerHTML=`<section class="profile-hero" aria-labelledby="profileTitle"><div class="profile-avatar" aria-hidden="true">${esc(initial)}</div><div><p class="profile-kicker">Mi perfil · Spanish with Mo</p><h2 id="profileTitle">${esc(displayName||"Tu perfil")}</h2><p>${esc(levelTxt)} · ${esc(groupTxt||"Grupo por asignar")}</p></div><a class="btn gold profile-hero-action" href="/mis-tareas/">Mis tareas</a></section>
 <section class="kpis profile-kpis" aria-label="Resumen de tu perfil">${kpi(levelTxt,"Nivel actual asignado")}${kpi(groupTxt||"—","Grupo")}${kpi(subsI.error?"—":subs.length,"Entregas anteriores")}${kpi(subsI.error||!scores.length?"—":avg+" / 10","Nota media")}</section>${loadAlert([subsI.error&&"tus entregas y notas",!profileOk&&"tus datos guardados",!d1SubsOk&&"tus grabaciones y entregas"].filter(Boolean))}
 <div class="grid profile-grid"><section class="card profile-card" aria-labelledby="profileDataTitle"><p class="profile-kicker">Cuenta</p><h2 id="profileDataTitle">Mis datos</h2>
 <label for="fName">Nombre</label><input id="fName" autocomplete="name" maxlength="80" aria-describedby="m" value="${esc(displayName)}">
 <label for="fEmail">Correo</label><input id="fEmail" type="email" autocomplete="email" value="${esc(u.email)}" disabled>
 <label for="fPhone">WhatsApp</label><input id="fPhone" type="tel" autocomplete="tel" inputmode="tel" value="${esc(phoneTxt)}" maxlength="24" placeholder="+20…">
 <label for="fLevel">Nivel asignado (lo cambia Mo)</label><input id="fLevel" value="${esc(levelTxt)}" disabled>
 <p><button type="button" class="btn navy profile-action" id="save">Guardar datos</button></p><p id="m" role="status" aria-live="polite"></p></section>
 <section class="card profile-card" aria-labelledby="profilePrefsTitle"><p class="profile-kicker">Aprendizaje</p><h2 id="profilePrefsTitle">Preferencias</h2>
 <label for="pLang">Idioma de apoyo</label><select id="pLang"><option value="ar">Árabe (بالعربي)</option><option value="es">Español</option><option value="en">English</option></select>
 <label for="pNotif">Avisos de clase y tareas</label><select id="pNotif"><option value="si">Sí, avísame</option><option value="no">No</option></select>
 <label for="pGoal">Meta personal</label><textarea id="pGoal" maxlength="500" aria-describedby="mp" placeholder="Quiero hablar de…">${esc(clean(prefs.goal))}</textarea>
 <p><button type="button" class="btn gold profile-action" id="saveP">Guardar preferencias</button></p><p id="mp" role="status" aria-live="polite"></p></section></div>
 <section class="card profile-card profile-access" aria-labelledby="profileAccessTitle"><p class="profile-kicker">Acceso</p><h2 id="profileAccessTitle">Tu acceso</h2>
 ${isTeacherUser(u)?`<p><b>Cuenta de profesor ✓</b> Este correo está en la lista de profesores.</p><p class="row"><a class="btn navy profile-action" href="/app/profesor/">Panel del profesor</a><a class="btn profile-action" href="/app/alumnos/">Gestión de alumnos</a></p>`
 :`<p><b>Cuenta de estudiante.</b> Entraste con <b>${esc(u.email||"")}</b> y ese correo no está en la lista de profesores, por eso ves el panel del estudiante. Si eres Mo, entra con tu correo de profesor o pide que se añada este correo a la lista.</p>`}</section>
 <section class="card profile-card profile-submissions" aria-labelledby="profileSubsTitle"><p class="profile-kicker">Progreso</p><h2 id="profileSubsTitle">Mis grabaciones y entregas</h2>
 <p class="profile-note">Tu audio es privado: solo tú y Mo. Se guarda 40 días; después quedan tu nota y los comentarios.</p>
 ${d1SubsOk?d1SubmissionsHTML(d1Subs):`<p class="profile-empty" role="alert"><b>No se pudieron cargar tus grabaciones y entregas.</b> No significa que no tengas entregas guardadas. ${esc(d1.error||"Recarga tu perfil o avisa a Mo.")}</p>`}
 <p class="row"><a class="btn navy profile-action" href="/mis-tareas/">Ir a Mis tareas</a></p></section>`;
 bindD1Submissions(u);
 $("pLang").value=prefs.lang;$("pNotif").value=prefs.notif;
 // Guardado en D1 via Worker con token Firebase: sin reglas de Firestore.
 // swm-perfil-guardar-visible-20261229: éxito parcial se dice parcial, nunca completo.
 const save=async(data,el,btn)=>{if(btn.disabled)return null;btn.disabled=true;btn.setAttribute("aria-busy","true");el.textContent="Guardando…";
  const r=await apiD1(u,"PATCH","/api/me/profile",data);btn.disabled=false;btn.removeAttribute("aria-busy");
  el.textContent=r.ok?"Guardado en tu cuenta ✓":r.timeout?"No se confirmó el guardado: puede haber quedado guardado. Recarga tu perfil antes de repetirlo; tus datos siguen aquí.":"No se pudo guardar: "+(r.error||"inténtalo otra vez");return r};
 $("fName").addEventListener("input",()=>$("fName").removeAttribute("aria-invalid"));
  $("fPhone").addEventListener("input",()=>$("fPhone").removeAttribute("aria-invalid"));
 $("save").onclick=async()=>{const btn=$("save"),el=$("m");if(btn.disabled)return;
  const name=$("fName").value.trim(),phone=$("fPhone").value.trim();
  if(!name){$("fName").setAttribute("aria-invalid","true");el.textContent="Escribe tu nombre primero: todavía no se guardó nada.";$("fName").focus();return}
  const phoneDigits=phone.replace(/[\s()\-]/g,"");
  if(phone&&!/^\+?\d{8,15}$/.test(phoneDigits)){$("fPhone").setAttribute("aria-invalid","true");el.textContent="Revisa tu WhatsApp: escribe de 8 a 15 dígitos, con + al principio si es de otro país. Todavía no se guardó nada.";$("fPhone").focus();return}
  btn.disabled=true;btn.setAttribute("aria-busy","true");el.textContent="Guardando…";
  let nombreEstado="ok";try{await Promise.race([updateProfile(u,{displayName:name}),
   new Promise((_,rej)=>setTimeout(()=>rej(Object.assign(new Error("timeout"),{swmTimeout:true})),15000))])}
  catch(e){nombreEstado=e&&e.swmTimeout?"timeout":"error"}
  btn.disabled=false;btn.removeAttribute("aria-busy");
  const r=await save({name,phone},el,btn);
  if(r&&r.ok&&nombreEstado==="error")el.textContent="Guardado en tu cuenta ✓, pero el nombre de tu cuenta no se actualizó. Prueba otra vez o avisa a Mo.";
  if(r&&r.ok&&nombreEstado==="timeout")el.textContent="Guardado en tu cuenta ✓. No se confirmó el nombre de tu cuenta: puede haberse actualizado; recarga tu perfil para comprobarlo.";
  if(r&&!r.ok&&nombreEstado==="ok")el.textContent=r.timeout?"El nombre de tu cuenta se actualizó, pero no se confirmó el guardado en tu cuenta: puede haber quedado guardado. Recarga tu perfil antes de repetirlo.":"El nombre de tu cuenta se actualizó, pero no se pudo guardar en tu cuenta: "+(r.error||"inténtalo otra vez")};
 $("saveP").onclick=()=>save({prefs:normalizePrefs({lang:$("pLang").value,notif:$("pNotif").value,goal:$("pGoal").value.trim()})},$("mp"),$("saveP"));
},
async "mis-tareas"(u,p){
 const subsI=await ownAllInfo("ent_Submission",u);const subs=subsI.rows.filter(x=>mine(x,u));
 const done=new Set(subs.map(x=>{const sn=Number(x.session||x.sesion),tn=Number(x.tarea||x.task);return Number.isInteger(sn)&&sn>=1&&sn<=8&&Number.isInteger(tn)&&tn>=1&&tn<=2?sn+"-"+tn:""}).filter(Boolean));
 const legacy=SESSIONS.flatMap(s=>[1,2].map(t=>({s,t,title:t===1?"Vocabulario en voz alta":"Gramática en voz alta",done:done.has(`${s.n}-${t}`)})));
 const pendLegacy=legacy.filter(t=>!t.done);
 const d1=await apiD1(u,"GET","/api/my-tasks");
 // swm-tareas-shape-visible-20261229: tareas/entregas con forma rota =
 // no cargado (KPI «—» + aviso), nunca cero ni página caída. Las tareas
 // escritas pendientes también cuentan; ids repetidos cuentan una vez.
 const tasksOk=d1.ok&&Array.isArray(d1.tasks),subsOk=d1.ok&&Array.isArray(d1.submissions);
 const taskSeen=new Set(),d1Tasks=(tasksOk?d1.tasks:[]).filter(t=>t&&typeof t==="object").filter(t=>{const id=String(t.id??"").trim();if(!id||taskSeen.has(id))return false;taskSeen.add(id);t._id=id;t._title=clean(t.title||"Tarea de tu grupo").trim()||"Tarea de tu grupo";const sn=Number(t.session_num);t._ses=Number.isInteger(sn)&&sn>=1&&sn<=8?sn:null;return true});
 const subSeen=new Set(),d1Subs=(subsOk?d1.submissions:[]).filter(x=>x&&typeof x==="object").filter(x=>{const id=String(x.id??"");if(!id)return true;if(subSeen.has(id))return false;subSeen.add(id);return true});
 const subByTask={};d1Subs.forEach(x=>{const k=String(x.task_id??"");if(k&&!subByTask[k])subByTask[k]=x});
 const audioTasks=d1Tasks.filter(isAudioTask);
 const otherTasks=d1Tasks.filter(t=>!isAudioTask(t));
 const pendGroup=d1Tasks.filter(t=>!subByTask[t._id]).length;
 const lim=d1.audio_limits&&typeof d1.audio_limits==="object"?d1.audio_limits:{};
 const limUsed=countOf(lim.used_today),limDaily=countOf(lim.daily);
 const limTxt=limUsed!==null&&limDaily!==null&&limDaily>0?limUsed+" / "+limDaily:"—";
 const countsOk=!subsI.error&&tasksOk&&subsOk;
 $("body").innerHTML=`<section class="kpis tasks-kpis" aria-label="Resumen de tus tareas">${kpi(countsOk?pendGroup+pendLegacy.length:"—","Tareas pendientes")}${kpi(subsOk?d1Subs.length:"—","Entregas en tu perfil")}${kpi(limTxt,"Grabaciones hoy")}${kpi("40 días","Audio guardado")}</section>
 ${loadAlert([...(subsI.error?["tus entregas anteriores"]:[]),...(!tasksOk?["las tareas de tu grupo"]:[]),...(!subsOk?["tus entregas"]:[])])}
 ${d1.ok?"":`<div class="msg"><b>Tareas de tu grupo:</b> ${esc(d1.error||"no disponibles todavía")}</div>`}
 <section class="card tasks-section tasks-audio" aria-labelledby="tasksAudioTitle"><div class="tasks-section-head"><span class="tasks-kicker">Habla · 1 minuto</span><h2 id="tasksAudioTitle">Grabaciones para Mo</h2></div>
 <p class="tasks-intro">Graba máximo 1 minuto desde el móvil. Tu audio es privado, aparece en tu perfil y Mo lo escucha en Tareas para comentarlo y poner nota. Se borra a los 40 días.</p>
 <div class="grid tasks-grid">${audioTasks.map((t,i)=>{const sub=subByTask[t._id],key="g"+i;return `<article class="card task-card task-card-audio${sub?" is-done":" is-pending"}">
 <span class="tag task-status${sub?" ok":""}">${t._ses?"Sesión "+t._ses+" · ":""}${esc(clean(t.category||"audio").trim()||"audio")} · ${sub?"Entregada ✓":"Pendiente"}</span>
 <h3>${esc(t._title)}</h3>
 ${t.description?`<p class="task-desc">${esc(t.description)}</p>`:""}
 ${t.due_at&&fmt(t.due_at)!=="—"?`<p class="task-due">Entrega: ${fmt(t.due_at)}</p>`:""}
 <label for="note-${key}">Nota corta (opcional)</label><textarea id="note-${key}" maxlength="2000" aria-describedby="msg-${key}" placeholder="Escribe una frase si quieres…"></textarea>
 <p class="row task-actions"><button class="btn navy task-record" type="button" data-rec="${esc(t._id)}" data-key="${key}" aria-pressed="false" aria-label="Grabar 1 minuto para ${esc(t._title)}">● Grabar 1 minuto</button>
 <button class="btn task-send" type="button" data-send-audio="${esc(t._id)}" data-key="${key}" aria-label="Enviar grabación de ${esc(t._title)}" disabled>Enviar grabación</button></p>
 <div class="task-preview" id="preview-${key}"></div><p class="task-msg" id="msg-${key}" role="status" aria-live="polite"></p>
 </article>`}).join("")||(tasksOk?"<p class=\"tasks-empty\">Aún no tienes tareas de grabación de tu grupo. Cuando Mo publique una, aparece aquí.</p>":"<p class=\"tasks-empty\">No se pudieron cargar las tareas de grabación de tu grupo. No significa que no tengas ninguna.</p>")}</div></section>
 ${otherTasks.length?`<section class="card tasks-section" aria-labelledby="tasksWrittenTitle"><div class="tasks-section-head"><span class="tasks-kicker">Escribe en español</span><h2 id="tasksWrittenTitle">Otras tareas de tu grupo</h2></div><div class="grid tasks-grid">${otherTasks.map((t,i)=>{const sub=subByTask[t._id],key="w"+i;return `<article class="card task-card${sub?" is-done":" is-pending"}"><span class="tag task-status${sub?" ok":""}">${t._ses?"Sesión "+t._ses+" · ":""}${esc(clean(t.category||"escrita").trim()||"escrita")} · ${sub?"Entregada ✓":"Pendiente"}</span><h3>${esc(t._title)}</h3>${t.description?`<p class="task-desc">${esc(t.description)}</p>`:""}<label for="written-${key}">Tu respuesta</label><textarea id="written-${key}" maxlength="8000" aria-describedby="wmsg-${key}" placeholder="Escribe tu respuesta en español…">${sub?esc(sub.answer_text||""):""}</textarea><p class="row task-actions"><button class="btn navy task-send" type="button" data-send-written="${esc(t._id)}" data-key="${key}" aria-label="Enviar tarea ${esc(t._title)}">Enviar tarea</button></p><p class="task-msg" id="wmsg-${key}" role="status" aria-live="polite"></p></article>`}).join("")}</div></section>`:""}
 <section class="card tasks-section tasks-submissions" aria-labelledby="tasksSubsTitle"><div class="tasks-section-head"><span class="tasks-kicker">Tu avance</span><h2 id="tasksSubsTitle">Mis entregas y grabaciones</h2></div>${subsOk?d1SubmissionsHTML(d1Subs):"<p class=\"tasks-empty\" role=\"alert\">No se pudieron cargar tus entregas. No significa que no tengas ninguna guardada.</p>"}</section>
 <section class="card tasks-section" aria-labelledby="tasksSessionTitle"><div class="tasks-section-head"><span class="tasks-kicker">Después de cada sesión</span><h2 id="tasksSessionTitle">Tareas de sesión</h2></div><div class="grid tasks-grid">${pendLegacy.map((t,i)=>`<article class="card task-card is-pending"><span class="tag task-status">Sesión 0${t.s.n} · Tarea ${t.t}</span><h3>${esc(t.title)}</h3>
 <p class="task-desc">${esc(t.s.t)} — escribe tu respuesta y envíala para revisión.</p>
 <label for="a${i}">Tu respuesta</label><textarea id="a${i}" aria-describedby="m${i}" placeholder="Escribe aquí en español…"></textarea>
 <p class="row task-actions"><button class="btn navy task-send" type="button" data-send="${i}" aria-label="Enviar para revisión: ${esc(t.title)}">Enviar para revisión</button><a class="btn task-open" href="/sesiones/b1/b1-1/0${t.s.n}/">Abrir sesión</a></p><p class="task-msg" id="m${i}" role="status" aria-live="polite"></p></article>`).join("")||(subsI.error?"<p class=\"tasks-empty\">No se pudo comprobar qué tareas de sesión ya entregaste.</p>":"<p class=\"tasks-empty\">No tienes tareas de sesión pendientes.</p>")}</div>
 ${subs.length?`<h3 class="tasks-history-title">Entregas anteriores</h3><div class="tasks-table-wrap" role="region" tabindex="0" aria-label="Entregas anteriores"><table><caption class="sr-only">Entregas anteriores y comentarios de Mo</caption><thead><tr><th scope="col">Sesión</th><th scope="col">Tarea</th><th scope="col">Fecha</th><th scope="col">Nota</th><th scope="col">Comentarios de Mo</th></tr></thead><tbody>${subs.slice().sort((a,b)=>(ts(b.created_at||b.submitted_at)||0)-(ts(a.created_at||a.submitted_at)||0)).map(x=>`<tr><td>${Number.isInteger(Number(x.session||x.sesion))&&Number(x.session||x.sesion)>=1&&Number(x.session||x.sesion)<=8?Number(x.session||x.sesion):"—"}</td><td>${esc(x.task_title||x.title||x.tarea||"—")}</td><td>${fmt(x.created_at||x.submitted_at)}</td><td>${scoreOf(x)!==null?scoreOf(x)+" / 10":"—"}</td><td>${esc(clean(x.teacher_feedback||x.auto_feedback||"Esperando revisión"))}</td></tr>`).join("")}</tbody></table></div>`:""}</section>`;
 bindD1Submissions(u);
 // swm-tareas-send-visible-20261229: grabar/enviar sin estados falsos ni
 // botones muertos; un fallo nunca se presenta como enviado.
 // swm-record-timer-visible-20261229: reloj real de 60 s (una pestaña
 // oculta no estira la grabación) y errores de micrófono en español claro.
 const recorders={};
 document.querySelectorAll("[data-rec]").forEach(btn=>btn.onclick=async()=>{
  const id=btn.dataset.rec,key=btn.dataset.key,msg=$("msg-"+key),send=document.querySelector(`[data-send-audio][data-key="${key}"]`);
  if(recorders[id]&&recorders[id].mr&&recorders[id].mr.state==="recording"){recorders[id].mr.stop();return}
  if(btn.dataset.starting)return;
  const prev=recorders[id]&&recorders[id].blob?recorders[id]:null;
  btn.dataset.starting="1";btn.disabled=true;btn.setAttribute("aria-busy","true");
  msg.textContent="Pidiendo permiso para el micrófono…";
  let stream=null;
  try{
   if(!navigator.mediaDevices||typeof MediaRecorder==="undefined")
    throw Object.assign(new Error("no compatible"),{name:"NotSupportedError"});
   stream=await navigator.mediaDevices.getUserMedia({audio:true});
   const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"]
    .find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}});
   let mr;try{mr=new MediaRecorder(stream,{audioBitsPerSecond:24000,...(mime?{mimeType:mime}:{})})}
   catch(e){mr=new MediaRecorder(stream)}
   const chunks=[],started=Date.now(),endsAt=started+60000;let settled=false;
   const stopClock=()=>{clearInterval(mr._timer);clearTimeout(mr._timeout);
    document.removeEventListener("visibilitychange",tick)};
   const tick=()=>{if(settled||mr.state!=="recording")return;
    const sec=Math.min(60,Math.floor((Date.now()-started)/1000));
    msg.textContent="Grabando… "+sec+" s / 60 s";
    if(Date.now()>=endsAt)mr.stop()};
   recorders[id]={mr,stream,chunks,started};
   mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
   mr.onerror=()=>{if(settled)return;settled=true;
    stopClock();stream.getTracks().forEach(t=>t.stop());
    recorders[id]=prev;btn.disabled=false;btn.removeAttribute("aria-busy");delete btn.dataset.starting;
    btn.textContent=prev?"● Grabar otra vez":"● Grabar 1 minuto";btn.setAttribute("aria-pressed","false");
    btn.classList.remove("is-recording");send.disabled=!prev;
    msg.textContent="La grabación se cortó y no se envió nada."+(prev?" Tu grabación anterior sigue aquí.":"")+" Puedes grabar otra vez."};
   mr.onstop=()=>{if(settled)return;settled=true;
    stopClock();stream.getTracks().forEach(t=>t.stop());
    const elapsed=Date.now()-started;
    const duration=Math.max(1,Math.min(60,Math.round(elapsed/1000)));
    const durationText=elapsed<1000?"menos de 1 s":Math.floor(elapsed/1000)+" s";
    const blob=new Blob(chunks,{type:mr.mimeType||mime||"audio/webm"});
    btn.disabled=false;btn.removeAttribute("aria-busy");delete btn.dataset.starting;
    btn.setAttribute("aria-pressed","false");btn.classList.remove("is-recording");
    if(elapsed>61000){recorders[id]=prev;send.disabled=!prev;
     btn.textContent=prev?"● Grabar otra vez":"● Grabar 1 minuto";
     msg.textContent="La grabación pasó de 60 s y no se guardó ni se envió nada."+(prev?" Tu grabación anterior sigue aquí.":"")+" Graba otra vez sin cambiar de pestaña.";return}
    if(!blob.size){recorders[id]=prev;send.disabled=!prev;
     btn.textContent=prev?"● Grabar otra vez":"● Grabar 1 minuto";
     msg.textContent="No se grabó audio y no se envió nada."+(prev?" Tu grabación anterior sigue aquí.":"")+" Graba otra vez cerca del micrófono.";return}
    recorders[id]={blob,duration,mime:(mr.mimeType||mime||"audio/webm").split(";")[0]};
    btn.textContent="● Grabar otra vez";send.disabled=false;
    msg.textContent="Grabación lista ("+durationText+" · "+Math.round(blob.size/1024)+" KB). Escúchala y pulsa Enviar.";
    const a=document.createElement("audio");a.controls=true;a.preload="metadata";
    a.setAttribute("aria-label","Escuchar tu grabación antes de enviarla");
    a.onerror=()=>{msg.textContent="No se pudo reproducir la vista previa; tu grabación sigue aquí, puedes enviarla o grabar otra vez."};
    const old=$("preview-"+key).querySelector("audio");
    if(old&&old.src.startsWith("blob:"))URL.revokeObjectURL(old.src);
    a.src=URL.createObjectURL(blob);$("preview-"+key).innerHTML="";$("preview-"+key).appendChild(a)};
   mr.start(250);btn.disabled=false;btn.removeAttribute("aria-busy");delete btn.dataset.starting;
   btn.textContent="■ Detener";btn.setAttribute("aria-pressed","true");btn.classList.add("is-recording");send.disabled=true;
   msg.textContent="Grabando… 0 s / 60 s";
   mr._timer=setInterval(tick,250);mr._timeout=setTimeout(tick,60000);
   document.addEventListener("visibilitychange",tick);tick();
  }catch(e){if(stream)stream.getTracks().forEach(t=>t.stop());recorders[id]=prev;
   btn.disabled=false;btn.removeAttribute("aria-busy");delete btn.dataset.starting;
   btn.setAttribute("aria-pressed","false");btn.classList.remove("is-recording");send.disabled=!prev;
   msg.textContent=e&&e.name==="NotAllowedError"?"El micrófono está bloqueado: permite el micrófono en el navegador y pulsa Grabar otra vez. No se envió nada."
    :e&&e.name==="NotFoundError"?"No se encontró micrófono en este dispositivo. No se envió nada; escribe tu respuesta o prueba en el móvil."
    :e&&e.name==="NotReadableError"?"El micrófono está ocupado por otra app o pestaña: ciérrala y pulsa Grabar otra vez. No se envió nada."
    :e&&e.name==="NotSupportedError"?"Este navegador no graba audio: usa Chrome o Safari actualizado. No se envió nada."
    :"No se pudo usar el micrófono en este dispositivo. No se envió nada; inténtalo otra vez o escribe tu respuesta."}});
 document.querySelectorAll("[data-send-audio]").forEach(btn=>btn.onclick=async()=>{
  const id=btn.dataset.sendAudio,key=btn.dataset.key,rec=recorders[id],msg=$("msg-"+key);
  if(!rec||!rec.blob){msg.textContent="Graba primero: todavía no se envió nada.";return}
  if(rec.blob.size>512*1024){msg.textContent="Audio demasiado grande: graba más corto (máximo 60 s). No se envió nada.";return}
  btn.disabled=true;btn.setAttribute("aria-busy","true");msg.textContent="Subiendo tu grabación a tu perfil…";
  let r;try{r=await apiD1(u,"POST","/api/my-tasks/"+id+"/audio-submission",
   {audio_base64:await blobToBase64(rec.blob),mime:rec.mime,
    duration_seconds:rec.duration,answer_text:$("note-"+key).value.trim()})}
  catch(e){r={ok:false,error:"no se pudo leer tu grabación en este navegador"}}
  if(!r.ok){btn.disabled=false;btn.removeAttribute("aria-busy");
   msg.textContent="No se pudo enviar: "+r.error+". Tu grabación sigue aquí; inténtalo otra vez.";return}
  msg.textContent="Enviada ✓ "+knownOkMsg(r.message,"Mo la revisará.")+" Actualizando tu lista…";
  setTimeout(()=>location.reload(),1400)});
 document.querySelectorAll("[data-send-written]").forEach(btn=>btn.onclick=async()=>{
  const id=btn.dataset.sendWritten,key=btn.dataset.key,msg=$("wmsg-"+key),field=$("written-"+key),txt=field.value.trim();
  if(!txt){field.setAttribute("aria-invalid","true");field.focus();
   field.oninput=()=>field.removeAttribute("aria-invalid");
   msg.textContent="Escribe tu respuesta primero: todavía no se envió nada.";return}
  field.removeAttribute("aria-invalid");
  btn.disabled=true;btn.setAttribute("aria-busy","true");msg.textContent="Enviando tu tarea…";
  const r=await apiD1(u,"POST","/api/my-tasks/"+id+"/submission",{answer_text:txt});
  if(!r.ok){btn.disabled=false;btn.removeAttribute("aria-busy");
   msg.textContent="No se pudo enviar: "+r.error+". Tu respuesta sigue escrita aquí; inténtalo otra vez.";return}
  msg.textContent="Enviada ✓ Mo recibió el aviso. Actualizando tu lista…";
  setTimeout(()=>location.reload(),1400)});
 document.querySelectorAll("[data-send]").forEach(b=>b.onclick=async()=>{const t=pendLegacy[+b.dataset.send],field=$("a"+b.dataset.send),txt=field.value.trim(),m=$("m"+b.dataset.send);
  if(!txt){field.setAttribute("aria-invalid","true");field.focus();
   field.oninput=()=>field.removeAttribute("aria-invalid");
   m.textContent="Escribe tu respuesta primero: todavía no se envió nada.";return}
  field.removeAttribute("aria-invalid");b.disabled=true;b.setAttribute("aria-busy","true");
  m.textContent="Enviando tu respuesta…";
  const r=await apiD1(u,"POST","/api/my-session-submission",
   {session_num:t.s.n,task_num:t.t,task_title:t.title,answer_text:txt});
  if(!r.ok){b.disabled=false;b.removeAttribute("aria-busy");
   m.textContent="No se pudo enviar: "+r.error+". Tu respuesta sigue escrita aquí; inténtalo otra vez.";return}
  m.textContent="Enviada ✓ Mo recibió el aviso. Actualizando tu lista…";
  setTimeout(()=>location.reload(),1400)});
},
async calendario(u,p){
 // swm-calendario-cairo-visible-20261229: el mes inicial, «Hoy» y el día
 // marcado salen de Africa/Cairo (no del reloj del navegador), y cambiar de
 // mes no pierde el foco del botón que se pulsó.
 const txt=v=>typeof v==="string"?clean(v).trim():"";
 const groupTxt=txt(p.group)||txt(p.grupo);
 const [slotsI,gcI]=await Promise.all([slotsInfo(u,groupTxt),groupAllInfo("group_content",u,groupTxt)]);
 const open=openSessionsOf(gcI.rows,groupTxt);
 const slots=classSlotsOf(slotsI.rows,groupTxt);
 const cairoToday=()=>new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const monthOf=key=>({y:+key.slice(0,4),mo:+key.slice(5,7)-1});
 let cur=monthOf(cairoToday());
 const draw=focusId=>{const y=cur.y,mo=cur.mo,first=(new Date(Date.UTC(y,mo,1)).getUTCDay()+6)%7,days=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
  const today=cairoToday();
  let cells="";for(let i=0;i<first;i++)cells+='<div class="day out" aria-hidden="true"></div>';
  for(let d=1;d<=days;d++){const key=`${y}-${String(mo+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
   const evs=slots.filter(x=>x.day===key).map(x=>{const label=x.state==="programada"?"Clase programada":x.state==="cancelada"?"Clase cancelada":x.state==="aplazada"?"Clase aplazada":x.state==="hecha"?"Clase hecha":x.state==="en vivo"?"Clase en vivo":"Clase con estado sin confirmar";
    const title=classTitleOf(x),st=x.session?sessionStateOf(open,gcI.error,x.session):"";
    const inner=`${x.state!=="programada"?`<b class="slot-state">${esc(label.replace("Clase ",""))}</b>`:""}${x.time?`<span class="slot-time">${x.time}</span>`:""}<span class="slot-title">${esc(title)}</span>${x.session&&st!=="abierta"?`<span class="ev-state">${st==="sin-cargar"?"Estado no cargado":"Aún no abierta"}</span>`:""}`;
    return x.session&&st==="abierta"&&x.state!=="cancelada"
     ?`<a class="ev slot is-${x.state.replace(" ","-")}" href="/sesiones/b1/b1-1/0${x.session}/" aria-label="${label} de tu grupo, ${key}${x.time?", "+x.time:""}: ${esc(title)}. Abrir sesión">${inner}</a>`
     :`<span class="ev slot is-${x.state.replace(" ","-")}${x.session&&st!=="abierta"?" is-locked":""}" role="note" aria-label="${label} de tu grupo, ${key}${x.time?", "+x.time:""}: ${esc(title)}">${inner}</span>`}).join("");
   cells+=`<div class="day ${key===today?"today":""} ${evs?"has-ev":""}" ${key===today?'aria-current="date"':""}><b class="day-num">${d}</b>${key===today?'<span class="today-tag">Hoy</span>':""}${evs}</div>`}
  const monthLabel=new Date(Date.UTC(y,mo,1)).toLocaleDateString("es-ES",{month:"long",year:"numeric",timeZone:"UTC"});
  $("body").innerHTML=`<section class="card cal-card" aria-labelledby="calMonth"><div class="cal-head"><div><span class="cal-kicker">Zoom · 120 min · El Cairo</span><h2 id="calMonth">${monthLabel}</h2></div><div class="cal-nav" role="group" aria-label="Cambiar de mes"><button type="button" class="btn cal-nav-btn" id="prev" aria-label="Mes anterior"><span aria-hidden="true">‹</span> Anterior</button><button type="button" class="btn gold cal-nav-btn" id="hoy">Hoy</button><button type="button" class="btn cal-nav-btn" id="next" aria-label="Mes siguiente">Siguiente <span aria-hidden="true">›</span></button></div></div>
  <p class="sr-only" role="status" aria-live="polite">Calendario de ${monthLabel}, hora de El Cairo.</p>
  <div class="cal-scroll" tabindex="0" role="region" aria-label="Calendario de ${monthLabel}"><div class="cal">${["LUN","MAR","MIÉ","JUE","VIE","SÁB","DOM"].map(d=>`<div class="dow" aria-hidden="true">${d}</div>`).join("")}${cells}</div></div>
  <p class="cal-note">${groupTxt?`Las clases reales programadas para tu grupo ${esc(groupTxt)} por Zoom (120 min). Las canceladas salen marcadas como «Cancelada», no como programadas. El enlace de Zoom aparece en tu panel antes de la clase. <span>Solo se abre la sesión que Mo ya abrió para tu grupo.</span>`:"Todavía no tienes grupo asignado: las clases de tu grupo aparecerán cuando Mo te asigne uno."}</p>${loadAlert([slotsI.error&&"las clases programadas de tu grupo",gcI.error&&"las sesiones abiertas de tu grupo"].filter(Boolean))}</section>
  <section class="card cal-list-card" aria-labelledby="calListTitle"><span class="cal-kicker">B1.1</span><h2 id="calListTitle">Sesiones B1.1</h2><div class="cal-list">${SESSIONS.map(s=>{const st=sessionStateOf(open,gcI.error,s.n),slot=slotsI.error?null:sessionClassOf(slots,s.n,today);
   const estado=st==="sin-cargar"?"Estado no cargado":st==="cerrada"?"Aún no abierta":slotsI.error?"Clases no cargadas":!slot?"Fecha por confirmar":slot.state==="hecha"?"Hecha":slot.day<today?"Fecha pasada":slot.day===today?"Hoy":"Próxima";
   return `<article class="cal-session ${st!=="abierta"?"is-locked":slot&&slot.day<today?"is-done":slot&&slot.day===today?"is-today":""}"><span class="cal-session-num" aria-hidden="true">0${s.n}</span><div class="cal-session-main"><h3>Sesión 0${s.n} · ${esc(s.t)}</h3>${slot?`<p><time datetime="${slot.day}">${slot.day}</time>${slot.time?" · "+slot.time:""}</p>`:`<p>Fecha por confirmar</p>`}${sessionNoteOf(open,gcI.error,s.n)}</div><span class="tag cal-status ${st==="abierta"&&slot&&slot.day<today?"ok":""}">${estado}</span>${sessionActionOf(open,gcI.error,s,"cal-open","Abrir")}</article>`}).join("")}</div></section>`;
  const move=delta=>{const d=new Date(Date.UTC(cur.y,cur.mo+delta,1));cur={y:d.getUTCFullYear(),mo:d.getUTCMonth()}};
  $("prev").onclick=()=>{move(-1);draw("prev")};$("next").onclick=()=>{move(1);draw("next")};$("hoy").onclick=()=>{cur=monthOf(cairoToday());draw("hoy")};
  if(focusId&&$(focusId))$(focusId).focus()};
 draw();
},
async asistencia(u,p){
 const [attI,absI,gcI]=await Promise.all([ownAllInfo("ent_Attendance",u),ownAllInfo("absences",u),groupAllInfo("group_content",u,groupOf(p))]);
 const open=openSessionsOf(gcI.rows,groupOf(p));
 const att=attI.rows.filter(x=>mine(x,u)),abs=absI.rows.filter(x=>mine(x,u));
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const sum=attendanceSummary(att,abs,today),rows=sum.rows,pres=sum.present,aus=sum.absent,past=sum.past,pct=sum.pct;
 const countsOk=!attI.error&&!absI.error;
 $("body").innerHTML=`<section class="kpis attendance-kpis" aria-label="Resumen de tu asistencia">${kpi(countsOk?pres:"—","Sesiones a las que asististe")}${kpi(countsOk?aus:"—","Ausencias")}${kpi(countsOk&&pct!==null?pct+"%":"—","Asistencia registrada",countsOk&&pct!==null?pct:0)}${kpi(countsOk?past+" / 8":"—","Sesiones con registro")}</section>${loadAlert([attI.error&&"tu asistencia",absI.error&&"tus ausencias",gcI.error&&"las sesiones abiertas de tu grupo"].filter(Boolean))}
 <section class="card attendance-card" aria-labelledby="attendanceTitle"><p class="attendance-kicker">B1.1 · Zoom</p><h2 id="attendanceTitle">Registro detallado</h2>
 <div class="attendance-list">${rows.map(r=>{const recorded=/^(Presente|Tarde|Ausente)$/.test(r.st);const st=sessionStateOf(open,gcI.error,r.n);return `<article class="attendance-row ${/^(Presente|Tarde)$/.test(r.st)?"is-present":r.st==="Ausente"?"is-absent":r.st.startsWith("Próxima")?"is-next":"is-unconfirmed"}${!recorded&&st!=="abierta"?" is-locked":""}"><span class="attendance-num" aria-hidden="true">0${r.n}</span><div class="attendance-main"><h3>Sesión 0${r.n} · ${esc(r.t)}</h3><p>${r.day?`<time datetime="${r.day}">${r.day}</time>`:"Fecha por confirmar"}${r.when?` · Registro: ${esc(r.when)}`:""}</p>${sessionNoteOf(open,gcI.error,r.n,recorded)}</div><span class="tag attendance-status ${/^(Presente|Tarde)$/.test(r.st)?"ok":r.st==="Ausente"?"bad":/sin/i.test(r.st)?"warn":""}">${esc(r.st)}</span>${sessionActionOf(open,gcI.error,r,"attendance-open","Abrir",recorded)}</article>`}).join("")}</div>
 <p class="attendance-note">El porcentaje cuenta solo sesiones con registro confirmado; «Sin registro» no cuenta como ausencia.${sum.conflicts||sum.unassigned?" Hay registros que no coinciden o no se pudieron asignar a una sesión; no cuentan como presente ni ausente.":""} Si falta un registro o hay un error, avisa a Mo por WhatsApp.</p>
 <p class="row attendance-actions"><a class="btn navy attendance-action" href="/calendario/">Ver calendario</a><a class="btn attendance-action" href="https://wa.me/201093486391" target="_blank" rel="noopener">Avisar a Mo</a></p></section>`;
},
async comunidad(u,p){
 // swm-conversacion-visible-20261229: la lectura de avances ya guardados
 // sigue disponible, pero ningún control promete publicar mientras el envío
 // esté desactivado por política. Un fallo de carga no prueba que no haya
 // avances ni que la cuenta esté pendiente, y una respuesta con forma
 // inesperada no se convierte en un cero falso.
 const r=await apiD1(u,"GET","/api/community/posts");
 const errorHTML=msg=>`<section class="card community-error" role="alert" aria-labelledby="communityErrorTitle"><p class="community-kicker">Comunidad de tu grupo</p><h2 id="communityErrorTitle">No se pudieron cargar los avances</h2><p>${esc(msg||"Inténtalo otra vez en un momento.")}</p><p>No significa que no haya avances guardados ni que tu cuenta esté pendiente. El envío sigue desactivado hasta definir la política; si tu acceso aún no está activo, Mo puede revisarlo para que puedas leer lo de tu grupo.</p><p class="row community-error-actions"><button class="btn navy community-retry" type="button" onclick="location.reload()">Reintentar</button><a class="btn community-error-action" href="https://wa.me/201093486391" target="_blank" rel="noopener">Hablar con Mo</a><a class="btn community-error-action" href="/panel/">Mi panel</a></p></section>`;
 if(!r.ok||!Array.isArray(r.items)){$("body").innerHTML=errorHTML(!r.ok?r.error:"La respuesta llegó incompleta. Inténtalo otra vez en un momento.");return}
 const commentsOk=Array.isArray(r.comments);
 const posts=r.items.filter(x=>x&&typeof x==="object").map(x=>({id:String(x.id??""),author:clean(x.author_name||"Estudiante").trim()||"Estudiante",body:clean(x.body||"").trim(),created_at:x.created_at}));
 const postIds=new Set(posts.map(x=>x.id));
 const comments=commentsOk?r.comments.filter(c=>c&&typeof c==="object"&&postIds.has(String(c.post_id??""))).map(c=>({post_id:String(c.post_id??""),author:clean(c.author_name||"Estudiante").trim()||"Estudiante",body:clean(c.body||"").trim()})):[];
 const byPost={};comments.forEach(c=>{(byPost[c.post_id]=byPost[c.post_id]||[]).push(c)});
 $("body").innerHTML=`<section class="kpis community-kpis" aria-label="Resumen de tu comunidad">${kpi(posts.length,"Avances que puedes leer")}${kpi(p.group||p.grupo||"—","Tu grupo")}${kpi("Desactivado","Envío de mensajes")}</section>
 ${commentsOk?"":`<div class="msg community-incomplete" role="alert"><b>Los avances sí cargaron, pero los comentarios no.</b> No significa que no haya comentarios guardados. Puedes leer los avances y reintentar en un momento. <button class="btn community-retry" type="button" onclick="location.reload()">Reintentar</button></div>`}
 <section class="wa" aria-label="Chat de tu grupo">
  <header class="wa-head">
   <div class="wa-avatar" id="chatAvatar" aria-hidden="true">M</div>
   <div class="wa-title"><h2 id="chatTitle">Comunidad de tu grupo</h2>
    <p id="chatPresence">Vista previa visual · pendiente de política</p></div>
   <label class="wa-room"><span>Sala</span><select id="chatRoom" aria-label="Sala" aria-describedby="conversationDisabledHelp" disabled><option>Chat de tu grupo</option></select></label>
   <span class="wa-state" id="chatState">Desactivado</span>
  </header>
  <div class="wa-msgs" id="chatMsgs"><p class="conversation-disabled-note">La conversación está desactivada por ahora. No se envían ni se reciben mensajes, no se guardan archivos y no se piden permisos hasta definir la política.</p></div>
  <div class="wa-preview" id="chatPreview" hidden>
   <img id="chatPreviewImg" alt="Foto lista para enviar">
   <div><b id="chatPreviewName"></b><small id="chatPreviewSize"></small></div>
   <button type="button" class="wa-icon" id="chatPreviewX" aria-label="Quitar foto">×</button>
  </div>
  <form class="wa-composer" id="chatForm">
   <span class="wa-icon wa-attach is-disabled" title="Adjuntos desactivados" aria-hidden="true">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.5l-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8L13 5a3.7 3.7 0 0 1 5.2 5.2l-8.2 8.2a1.8 1.8 0 0 1-2.6-2.6L15 8.3"/></svg>
   </span>
   <input id="chatFile" type="file" accept="image/jpeg,image/png,image/webp" hidden disabled>
   <textarea id="chatInput" maxlength="1000" rows="1" placeholder="Mensajes desactivados por ahora" aria-label="Tu mensaje, desactivado" aria-describedby="conversationDisabledHelp" disabled></textarea>
   <button class="wa-send" id="chatSend" type="submit" aria-label="Enviar, desactivado" aria-describedby="conversationDisabledHelp" disabled>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
   </button>
  </form>
  <p class="wa-note" id="conversationDisabledHelp">Envío, recepción, almacenamiento, adjuntos y permisos están desactivados hasta definir la política. No se envió nada desde esta pantalla.</p>
  <p id="chatErr" class="wa-err" role="status"></p>
 </section>
 <section class="card community-share" aria-labelledby="communityShareTitle"><p class="community-kicker">Tu grupo · B1.1</p><h2 id="communityShareTitle">Publicación de avances</h2><label class="community-label" for="post">Tu avance de hoy</label><textarea id="post" maxlength="1000" placeholder="Publicación desactivada por ahora" aria-describedby="conversationDisabledHelp" disabled></textarea>
 <p><button class="btn navy community-publish" id="send" type="button" disabled aria-disabled="true" aria-describedby="conversationDisabledHelp">Publicación desactivada</button></p><p id="m" role="status" aria-live="polite"></p></section>
 <div class="grid community-posts">${posts.map((x,i)=>`<article class="card community-post" aria-labelledby="communityPostTitle${i}"><span class="tag community-date">${fmt(x.created_at)}</span><h3 id="communityPostTitle${i}">${esc(x.author)}</h3><p class="community-body">${esc(x.body||"Avance sin texto.")}</p>
 ${(byPost[x.id]||[]).length?`<ul class="community-comments" aria-label="Comentarios del avance de ${esc(x.author)}">${(byPost[x.id]||[]).map(c=>`<li class="community-comment"><b>${esc(c.author)}</b> · ${esc(c.body||"Comentario sin texto.")}</li>`).join("")}</ul>`:""}
 <p class="row community-comment-row"><label class="sr-only" for="cm${i}">Tu comentario, desactivado</label><input id="cm${i}" maxlength="500" placeholder="Comentarios desactivados" aria-describedby="conversationDisabledHelp" disabled><button class="btn community-comment-btn" type="button" data-comment="${i}" disabled aria-disabled="true" aria-describedby="conversationDisabledHelp" aria-label="Comentar el avance de ${esc(x.author)}, desactivado">Desactivado</button></p><p id="mm${i}" role="status" aria-live="polite"></p></article>`).join("")||'<div class="msg community-empty">Aún no hay avances publicados que puedas leer.</div>'}</div>`;

 // Chat tipo WhatsApp: historial/fotos en D1, presencia y aviso en vivo
 // por Durable Objects. Solo profesor o alumno activo de su grupo.
 (async()=>{return;const state=$("chatState"),box=$("chatMsgs"),sel=$("chatRoom"),
  pres=$("chatPresence"),inp=$("chatInput"),err=$("chatErr"),form=$("chatForm"),
  file=$("chatFile"),preview=$("chatPreview"),previewImg=$("chatPreviewImg");
  const rr=await apiD1(u,"GET","/api/chat/rooms");
  if(!rr.ok||!(rr.rooms||[]).length){state.textContent="Sin sala";
   pres.textContent=(rr&&rr.message)||("No se pudo abrir tu sala: "+(rr.error||""));
   inp.disabled=true;$("chatSend").disabled=true;file.disabled=true;return}
  sel.innerHTML=rr.rooms.map(g=>`<option value="${g.id}">${esc(g.name)}${g.level?" · "+esc(g.level):""}</option>`).join("");
  const myEmail=String(u.email||"").toLowerCase();
  let ws=null,gen=0,wait=1000,pendingImage=null,typingTimer=null,oldest=null,hasMore=false;
  const seen=new Set();
  const setRoomTitle=()=>{const g=rr.rooms.find(x=>x.id===Number(sel.value));
   $("chatTitle").textContent=g?g.name:"Chat de tu grupo";
   $("chatAvatar").textContent=(g&&g.name||"M").trim().charAt(0).toUpperCase()};
  const linkify=text=>{
   const parts=String(text||"").split(/(https?:\/\/[^\s<]+)/gi);
   return parts.map(part=>{
    if(!/^https?:\/\//i.test(part))return esc(part).replace(/\n/g,"<br>");
    let host=part;try{host=new URL(part).hostname.replace(/^www\./,"")}catch(_){}
    const yt=part.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    const thumb=yt?`<img class="wa-link-thumb" src="https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg" alt="" loading="lazy">`:"";
    return `<a class="wa-link" href="${esc(part)}" target="_blank" rel="noopener noreferrer">${thumb}<span><b>${esc(host)}</b><small>${esc(part)}</small></span></a>`;
   }).join("")};
  const dayLabel=d=>{const now=new Date(),x=new Date(d);
   const same=(a,b)=>a.toDateString()===b.toDateString();
   if(same(x,now))return"Hoy";
   const y=new Date(now);y.setDate(now.getDate()-1);
   if(same(x,y))return"Ayer";
   return x.toLocaleDateString("es-ES",{timeZone:"Africa/Cairo",day:"numeric",month:"long",year:"numeric"})};
  let lastDay="";
  const addDay=m=>{const d=m.created_at?new Date(m.created_at.replace(" ","T")+"Z"):new Date();
   const label=dayLabel(d);if(label===lastDay)return;lastDay=label;
   const div=document.createElement("div");div.className="wa-day";div.textContent=label;box.appendChild(div)};
  const loadImage=async(img,id)=>{
   try{const t=await u.getIdToken();
    const r=await fetch("/api/chat/messages/"+id+"/image",{headers:{Authorization:"Bearer "+t}});
    if(!r.ok)throw new Error("foto");
    img.src=URL.createObjectURL(await r.blob());
   }catch(_){img.alt="No se pudo cargar la foto";img.classList.add("wa-img-broken")}};
  const line=(m,prepend=false)=>{
   if(!m||seen.has(m.id))return;seen.add(m.id);
   if(!prepend)addDay(m);
   const mine=String(m.author_email||"").toLowerCase()===myEmail;
   const d=document.createElement("article");
   d.className="wa-row "+(mine?"mine":"other");d.dataset.mid=m.id;
   const when=m.created_at?new Date(m.created_at.replace(" ","T")+"Z"):new Date();
   const hora=when.toLocaleTimeString("es-ES",{timeZone:"Africa/Cairo",hour:"2-digit",minute:"2-digit"});
   const canDelete=rr.teacher||mine;
   d.innerHTML=`<div class="wa-bubble">
     ${mine?"":`<b class="wa-name">${esc(m.name||"Estudiante")}${m.teacher?" · Profesor":""}</b>`}
     ${m.image_mime?`<img class="wa-photo" alt="${esc(m.image_name||"Foto del chat")}" loading="lazy">`:""}
     ${m.text?`<div class="wa-text">${linkify(m.text)}</div>`:""}
     <span class="wa-meta">${hora}${mine?" ✓✓":""}</span>
     ${canDelete?`<button type="button" class="wa-delete" data-del="${m.id}" aria-label="Borrar mensaje" title="Borrar mensaje">Borrar</button>`:""}
    </div>`;
   if(prepend)box.prepend(d);else box.appendChild(d);
   const img=d.querySelector(".wa-photo");if(img)loadImage(img,m.id);
   const del=d.querySelector("[data-del]");
   if(del)del.onclick=async()=>{if(!confirm("¿Borrar este mensaje para todo el grupo?"))return;
    del.disabled=true;err.textContent="Borrando…";
    const r=await apiD1(u,"DELETE","/api/chat/messages/"+m.id);
    if(!r.ok){del.disabled=false;err.textContent="No se pudo borrar: "+r.error;return}
    d.remove();seen.delete(m.id);err.textContent="Mensaje borrado ✓";
    if(ws&&ws.readyState===1)ws.send(JSON.stringify({type:"deleted",id:m.id}))};
   if(!prepend)box.scrollTop=box.scrollHeight;
  };
  const loadHistory=async(before)=>{
   const q="/api/chat/messages?group_id="+encodeURIComponent(sel.value)+(before?"&before="+before:"");
   const r=await apiD1(u,"GET",q);
   if(!r.ok){err.textContent="No se pudo cargar el chat: "+r.error;return}
   hasMore=!!r.has_more;
   if(before){const oldH=box.scrollHeight;
    [...(r.messages||[])].reverse().forEach(m=>line(m,true));
    box.scrollTop=box.scrollHeight-oldH;
   }else{box.innerHTML="";seen.clear();lastDay="";
    if(hasMore){const b=document.createElement("button");b.type="button";
     b.className="wa-older";b.textContent="Ver mensajes anteriores";
     b.onclick=()=>{b.disabled=true;b.textContent="Cargando…";loadHistory(oldest)};
     box.appendChild(b)}
    (r.messages||[]).forEach(m=>line(m));
    if(!(r.messages||[]).length)
     box.innerHTML='<div class="wa-empty">Saluda a tu grupo en español. Puedes enviar texto, enlaces y fotos.</div>';
    box.scrollTop=box.scrollHeight}
   if((r.messages||[]).length)oldest=r.messages[0].id;
  };
  const connect=async()=>{const my=++gen;state.textContent="Conectando…";setRoomTitle();
   await loadHistory();
   const t=await apiD1(u,"POST","/api/chat/ticket",{group_id:Number(sel.value)});
   if(my!==gen)return;
   if(!t.ok){state.textContent="Sin acceso";err.textContent=t.error;return}
   ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host+
     "/api/chat/ws?ticket="+encodeURIComponent(t.ticket));
   ws.onopen=()=>{if(my!==gen)return;wait=1000;state.textContent="En línea ●";err.textContent=""};
   ws.onmessage=e=>{if(my!==gen)return;let d;try{d=JSON.parse(e.data)}catch(_){return}
    if(d.type==="history"||d.type==="presence")
     pres.textContent="En la sala: "+((d.users||[]).join(", ")||"—");
    else if(d.type==="saved")line(d.message);
    else if(d.type==="deleted"){const el=box.querySelector('[data-mid="'+d.id+'"]');
     if(el)el.remove();seen.delete(d.id)}
    else if(d.type==="typing"){pres.textContent=d.name+" está escribiendo…";
     clearTimeout(typingTimer);typingTimer=setTimeout(()=>pres.textContent="En la sala",2500)}
    else if(d.type==="error")err.textContent=d.error};
   ws.onclose=()=>{if(my!==gen)return;state.textContent="Reconectando…";
    setTimeout(()=>{if(my===gen)connect()},wait);wait=Math.min(15000,wait*2)}};
  sel.onchange=()=>{gen++;if(ws)try{ws.close()}catch(_){}connect()};
  const compress=async f=>{
   const bmp=await createImageBitmap(f);
   let w=bmp.width,h=bmp.height;const max=1280;
   if(Math.max(w,h)>max){const k=max/Math.max(w,h);w=Math.round(w*k);h=Math.round(h*k)}
   const c=document.createElement("canvas");c.width=w;c.height=h;
   c.getContext("2d").drawImage(bmp,0,0,w,h);
   for(const q of[.82,.72,.62,.5,.4]){
    const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",q));
    if(blob&&blob.size<=256*1024)return blob;
   }
   throw new Error("La foto sigue mayor de 256 KB; prueba otra más pequeña")};
  const blobToData=blob=>new Promise((resolve,reject)=>{
   const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)});
  file.onchange=async()=>{const f=file.files&&file.files[0];if(!f)return;
   err.textContent="Comprimiendo foto…";
   try{if(!["image/jpeg","image/png","image/webp"].includes(f.type))
     throw new Error("La foto debe ser JPG, PNG o WebP");
    const blob=await compress(f);
    pendingImage={data:await blobToData(blob),mime:"image/jpeg",name:f.name,size:blob.size};
    previewImg.src=pendingImage.data;$("chatPreviewName").textContent=f.name;
    $("chatPreviewSize").textContent=Math.max(1,Math.round(blob.size/1024))+" KB · lista para enviar";
    preview.hidden=false;err.textContent="Foto lista ✓";inp.focus();
   }catch(e){pendingImage=null;preview.hidden=true;err.textContent=e.message}
   file.value=""};
  $("chatPreviewX").onclick=()=>{pendingImage=null;preview.hidden=true;err.textContent="Foto quitada"};
  inp.addEventListener("input",()=>{inp.style.height="auto";
   inp.style.height=Math.min(120,inp.scrollHeight)+"px";
   if(ws&&ws.readyState===1)ws.send(JSON.stringify({type:"typing"}))});
  inp.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit()}};
  form.onsubmit=async e=>{e.preventDefault();
   const text=inp.value.trim();
   if(!text&&!pendingImage){err.textContent="Escribe un mensaje o adjunta una foto.";return}
   const btn=$("chatSend");btn.disabled=true;err.textContent="Enviando…";
   const body={group_id:Number(sel.value),text};
   if(pendingImage){body.image_data=pendingImage.data;body.image_mime=pendingImage.mime;
    body.image_name=pendingImage.name}
   const r=await apiD1(u,"POST","/api/chat/messages",body);
   btn.disabled=false;
   if(!r.ok){err.textContent="No se pudo enviar: "+r.error;return}
   inp.value="";inp.style.height="auto";pendingImage=null;preview.hidden=true;
   line(r.message);err.textContent="Guardado ✓";
   if(ws&&ws.readyState===1)ws.send(JSON.stringify({type:"saved",message:r.message}));
  };
  connect()})();
 $("send").onclick=async()=>{$("m").textContent="La publicación está desactivada por ahora: no se envió nada.";return;const t=$("post").value.trim();if(!t){$("m").textContent="Escribe tu avance primero.";return}
  $("m").textContent="Publicando…";$("send").disabled=true;$("send").setAttribute("aria-busy","true");const rr=await apiD1(u,"POST","/api/community/posts",{body:t});
  if(!rr.ok){$("m").textContent="No se pudo publicar: "+rr.error;$("send").disabled=false;$("send").removeAttribute("aria-busy");return}location.reload()};
 document.querySelectorAll("[data-comment]").forEach(b=>b.onclick=async()=>{
  const id=b.dataset.comment;$("mm"+id).textContent="Los comentarios están desactivados por ahora: no se envió nada.";return;const t=$("cm"+id).value.trim();
  if(!t){$("mm"+id).textContent="Escribe tu comentario primero.";return}
  b.disabled=true;b.setAttribute("aria-busy","true");$("mm"+id).textContent="Publicando comentario…";const rr=await apiD1(u,"POST","/api/community/posts/"+id+"/comments",{body:t});
  if(!rr.ok){$("mm"+id).textContent="No se pudo comentar: "+rr.error;b.disabled=false;b.removeAttribute("aria-busy");return}location.reload()});
},
async panel(u,p){
 const [subsI,gcI,slotsI,tasksR,notifR,actR]=await Promise.all([ownAllInfo("ent_Submission",u),groupAllInfo("group_content",u,groupOf(p)),slotsInfo(u,groupOf(p)),apiD1(u,"GET","/api/my-tasks"),apiD1(u,"GET","/api/my-notifications"),apiD1(u,"GET","/api/my-activity")]);
 const subs=subsI.rows,gc=gcI.rows;const mineSubs=subs.filter(x=>mine(x,u));
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const grp=groupOf(p);
 const nx=slotsI.error?null:nextClassOf(classSlotsOf(slotsI.rows,grp),today);
 const nxSession=nx&&nx.session?SESSIONS[nx.session-1]:null;
 const open=openSessionsOf(gc,grp);
 const tasksOk=tasksR.ok&&Array.isArray(tasksR.tasks)&&Array.isArray(tasksR.submissions);
 const d1Tasks=tasksOk?tasksR.tasks.filter(t=>t&&typeof t==="object"&&t.id!==null&&t.id!==undefined&&t.id!==""):[],d1Subs=tasksOk?tasksR.submissions.filter(x=>x&&typeof x==="object"):[];
 const submitted=new Set(d1Subs.map(x=>String(x.task_id??"")).filter(Boolean));
 const pendingIds=new Set();const pending=tasksOk?d1Tasks.filter(t=>{const id=String(t.id);if(submitted.has(id)||pendingIds.has(id))return false;pendingIds.add(id);return true}):null;
 const unread=notifR.ok?countOf(notifR.unread):null;
 const actOk=actR.ok&&Array.isArray(actR.por_sesion);
 const actBy={};if(actOk)actR.por_sesion.forEach(x=>{const n=Number(x&&x.session_num);if(n>=1&&n<=8){const sec=countOf(x.secciones),done=countOf(x.completada);const prev=actBy[n]||{sec:0,done:false};actBy[n]={sec:Math.max(prev.sec,Math.min(7,sec||0)),done:prev.done||(done||0)>0}}});
 const steps=Object.values(actBy).reduce((a,x)=>a+x.sec,0);
 const completed=Object.values(actBy).filter(x=>x.done).length;
 const level=levelOf(p)||"Nivel sin confirmar";
 const nextAction=pending&&pending.length?{k:"Tu siguiente paso",t:`Tienes ${pending.length} tarea${pending.length===1?"":"s"} por entregar`,d:"Empieza por la primera y envíala para revisión de Mo.",href:"/mis-tareas/",cta:"Hacer mi tarea"}
  :unread?{k:"Tu siguiente paso",t:`Tienes ${unread} aviso${unread===1?"":"s"} sin leer`,d:"Ábrelo ahora para no perder tu clase o tu tarea.",href:"/notificaciones/",cta:"Leer avisos"}
  :nx?{k:"Tu siguiente paso",t:`Prepara tu próxima clase · ${classTitleOf(nx)}`,d:"Entra, mira la meta de hoy y llega listo para hablar.",href:nxSession&&sessionStateOf(open,gcI.error,nxSession.n)==="abierta"?`/sesiones/b1/b1-1/0${nxSession.n}/`:"/calendario/",cta:nxSession&&sessionStateOf(open,gcI.error,nxSession.n)==="abierta"?"Abrir sesión":"Ver Calendario"}
  :{k:"Tu siguiente paso",t:"Repasa hablando 5 minutos",d:"Vuelve a tu última sesión y di tus 3 frases en voz alta.",href:"/repaso/",cta:"Ir a Repaso"};
 $("body").innerHTML=`<section class="home-hero" aria-labelledby="homeTitle"><div><p class="home-kicker">Curso ${esc(level)}${grp?" · "+esc(grp):""}</p><h2 id="homeTitle">Hola, ${esc(profileText(p.name)||profileText(u.displayName)||"estudiante")}</h2><p>${esc(nextAction.d)}</p></div><div class="home-next"><span>${esc(nextAction.k)}</span><strong>${esc(nextAction.t)}</strong><a class="btn gold home-next-cta" href="${nextAction.href}">${esc(nextAction.cta)} <span aria-hidden="true">→</span></a></div></section>
 <section class="kpis home-kpis" aria-label="Resumen de hoy">${kpi(slotsI.error?"—":nx?`${classTitleOf(nx)} · ${classWhenOf(nx)}`:"Sin fecha","Próxima clase")}${kpi(pending?pending.length:"—","Tareas pendientes")}${kpi(unread==null?"—":unread,"Avisos sin leer")}${kpi(actOk?`${completed}/8`:"—","Sesiones completadas",actOk?Math.round(100*steps/56):null)}</section>${loadAlert([gcI.error&&"las sesiones abiertas de tu grupo",slotsI.error&&"tus clases programadas",!tasksOk&&"tus tareas",unread===null&&"tus avisos",!actOk&&"tu progreso"].filter(Boolean))}
 ${nx?`<section class="card panel-next" aria-labelledby="panelNextTitle"><span class="tag panel-next-tag">Próxima clase · ${classWhenOf(nx)} · Zoom 120 min</span><h2 id="panelNextTitle">${esc(classTitleOf(nx))}</h2><p class="row panel-next-actions">${nxSession?(sessionStateOf(open,gcI.error,nxSession.n)==="abierta"?`<a class="btn panel-next-primary" href="/sesiones/b1/b1-1/0${nxSession.n}/">Abrir sesión</a>`:`<button class="btn panel-next-primary is-locked" type="button" disabled aria-disabled="true">${gcI.error?"Estado no cargado":"Aún no abierta"}</button>`):""}${nx.zoom?`<a class="btn panel-next-primary" href="${esc(nx.zoom)}" target="_blank" rel="noopener">Entrar a Zoom</a>`:""}<a class="btn panel-next-ghost" href="/calendario/">Calendario</a><a class="btn panel-next-ghost" href="/repaso/">Repaso de 5 min</a></p></section>`:slotsI.error?"":`<section class="card panel-next" aria-labelledby="panelNextTitle"><span class="tag panel-next-tag">Próxima clase</span><h2 id="panelNextTitle">Sin próxima clase programada</h2><p>Mo programa tu clase y aparece aquí con su fecha real.</p><p class="row panel-next-actions"><a class="btn panel-next-ghost" href="/calendario/">Calendario</a><a class="btn panel-next-ghost" href="/repaso/">Repaso de 5 min</a></p></section>`}
 <div class="home-section-head"><h2 class="panel-sessions-title">Tus sesiones${levelOf(p)?" "+esc(level):""}</h2><a href="/progreso/">Ver mi progreso →</a></div>
 <div class="grid panel-sessions">${SESSIONS.map(x=>`<section class="card panel-session${sessionStateOf(open,gcI.error,x.n)!=="abierta"?" is-locked":""}"><span class="panel-session-num" aria-hidden="true">0${x.n}</span><span class="tag${sessionStateOf(open,gcI.error,x.n)==="abierta"?" ok":""}">Sesión 0${x.n}${sessionTagOf(open,gcI.error,x.n,"Abierta para tu grupo")}</span><h3>${esc(x.t)}</h3><p>${sessionActionOf(open,gcI.error,x,"panel-session-link","Abrir sesión")}</p></section>`).join("")}</div>`;
},
async recursos(u,p){
 const gcI=await groupAllInfo("group_content",u,groupOf(p));const gc=gcI.rows;const grp=groupOf(p);
 const open=openSessionsOf(gc,grp);
 $("body").innerHTML=`<section class="card resources-search" aria-labelledby="resourcesSearchTitle"><p class="resources-kicker">Spanish with Mo · B1.1</p><span class="tag">Busca por significado</span><h2 id="resourcesSearchTitle">¿Qué quieres practicar hoy?</h2>
 <p>Escribe en árabe o español, por ejemplo «نصيحة» o «quiero que», y te llevo a la sesión o expresión adecuada.</p>
 <p class="row resources-form"><input id="srchQ" maxlength="200" placeholder="نصيحة · entrevista de trabajo · quiero que…" aria-label="Buscar en sesiones y recursos"><button class="btn navy resources-action" id="srchBtn" type="button">Buscar</button></p>
 <p id="srchMsg" class="resources-status" role="status" aria-live="polite"></p><div id="srchOut" class="resources-results"></div></section>
 <section class="card resources-ask" aria-labelledby="resourcesAskTitle"><span class="tag">AI Search · plan gratuito</span><h2 id="resourcesAskTitle">Pregunta a Spanish with Mo</h2>
 <p>Pregunta en árabe o español por una sesión, una expresión o una regla general. La respuesta sale del contenido seguro del sitio, con fuentes.</p>
 <p class="row resources-form"><input id="askQ" maxlength="300" placeholder="¿Dónde practico consejos? · فين أتدرب على النصيحة؟" aria-label="Pregunta a Spanish with Mo"><button class="btn navy resources-action" id="askBtn" type="button">Preguntar</button></p>
 <p id="askMsg" class="resources-status" role="status" aria-live="polite"></p><div id="askOut" class="resources-results"></div></section>
 <div class="grid">
 <section class="card resources-card"><span class="tag">Sesiones</span><h2>Tus sesiones B1.1</h2><p>Las 8 sesiones con escucha, gramática, vídeo, vocabulario, conversación, práctica y cierre.</p><p><a class="btn resources-action" href="/sesiones/b1/b1-1/">Ver sesiones <span aria-hidden="true">→</span></a></p></section>
 <section class="card resources-card"><span class="tag">Habla real</span><h2>Expresiones</h2><p>Expresiones de la vida diaria para sonar natural.</p><p><a class="btn resources-action" href="/es/expresiones/">Abrir expresiones <span aria-hidden="true">→</span></a></p></section>
 <section class="card resources-card"><span class="tag">Escucha</span><h2>Vídeos</h2><p>Entrevistas y conversaciones reales en español.</p><p><a class="btn resources-action" href="/es/videos/">Ver vídeos <span aria-hidden="true">→</span></a></p></section>
 <section class="card resources-card"><span class="tag">Método</span><h2>Método y repaso</h2><p>Qué puedes hacer en cada sesión y cómo repasarlo en días separados.</p><p><a class="btn resources-action" href="/metodo/">Abrir el método <span aria-hidden="true">→</span></a></p></section>
 <section class="card resources-card"><span class="tag">Tu nivel</span><h2>Test de nivel</h2><p>Comprueba tu nivel cuando quieras.</p><p><a class="btn resources-action" href="/es/test-nivel.html">Hacer el test <span aria-hidden="true">→</span></a></p></section></div>
 ${loadAlert(gcI.error?["las sesiones abiertas de tu grupo"]:[])}<section class="card resources-sessions" aria-labelledby="resourcesSessionsTitle"><p class="resources-kicker">Tu material</p><h2 id="resourcesSessionsTitle">Material de tus sesiones</h2>
 <div class="grid resources-session-grid">${SESSIONS.map(x=>`<article class="resources-session"><span class="tag${sessionStateOf(open,gcI.error,x.n)==="abierta"?" ok":""}">Sesión 0${x.n}${sessionTagOf(open,gcI.error,x.n)}</span><h3>${esc(x.t)}</h3><p class="row resources-session-actions">${sessionActionOf(open,gcI.error,x,"resources-action","Abrir sesión")}<a class="btn resources-action" href="/mis-tareas/">Tareas</a></p></article>`).join("")}</div></section>
 <section class="resources-ai" aria-labelledby="resourcesAiTitle"><p class="resources-kicker">Habla y escucha</p><h2 id="resourcesAiTitle">Práctica con IA · plan gratuito</h2>
 <p id="aiUso" class="resources-usage" role="status" aria-live="polite">Cargando tu uso de hoy…</p>
 <div class="grid">
 <section class="card resources-card resources-ai-card"><span class="tag">Escucha</span><h2>Oír una frase en español</h2>
 <label class="resources-label" for="aiTtsTxt">Frase</label><textarea id="aiTtsTxt" rows="2" maxlength="300">Quiero que me digas qué tomamos.</textarea>
 <p class="row"><button class="btn navy resources-action" id="aiTtsBtn" type="button">Escuchar</button></p>
 <audio id="aiTtsAudio" class="resources-audio" controls preload="none"></audio><p id="aiTtsMsg" class="resources-status" role="status" aria-live="polite"></p>
 <p><small>Voz automática temporal para practicar: no sustituye la voz de Mo.</small></p></section>
 <section class="card resources-card resources-ai-card"><span class="tag">Habla</span><h2>Graba y compara</h2>
 <label class="resources-label" for="aiSpkTxt">Frase objetivo</label><textarea id="aiSpkTxt" rows="2" maxlength="300">Te recomiendo que descanses hoy.</textarea>
 <p class="row"><button class="btn navy resources-action" id="aiRecBtn" type="button" aria-pressed="false" aria-describedby="aiSpkMsg">Grabar</button><button class="btn resources-action" id="aiStopBtn" type="button" disabled aria-describedby="aiSpkMsg">Parar y comparar</button></p>
 <p id="aiSpkMsg" class="resources-status" role="status" aria-live="polite"></p><div id="aiSpkOut"></div>
 <p><small>Ayuda de práctica, sin nota final: Mo corrige en clase.</small></p></section>
 <section class="card resources-card resources-ai-card"><span class="tag">Ayuda</span><h2>Traducción corta</h2>
 <label class="resources-label" for="aiTrTxt">Texto</label><textarea id="aiTrTxt" rows="2" maxlength="500" placeholder="Palabra o frase corta…"></textarea>
 <p class="row"><select id="aiTrDir" aria-label="Dirección"><option value="es-ar">Español → عربي</option><option value="ar-es">عربي → Español</option></select>
 <button class="btn navy resources-action" id="aiTrBtn" type="button">بالعربي · Traducir</button></p>
 <div id="aiTrOut" class="resources-translation" hidden></div><p id="aiTrMsg" class="resources-status" role="status" aria-live="polite"></p>
 <p><small>Traducción de ayuda: el contenido de la clase lo revisa Mo.</small></p></section></div></section>`;
 // swm-recursos-ai-visible-20261229: respuestas incompletas o fallos
 // nunca se muestran como "undefined", cero real ni éxito falso.
 // swm-recursos-shape-visible-20261229: resultados/fuentes/uso IA se
 // validan antes de pintar — un null u objeto no rompe la página ni se
 // muestra como [object Object], NaN o un cero inventado.
 const txtR=v=>typeof v==="string"?clean(v).trim():"";
 const avisoDe=r=>{const rem=r?countOf(r.remaining):null;return [txtR(r&&r.aviso),rem!==null?"Te quedan "+rem+" hoy.":""].filter(Boolean).join(" ")};
 const urlSegura=v=>{const x=txtR(v);return x.startsWith("/")&&!x.startsWith("//")&&!/[\\\s\u0000-\u001f]/.test(x)?x:"/recursos/"};
 const resultadosDe=rows=>{if(!Array.isArray(rows))return null;const seen=new Set(),out=[];
  for(const x of rows){if(!x||typeof x!=="object")continue;
   const item={type:txtR(x.type)||"Recurso",title:txtR(x.title)||"Resultado",desc:txtR(x.desc),url:urlSegura(x.url)};
   const key=item.url+"|"+item.title;if(seen.has(key))continue;seen.add(key);out.push(item)}
  return out};
 const resultadosHtml=items=>items.map(x=>{const n=sessionResultNumOf(x.url);const st=n?sessionStateOf(open,gcI.error,n):"abierta";const href=n?`/sesiones/b1/b1-1/0${n}/`:x.url;if(n&&st!=="abierta")return `<p class="resources-result is-locked"><span class="tag">${esc(x.type)}</span> <span class="tag resources-result-state">${st==="sin-cargar"?"Estado no cargado":"Aún no abierta"}</span> <b>${esc(x.title)}</b>${x.desc?`<br><small>${esc(x.desc)}</small>`:""}${sessionNoteOf(open,gcI.error,n)}</p>`;return `<p class="resources-result"><span class="tag">${esc(x.type)}</span> <a href="${esc(href)}"><b>${esc(x.title)}</b></a>${x.desc?`<br><small>${esc(x.desc)}</small>`:""}</p>`}).join("");
 const uso=async()=>{const r=await apiD1(u,"GET","/api/ai/usage");
  const par=(a,b)=>{const x=countOf(a),y=countOf(b);return x!==null&&y!==null?x+"/"+y:"—"};
  const ok=r.ok&&r.used&&typeof r.used==="object"&&r.limits&&typeof r.limits==="object";
  $("aiUso").textContent=ok?`Hoy: búsqueda ${par(r.used.search,r.limits.search)} · preguntas ${par(r.used.ask,r.limits.ask)} · voz ${par(r.used.tts,r.limits.tts)} · habla ${par(r.used.speak,r.limits.speak)} · traducción ${par(r.used.translate,r.limits.translate)} · comentarios IA ${par(r.used.feedback,r.limits.feedback)}. Las respuestas repetidas salen de caché y no consumen cuota. Al llegar al límite, vuelve mañana.`:"Uso IA no disponible ahora."};
 uso();
 let buscando=false;
 const doSearch=async()=>{if(buscando)return;const q=$("srchQ").value.trim(),m=$("srchMsg"),out=$("srchOut");
  if(q.length<2){m.textContent="Escribe una palabra en árabe o español.";$("srchQ").setAttribute("aria-invalid","true");$("srchQ").focus();return}
  $("srchQ").removeAttribute("aria-invalid");buscando=true;
  m.textContent="Buscando…";out.innerHTML="";$("srchBtn").disabled=true;$("srchBtn").setAttribute("aria-busy","true");
  try{const r=await apiD1(u,"GET","/api/search?q="+encodeURIComponent(q));
   const items=r.ok?resultadosDe(r.results):null;
   if(!items){m.textContent=txtR(r&&r.error)||"No se pudo buscar ahora: la respuesta llegó incompleta. Inténtalo otra vez.";uso();return}
   const usedN=countOf(r.used),limitN=countOf(r.limit),remN=countOf(r.remaining);
   m.textContent=[txtR(r.aviso),usedN!==null&&limitN!==null?"Hoy "+usedN+"/"+limitN+(remN!==null?" · te quedan "+remN+" búsquedas.":"."):""].filter(Boolean).join(" ");uso();
   out.innerHTML=items.length?resultadosHtml(items):"<p>Sin resultados: prueba otra palabra, por ejemplo «consejo» o «حلم».</p>";
  }catch(e){m.textContent="No se pudo buscar ahora: revisa tu conexión e inténtalo otra vez."}finally{buscando=false;$("srchBtn").disabled=false;$("srchBtn").removeAttribute("aria-busy")}};
 let preguntando=false;
 const doAsk=async()=>{if(preguntando)return;const q=$("askQ").value.trim(),m=$("askMsg"),out=$("askOut");
  if(q.length<3){m.textContent="Escribe tu pregunta en árabe o español.";$("askQ").setAttribute("aria-invalid","true");$("askQ").focus();return}
  $("askQ").removeAttribute("aria-invalid");preguntando=true;
  m.textContent="Buscando en el contenido del sitio…";out.innerHTML="";$("askBtn").disabled=true;$("askBtn").setAttribute("aria-busy","true");
  const r=await apiD1(u,"POST","/api/ai/ask",{question:q});preguntando=false;$("askBtn").disabled=false;$("askBtn").removeAttribute("aria-busy");
  const respuesta=r.ok?txtR(r.answer):"";
  if(!respuesta){m.textContent=txtR(r&&r.error)||"No llegó una respuesta completa. Inténtalo otra vez.";return}
  const fuentes=resultadosDe(r.sources)||[];
  out.innerHTML=`<p class="resources-answer" dir="auto"><b>${esc(respuesta)}</b></p>`+
   (fuentes.length?`<p><b>Fuentes:</b></p>`+resultadosHtml(fuentes):"");
  m.textContent=avisoDe(r);uso()};
 $("askBtn").onclick=doAsk;
 $("askQ").addEventListener("keydown",e=>{if(e.key==="Enter")doAsk()});
 $("srchBtn").onclick=doSearch;
 $("srchQ").addEventListener("keydown",e=>{if(e.key==="Enter")doSearch()});
 $("aiTtsBtn").onclick=async()=>{const m=$("aiTtsMsg"),b=$("aiTtsBtn"),txt=$("aiTtsTxt").value.trim();
  if(!txt){m.textContent="Escribe primero la frase que quieres oír.";$("aiTtsTxt").setAttribute("aria-invalid","true");$("aiTtsTxt").focus();return}
  $("aiTtsTxt").removeAttribute("aria-invalid");b.disabled=true;b.setAttribute("aria-busy","true");m.textContent="Creando la voz…";
  const r=await apiD1(u,"POST","/api/ai/tts",{text:txt});
  const b64=r.ok&&typeof r.audio_base64==="string"?r.audio_base64.trim():"";
  if(!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)||b64.length<100){m.textContent=txtR(r&&r.error)||"No llegó el audio completo. Inténtalo otra vez.";b.disabled=false;b.removeAttribute("aria-busy");return}
  const mimeR=["audio/mpeg","audio/mp3","audio/wav","audio/ogg","audio/webm","audio/mp4"].includes(txtR(r.mime))?txtR(r.mime):"audio/mpeg";
  $("aiTtsAudio").src="data:"+mimeR+";base64,"+b64;
  try{await $("aiTtsAudio").play();m.textContent=avisoDe(r)}
  catch(e){m.textContent="La voz está lista: pulsa ▶ en el reproductor para oírla. "+avisoDe(r)}
  b.disabled=false;b.removeAttribute("aria-busy");uso()};
 // swm-recursos-speak-visible-20261229: una sola grabación/comparación
 // a la vez, frase objetivo fijada al grabar y duración real sin redondear.
 let rec=null,chunks=[],recStarted=0,recTimer=null,recBusy=false;
 const micErrorRecursos=e=>{const n=e&&e.name;
  if(n==="NotAllowedError"||n==="SecurityError")return "El micrófono está bloqueado: permite el acceso en el navegador e inténtalo otra vez. No se envió nada.";
  if(n==="NotFoundError"||n==="OverconstrainedError")return "No se encontró micrófono en este dispositivo. No se envió nada.";
  if(n==="NotReadableError"||n==="AbortError")return "El micrófono está ocupado en otra app o pestaña: ciérrala e inténtalo otra vez. No se envió nada.";
  return "No se pudo usar el micrófono: inténtalo otra vez. No se envió nada."};
 $("aiRecBtn").onclick=async()=>{const m=$("aiSpkMsg"),recBtn=$("aiRecBtn"),stopBtn=$("aiStopBtn");
  if(recBusy)return;
  const target=$("aiSpkTxt").value.trim();
  if(!target){m.textContent="Escribe primero la frase objetivo.";$("aiSpkTxt").setAttribute("aria-invalid","true");$("aiSpkTxt").focus();return}
  $("aiSpkTxt").removeAttribute("aria-invalid");
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==="undefined"){
   m.textContent="Este navegador no graba audio: prueba con Chrome o Safari actualizado. No se envió nada.";return}
  recBusy=true;recBtn.disabled=true;recBtn.setAttribute("aria-busy","true");stopBtn.disabled=true;
  m.textContent="Pidiendo permiso para el micrófono…";
  let st=null;
  const restore=()=>{recBusy=false;recBtn.disabled=false;recBtn.removeAttribute("aria-busy");
   recBtn.setAttribute("aria-pressed","false");stopBtn.disabled=true};
  try{st=await navigator.mediaDevices.getUserMedia({audio:true});
   const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"].find(x=>{try{return MediaRecorder.isTypeSupported(x)}catch(e){return false}});
   try{rec=new MediaRecorder(st,{audioBitsPerSecond:24000,...(mime?{mimeType:mime}:{})})}catch(e){rec=new MediaRecorder(st)}
   const mine=rec;chunks=[];let settled=false;
   const stopTracks=()=>{clearTimeout(recTimer);if(st)st.getTracks().forEach(t=>t.stop())};
   mine.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
   mine.onerror=()=>{if(settled)return;settled=true;stopTracks();restore();
    m.textContent="La grabación se cortó: no se envió nada. Graba de nuevo cerca del micrófono."};
   mine.onstop=async()=>{if(settled)return;settled=true;stopTracks();
    recBtn.setAttribute("aria-pressed","false");stopBtn.disabled=true;recBtn.setAttribute("aria-busy","true");
    const elapsed=Date.now()-recStarted;
    if(elapsed>61000){restore();m.textContent="La grabación pasó de 1 minuto y no se envió nada. Graba la frase otra vez.";return}
    const duration=Math.floor(elapsed/1000);
    const blob=new Blob(chunks,{type:mine.mimeType||mime||"audio/webm"});
    if(!blob.size){restore();m.textContent="No se grabó audio y no se envió nada: graba de nuevo cerca del micrófono.";return}
    const b64=await new Promise(res=>{const fr=new FileReader();
     fr.onload=()=>res(String(fr.result).split(",")[1]||"");fr.onerror=()=>res("");fr.readAsDataURL(blob)});
    if(!b64){restore();m.textContent="No se pudo leer tu grabación: no se envió nada. Graba de nuevo.";return}
    m.textContent="Escuchando tu grabación…";
    try{const r=await apiD1(u,"POST","/api/ai/speak-check",{target,audio_base64:b64,mime:blob.type,duration_seconds:duration});
     const palabras=v=>Array.isArray(v)?[...new Set(v.map(txtR).filter(Boolean))]:null;
     const oido=r.ok?txtR(r.transcript):"",faltan=palabras(r.missing),sobran=palabras(r.extra);
     const coinciden=countOf(r.matched),totalP=countOf(r.total);
     if(!oido||!faltan||!sobran||coinciden===null||totalP===null||totalP<1||coinciden>totalP){m.textContent=txtR(r&&r.error)||"No llegó la comparación completa. Graba de nuevo.";uso();return}
     $("aiSpkOut").innerHTML=`<p><b>Se oyó:</b> ${esc(oido)}</p>
      <p>Palabras que coinciden: <b>${coinciden}/${totalP}</b></p>
      ${faltan.length?`<p>Faltan o suenan distinto: <b>${esc(faltan.join(", "))}</b></p>`:"<p>Se oyó completa. Repítela otra vez con ritmo.</p>"}
      ${sobran.length?`<p>Palabras de más: ${esc(sobran.join(", "))}</p>`:""}`;
     m.textContent=avisoDe(r);uso()}
    finally{restore()}};
   recStarted=Date.now();mine.start(250);
   recBtn.disabled=true;recBtn.removeAttribute("aria-busy");recBtn.setAttribute("aria-pressed","true");stopBtn.disabled=false;
   recTimer=setTimeout(()=>{if(mine.state==="recording")mine.stop()},60000);
   m.textContent="Grabando… di la frase y pulsa Parar (máx. 1 minuto)."}
  catch(e){if(st)st.getTracks().forEach(t=>t.stop());restore();m.textContent=micErrorRecursos(e)}};
 $("aiStopBtn").onclick=()=>{const b=$("aiStopBtn");if(b.disabled)return;
  if(rec&&rec.state!=="inactive"){b.disabled=true;$("aiSpkMsg").textContent="Parando la grabación…";rec.stop()}};
 $("aiTrBtn").onclick=async()=>{const m=$("aiTrMsg"),out=$("aiTrOut"),b=$("aiTrBtn"),txt=$("aiTrTxt").value.trim();
  if(!txt){m.textContent="Escribe primero la palabra o frase corta.";$("aiTrTxt").setAttribute("aria-invalid","true");$("aiTrTxt").focus();return}
  $("aiTrTxt").removeAttribute("aria-invalid");b.disabled=true;b.setAttribute("aria-busy","true");
  m.textContent="Traduciendo…";
  const dir=$("aiTrDir").value==="ar-es"?"ar-es":"es-ar";
  const r=await apiD1(u,"POST","/api/ai/translate",{text:txt,direction:dir});
  const traduccion=r.ok?txtR(r.translation):"";
  if(!traduccion){m.textContent=txtR(r&&r.error)||"No llegó la traducción completa. Inténtalo otra vez.";b.disabled=false;b.removeAttribute("aria-busy");return}
  out.hidden=false;out.innerHTML=`<p dir="${dir==="es-ar"?"rtl":"ltr"}"><b>${esc(traduccion)}</b></p>`;
  m.textContent=avisoDe(r);b.disabled=false;b.removeAttribute("aria-busy");uso()};
},
async historial(u,p){
 const [subsI,attI,absI]=await Promise.all([ownAllInfo("ent_Submission",u),ownAllInfo("ent_Attendance",u),ownAllInfo("absences",u)]);
 const subs=subsI.rows,att=attI.rows,abs=absI.rows;
 // swm-historial-visible-20261229: una fila repetida o con nota/sesión rota
 // no puede inflar entregas ni mostrar «11 / 10» o una sesión inventada.
 const seenSub=new Set(),mineSubs=subs.filter(x=>x&&typeof x==="object"&&mine(x,u)).filter(x=>{const id=String(x.id??"").trim();if(!id)return true;if(seenSub.has(id))return false;seenSub.add(id);return true}).map(x=>{const sn=typeof x.session==="boolean"||typeof x.sesion==="boolean"?null:Number(x.session??x.sesion);const nota=scoreOf(x);return{...x,_ses:Number.isInteger(sn)&&sn>=1&&sn<=8?sn:null,_nota:nota,_titulo:clean(typeof(x.task_title||x.title||x.tarea)==="string"?(x.task_title||x.title||x.tarea):"").trim()||"Tarea",_feedback:clean(typeof(x.teacher_feedback||x.auto_feedback)==="string"?(x.teacher_feedback||x.auto_feedback):"").trim()||"Esperando revisión"}}).sort((a,b)=>(ts(b.created_at||b.submitted_at)||0)-(ts(a.created_at||a.submitted_at)||0));
 const scores=scoresOf(mineSubs);
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const attSum=attendanceSummary(att.filter(x=>mine(x,u)),abs.filter(x=>mine(x,u)),new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"})),present=attSum.present,absent=attSum.absent,attCountsOk=!attI.error&&!absI.error;
 $("body").innerHTML=`<section class="kpis history-kpis" aria-label="Resumen de tu historial">${kpi(subsI.error||!scores.length?"—":avg+" / 10","Nota media",scores.length?Number(avg)*10:0)}${kpi(subsI.error?"—":mineSubs.length,"Entregas")}${kpi(subsI.error?"—":scores.length,"Con nota")}${kpi((attCountsOk?present:"—")+" ✓ · "+(attCountsOk?absent:"—")+" ✗","Asistencia registrada")}</section>
 ${loadAlert([subsI.error&&"tus entregas y notas",attI.error&&"tu asistencia",absI.error&&"tus ausencias"].filter(Boolean))}<section class="card history-card" aria-labelledby="historyTitle"><p class="history-kicker">Tu recorrido B1.1</p><h2 id="historyTitle">Calificaciones y entregas</h2>
 ${mineSubs.length?`<div class="history-scroll" tabindex="0" role="region" aria-label="Tabla de calificaciones y entregas"><table class="history-table"><caption>Notas, entregas y comentarios de Mo, de la más reciente a la más antigua.</caption><thead><tr><th scope="col">Fecha</th><th scope="col">Sesión</th><th scope="col">Tarea</th><th scope="col">Nota</th><th scope="col">Comentarios de Mo</th></tr></thead><tbody>${mineSubs.map(x=>`<tr><td><time>${fmt(x.created_at||x.submitted_at)}</time></td><td>${x._ses??"—"}</td><td><b>${esc(x._titulo)}</b></td><td>${x._nota!==null?`<span class="history-score">${x._nota} / 10</span>`:`<span class="history-pending">Sin nota</span>`}</td><td>${esc(x._feedback)}</td></tr>`).join("")}</tbody></table></div>`:`<p class="history-empty"${subsI.error?' role="alert"':""}>${subsI.error?"No se pudieron cargar tus entregas ahora; no significa que no tengas entregas ni notas.":"Aún no hay entregas. Cuando entregues una tarea, tu nota aparece aquí."}</p>`}
 <p class="row history-actions"><a class="btn navy history-action" href="/mis-tareas/">Ir a mis tareas</a><a class="btn history-action" href="/asistencia/">Ver asistencia</a><a class="btn history-action" href="/progreso/">Ver mi progreso</a></p></section>`;
}
,async directorio(u,p){
 const teacherView=isTeacherUser(u)&&
  new URLSearchParams(location.search).get("preview")!=="alumno";
 const rowsI=teacherView?await allInfo("students"):await ownAllInfo("students",u,["email","uid"]);
 const normalized=directoryStudentsOf(rowsI.rows,teacherView,u);
 const loadError=rowsI.error||normalized===null;
 const students=normalized||[];
 const ownGroup=directoryText(p.group||p.grupo,60),ownLevel=directoryLevel(p.level||p.nivel);
 const groupCount=new Set(students.map(x=>x.group).filter(Boolean)).size;
 const levelCount=new Set(students.map(x=>x.level).filter(Boolean)).size;
 const card=x=>`<article class="card directory-card"><div class="ava directory-ava" aria-hidden="true">${esc((x.name[0]||"?").toUpperCase())}</div><div class="directory-main"><h2>${esc(x.name)}</h2><p class="directory-tags"><span class="tag">${esc(x.level||"Nivel sin confirmar")}</span> <span class="tag">${esc(x.group||"Sin grupo")}</span> <span class="tag directory-status ${x.status.cls}">${esc(x.status.label)}</span></p><p class="directory-note">Conversación entre estudiantes desactivada por ahora.</p></div></article>`;
 const empty=loadError?`<p class="directory-empty" role="alert">No se pudo cargar el directorio ahora. No significa que no haya estudiantes registrados.</p>`
  :teacherView?`<p class="directory-empty">Aún no hay estudiantes registrados.</p>`
  :`<p class="directory-empty" role="alert">Tu tarjeta todavía no aparece aquí. No significa que no tengas acceso: avisa a Mo para revisar tu registro.</p>`;
 const kpis=teacherView
  ?`${kpi(loadError?"—":students.length,"Estudiantes registrados")}${kpi(loadError?"—":groupCount,"Grupos")}${kpi(loadError?"—":levelCount,"Niveles")}`
  :`${kpi(loadError?"—":students.length?1:"—","Tu tarjeta")}${kpi(ownGroup||"Sin grupo","Tu grupo")}${kpi(ownLevel||"Nivel sin confirmar","Tu nivel")}`;
 $("body").innerHTML=`<section class="kpis directory-kpis" aria-label="Resumen del directorio">${kpis}</section>
 ${loadAlert(loadError?["el directorio"]:[])}<section class="card directory-search" aria-labelledby="directorySearchTitle"><p class="directory-kicker">Spanish with Mo · B1.1</p><h2 id="directorySearchTitle">Directorio</h2><label for="q">${teacherView?"Buscar estudiante":"Buscar en tu tarjeta"}</label><input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="${teacherView?"Nombre, nivel, grupo o estado…":"Nombre, nivel o grupo…"}" aria-describedby="directoryCount"${loadError||!students.length?" disabled":""}><p class="directory-count" id="directoryCount" role="status" aria-live="polite">${loadError?"Directorio no cargado":students.length+" resultado"+(students.length===1?"":"s")}</p></section>
 <div class="grid directory-grid" id="list">${students.map(card).join("")||empty}</div>`;
 const qInput=$("q");
 if(qInput)qInput.oninput=e=>{const words=e.target.value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found=students.filter(x=>words.every(w=>x.search.includes(w)));
  $("list").innerHTML=found.map(card).join("")||'<p class="directory-empty">Sin resultados para esta búsqueda.</p>';
  $("directoryCount").textContent=found.length+" resultado"+(found.length===1?"":"s")};
}
,async progreso(u,p){
 const [subsI,attI,absI,gcI,actR]=await Promise.all([ownAllInfo("ent_Submission",u),ownAllInfo("ent_Attendance",u),ownAllInfo("absences",u),groupAllInfo("group_content",u,groupOf(p)),apiD1(u,"GET","/api/my-activity")]);
 const subs=subsI.rows,att=attI.rows,abs=absI.rows,gc=gcI.rows;
 const my=subs.filter(x=>mine(x,u));const scores=scoresOf(my);
 const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—";
 const attSum=attendanceSummary(att.filter(x=>mine(x,u)),abs.filter(x=>mine(x,u)),new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"})),attPct=attSum.pct;
 const grp=groupOf(p);
 const open=openSessionsOf(gc,grp);
 const done=new Set(my.map(x=>Number(x.session||x.sesion)).filter(n=>Number.isInteger(n)&&n>=1&&n<=8));
 const actBy={};if(actR.ok&&Array.isArray(actR.por_sesion))actR.por_sesion.forEach(x=>{const n=Number(x&&x.session_num);if(!Number.isInteger(n)||n<1||n>8)return;const sec=Math.min(7,countOf(x.secciones)||0),started=sec>0||(countOf(x.completada)||0)>0||(countOf(x.respuestas)||0)>0;const prev=actBy[n]||{sec:0,started:false};actBy[n]={sec:Math.max(prev.sec,sec),started:prev.started||started}});
 const act=await actividadHTML(u,actR,open,gcI.error);
 $("body").innerHTML=`<section class="kpis progress-kpis" aria-label="Resumen de tu progreso">${kpi(levelOf(p)||"Sin confirmar","Nivel actual asignado")}${kpi(subsI.error||!scores.length?"—":avg+" / 10","Nota media",scores.length?avg*10:0)}${kpi(subsI.error?"—":my.length,"Entregas")}${kpi(attI.error||absI.error||attPct===null?"—":attPct+"%","Asistencia registrada",attI.error||absI.error||attPct===null?0:attPct)}</section>${loadAlert([subsI.error&&"tus entregas y notas",attI.error&&"tu asistencia",absI.error&&"tus ausencias",gcI.error&&"las sesiones abiertas de tu grupo",!actR.ok&&"tu actividad"].filter(Boolean))}${act}
 <section class="card progress-card" aria-labelledby="progressTitle"><p class="progress-kicker">Spanish with Mo · B1.1</p><h2 id="progressTitle">Logros por sesión</h2><div class="grid progress-grid">${SESSIONS.map(x=>{const st=sessionStateOf(open,gcI.error,x.n);const info=actBy[x.n]||{sec:0,started:false};const started=done.has(x.n)||info.started;const pct=done.has(x.n)?100:Math.round(100*(info.sec||0)/7);const estado=done.has(x.n)?"Entregada":info.started?"En curso":st==="sin-cargar"?"Estado no cargado":st==="abierta"?"Abierta":"Aún no abierta";return `<article class="progress-session${done.has(x.n)?" is-done":started||st==="abierta"?" is-open":" is-locked"}"><span class="progress-num" aria-hidden="true">0${x.n}</span><span class="tag${done.has(x.n)?" ok":""}">Sesión 0${x.n} · ${estado}</span><h3>${esc(x.t)}</h3><div class="bar progress-bar" role="progressbar" aria-label="Avance de la sesión 0${x.n}: ${estado}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div><p class="progress-open">${sessionActionOf(open,gcI.error,x,"progress-action","Abrir sesión",started)}${sessionNoteOf(open,gcI.error,x.n,started)}</p></article>`}).join("")}</div>
 <p class="row progress-actions"><a class="btn navy progress-action" href="/historial/">Historial de calificaciones</a><a class="btn progress-action" href="/mis-tareas/">Mis tareas</a></p></section>`;
}
,async biblioteca(u,p){
 const gcI=await groupAllInfo("group_content",u,groupOf(p));const gc=gcI.rows;const grp=groupOf(p);
 const open=openSessionsOf(gc,grp);
 $("body").innerHTML=`<section class="library-hero" aria-labelledby="libraryTitle"><div><p class="library-kicker">Spanish with Mo · B1.1</p><h2 id="libraryTitle">Tu biblioteca para hablar</h2><p>Todo tu material en un solo lugar: sesiones, recursos, expresiones y vídeos reales.</p></div><div class="library-hero-stat" role="group" aria-label="${gcI.error?"Sesiones abiertas no cargadas":open.size+" de 8 sesiones abiertas para tu grupo"}"><b>${gcI.error?"—":open.size} / 8</b><span>sesiones abiertas</span></div></section>${loadAlert(gcI.error?["las sesiones abiertas de tu grupo"]:[])}
 <div class="grid library-grid">
 <section class="card library-card"><span class="tag">Documentos</span><h2>Sesiones B1.1</h2><p>Material de las 8 sesiones: escucha, gramática, vídeo, vocabulario, conversación, práctica y cierre.</p><p><a class="btn navy library-action" href="/sesiones/b1/b1-1/">Abrir sesiones <span aria-hidden="true">→</span></a></p></section>
 <section class="card library-card"><span class="tag">Práctica</span><h2>Centro de Recursos</h2><p>Busca, pregunta y practica con material de tus sesiones.</p><p><a class="btn library-action" href="/recursos/">Abrir recursos <span aria-hidden="true">→</span></a></p></section>
 <section class="card library-card"><span class="tag">Habla real</span><h2>Expresiones</h2><p>Expresiones de la vida diaria para sonar natural.</p><p><a class="btn library-action" href="/es/expresiones/">Abrir expresiones <span aria-hidden="true">→</span></a></p></section>
 <section class="card library-card"><span class="tag">Escucha</span><h2>Vídeos</h2><p>Entrevistas y conversaciones reales en español.</p><p><a class="btn library-action" href="/es/videos/">Ver vídeos <span aria-hidden="true">→</span></a></p></section></div>
 <section class="card library-sessions" aria-labelledby="librarySessionsTitle"><p class="library-kicker">Material por sesión</p><h2 id="librarySessionsTitle">Elige y repasa</h2>
 <div class="grid library-session-grid">${SESSIONS.map(x=>`<article class="library-session ${sessionStateOf(open,gcI.error,x.n)==="abierta"?"is-open":""}"><span class="library-num" aria-hidden="true">0${x.n}</span><span class="tag${sessionStateOf(open,gcI.error,x.n)==="abierta"?" ok":""}">Sesión 0${x.n}${sessionTagOf(open,gcI.error,x.n,"Abierta para tu grupo")}</span><h3>${esc(x.t)}</h3><p class="row library-session-actions">${sessionActionOf(open,gcI.error,x,"navy library-action","Abrir material")}<a class="btn library-action" href="/mis-tareas/">Tareas</a></p></article>`).join("")}</div></section>`;
}
,async notificaciones(u,p){
 // swm-notify-load-visible-20261229: avisos de clase y notas que no cargan
 // nunca se presentan como cero ni como lista vacía real.
 const d1n=await apiD1(u,"GET","/api/my-notifications");
 const d1itemsNorm=d1n.ok?notifyItemsOf(d1n.items):null;
 const d1itemsOk=d1itemsNorm!==null;
 const d1items=d1itemsNorm||[];
 const [sigI,subsI,gcI,slotsI]=await Promise.all([groupAllInfo("ent_Signal",u,p.group||p.grupo),ownAllInfo("ent_Submission",u),groupAllInfo("group_content",u,groupOf(p)),slotsInfo(u,groupOf(p))]);
 const sig=sigI.rows,subs=subsI.rows;
 const safeNotifyLink=v=>{const t=String(v||"").trim();return /^\/(?!\/)/.test(t)?t:""};
 const grp=groupOf(p);
 const open=openSessionsOf(gcI.rows,grp);
 const sigSeen=new Set();
 const avisosAll=sig.filter(x=>x&&typeof x==="object"&&!Array.isArray(x))
  .filter(x=>{const id=notifyId(x.id);if(id&&sigSeen.has(id))return false;if(id)sigSeen.add(id);return true})
  .filter(x=>{const xg=notifyText(x.group)||notifyText(x.grupo);return !xg||xg===grp||mine(x,u)})
  .map(x=>({...x,_msg:[x.message,x.mensaje,x.text,x.type].map(notifyText).find(Boolean)||"Aviso de clase"}))
  .sort((a,b)=>(ts(b.created_at)||0)-(ts(a.created_at)||0));
 const avisos=avisosAll.slice(0,20);
 const gradedSeen=new Set();
 const gradedAll=subs.filter(x=>x&&typeof x==="object"&&mine(x,u)&&scoreOf(x)!==null)
  .filter(x=>{const id=notifyId(x.id);if(id&&gradedSeen.has(id))return false;if(id)gradedSeen.add(id);return true})
  .map(x=>({...x,_score:scoreOf(x),_title:[x.task_title,x.title,x.tarea].map(notifyText).find(Boolean)||"Tarea",_fb:notifyText(x.teacher_feedback)||notifyText(x.auto_feedback)}))
  .sort((a,b)=>(ts(b.created_at||b.submitted_at)||0)-(ts(a.created_at||a.submitted_at)||0));
 const graded=gradedAll.slice(0,10);
 const cat=n=>/^clase/i.test(n._type||"")?"clases":/^tarea/i.test(n._type||"")?"tareas":/feedback|comentario/i.test(n._type||"")?"comentarios":"avisos";
 const catLabel={clases:"Clase",tareas:"Tarea",comentarios:"Comentario",avisos:"Aviso"};
 const unreadCount=d1items.filter(n=>!n._read).length;
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const nx=slotsI.error?null:nextClassOf(classSlotsOf(slotsI.rows,grp),today);
 const nxSession=nx&&nx.session?SESSIONS[nx.session-1]:null;
 $("body").innerHTML=`<section class="card notify-card" aria-labelledby="notifyMoTitle"><p class="notify-kicker">Spanish with Mo</p><h2 id="notifyMoTitle">Avisos de Mo</h2>
 ${!d1itemsOk?`<p class="notify-empty" role="alert">No pudimos cargar tus avisos ahora. No significa que no tengas avisos; inténtalo otra vez.</p>`:d1items.length?`<div class="notify-filters" role="group" aria-label="Filtrar notificaciones">${[["todas","Todas",d1items.length],["sin-leer","Sin leer",unreadCount],["leidas","Leídas",d1items.length-unreadCount],["clases","Clases",d1items.filter(n=>cat(n)==="clases").length],["tareas","Tareas",d1items.filter(n=>cat(n)==="tareas").length],["comentarios","Comentarios",d1items.filter(n=>cat(n)==="comentarios").length]].map((f,i)=>`<button class="btn notify-filter" type="button" data-notify-filter="${f[0]}" aria-pressed="${i===0}">${f[1]} <span>${f[2]}</span></button>`).join("")}</div><div class="notify-list" id="notifyList">${d1items.map(n=>`<article class="notify-item${n._read?"":" is-unread"}" data-notify-category="${cat(n)}" data-notify-read="${n._read?"leidas":"sin-leer"}"><span class="tag${n._read?"":" ok"}">${n._read?"Leída":"Nuevo"} · ${catLabel[cat(n)]}</span><div><h3>${esc(n._title)}</h3>${n._body?`<p>${esc(n._body)}</p>`:""}<p><time>${fmt(n.created_at)}</time></p></div><div class="notify-item-actions">${safeNotifyLink(n.link)?`<a class="btn notify-open" href="${esc(safeNotifyLink(n.link))}" aria-label="Abrir aviso: ${esc(n._title)}">Abrir <span aria-hidden="true">→</span></a>`:""}${n._read||!n._id?"":`<button class="btn notify-read-one" type="button" data-notify-read-one="${esc(n._id)}" aria-label="Marcar leída: ${esc(n._title)}">Marcar leída</button>`}</div></article>`).join("")}</div><p class="notify-empty" id="notifyFilterEmpty" hidden>No hay notificaciones en este filtro.</p>`:`<p class="notify-empty">Aún no hay avisos de Mo. Cuando te avise de una clase o tarea, aparece aquí y en la campana.</p>`}
 ${d1itemsOk&&unreadCount?`<p class="notify-actions"><button class="btn navy notify-action" id="nReadAll" type="button">Marcar todo como leído</button></p>`:""}<p class="notify-status" id="nStatus" role="status" aria-live="polite"></p></section>
 <section class="kpis notify-kpis" aria-label="Resumen de notificaciones">${kpi(sigI.error?"—":avisosAll.length,"Avisos de clase")}${kpi(subsI.error?"—":gradedAll.length,"Tareas con nota")}${kpi(slotsI.error?"—":nx?classWhenOf(nx):"Sin fecha","Próxima clase")}</section>
 ${loadAlert([sigI.error&&"los avisos de clase y sesiones",subsI.error&&"tus tareas revisadas",gcI.error&&"las sesiones abiertas de tu grupo",slotsI.error&&"tus clases programadas"].filter(Boolean))}
 ${nx?`<section class="card notify-next" aria-labelledby="notifyNextTitle"><span class="tag"><span>Próxima clase</span> · ${classWhenOf(nx)}${nxSession&&sessionStateOf(open,gcI.error,nxSession.n)!=="abierta"?` · <span>${gcI.error?"Estado no cargado":"Aún no abierta"}</span>`:""}</span><h2 id="notifyNextTitle">${esc(classTitleOf(nx))}</h2>${nxSession?sessionNoteOf(open,gcI.error,nxSession.n):""}<p class="row notify-actions">${nxSession?sessionActionOf(open,gcI.error,nxSession,"navy notify-action","Abrir sesión"):""}<a class="btn notify-action" href="/calendario/">Calendario</a></p></section>`:slotsI.error?"":`<section class="card notify-next" aria-labelledby="notifyNextTitle"><span class="tag">Próxima clase</span><h2 id="notifyNextTitle">Sin próxima clase programada</h2><p>Cuando Mo programe tu clase, su fecha real aparece aquí.</p><p class="row notify-actions"><a class="btn notify-action" href="/calendario/">Calendario</a></p></section>`}
 <section class="card notify-card" aria-labelledby="notifyAlertsTitle"><p class="notify-kicker">Clase y tareas</p><h2 id="notifyAlertsTitle">Alertas sobre tareas y sesiones</h2>
 ${avisos.length?`<div class="notify-list">${avisos.map(x=>`<article class="notify-item"><span class="tag">${fmt(x.created_at)}</span><p>${esc(x._msg)}</p></article>`).join("")}</div>`:`<p class="notify-empty">${sigI.error?"No se pudieron cargar los avisos de clase ahora; no significa que no tengas avisos.":"Aún no hay avisos. Cuando Mo asigne una sesión o una tarea, aparece aquí."}</p>`}</section>
 <section class="card notify-card" aria-labelledby="notifyGradedTitle"><p class="notify-kicker">Tu progreso</p><h2 id="notifyGradedTitle">Tus tareas revisadas</h2>
 ${graded.length?`<div class="notify-list">${graded.map(x=>`<article class="notify-item notify-graded"><span class="tag ok">${x._score} / 10</span><div><h3>${esc(x._title)}</h3><p><time>${fmt(x.created_at||x.submitted_at)}</time></p>${x._fb?`<p>${esc(x._fb)}</p>`:""}</div></article>`).join("")}</div>`:`<p class="notify-empty">${subsI.error?"No se pudieron cargar tus tareas revisadas ahora; no significa que no tengas notas.":"Aún no tienes tareas con nota."}</p>`}
 <p class="row notify-actions"><a class="btn navy notify-action" href="/mis-tareas/">Ir a mis tareas</a><a class="btn notify-action" href="/historial/">Historial</a></p></section>`;
 const rb=$("nReadAll");if(rb)rb.onclick=async()=>{rb.disabled=true;rb.setAttribute("aria-busy","true");$("nStatus").textContent="Marcando como leído…";try{const r=await apiD1(u,"POST","/api/my-notifications/read-all",{});if(!r.ok)throw new Error(r.error||"No se pudo completar");$("nStatus").textContent="Todo marcado como leído ✓ Actualizando tu lista…";setTimeout(()=>location.reload(),900)}catch(e){rb.disabled=false;rb.removeAttribute("aria-busy");$("nStatus").textContent="No se pudo marcar como leído. Inténtalo otra vez."}};
 document.querySelectorAll("[data-notify-filter]").forEach(btn=>btn.onclick=()=>{const f=btn.dataset.notifyFilter;document.querySelectorAll("[data-notify-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));let shown=0;document.querySelectorAll("#notifyList .notify-item").forEach(item=>{const ok=f==="todas"||item.dataset.notifyCategory===f||item.dataset.notifyRead===f;item.hidden=!ok;if(ok)shown++});const empty=$("notifyFilterEmpty");if(empty)empty.hidden=shown>0;$("nStatus").textContent=shown?shown+" notificación"+(shown===1?"":"es")+" en este filtro.":"No hay notificaciones en este filtro."});
 document.querySelectorAll("[data-notify-read-one]").forEach(btn=>btn.onclick=async()=>{btn.disabled=true;btn.setAttribute("aria-busy","true");$("nStatus").textContent="Marcando como leída…";try{const r=await apiD1(u,"POST","/api/my-notifications/"+encodeURIComponent(btn.dataset.notifyReadOne)+"/read",{});if(!r.ok)throw new Error(r.error||"No se pudo completar");$("nStatus").textContent="Notificación marcada como leída ✓ Actualizando tu lista…";setTimeout(()=>location.reload(),900)}catch(e){btn.disabled=false;btn.removeAttribute("aria-busy");$("nStatus").textContent="No se pudo marcar como leída. Inténtalo otra vez."}});
}
,async aprendizaje(u,p){
 const [gcI,slotsI]=await Promise.all([groupAllInfo("group_content",u,groupOf(p)),slotsInfo(u,groupOf(p))]);const gc=gcI.rows;const grp=groupOf(p);
 const open=openSessionsOf(gc,grp);
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
 const nx=slotsI.error?null:nextClassOf(classSlotsOf(slotsI.rows,grp),today);
 const nxSession=nx&&nx.session?SESSIONS[nx.session-1]:null;
 const current=!nxSession&&!gcI.error?SESSIONS.filter(x=>open.has(x.n)).at(-1)||null:null;
 const focus=nxSession||current;
 const nxState=focus?sessionStateOf(open,gcI.error,focus.n):"";
 $("body").innerHTML=`<section class="library-hero" aria-labelledby="learnTitle"><div><p class="library-kicker">Mi aprendizaje · ${esc(levelOf(p)||"Nivel sin confirmar")}</p><h2 id="learnTitle">Tu ruta para hablar</h2><p>Clase en vivo, práctica corta y repaso en días separados. Una cosa cada vez.</p></div><div class="library-hero-stat" role="group" aria-label="${gcI.error?"Sesiones abiertas no cargadas":open.size+" de 8 sesiones abiertas para tu grupo"}"><b>${gcI.error?"—":open.size} / 8</b><span>sesiones abiertas</span></div></section>${loadAlert([gcI.error&&"las sesiones abiertas de tu grupo",slotsI.error&&"tus clases programadas"].filter(Boolean))}
 <div class="grid library-grid">
 <section class="card library-card"><span class="tag${focus&&nxState==="abierta"?" ok":""}">${nx?"Próxima clase":current?"Sesión abierta":"Ahora"}</span><h2>${nx?esc(classTitleOf(nx)):current?`Sesión 0${current.n} · ${esc(current.t)}`:"Repasa hablando"}</h2><p>${nx?`Clase programada · ${classWhenOf(nx)}. ${nxSession?(nxState==="abierta"?"Su material completo está abierto.":gcI.error?"No pudimos comprobar si Mo la abrió. Recarga la página.":"Mo la abre para tu grupo paso a paso."):"Mira el detalle en Calendario."}`:slotsI.error?"No pudimos cargar tus clases programadas. Recarga la página.":current?"Es la sesión abierta más reciente de tu grupo. Sin próxima clase programada todavía.":"Sin próxima clase programada todavía. Repasa 5 minutos hablando."}</p><p>${focus?sessionActionOf(open,gcI.error,focus,"navy library-action","Continuar"):`<a class="btn navy library-action" href="${nx?"/calendario/":"/repaso/"}">${nx?"Ver Calendario":"Continuar"} <span aria-hidden="true">→</span></a>`}</p></section>
 <section class="card library-card"><span class="tag">Material</span><h2>Biblioteca y recursos</h2><p>Sesiones, expresiones, vídeos reales y búsqueda por significado.</p><p class="row"><a class="btn library-action" href="/biblioteca/">Biblioteca</a><a class="btn library-action" href="/recursos/">Recursos</a></p></section>
 <section class="card library-card"><span class="tag">Memoria</span><h2>Repaso espaciado</h2><p>Hoy 10 min · mañana 5 · en 3 días 5 · en 7 días grabación.</p><p><a class="btn library-action" href="/repaso/">Abrir Repaso →</a></p></section>
 <section class="card library-card"><span class="tag">Trabajo</span><h2>Español para trabajar</h2><p>Práctica de llamada, hotel, vuelo, entrevista, correo y chat dentro de tus sesiones y recursos.</p><p><a class="btn library-action" href="/recursos/">Practicar →</a></p></section></div>
 <section class="card library-sessions" aria-labelledby="learnSessions"><p class="library-kicker">Mis sesiones</p><h2 id="learnSessions">Elige una sesión</h2><div class="grid library-session-grid">${SESSIONS.map(x=>`<article class="library-session ${sessionStateOf(open,gcI.error,x.n)==="abierta"?"is-open":""}"><span class="library-num" aria-hidden="true">0${x.n}</span><span class="tag${sessionStateOf(open,gcI.error,x.n)==="abierta"?" ok":""}">Sesión 0${x.n}${sessionTagOf(open,gcI.error,x.n)}</span><h3>${esc(x.t)}</h3><p>${sessionActionOf(open,gcI.error,x,sessionStateOf(open,gcI.error,x.n)==="abierta"?"navy library-action":"library-action","Abrir sesión")}${sessionNoteOf(open,gcI.error,x.n)}</p></article>`).join("")}</div></section>`;
}
 ,async repaso(u,p){
 const [actR,gcI]=await Promise.all([apiD1(u,"GET","/api/my-activity"),groupAllInfo("group_content",u,groupOf(p))]);
 const open=openSessionsOf(gcI.rows,groupOf(p));
 const by={};if(actR.ok)(Array.isArray(actR.por_sesion)?actR.por_sesion:[]).forEach(x=>{if(x&&Number(x.session_num)>=1&&Number(x.session_num)<=8)by[Number(x.session_num)]=x});
 const secOf=x=>Math.min(7,countOf((by[x.n]||{}).secciones)||0);/* swm-actividad-visible-20261229 */
 const startedSet=new Set(SESSIONS.filter(x=>secOf(x)>0||(countOf((by[x.n]||{}).completada)||0)>0||(countOf((by[x.n]||{}).respuestas)||0)>0).map(x=>x.n));
 const available=x=>startedSet.has(x.n)||sessionStateOf(open,gcI.error,x.n)==="abierta";
 const started=SESSIONS.filter(x=>startedSet.has(x.n)&&secOf(x)<7).sort((a,b)=>secOf(b)-secOf(a));
 const focus=started[0]||SESSIONS.find(x=>!startedSet.has(x.n)&&available(x))||SESSIONS.find(x=>startedSet.has(x.n))||SESSIONS[0];
 const focusStarted=startedSet.has(focus.n);
 $("body").innerHTML=`<section class="kpis" aria-label="Plan de repaso">${kpi("10 min","Hoy: habla sin notas")}${kpi("5 min","Mañana: tus 3 frases")}${kpi("5 min","En 3 días: mezcla sesiones")}${kpi("1 min","En 7 días: grabación")}</section>
 ${loadAlert(gcI.error?["las sesiones abiertas de tu grupo"]:[])}
 ${actR.ok?"":`<p class="msg repaso-error" role="status">${gcI.error?"No pude leer tu actividad ni comprobar las sesiones abiertas. Recarga la página.":"No pude leer tu actividad ahora. Elige una sesión abierta y habla."}</p>`}
 <section class="card repaso-focus" aria-labelledby="repasoFocusTitle"><p class="library-kicker">Tu foco de hoy</p><h2 id="repasoFocusTitle">Sesión 0${focus.n} · ${esc(focus.t)}</h2><p>${actR.ok?`Llevas ${secOf(focus)}/7 pasos en esta sesión. Habla primero, corrige después.`:"Habla primero, corrige después."}</p>${sessionNoteOf(open,gcI.error,focus.n,focusStarted)}
 <div class="repaso-timer" role="group" aria-label="Temporizador para hablar"><span class="repaso-clock" id="repasoClock" role="timer" aria-label="Tiempo restante para hablar">05:00</span><span class="row repaso-timer-btns">${[1,5,10].map(m=>`<button class="btn" type="button" data-repaso-min="${m}" aria-pressed="${m===5}">${m} min</button>`).join("")}<button class="btn navy" type="button" id="repasoToggle" aria-pressed="false">Empezar a hablar</button><button class="btn" type="button" id="repasoReset">Reiniciar</button></span></div>
 <p class="resources-status" id="repasoMsg" role="status" aria-live="polite"></p>
 <p class="row">${sessionActionOf(open,gcI.error,focus,"navy library-action","Repasar esta sesión",focusStarted)}<a class="btn library-action" href="/mis-tareas/">Grabar tarea</a></p></section>
 <section class="card repaso-retrieval" aria-labelledby="retrievalTitle"><p class="library-kicker">Recuerda sin mirar</p><h2 id="retrievalTitle">Di tus 3 frases de la Sesión 0${focus.n}</h2><p>Sin abrir la sesión: dilas en voz alta. Después valora cómo te salió. Esto se guarda solo en este aparato, no es tu nota ni tu progreso oficial.</p><p class="row" role="group" aria-label="¿Cómo te salió?">${[["otra","Otra vez · hoy"],["dificil","Difícil · mañana"],["bien","Bien · en 3 días"],["facil","Fácil · en 7 días"]].map(x=>`<button class="btn" type="button" data-retrieval="${x[0]}">${x[1]}</button>`).join("")}</p><p class="resources-status" id="retrievalMsg" role="status" aria-live="polite"></p><p class="resources-status" id="retrievalDue"></p></section>
 <section class="card" aria-labelledby="repasoTitle"><p class="library-kicker">Repaso espaciado</p><h2 id="repasoTitle">Elige una sesión y habla</h2><p>No releas todo: di tus frases en voz alta, imita el ritmo y corrige después.</p>
 <div class="grid library-session-grid">${SESSIONS.map(x=>{const sec=secOf(x);const started=startedSet.has(x.n);return `<article class="library-session${x.n===focus.n?" is-focus":""}${available(x)?"":" is-locked"}"><span class="library-num" aria-hidden="true">0${x.n}</span><span class="tag${sec?" ok":""}">Sesión 0${x.n}${actR.ok?` · ${sec}/7 pasos`:""}${started?"":sessionTagOf(open,gcI.error,x.n)}</span><h3>${esc(x.t)}</h3>${actR.ok?`<div class="repaso-bar" role="progressbar" aria-label="Pasos de la sesión 0${x.n}" aria-valuemin="0" aria-valuemax="7" aria-valuenow="${sec}"><i style="width:${Math.round(sec/7*100)}%"></i></div>`:""}<p class="row">${sessionActionOf(open,gcI.error,x,"navy library-action","Repasar",started)}<a class="btn library-action" href="/mis-tareas/">Grabar tarea</a></p>${sessionNoteOf(open,gcI.error,x.n,started)}</article>`}).join("")}</div>
 <p class="row"><a class="btn navy" href="/metodo/">Método completo</a><a class="btn" href="/progreso/">Mi progreso</a></p></section>`;
 // swm-repaso-timer-visible-20261229: el tiempo se mide con reloj real
 // (la pestaña oculta no alarga el turno) y el botón dice siempre la verdad.
 let left=300,total=300,timer=null,endsAt=0;const clock=$("repasoClock"),toggle=$("repasoToggle"),msg=$("repasoMsg");
 const paint=()=>{clock.textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0")};
 const idle=()=>{toggle.textContent=left<total&&left>0?"Seguir hablando":"Empezar a hablar";toggle.setAttribute("aria-pressed","false")};
 const stop=()=>{if(timer)clearInterval(timer);timer=null;idle()};
 const tick=()=>{left=Math.max(0,Math.ceil((endsAt-Date.now())/1000));paint();
  if(left<=0){stop();msg.textContent="Tiempo cumplido. Escribe tus 3 frases y corrige ahora.";try{if(navigator.vibrate)navigator.vibrate(200)}catch(_){}}};
 document.querySelectorAll("[data-repaso-min]").forEach(b=>b.onclick=()=>{stop();total=left=Number(b.dataset.repasoMin)*60;document.querySelectorAll("[data-repaso-min]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));msg.textContent="";idle();paint()});
 toggle.onclick=()=>{if(timer){left=Math.max(0,Math.ceil((endsAt-Date.now())/1000));stop();paint();msg.textContent="Pausa. Respira y sigue cuando quieras.";return}
  if(left<=0)left=total;endsAt=Date.now()+left*1000;msg.textContent="Habla en voz alta. Sin notas.";toggle.textContent="Pausar";toggle.setAttribute("aria-pressed","true");timer=setInterval(tick,250);tick()};
 document.addEventListener("visibilitychange",()=>{if(timer&&!document.hidden)tick()});
 try{const saved=JSON.parse(localStorage.getItem("swm_repaso_s"+focus.n)||"null");if(saved&&saved.next)$("retrievalDue").textContent=(saved.next<=new Date().toISOString().slice(0,10)?"Toca repasar hoy en este aparato.":"Próximo repaso en este aparato: "+saved.next+".")}catch(_){}
 // swm-repaso-retrieval-d31: FSRS/Anki-inspired self-rating, native, device-only
 document.querySelectorAll("[data-retrieval]").forEach(b=>b.onclick=()=>{const days={otra:0,dificil:1,bien:3,facil:7}[b.dataset.retrieval];const d=new Date(Date.now()+days*864e5);try{localStorage.setItem("swm_repaso_s"+focus.n,JSON.stringify({rating:b.dataset.retrieval,next:d.toISOString().slice(0,10)}))}catch(_){}document.querySelectorAll("[data-retrieval]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("retrievalMsg").textContent=days===0?"Repítelo hoy otra vez, en voz alta.":"Próximo repaso en este aparato: "+d.toLocaleDateString("es-ES",{day:"numeric",month:"long"})+".";});
 $("repasoReset").onclick=()=>{stop();left=total;msg.textContent="";idle();paint()};paint();
}
,async asistente(u,p){
 // swm-asistente-visible-20261229 + swm-asistente-shape-visible-20261229:
 // búsqueda AND ordenada, ñ se queda ñ, sinónimos reales (zoom/precio/nota)
 // y una letra no finge haber buscado.
 // respuestas alineadas con la cuenta real (alumno sin contraseña)
 // y búsqueda vacía que no finge haber buscado.
 const faqs=[
 ["¿Dónde está mi próxima clase?","En Inicio y en Calendario. La sesión se abre desde Mis sesiones.","/calendario/","Abrir Calendario","clase zoom horario cuando proxima en vivo"],
 ["¿Cómo entrego una tarea?","En Tareas escribe o graba tu respuesta y envíala. Mo la revisa y te deja comentarios.","/mis-tareas/","Ir a Tareas","tarea entregar grabacion audio deberes enviar"],
 ["¿Por qué una sesión está cerrada?","Mo abre las sesiones para tu grupo paso a paso. Cuando se abra, te llega un aviso.","/notificaciones/","Ver avisos","sesion cerrada bloqueada aviso notificacion abrir"],
 ["¿Cómo repaso sin olvidar?","Hoy 10 minutos, mañana 5, en 3 días 5 y en 7 días graba 1 minuto.","/repaso/","Abrir Repaso","repaso olvidar estudiar memoria repasar"],
 ["¿Dónde veo mi progreso?","En Progreso ves sesiones, preguntas, aciertos, entregas y asistencia reales.","/progreso/","Ver Progreso","progreso nota calificacion aciertos asistencia resultado"],
 ["¿Cómo practico para un trabajo?","En Recursos y en tus sesiones: llamada, hotel, vuelo, entrevista, correo y chat, hablando en voz alta.","/recursos/","Practicar","trabajo empleo entrevista call center llamada hotel vuelo"],
 ["¿Cómo cambio mi contraseña?","Tu cuenta de alumno no usa contraseña: entras con un enlace seguro a tu correo o tu teléfono. Solo el profesor usa contraseña, y la cambia en Configuración.","/configuracion/","Configuración","contraseña clave entrar acceso correo telefono enlace"],
 ["¿Dónde pago?","Aquí no se paga. Precios y pago se hablan directamente con Mo por WhatsApp.","https://wa.me/201093486391","WhatsApp de Mo","pago precio cuesta cuota dinero pagar"]];
 $("body").innerHTML=`<section class="card resources-search" aria-labelledby="assistantTitle"><p class="resources-kicker">Asistente de Spanish with Mo</p><h2 id="assistantTitle">Encuentra tu respuesta</h2><p>Busca en las preguntas frecuentes y te llevo a la página correcta. No es un chatbot: si no está aquí, habla con Mo, una persona real.</p>
 <p class="row resources-form"><label class="sr-only" for="faqQ">Buscar una pregunta</label><input id="faqQ" type="search" autocomplete="off" enterkeyhint="search" maxlength="120" placeholder="clase · tarea · repaso · trabajo…" aria-describedby="faqMsg"><button class="btn navy resources-action" id="faqBtn" type="button">Buscar</button><button class="btn resources-action" id="faqClear" type="button">Limpiar</button></p>
 <div class="row" role="group" aria-label="Preguntas sugeridas">${["Mi próxima clase","Entregar tarea","Repaso","Trabajo"].map(q=>`<button class="btn faq-suggest" type="button" data-faq-suggest="${q}">${q}</button>`).join("")}</div>
 <p id="faqMsg" class="resources-status" role="status" aria-live="polite"></p><div id="faqOut"></div></section>
 <section class="card assistant-human" aria-labelledby="assistantHuman"><p class="resources-kicker">Una persona, no un robot</p><h2 id="assistantHuman">¿No encuentras tu respuesta?</h2><p>Busca primero en las preguntas frecuentes. Si no aparece, Mo te responde por WhatsApp.</p><p class="row"><a class="btn navy resources-action" href="https://wa.me/201093486391" target="_blank" rel="noopener">Hablar con Mo</a><a class="btn resources-action" href="/preguntas/">Preguntas frecuentes</a><a class="btn resources-action" href="/contacto/">Contacto</a></p></section>
 <section class="card" aria-labelledby="faqAll"><h2 id="faqAll">Preguntas frecuentes</h2>${faqs.map(f=>`<details class="faq-item"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p><p><a class="btn navy" href="${f[2]}" ${f[2].startsWith("http")?'target="_blank" rel="noopener"':""}>${esc(f[3])} →</a></p></details>`).join("")}
 <p class="row"><a class="btn navy" href="https://wa.me/201093486391" target="_blank" rel="noopener">Hablar con Mo por WhatsApp</a><a class="btn" href="/contacto/">Contacto</a></p></section>`;
 const norm=v=>String(v||"").toLowerCase().replace(/ñ/g,"\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\u0001/g,"ñ");
 const stem=w=>/[aeiou]ses$/.test(w)?w.slice(0,-1):w.length>4&&w.endsWith("es")?w.slice(0,-2):w.length>3&&w.endsWith("s")?w.slice(0,-1):w;
 const stop=new Set("mi la el los las un una de del en y o a que como donde cuando por para con sin es se me te su al lo quiero puedo hay esta este esto".split(" "));
 const toks=v=>norm(v).split(/[^a-z0-9ñ]+/).filter(w=>w.length>=2&&!stop.has(w)).map(stem);
 const faqSearch=q=>{const words=toks(q);if(!words.length)return null;
  return faqs.map((f,i)=>{const t=new Set(toks(f[0])),k=new Set(toks(f[4]||"")),b=new Set(toks(f[1]));
   let score=0;for(const w of words){if(t.has(w))score+=3;else if(k.has(w))score+=2;else if(b.has(w))score+=1;else return null}
   return{f,score,i}}).filter(Boolean).sort((x,y)=>y.score-x.score||x.i-y.i).map(x=>x.f)};
 const run=()=>{const raw=$("faqQ").value.trim();
  if(!raw){$("faqOut").innerHTML="";$("faqQ").setAttribute("aria-invalid","true");$("faqMsg").textContent="Escribe una palabra primero, por ejemplo: tarea. Todavía no busqué nada.";$("faqQ").focus();return}
  const hits=faqSearch(raw);
  if(!hits){$("faqOut").innerHTML="";$("faqQ").setAttribute("aria-invalid","true");$("faqMsg").textContent="Escribe al menos 2 letras de una palabra, por ejemplo: tarea. Todavía no busqué nada.";$("faqQ").focus();return}
  $("faqQ").removeAttribute("aria-invalid");
  $("faqOut").innerHTML=hits.length?hits.map(f=>`<article class="card faq-hit"><h3>${esc(f[0])}</h3><p>${esc(f[1])}</p><p><a class="btn navy" href="${f[2]}" ${f[2].startsWith("http")?'target="_blank" rel="noopener"':""}>${esc(f[3])} →</a></p></article>`).join(""):"";
  $("faqMsg").textContent=hits.length?(hits.length===1?"1 respuesta encontrada.":hits.length+" respuestas encontradas."):"No encontré eso aquí. Habla con Mo por WhatsApp y te responde una persona."};
 $("faqQ").addEventListener("input",()=>$("faqQ").removeAttribute("aria-invalid"));
 $("faqBtn").onclick=run;$("faqClear").onclick=()=>{$("faqQ").value="";$("faqOut").innerHTML="";$("faqMsg").textContent="";$("faqQ").focus()};$("faqQ").addEventListener("keydown",e=>{if(e.key==="Enter")run()});
 document.querySelectorAll("[data-faq-suggest]").forEach(b=>b.onclick=()=>{$("faqQ").value=b.dataset.faqSuggest;run()});
}

,async metodo(u,p){
 const puedo=["Contar una anécdota con sorpresa y final.","Comparar antes y ahora.","Hablar de mis metas y mi primer paso.","Dar un consejo suave: Yo que tú…","Contar una oportunidad y mi decisión.","Pedir que otra persona haga algo: Quiero que…","Recomendar: Te recomiendo que…","Usar todo B1.1 hablando 3 minutos."];
 // swm-metodo-puedo-visible-20261229: las casillas viven solo en este
 // dispositivo; un fallo al guardar nunca se presenta como guardado.
 let done={};try{const raw=JSON.parse(localStorage.getItem("swm_puedo_b11")||"{}");if(raw&&typeof raw==="object"&&!Array.isArray(raw))SESSIONS.forEach(x=>{if(raw[x.n]===true)done[x.n]=true})}catch(e){}
 const puedoCount=()=>SESSIONS.filter(x=>done[x.n]).length;
 const access=sessionAccessOf(u,p);
 const gcI=access==="active"?(groupOf(p)?await groupAllInfo("group_content",u,groupOf(p)):{rows:[],error:true}):{rows:[],error:false};
 const open=access==="staff"?new Set([1,2,3,4,5,6,7,8]):openSessionsOf(gcI.rows,groupOf(p));
 const methodAction=x=>access==="active"||access==="staff"?sessionActionOf(open,gcI.error,x,"method-open","Abrir sesión"):access==="assistant"?`<button class="btn method-open is-locked" type="button" disabled aria-disabled="true" aria-label="Sesión 0${x.n}: revisa tu grupo">Revisa tu grupo</button>`:`<button class="btn method-open is-locked" type="button" disabled aria-disabled="true" aria-label="Sesión 0${x.n}: solo alumnos B1.1">Solo alumnos B1.1</button>`;
 const methodNote=access==="assistant"?`<p class="method-access-note" role="note">Tu acceso de equipo depende de tu grupo: abre las sesiones desde Mis sesiones.</p>`:access==="none"?`<p class="method-access-note" role="note">Las sesiones se abren para alumnos B1.1 activos con grupo. Puedes ver el método y marcar tu avance en este dispositivo.</p>`:"";
 $("body").innerHTML=`<section class="kpis method-kpis" aria-label="Resumen del método">${kpi("120 min","Clase en vivo")}${kpi("10 min","Repaso el mismo día")}${kpi("5 min","Mañana y en 3 días")}${kpi("1 min","Tu grabación de salida")}</section>
 <section class="card method-card" aria-labelledby="methodRouteTitle"><p class="method-kicker">La ruta de cada sesión</p><h2 id="methodRouteTitle">Escuchar → notar → hablar → corregir → repasar</h2>
 <p>Primero escuchas español real. Después miras la forma nueva dentro de frases vivas. Hablas con un compañero: <b>preguntar · escuchar y resumir · responder</b>. La corrección llega después de tu turno, nunca en medio. Al final escribes 3 frases y grabas 1 minuto.</p>
 <p>Las palabras se aprenden en bloques que van juntos — <b>de repente, ya no, dentro de un año, yo que tú, te recomiendo que</b> — no palabra por palabra.</p></section>
 <section class="card method-card" aria-labelledby="methodReviewTitle"><p class="method-kicker">Repaso en días separados</p><h2 id="methodReviewTitle">El plan que sí se queda</h2>
 <div class="method-table-wrap" tabindex="0" role="region" aria-label="Plan de repaso en días separados"><table class="method-table"><caption class="sr-only">Cuándo repasar, qué hacer y cuánto tiempo dedicar</caption><thead><tr><th scope="col">Cuándo</th><th scope="col">Qué haces</th><th scope="col">Tiempo</th></tr></thead><tbody>
 <tr><td>Hoy</td><td>Habla sin mirar tus notas. Escribe tus 3 frases.</td><td>10 min</td></tr>
 <tr><td>Mañana</td><td>Repite tus 3 frases en voz alta, imitando el ritmo.</td><td>5 min</td></tr>
 <tr><td>En 3 días</td><td>Mezcla esta sesión con la anterior en una sola historia.</td><td>5 min</td></tr>
 <tr><td>En 7 días</td><td>Graba otra vez 1 minuto y compáralo con el primero.</td><td>10 min</td></tr></tbody></table></div>
 <p>Cuando Mo abra tu sesión, tendrás el bloque <b>«Método completo»</b> con tus casillas de repaso.</p></section>
 <section class="card method-card" aria-labelledby="methodCanTitle"><p class="method-kicker">B1.1 · Puedo hacerlo</p><h2 id="methodCanTitle">Marca lo que ya puedes hacer sin ayuda</h2>${loadAlert(gcI.error?["las sesiones abiertas de tu grupo"]:[])}${methodNote}
 <div class="method-puedo-progress"><div class="method-puedo-bar" role="progressbar" aria-label="Sesiones que ya puedes hacer sin ayuda" aria-valuemin="0" aria-valuemax="8" aria-valuenow="${puedoCount()}" aria-valuetext="${puedoCount()} de 8 sesiones marcadas" id="puedoBar"><i style="width:${puedoCount()*12.5}%"></i></div><p class="method-puedo-status" id="puedoStatus" role="status" aria-live="polite">${puedoCount()} de 8 marcadas · Se guarda solo en este dispositivo, no en tu cuenta.</p></div>
 <div class="method-checks">${SESSIONS.map((x,i)=>`<article class="method-check${access==="staff"||(access==="active"&&sessionStateOf(open,gcI.error,x.n)==="abierta")?"":" is-locked"}"><label><input type="checkbox" data-puedo="${x.n}" ${done[x.n]?"checked":""}><span><b>Sesión 0${x.n} · ${esc(x.t)}</b><small>${puedo[i]}</small></span></label>${methodAction(x)}</article>`).join("")}</div>
 <p class="row method-actions">${access==="none"?`<a class="btn navy" href="/register/">Solicitar acceso</a>`:`<a class="btn navy" href="/sesiones/b1/b1-1/">Ir a mis sesiones</a>`}<a class="btn" href="/es/test-nivel.html">Test de nivel</a></p>
 <p class="method-source"><small>Contenido original de Spanish with Mo. Base: Documento Maestro de Mo · CEFR/PCIC · modalidad de Gramática de uso y Viva el Vocabulario, sin copiar sus textos.</small></p></section>`;
 const puedoSync=(msg,error)=>{const n=puedoCount(),bar=$("puedoBar"),st=$("puedoStatus");if(bar){bar.setAttribute("aria-valuenow",String(n));bar.setAttribute("aria-valuetext",n+" de 8 sesiones marcadas");const fill=bar.querySelector("i");if(fill)fill.style.width=(n*12.5)+"%"}if(st){st.textContent=msg;st.classList.toggle("is-error",!!error)}};
 document.querySelectorAll("[data-puedo]").forEach(c=>c.onchange=()=>{const key=c.dataset.puedo,before=!!done[key];done[key]=c.checked;
  try{localStorage.setItem("swm_puedo_b11",JSON.stringify(done));puedoSync(puedoCount()+" de 8 marcadas · Guardado solo en este dispositivo, no en tu cuenta.")}
  catch(e){done[key]=before;c.checked=before;puedoSync("No se pudo guardar en este dispositivo; la casilla volvió a como estaba. Revisa el espacio o el modo privado del navegador.",true)}});
}

,async solicitudes(u,p){
 // swm-solicitudes-gestion-visible-20261229: activar/guardar sin culpar reglas ni mostrar códigos; validación antes de escribir.
 const nivelesValidos=["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"];
 const nivelNormalizado=v=>{const n=String(v||"").trim().toUpperCase();return n==="B1"?"B1.1":n};
 if(!isTeacherUser(u)){$("body").innerHTML=`<div class="msg"><b>Solo para el profesor.</b> Entraste con <b>${esc(u.email||"")}</b> y ese correo no está en la lista de profesores.</div>`;return}
 const studentsI=await allInfo("students");const students=studentsI.rows.filter(x=>!/test|prueba|example/i.test(x.email||""));
 const pend=students.filter(x=>/pend/i.test(x.status||x.estado||"")||!(x.level||x.nivel)||!(x.group||x.grupo));
 $("body").innerHTML=`<section class="kpis" aria-label="Resumen de solicitudes">${kpi(studentsI.error?"—":pend.length,"Solicitudes pendientes")}${kpi(studentsI.error?"—":students.length,"Estudiantes registrados")}</section>${loadAlert(studentsI.error?["las solicitudes de estudiantes"]:[])}
 <section class="card" aria-labelledby="solicitudesTitle"><h2 id="solicitudesTitle">Nuevos estudiantes interesados</h2><p id="m" role="status" aria-live="polite"></p>
 ${pend.length?pend.map((x,i)=>`<article class="request-row" aria-label="Solicitud de ${esc(clean(x.name||x.nombre||"Estudiante"))}"><p><b>${esc(clean(x.name||x.nombre||"Estudiante"))}</b> · ${esc(x.email||"")} · <span class="tag">${esc(x.status||x.estado||"pendiente")}</span></p>
 <p class="row"><input id="lv${i}" value="${esc(x.level||x.nivel||"B1.1")}" autocomplete="off" aria-describedby="m" aria-label="Nivel de ${esc(clean(x.name||x.nombre||"Estudiante"))}"><input id="gr${i}" value="${esc(x.group||x.grupo||"")}" placeholder="Grupo" autocomplete="off" aria-describedby="m" aria-label="Grupo de ${esc(clean(x.name||x.nombre||"Estudiante"))}"><button type="button" class="btn navy" data-act="${i}" aria-describedby="m" aria-label="Activar a ${esc(clean(x.name||x.nombre||"Estudiante"))}">Activar estudiante</button></p></article>`).join(""):studentsI.error?"<p>No se pudieron cargar las solicitudes; no significa que no haya ninguna.</p>":"<p>No hay solicitudes pendientes.</p>"}
 <p class="row"><a class="btn" href="/app/profesor/">Panel del profesor</a><a class="btn" href="/app/alumnos/">Gestión de estudiantes</a></p></section>`;
 pend.forEach((x,i)=>{const b=document.querySelector(`[data-act="${i}"]`);if(!b)return;const nombre=clean(x.name||x.nombre||"Estudiante");["lv","gr"].forEach(k=>$(k+i).addEventListener("input",()=>$(k+i).removeAttribute("aria-invalid")));b.onclick=async()=>{if(b.disabled)return;const lv=$("lv"+i),gr=$("gr"+i),level=nivelNormalizado(lv.value),group=gr.value.trim();lv.removeAttribute("aria-invalid");gr.removeAttribute("aria-invalid");
  if(!nivelesValidos.includes(level)){lv.setAttribute("aria-invalid","true");$("m").textContent="Escribe un nivel válido para "+nombre+" (por ejemplo B1.1). Todavía no se activó ni se guardó nada.";lv.focus();return}
  if(!group){gr.setAttribute("aria-invalid","true");$("m").textContent="Escribe el grupo de "+nombre+" antes de activarlo. Todavía no se activó ni se guardó nada.";gr.focus();return}
  b.disabled=true;b.setAttribute("aria-busy","true");let ok=false;
  try{await updateDoc(doc(db,"students",x.id),{level,group,status:"activo",updated_at:serverTimestamp()});ok=true;$("m").textContent=nombre+" activado en "+level+" · "+group+" ✓ Actualizando la lista…";setTimeout(()=>location.reload(),700)}
  catch(e){$("m").textContent="No se pudo activar a "+nombre+": sigue pendiente y no se guardó el cambio. Revisa el nivel y el grupo e inténtalo otra vez."}finally{if(!ok){b.disabled=false;b.removeAttribute("aria-busy")}}}});
}
,async gestion(u,p){
 if(!isTeacherUser(u)){$("body").innerHTML=`<div class="msg"><b>Solo para el profesor.</b> Entraste con <b>${esc(u.email||"")}</b> y ese correo no está en la lista de profesores.</div>`;return}
 const [studentsI,subsI]=await Promise.all([allInfo("students"),allInfo("ent_Submission")]);const students=studentsI.rows,subs=subsI.rows;
 const list=students.filter(x=>!/test|prueba|example/i.test(x.email||""));
 const byEmail={};subs.forEach(x=>{const e=String(x.student_email||x.email||"").toLowerCase();byEmail[e]=(byEmail[e]||0)+1});
 $("body").innerHTML=`<section class="kpis" aria-label="Resumen de gestión">${kpi(studentsI.error?"—":list.length,"Estudiantes")}${kpi(studentsI.error?"—":list.filter(x=>/pend/i.test(x.status||x.estado||"")).length,"Pendientes")}${kpi(subsI.error?"—":subs.length,"Entregas totales")}</section>${loadAlert([studentsI.error&&"la lista de estudiantes",subsI.error&&"las entregas"].filter(Boolean))}
 <section class="card" aria-labelledby="gestionTitle"><h2 id="gestionTitle">Seguimiento individual</h2><p id="m" role="status" aria-live="polite"></p>
 ${list.length?`<div class="gestion-table-wrap" tabindex="0" role="region" aria-label="Tabla de gestión de estudiantes"><table class="gestion-table"><caption class="sr-only">Estudiantes, nivel, grupo, estado y entregas</caption><thead><tr><th scope="col">Estudiante</th><th scope="col">Nivel</th><th scope="col">Grupo</th><th scope="col">Estado</th><th scope="col">Entregas</th><th scope="col"><span class="sr-only">Acción</span></th></tr></thead><tbody>${list.map((x,i)=>`<tr><td><b>${esc(clean(x.name||x.nombre||"Estudiante"))}</b><br><small>${esc(x.email||"")}</small></td>
 <td><input id="lv${i}" value="${esc(x.level||x.nivel||"B1.1")}" autocomplete="off" aria-describedby="m" aria-label="Nivel de ${esc(clean(x.name||x.nombre||"Estudiante"))}"></td>
 <td><input id="gr${i}" value="${esc(x.group||x.grupo||"")}" placeholder="Grupo" autocomplete="off" aria-describedby="m" aria-label="Grupo de ${esc(clean(x.name||x.nombre||"Estudiante"))}"></td>
 <td><input id="st${i}" value="${esc(x.status||x.estado||"activo")}" autocomplete="off" aria-describedby="m" aria-label="Estado de ${esc(clean(x.name||x.nombre||"Estudiante"))}"></td>
 <td>${subsI.error?"—":byEmail[String(x.email||"").toLowerCase()]||0}</td>
 <td><button type="button" class="btn navy" data-save="${i}" aria-describedby="m" aria-label="Guardar cambios de ${esc(clean(x.name||x.nombre||"Estudiante"))}">Guardar</button></td></tr>`).join("")}</tbody></table></div>`:studentsI.error?"<p>No se pudo cargar la lista de estudiantes; no significa que no haya ninguno.</p>":"<p>Aún no hay estudiantes registrados.</p>"}
 <p class="row"><a class="btn" href="/app/profesor/">Panel del profesor</a><a class="btn" href="/solicitudes/">Solicitudes</a><a class="btn" href="/directorio/">Directorio</a></p></section>`;
 list.forEach((x,i)=>{const b=document.querySelector(`[data-save="${i}"]`);if(!b)return;const nombre=clean(x.name||x.nombre||"Estudiante");["lv","gr","st"].forEach(k=>$(k+i).addEventListener("input",()=>$(k+i).removeAttribute("aria-invalid")));b.onclick=async()=>{if(b.disabled)return;const lv=$("lv"+i),gr=$("gr"+i),st=$("st"+i),level=nivelNormalizado(lv.value),group=gr.value.trim(),status=st.value.trim();[lv,gr,st].forEach(el=>el.removeAttribute("aria-invalid"));
  if(!nivelesValidos.includes(level)){lv.setAttribute("aria-invalid","true");$("m").textContent="Escribe un nivel válido para "+nombre+" (por ejemplo B1.1). Todavía no se guardó nada.";lv.focus();return}
  if(!status){st.setAttribute("aria-invalid","true");$("m").textContent="Escribe el estado de "+nombre+". Todavía no se guardó nada.";st.focus();return}
  if(/activo/i.test(status)&&!group){gr.setAttribute("aria-invalid","true");$("m").textContent=nombre+" está activo y necesita un grupo. Todavía no se guardó nada.";gr.focus();return}
  b.disabled=true;b.setAttribute("aria-busy","true");
  try{await updateDoc(doc(db,"students",x.id),{level,group,status,updated_at:serverTimestamp()});$("m").textContent="Guardado ✓ "+nombre+": "+level+(group?" · "+group:"")+" · "+status+"."}
  catch(e){$("m").textContent="No se pudo guardar a "+nombre+": sigue como estaba y tus cambios siguen aquí. Inténtalo otra vez."}finally{b.disabled=false;b.removeAttribute("aria-busy")}}});
}
,async configuracion(u,p){
 // swm-config-visible-20261229: Configuración usa el mismo perfil D1 que
 // Perfil. Antes leía p.prefs (vacío) y guardaba en Firestore students,
 // así que decía «Guardado» pero al volver salían los valores por defecto.
 const meD1=await apiD1(u,"GET","/api/me");
 const prefs=normalizePrefs({...(p.prefs||{}),...((meD1.ok&&meD1.profile&&meD1.profile.prefs)||{})});
 const prefsReady=!!(meD1.ok&&u.email);
 const isStaff=isTeacherUser(u)||!!(meD1.ok&&(meD1.staff||["owner","teacher","assistant"].includes(meD1.role)));
 const accountId=u.email||u.phoneNumber||"";
 $("body").innerHTML=`<section class="kpis settings-kpis" aria-label="Resumen de tu cuenta">${kpi(p.level||p.nivel||"B1.1","Nivel actual asignado")}${kpi(p.group||p.grupo||"—","Grupo")}${kpi(p.status||p.estado||"activo","Estado de la cuenta")}</section>${loadAlert([!meD1.ok&&"tus preferencias guardadas"].filter(Boolean))}
 <div class="grid settings-grid"><section class="card settings-card" aria-labelledby="settingsSecurityTitle"><p class="settings-kicker">Cuenta</p><h2 id="settingsSecurityTitle">Seguridad de la cuenta</h2>
 <label for="settingsEmail">${u.email?"Correo":"Teléfono"}</label><input id="settingsEmail" type="${u.email?"email":"tel"}" autocomplete="${u.email?"email":"tel"}" value="${esc(accountId)}" disabled>
 ${isStaff&&u.email?`<p class="settings-note">Para cambiar tu contraseña te enviamos un enlace seguro a tu correo. Nunca compartas tu contraseña con nadie.</p>
 <p class="row settings-actions"><button class="btn navy settings-action" id="reset" type="button">Enviar enlace para cambiar la contraseña</button><a class="btn settings-action" href="/mfa/">Verificación en dos pasos</a></p>`
 :`<p class="settings-note"><b>Tu cuenta no usa contraseña.</b> Entras con un enlace seguro, Google o un código a tu teléfono, así que no hay una contraseña que cambiar aquí. Si no puedes entrar, pide ayuda a Mo.</p>
 <p class="row settings-actions"><a class="btn navy settings-action" href="/contacto/">Pedir ayuda a Mo</a><a class="btn settings-action" href="/mfa/">Verificación en dos pasos</a></p>`}<p class="settings-status" id="m" role="status" aria-live="polite"></p></section>
 <section class="card settings-card" aria-labelledby="settingsPrefsTitle"><p class="settings-kicker">Tu experiencia</p><h2 id="settingsPrefsTitle">Preferencias personales</h2>
 ${prefsReady?"":`<p class="settings-alert" role="alert"><b>No pudimos cargar tus preferencias guardadas.</b> Para no sobrescribirlas con valores por defecto, esta parte queda bloqueada hasta recargar. <button class="btn settings-retry" id="prefsRetry" type="button">Reintentar</button></p>`}
 <label for="pLang">Idioma de apoyo</label><select id="pLang" ${prefsReady?"":"disabled"}><option value="ar">Árabe (بالعربي)</option><option value="es">Español</option><option value="en">English</option></select>
 <label for="pNotif">Avisos de clase y tareas</label><select id="pNotif" ${prefsReady?"":"disabled"}><option value="si">Sí, avísame</option><option value="no">No</option></select>
 <label for="pGoal">Meta personal</label><textarea id="pGoal" maxlength="500" aria-describedby="pGoalHint mp" placeholder="Quiero hablar de…" ${prefsReady?"":"disabled"}>${esc(clean(prefs.goal))}</textarea>
 <p class="settings-hint" id="pGoalHint">Máximo 500 caracteres. Se guarda en tu cuenta, igual que en Mi perfil.</p>
 <p class="settings-actions"><button class="btn navy settings-action" id="saveP" type="button" ${prefsReady?"":"disabled"}>Guardar preferencias</button></p><p class="settings-status" id="mp" role="status" aria-live="polite"></p>
 <p class="settings-note">El modo día / noche se cambia con el botón «Modo noche» de la esquina y se queda guardado en este navegador.</p></section></div>
 <section class="card settings-card settings-account" aria-labelledby="settingsAccountTitle"><p class="settings-kicker">Accesos</p><h2 id="settingsAccountTitle">Tu cuenta</h2><nav class="row settings-actions" aria-label="Accesos de tu cuenta"><a class="btn settings-action" href="/perfil/">Mi perfil</a><a class="btn settings-action" href="/notificaciones/">Notificaciones</a><a class="btn settings-action" href="/pagos/">Resumen de pagos</a><a class="btn settings-action" href="/contacto/">Contacto administrativo</a></nav></section>
 <section class="card settings-card settings-install" aria-labelledby="settingsInstallTitle"><p class="settings-kicker">En tu móvil</p><h2 id="settingsInstallTitle">Spanish with Mo en tu pantalla de inicio</h2>
 <p class="settings-note">Abre tu panel como una app, sin buscar el enlace cada vez. En Android: menú ⋮ del navegador → «Añadir a pantalla de inicio». En iPhone: botón Compartir → «Añadir a pantalla de inicio».</p>
 <p class="settings-actions"><button class="btn navy settings-action" id="installApp" type="button" aria-describedby="installStatus">Añadir a mi pantalla de inicio</button></p>
 <p class="settings-status" id="installStatus" role="status" aria-live="polite"></p></section>`;
 $("pLang").value=prefs.lang;$("pNotif").value=prefs.notif;
 const prefsRetry=$("prefsRetry");if(prefsRetry)prefsRetry.onclick=()=>location.reload();
 // swm-install-visible-20261229: the install button lives here, in
 // Configuración. Busy guard, prompt rejection and dismissal are stated
 // honestly; accepted is not claimed as installed until appinstalled.
 if(installStandalone())paintInstallStatus("Ya estás usando Spanish with Mo como app en este móvil ✓");
 else if(deferredInstallPrompt)paintInstallStatus("Tu navegador permite añadir Spanish with Mo ahora: pulsa el botón.");
 $("installApp").onclick=async()=>{const b=$("installApp"),st=$("installStatus");if(b.disabled)return;
  if(installStandalone()){st.textContent="Ya estás usando Spanish with Mo como app en este móvil ✓";return}
  if(!deferredInstallPrompt){st.textContent="En este navegador se hace a mano: Android, menú ⋮ → «Añadir a pantalla de inicio». iPhone, Compartir → «Añadir a pantalla de inicio».";return}
  const promptEvent=deferredInstallPrompt;deferredInstallPrompt=null;
  b.disabled=true;b.setAttribute("aria-busy","true");st.textContent="Abriendo la ventana de instalación…";
  try{await promptEvent.prompt();const choice=await promptEvent.userChoice;
   st.textContent=choice&&choice.outcome==="accepted"?"Aceptaste añadirla ✓ Busca el icono de Spanish with Mo en tu pantalla de inicio; si no aparece, usa el menú del navegador.":"Sin problema: no se añadió nada. Puedes hacerlo cuando quieras desde el menú de tu navegador."}
  catch(e){st.textContent="El navegador no pudo abrir la instalación y no se añadió nada. Hazlo a mano: Android, menú ⋮ → «Añadir a pantalla de inicio». iPhone, Compartir → «Añadir a pantalla de inicio»."}
  finally{b.disabled=false;b.removeAttribute("aria-busy")}};
 const resetBtn=$("reset");
 if(resetBtn)resetBtn.onclick=async()=>{const b=resetBtn;if(b.disabled)return;b.disabled=true;b.setAttribute("aria-busy","true");$("m").textContent="Enviando enlace seguro…";
  try{await sendPasswordResetEmail(auth,u.email);$("m").textContent="Enlace enviado a tu correo ✓ Revisa también la carpeta de spam."}
  catch(e){const c=String(e&&e.code||"");$("m").textContent=c.includes("too-many-requests")?"Demasiados intentos seguidos. Espera unos minutos y prueba otra vez; no se envió ningún enlace nuevo.":c.includes("network")?"Sin conexión: no se envió ningún enlace. Revisa tu internet y prueba otra vez.":"No se pudo enviar el enlace. Prueba otra vez o pide ayuda a Mo."}
  finally{b.disabled=false;b.removeAttribute("aria-busy")}};
 $("saveP").onclick=async()=>{const b=$("saveP");if(b.disabled)return;b.disabled=true;b.setAttribute("aria-busy","true");$("mp").textContent="Guardando preferencias…";
  const r=await apiD1(u,"PATCH","/api/me/profile",{prefs:normalizePrefs({lang:$("pLang").value,notif:$("pNotif").value,goal:$("pGoal").value.trim()})});
  b.disabled=false;b.removeAttribute("aria-busy");
  $("mp").textContent=r.ok?"Guardado ✓ Lo verás igual en Mi perfil.":"No se pudo guardar: "+(r.error||"inténtalo otra vez")+". Tus cambios siguen escritos aquí."};
}
,async preguntas(u,p){
 /* swm-preguntas-shape-visible-20261229: el alumno no tiene contraseña,
    abrir una sesión no crea aviso y a los 40 días se borra el audio,
    no la tarea; el visitante no va a páginas con cuenta. */
 const faqs=[
 ["¿Cómo son las clases?","Clases en vivo por Zoom, en grupo, de 120 minutos. La página de cada sesión es tu guía en clase y tu material para estudiar después."],
 ["¿Dónde veo mi próxima sesión?","En tu panel y en el calendario. El enlace de Zoom aparece en tu panel antes de la clase."],
 ["¿Por qué una sesión sale con candado?","Mo abre las sesiones para tu grupo paso a paso. Cuando la abra para tu grupo, podrás entrar desde Mis sesiones."],
 ["¿Cómo entrego mis tareas?","En Mis tareas: escribe tu respuesta o grábala en la app y envíala para revisión. Mo te deja sus comentarios en audio o texto y tu nota queda en el Historial."],
 ["¿Cuánto tiempo se guardan mis entregas?","El audio de tus grabaciones se borra a los 40 días; tu nota y los comentarios de Mo se quedan en tu perfil."],
 ["¿Qué pasa si falto a una clase?","Tu asistencia queda registrada en Asistencia. Avisa a Mo por WhatsApp y revisa la sesión en tu panel para ponerte al día."],
 ["¿Cómo cambio mi contraseña?","Tu cuenta de alumno no usa contraseña: entras con un enlace seguro a tu correo o tu teléfono. Solo el profesor usa contraseña, y la cambia en Configuración."],
 ["¿Cómo pongo Spanish with Mo en mi pantalla de inicio?","En Configuración, sección «En tu móvil»: pulsa «Añadir a mi pantalla de inicio». En Android también desde el menú ⋮ del navegador y en iPhone desde Compartir, siempre «Añadir a pantalla de inicio»."],
 ["¿Dónde pago?","En esta página no se paga nada. Los precios y el pago se hablan directamente con Mo por WhatsApp; tu estado queda en Resumen de pagos."]];
 $("body").innerHTML=`<section class="card faq-page" aria-labelledby="faqPageTitle"><p class="faq-kicker">Spanish with Mo · Ayuda</p><h2 id="faqPageTitle">Dudas sobre las clases</h2><p class="faq-intro">Abre una pregunta para ver la respuesta. Si tu duda no aparece, pregunta directamente a Mo.</p>
 <div class="faq-page-list">${faqs.map(f=>`<details class="faq-page-item"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join("")}</div>
 <p class="row faq-actions">${profileText(u&&u.email)?`<a class="btn navy" href="/contacto/">Preguntar a Mo</a><a class="btn" href="https://wa.me/201093486391" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="/calendario/">Calendario</a>`:`<a class="btn navy" href="https://wa.me/201093486391" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="/register/">Solicitar acceso</a><a class="btn" href="/es/test-nivel.html">Test de nivel</a>`}</p></section>`;
}
,async pagos(u,p){
 const d1pay=await apiD1(u,"GET","/api/my-payments");
 const payRaw=d1pay.ok?d1pay.payment:null;
 const payObj=!!payRaw&&typeof payRaw==="object"&&!Array.isArray(payRaw);
 const total=payObj?moneyOf(payRaw.payment_total):null;
 const planOk=total!==null;
 const planBad=d1pay.ok&&payRaw!=null&&!planOk&&(!payObj||payRaw.payment_total!=null);
 const cuota=planOk?Math.round(total*50)/100:null;
 const cur=payObj?currencyOf(payRaw.payment_currency):"";
 const rowsI=await ownAllInfo("pagos",u);
 const rows=rowsI.rows.filter(x=>x&&typeof x==="object"&&mine(x,u))
  .map(x=>({when:x.created_at||x.fecha,
   concepto:typeof(x.concepto||x.concept||x.plan)==="string"&&clean(x.concepto||x.concept||x.plan).trim()?clean(x.concepto||x.concept||x.plan).trim().slice(0,120):"Clases de español",
   estado:x.estado??x.status}))
  .sort((a,b)=>(ts(b.when)||0)-(ts(a.when)||0));
 const estadoRaw=[p.estado_pago,p.payment_status,p.pago].find(v=>typeof v==="string"&&v.trim());
 const estado=estadoRaw?payStateOf(estadoRaw).label:(rows.length?"Registrado":rowsI.error?"No cargado":"Sin registro todavía");
 const planTxt=[p.plan,p.nivel,p.level].find(v=>typeof v==="string"&&v.trim())||"B1.1";
 const groupTxt=typeof(p.group||p.grupo)==="string"&&(p.group||p.grupo).trim()?(p.group||p.grupo).trim():"—";
 const pill=(v,fb)=>{const st=payStateOf(v,fb);return `<span class="pay-status ${st.cls}">${esc(st.label)}</span>`};
 $("body").innerHTML=`<section class="kpis pay-kpis" aria-label="Resumen de tu pago">${kpi(estado,"Estado de pago")}${kpi(planTxt,"Plan / nivel")}${kpi(groupTxt,"Grupo")}${kpi(rowsI.error?"—":rows.length?rows.length:"Sin registro","Pagos registrados")}</section>
 ${loadAlert([rowsI.error&&"tu historial de pagos",(!d1pay.ok||planBad)&&"tu plan en cuotas demo por confirmar"].filter(Boolean))}
 ${planOk?`<section class="card pay-card" aria-labelledby="payPlanTitle"><p class="pay-kicker">Spanish with Mo · Tu plan demo</p><h2 id="payPlanTitle">Tu plan en 2 cuotas · demo por confirmar</h2>
 <p class="pay-total"><span>Total registrado por Mo</span><b>${esc(moneyTxt(total))} ${esc(cur)}</b></p>
 <div class="pay-installments"><article class="pay-installment"><span class="pay-step" aria-hidden="true">1</span><div><h3>Primera cuota demo · mitad ahora, por confirmar</h3><p><b>${esc(moneyTxt(cuota))} ${esc(cur)}</b></p>${pill(payRaw.payment_first_status)}</div></article>
 <article class="pay-installment"><span class="pay-step" aria-hidden="true">2</span><div><h3>Segunda cuota demo · mitad al final del curso, por confirmar</h3><p><b>${esc(moneyTxt(cuota))} ${esc(cur)}</b></p>${pill(payRaw.payment_second_status)}</div></article></div>
 <p class="pay-note">Demo por confirmar: Mo todavía no aprobó que cada cuota sea la mitad del total. Habla con Mo antes de pagar; aquí no se paga nada en línea.</p></section>`:""}
 <section class="card pay-card" aria-labelledby="payHistoryTitle"><p class="pay-kicker">Spanish with Mo · Pagos</p><h2 id="payHistoryTitle">Historial y estado de facturación académica</h2>
 ${rows.length?`<div class="pay-table-wrap" role="region" tabindex="0" aria-label="Tabla de pagos registrados"><table class="pay-table"><caption>Pagos registrados en tu cuenta</caption><thead><tr><th scope="col">Fecha</th><th scope="col">Concepto</th><th scope="col">Estado</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${fmt(x.when)}</td><td>${esc(x.concepto)}</td><td>${pill(x.estado,"Registrado")}</td></tr>`).join("")}</tbody></table></div>`
 :(rowsI.error?'<p class="pay-empty" role="alert">No se pudo cargar tu historial de pagos. No significa que no tengas pagos registrados.</p>':'<p class="pay-empty">Aún no hay pagos registrados en tu cuenta.</p>')}
 <p class="pay-note">En esta página no se paga nada: los precios y el pago se hablan directamente con Mo. Si ya pagaste y no aparece aquí, escríbele.</p>
 <nav class="row pay-actions" aria-label="Ayuda con tu pago"><a class="btn navy pay-action" href="https://wa.me/201093486391" target="_blank" rel="noopener">Hablar con Mo por WhatsApp</a><a class="btn pay-action" href="/contacto/">Contacto administrativo</a><a class="btn pay-action" href="/perfil/">Mi perfil</a></nav></section>`;
}
,async contacto(u,p){
 /* swm-contacto-shape-visible-20261229: la página pública no promete un
    formulario que exige cuenta; el visitante va a WhatsApp/FAQ/Entrar y
    el alumno envía solo datos con forma válida. Guardado no es «visto». */
 if(!profileText(u&&u.email)){
  $("body").innerHTML=`<div class="grid contact-grid"><section class="card contact-card" aria-labelledby="contactFormTitle"><p class="contact-kicker">Spanish with Mo · Contacto</p><h2 id="contactFormTitle">Habla con Mo</h2>
  <p>Para preguntar por clases, precios o inscripción, escríbele a Mo por WhatsApp. Te responde una persona.</p>
  <p class="row contact-actions"><a class="btn navy" href="https://wa.me/201093486391" target="_blank" rel="noopener">WhatsApp de Mo</a><a class="btn" href="/preguntas/">Preguntas frecuentes</a></p></section>
  <section class="card contact-card contact-quick" aria-labelledby="contactQuickTitle"><p class="contact-kicker">Respuesta rápida</p><h2 id="contactQuickTitle">¿Ya eres alumno?</h2>
  <p>Entra con tu cuenta para dejar una consulta con tu nivel y tu grupo.</p>
  <p class="row contact-actions"><a class="btn navy" href="/login/">Entrar con mi cuenta</a><a class="btn" href="/register/">Solicitar acceso</a></p></section></div>`;return}
 $("body").innerHTML=`<div class="grid contact-grid"><section class="card contact-card" aria-labelledby="contactFormTitle"><p class="contact-kicker">Spanish with Mo · Contacto</p><h2 id="contactFormTitle">Consulta directa al profesor</h2>
 <label for="cSub">Asunto</label><select id="cSub"><option value="Clases y sesiones">Clases y sesiones</option><option value="Tareas y notas">Tareas y notas</option><option value="Pagos e inscripción">Pagos e inscripción</option><option value="Mi cuenta">Mi cuenta</option><option value="Otro tema">Otro tema</option></select>
 <label for="cTxt">Tu mensaje</label><textarea id="cTxt" maxlength="2000" placeholder="Hola Mo, quiero preguntar…" aria-describedby="cHelp m"></textarea><p class="contact-help" id="cHelp">Tu mensaje puede tener hasta 2000 caracteres.</p>
 <p class="contact-submit"><button type="button" class="btn navy contact-send" id="cSend">Enviar consulta</button></p><p id="m" class="contact-status" role="status" aria-live="polite"></p></section>
 <section class="card contact-card contact-quick" aria-labelledby="contactQuickTitle"><p class="contact-kicker">Respuesta rápida</p><h2 id="contactQuickTitle">¿Es urgente?</h2>
 <p>Para algo urgente de tu clase, escríbele a Mo por WhatsApp. Para dudas comunes, mira primero las preguntas frecuentes.</p>
 <p class="row contact-actions"><a class="btn navy" href="https://wa.me/201093486391" target="_blank" rel="noopener">WhatsApp de Mo</a><a class="btn" href="/preguntas/">Preguntas frecuentes</a><a class="btn" href="/notificaciones/">Notificaciones</a></p>
 <p class="contact-account">Tu nivel: <b>${esc(levelOf(p)||"Nivel sin confirmar")}</b> · Tu grupo: <b>${esc(groupOf(p)||"Sin grupo")}</b></p></section></div>`;
 /* swm-contacto-send-visible-20261229 */
 let enviandoConsulta=false;
 $("cTxt").addEventListener("input",()=>$("cTxt").removeAttribute("aria-invalid"));
 $("cSend").onclick=async()=>{if(enviandoConsulta)return;const t=$("cTxt").value.trim().slice(0,2000);if(!t){$("cTxt").setAttribute("aria-invalid","true");$("m").textContent="Escribe tu mensaje primero: todavía no se envió nada.";$("cTxt").focus();return}
  const email=profileText(u.email).toLowerCase(),subjects=["Clases y sesiones","Tareas y notas","Pagos e inscripción","Mi cuenta","Otro tema"],subject=subjects.includes($("cSub").value)?$("cSub").value:"Otro tema";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){$("m").textContent="No pudimos confirmar tu correo, así que todavía no se envió nada. Escríbele a Mo por WhatsApp.";return}
  enviandoConsulta=true;const btn=$("cSend");btn.disabled=true;btn.setAttribute("aria-busy","true");$("m").textContent="Enviando tu consulta…";
  try{await Promise.race([addDoc(collection(db,"contacto_mensajes"),{name:(profileText(p.name)||profileText(p.nombre)||profileText(u.displayName)||"Estudiante").slice(0,80),email,group:groupOf(p).slice(0,80),subject,text:t,created_at:serverTimestamp()}),new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),15000))]);
  $("m").textContent="Consulta guardada ✓ Para una respuesta rápida, escríbele a Mo por WhatsApp.";$("cTxt").value=""}
  catch(e){$("m").textContent=e&&e.message==="timeout"?"No se confirmó el envío: tu consulta puede haber llegado. No la reenvíes todavía; tu mensaje sigue aquí. Si es urgente, escríbele a Mo por WhatsApp.":"No se pudo enviar tu consulta y Mo todavía no la tiene. Tu mensaje sigue aquí: inténtalo otra vez o escríbele por WhatsApp."}
  finally{enviandoConsulta=false;btn.disabled=false;btn.removeAttribute("aria-busy")}};
}

};
