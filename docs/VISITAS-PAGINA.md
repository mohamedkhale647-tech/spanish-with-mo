# visitas_pagina — rastreo anónimo

Colección Firestore `visitas_pagina`, equivalente a la tabla pedida:
`visitante_id` (ID anónimo en localStorage), `pagina`, `origen`
(utm_source o referrer: instagram/google/facebook/youtube/tiktok/directo),
`es_registro` (1 al entrar al panel tras login/registro, una vez por visitante),
`es_prueba` (1 con `?prueba=1`, localhost o marca interna), `creado_en`.
Sin nombre, sin correo, sin IP guardada por nosotros. Un envío por página y sesión.

## Regla Firestore necesaria (Firebase Console → Firestore → Reglas)
Añadir dentro de `match /databases/{database}/documents`:

```
match /visitas_pagina/{doc} {
  allow create: if request.resource.data.keys().hasOnly(
    ['visitante_id','pagina','origen','es_registro','es_prueba','creado_en']);
  allow read, delete: if esProfesor(); // la función de docs/SEGURIDAD-FIRESTORE.md
  allow update: if false;
}
```

Sin esta regla, Firestore rechaza las visitas y el KPI seguirá en 0.
El KPI «Visitantes de la página» cuenta visitantes únicos (es_prueba=0, 7 días)
y «Tasa de conversión» = registros / visitantes.

## Quién entró (sin IP)
El panel BI muestra las últimas 30 visitas: visitante (ID corto), página,
origen, fecha de El Cairo y si se registró. El visitante es anónimo hasta
que entra con su cuenta: al iniciar sesión se guarda su `visitante_id` en
`login_logs`, y solo entonces la visita se enlaza con su nombre/correo en
el panel. Sin registro no se puede saber quién es (sin IP ni huella).
