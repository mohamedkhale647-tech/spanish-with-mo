// D47 educational addendum: one session entry/exit contract.
// Leaving a page, closing Zoom, and ending the canonical session are
// three different actions; only teacher/owner end changes status.
export const SESSION_STATE_LABEL={scheduled:"Programada",live:"En vivo",done:"Hecha",postponed:"Aplazada",cancelled:"Cancelada",programada:"Programada","en vivo":"En vivo",hecha:"Hecha",aplazada:"Aplazada",cancelada:"Cancelada"};
export function validZoomUrl(v){try{const u=new URL(String(v||""));return u.protocol==="https:"&&(u.hostname==="zoom.us"||u.hostname.endsWith(".zoom.us"))}catch(e){return false}}
export function studentZoomAction(slot,now){
  const state=String(slot&&slot.state||slot&&slot.status||"").toLowerCase();
  const start=slot&&slot.day&&slot.time?slot.day+"T"+slot.time:"";
  const end=slot&&slot.endStr||"";
  if(state==="cancelada"||state==="cancelled")return{kind:"none",label:"Clase cancelada",help:"Mo avisará la nueva fecha. No entres a Zoom."};
  if(state==="aplazada"||state==="postponed")return{kind:"none",label:"Clase aplazada",help:"Espera la nueva fecha de Mo. No entres a Zoom todavía."};
  if(state==="hecha"||state==="done")return{kind:"none",label:"Clase terminada",help:"Repasa la sesión y haz tu reto de 1 minuto."};
  if((state==="en vivo"||state==="live")&&end&&now&&now>=end)return{kind:"none",label:"Clase terminada",help:"Repasa la sesión y haz tu reto de 1 minuto."};
  if(state==="en vivo"||state==="live")return validZoomUrl(slot.zoom)?{kind:"join",label:"Entrar a la clase en vivo",help:"La clase está en vivo ahora."}:{kind:"none",label:"En vivo · Zoom no cargado",help:"Recarga o avisa a Mo: no hay enlace Zoom guardado."};
  if(start&&now&&now<start)return{kind:"wait",label:"Zoom aún no abierto",help:"Vuelve a la hora de tu clase. Abrir la sesión para preparar no entra a Zoom."};
  if(end&&now&&now>=end)return{kind:"none",label:"Clase terminada",help:"Repasa la sesión y haz tu reto de 1 minuto."};
  if(state!=="programada"&&state!=="scheduled")return{kind:"none",label:"Clase sin confirmar",help:"Espera la confirmación de Mo."};
  return slot&&validZoomUrl(slot.zoom)?{kind:"join",label:"Entrar a Zoom",help:"Es la hora de tu clase. Si Mo aún no aparece, espera dentro de Zoom."}:{kind:"none",label:"Zoom no cargado",help:"Avisa a Mo: no hay enlace Zoom guardado."};
}
export function teacherSessionActions(status){
  const s=String(status||"").toLowerCase();
  return{
    start:s==="scheduled"||s==="postponed",
    enter:s==="live",
    end:s==="live"||s==="scheduled",
    attendance:s!=="cancelled",
    exitView:true,
    startLabel:s==="postponed"?"Reactivar e iniciar clase":"Iniciar clase",
    enterLabel:"Entrar a Zoom (ya en vivo)",
    endLabel:"Terminar sesión",
    exitLabel:"Salir de esta vista (no termina la sesión)"
  };
}
