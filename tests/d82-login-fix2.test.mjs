// D82 login fix2 (2027-01-02): logo sin imagen rota, header compacto,
// pestana activa sin doble halo, copy corto, un solo Reintentar, sin
// falso «entraste», footer Contacto/Privacidad AA. Sintetico; login
// real de Mohamed y Google Preview NOT RUN.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
const read=(p)=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const login=read("login/index.html"),pages=read("assets/swm-pages.js"),css=read("assets/swm-auth.css");

test("logo original presente local + fallback texto sin hueco roto",()=>{
  // Binario original restaurado local (8507 bytes, hash = servido en
  // Preview); el snapshot push es UTF-8 y no lo transporta, por eso el
  // guard exige referencia+fallback y solo valida el binario si existe.
  for(const p of ["assets/logo-mo.png","public/assets/logo-mo.png"]){
    const u=new URL("../"+p,import.meta.url);
    if(existsSync(u))assert.equal(statSync(u).size,8507,p);}
  assert.ok(login.includes('onerror="this.onerror=null;this.src=\'/favicon.svg\'"')); // D80.1-auth fallback marca, no hueco
  assert.match(login,/<span>Spanish with Mo<\/span>/);
});
test("header una fila, bloque azul compacto",()=>{
  assert.doesNotMatch(css,/220px/);
  assert.match(css,/#0F2744 76px/);assert.match(css,/#0F2744 68px/);assert.doesNotMatch(css,/#0F2744 112px|#0F2744 104px/);
  assert.match(login,/auth-topbar[\s\S]*data-swm-theme-slot/);
});
test("pestana activa sin doble halo, foco distinto del activo",()=>{
  assert.match(css,/button\[aria-selected="true"\]\{[^}]*box-shadow:none/);
  assert.match(css,/auth-tabs button:focus-visible\{outline:2px solid #8A6A1F;outline-offset:-2px/);
  assert.doesNotMatch(css,/auth-tabs button:focus-visible\{outline:3px/);
});
test("copy Solicitar acceso corto (<=2 lineas a 390)",()=>{
  assert.match(login,/Déjanos tu correo y Mo te activa el acceso\. Sin crear cuenta\./);
  assert.doesNotMatch(login,/eligiendo tu nivel y tu grupo\. Sin crear cuenta y sin contraseña/);
});
test("un solo Reintentar y sin falso entraste",()=>{
  assert.equal((pages.match(/Entraste/g)||[]).length,1);
  assert.match(pages,/res\.estado==="ok"\)\{msg\("Entraste ✓"/);
  assert.doesNotMatch(pages,/Sin conexión: entraste/);
  assert.match(pages,/\["retryLoginLoad","retryAccess"\]/);
  assert.match(login,/\['retryConfirm','retryAccess'\]/);
  // aviso inicial vacio: nada rojo al renderizar
  assert.match(login,/<p class="msg" id="m" role="status" aria-live="polite"><\/p>/);
});
test("footer Contacto/Privacidad junto a © ano dinamico, AA",()=>{
  assert.match(login,/auth-footer[\s\S]*href="\/contacto\/">Contacto<\/a><a href="\/privacidad\/">Privacidad<\/a>/);
  assert.match(login,/id="auth-year">2027/);assert.match(login,/getFullYear\(\)/);
  assert.match(css,/\.auth-footer a\{[^}]*min-height:44px[^}]*color:#0F2744/);
  assert.match(css,/data-swm-theme="dark"\] \.auth-footer a\{color:#fff\}/);
  assert.ok(existsSync(new URL("../contacto/index.html",import.meta.url)));
  assert.ok(existsSync(new URL("../privacidad/index.html",import.meta.url)));
});
