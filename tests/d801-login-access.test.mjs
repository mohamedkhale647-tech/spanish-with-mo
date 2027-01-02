import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classifyIdentifier, normalizePhone, safeNext, validOtp } from '../assets/swm-login-validate.js';

const pages = readFileSync(new URL('../assets/swm-pages.js', import.meta.url), 'utf8');
const login = readFileSync(new URL('../login/index.html', import.meta.url), 'utf8');
const acceso = readFileSync(new URL('../es/acceso/index.html', import.meta.url), 'utf8');
const authCss = readFileSync(new URL('../assets/swm-auth.css', import.meta.url), 'utf8');

test('email valido e invalido con error exacto', () => {
  assert.deepEqual(classifyIdentifier(' Alumno@Correo.com '), { ok:true, kind:'email', value:'alumno@correo.com' });
  assert.equal(classifyIdentifier('alumno@correo').ok, false);
  assert.match(classifyIdentifier('alumno@correo').error, /no es válido/);
  assert.equal(classifyIdentifier('').ok, false);
});
test('telefono EG con/sin +20, espacios y 00', () => {
  for (const v of ['0100 123 4567','+20 100 123 4567','00201001234567','1001234567','01001234567'])
    assert.equal(normalizePhone(v), '+201001234567', v);
  assert.equal(classifyIdentifier('0100 123 4567').value, '+201001234567');
});
test('telefono corto/largo/prefijo EG malo rechazado', () => {
  assert.match(classifyIdentifier('0100123').error, /demasiado corto/);
  assert.match(classifyIdentifier('+201001234567890123').error, /demasiado largo|no es válido/);
  assert.equal(classifyIdentifier('+20 200 123 4567').ok, false);
  assert.equal(classifyIdentifier('hola123').ok, false);
});
test('next seguro: profesor si, open-redirect no', () => {
  assert.equal(safeNext('/app/profesor/'), '/app/profesor/');
  for (const v of ['//evil.com','https://evil.com','/\\evil','/login/','/api/x','javascript:alert(1)'])
    assert.equal(safeNext(v), null, v);
});
test('OTP 6 digitos con espacios de pegado', () => {
  assert.equal(validOtp('123 456'), true);
  assert.equal(validOtp('12345'), false);
  assert.match(pages, /smsInput\.value\.replace/);
});
test('sin falsos positivos: enviado solo tras proveedor', () => {
  assert.match(pages, /msg\("Enviando el enlace a tu correo…","info"\);\s*\n\s*await conPlazo\(A\.sendSignInLinkToEmail/);
  assert.match(pages, /msg\("Enviando el código por SMS…","info"\);\s*\n\s*phoneConfirm=await/);
  assert.doesNotMatch(pages, /msg\("Te enviamos un código nuevo/);
  assert.match(pages, /startResendCooldown/);
  assert.match(pages, /operation-not-allowed/);
});
test('next conservado en enlace de correo y destino por rol', () => {
  assert.match(pages, /"\/login\/"\+\(n\?"\?next="\+encodeURIComponent\(n\)/);
});
test('franja 56px, cabecera una fila, pie sin idioma', () => {
  assert.match(authCss, /#0F2744 56px/);
  assert.match(authCss, /\.auth-topbar\{height:56px;flex-wrap:nowrap\}/);
  assert.match(login, /auth-footer[\s\S]*©[\s\S]*Contacto[\s\S]*Privacidad/);
  assert.doesNotMatch(login.match(/<footer class="auth-footer">[\s\S]*?<\/footer>/)[0], /swm-lang|<select/);
  assert.match(login, /Sin prefijo usamos \+20/);
  assert.match(acceso, /swm-acceso/);
});
