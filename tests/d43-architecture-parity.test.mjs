import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STUDENT_NAV } from "../assets/swm-student-nav.js";
test("canonical student nav parity 14",()=>{
 assert.equal(STUDENT_NAV.length,14);
 assert.deepEqual(STUDENT_NAV.map(x=>x[1]),["/panel/","/aprendizaje/","/niveles/","/unidades/","/sesiones/","/calendario/","/mis-tareas/","/progreso/","/repaso/","/notificaciones/","/comunidad/","/asistente/","/perfil/","/configuracion/"]);
 for(const f of ["app/student.js","assets/swm-pages.js"]){const s=readFileSync(f,"utf8");assert.match(s,/swm-student-nav\.js/);assert.doesNotMatch(s,/const NAV=\[\["Inicio"/)}
});
test("session workflow guards",()=>{
 const w=readFileSync("src/worker.js","utf8");
 assert.match(w,/esa sesión no está asignada a tu cuenta assistant/);
 assert.equal((w.match(/zoom\\\.us/g)||[]).length>=3,true);
 const c=readFileSync("app/calendario/index.html","utf8");
 assert.match(c,/live:\["live","done","postponed","cancelled"\]/);
 assert.doesNotMatch(c,/Pasa lista en Herramientas/);
});
