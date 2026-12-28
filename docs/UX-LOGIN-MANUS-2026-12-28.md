# Login referencia Manus — 2026-12-28

Referencia de Mohamed: pantalla Manus (Continue with Google +
Last used, campo de correo y Continue) y selector de cuentas de
Google. Aplicado dentro de la identidad Spanish with Mo, sin copiar
su marca ni sus colores.

## Orden en /login/
1. «Continuar con Google» (icono G, 52px) con badge «Último uso»
   solo si `swm_last_login` local dice método google. Sin registro
   real, sin badge: nada fake.
2. Divisor «o».
3. «Correo o teléfono» + «Continuar». Última cuenta correo/teléfono
   prellenada con chip «Cambiar cuenta» que limpia el recuerdo.
4. Alumno: enlace a correo o código SMS, sin contraseña y sin
   registro propio. Staff: contraseña con ojo solo si el correo es
   staff conocido.
5. Google `prompt:"select_account"` siempre: lista de correos del
   dispositivo y cambio de cuenta; móvil redirect, escritorio popup.

Medidas: tarjeta 440px (358px a 390px), campos/botones 52px,
texto 16px, foco 3px dorado, táctil >=44px, noche negra,
copiar/pegar siempre. Caché `v=20261228-manus-login`.
