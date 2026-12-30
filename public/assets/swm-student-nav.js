// D43/D44 canonical student navigation + mobile nav + drawer: single owner
// for student.js + swm-pages.js. No MutationObserver, no fourth nav system.
// Parity: same 14 destinations/labels/routes/icons/keys as before unification.
export const STUDENT_NAV=[["Inicio", "/panel/", "M3 11l9-8 9 8M5 10v10h14V10", "inicio"], ["Mi aprendizaje", "/aprendizaje/", "M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Zm0 0a2 2 0 0 0 2 2h13", "aprendizaje"], ["Niveles", "/niveles/", "M4 20V10M10 20V4M16 20v-7M2 20h20", "niveles"], ["Unidades", "/unidades/", "M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v7H4zM13 14h7v7h-7z", "unidades"], ["Mis sesiones", "/sesiones/", "M4 6h16M4 12h16M4 18h10", "sesiones"], ["Calendario", "/calendario/", "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4", "calendario"], ["Tareas", "/mis-tareas/", "M6 3h12v18H6zM9 11h6M9 15h4", "tareas"], ["Progreso", "/progreso/", "M4 20V10M10 20V4M16 20v-7M22 20H2", "progreso"], ["Repaso", "/repaso/", "M4 12a8 8 0 1 1 2.3 5.6M4 22v-5h5", "repaso"], ["Notificaciones", "/notificaciones/", "M6 16v-5a6 6 0 0 1 12 0v5l2 3H4zM10 21a2 2 0 0 0 4 0", "notificaciones"], ["Comunidad", "/comunidad/", "M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z", "conversacion"], ["Asistente", "/asistente/", "M12 3v3M5 8h14v11H5zM9 13h.01M15 13h.01M9 17h6", "asistente"], ["Perfil", "/perfil/", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c1-4 4-6 8-6s7 2 8 6", "perfil"], ["Configuración", "/configuracion/", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z", "configuracion"]];

// D44: mobile bottom nav + drawer behaviour migrated here (was duplicated
// verbatim in app/student.js and assets/swm-pages.js). Parity: same 5 items,
// routes, icons, aria-current, inert/aria-hidden closed drawer, scrim,
// scroll-lock, focus trap, Escape, breakpoint 900px.
export const MOBILE_NAV=[["Inicio","/panel/","inicio","M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"],["Niveles","/niveles/","niveles","M4 20V10M10 20V4M16 20v-7M2 20h20"],["Sesiones","/sesiones/","sesiones","M4 5h16v14H4zM8 3v4M16 3v4M4 10h16"],["Tareas","/mis-tareas/","tareas","M5 4h14v16H5zM9 9l2 2 4-4M9 16h6"]];
export function mobileNavHtml(activeKey){
 return `<nav class="mobile-nav" aria-label="Accesos principales">${MOBILE_NAV.map(n=>{const on=n[2]===activeKey;return `<a href="${n[1]}" class="${on?"on":""}"${on?' aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${n[3]}"/></svg><span>${n[0]}</span></a>`}).join("")}<button type="button" id="mobileMore" aria-expanded="false" aria-controls="sideNav"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg><span>Más</span></button></nav>`;
}
export function initDrawer({shell,side,burger,more,doc=document,win=window}={}){
 if(!shell||!side)return null;
 const mq=win.matchMedia("(max-width:900px)");let scrim=null,lastFocus=null;
 function setMenu(open){
  shell.classList.toggle("open",!!open&&mq.matches);
  const isOpen=shell.classList.contains("open");
  [burger,more].forEach(x=>{if(x)x.setAttribute("aria-expanded",String(isOpen))});
  if(burger)burger.setAttribute("aria-label",isOpen?"Cerrar menú":"Abrir menú");
  if(mq.matches&&!isOpen){side.setAttribute("inert","");side.setAttribute("aria-hidden","true")}
  else{side.removeAttribute("inert");side.removeAttribute("aria-hidden")}
  doc.body.style.overflow=isOpen?"hidden":"";
  if(isOpen&&!scrim){scrim=doc.createElement("button");scrim.type="button";scrim.className="swm-scrim";scrim.setAttribute("aria-label","Cerrar menú");scrim.onclick=()=>{setMenu(false);(lastFocus||burger||more)?.focus()};shell.appendChild(scrim)}
  if(!isOpen&&scrim){scrim.remove();scrim=null}
  return isOpen;
 }
 function toggle(from){lastFocus=from;const willOpen=!shell.classList.contains("open");setMenu(willOpen);if(willOpen){const f=side.querySelector("a,button");if(f)f.focus()}}
 if(burger)burger.onclick=()=>toggle(burger);
 if(more)more.onclick=()=>toggle(more);
 side.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("a"))setMenu(false)});
 doc.addEventListener("keydown",e=>{
  if(!shell.classList.contains("open"))return;
  if(e.key==="Escape"){setMenu(false);(lastFocus||burger||more)?.focus()}
  if(e.key==="Tab"){const f=[...side.querySelectorAll("a[href],button:not([disabled])")].filter(x=>x.offsetParent!==null);if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&doc.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&doc.activeElement===last){e.preventDefault();first.focus()}}
 });
 if(mq.addEventListener)mq.addEventListener("change",()=>setMenu(false));
 setMenu(false);
 return {setMenu,toggle};
}
