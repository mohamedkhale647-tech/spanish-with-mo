import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const theme=read('assets/swm-theme.js');
const home=read('index.html');
const sync=read('tools/sync-preview-public.mjs');
const themeCss=read('assets/swm-theme.css');

test('D52 public footer gate covers niveles, unidades and privacidad only as public routes',()=>{
  const line=theme.split('\n').find(x=>x.startsWith('var pub=('));
  assert.ok(line,'footer pub gate exists');
  const isPublic=p=>eval(line.replace('var pub=','').replace(/;$/,''));
  for(const p of ['/','/sesiones/','/niveles/','/unidades/','/preguntas/','/contacto/','/privacidad/','/es/videos/'])
    assert.equal(isPublic(p),true,p);
  for(const p of ['/es/clase/b11-s06-quiero-que/','/app/profesor/','/panel/','/login/'])
    assert.equal(isPublic(p),false,p);
});

test('D52 every internal footer destination is synced to Preview',()=>{
  assert.match(sync,/"privacidad"/);
  const footer=theme.slice(theme.indexOf('swm-footer-d42'),theme.indexOf('swm-whatsapp-business'));
  const hrefs=[...footer.matchAll(/href="(\/[^"#]*)"/g)].map(m=>m[1]);
  assert.ok(hrefs.includes('/privacidad/'));
  for(const href of new Set(hrefs)){
    const rel=href.replace(/^\//,'');
    const file=rel.endsWith('/')?rel+'index.html':rel;
    assert.ok(existsSync(new URL('../'+file,import.meta.url)),'root '+href);
    assert.ok(existsSync(new URL('../public/'+file,import.meta.url)),'preview '+href);
  }
});

test('D52 public offer stays owner-approved: hasta B1, B1.1 8, WhatsApp, no invented claims',()=>{
  assert.match(theme,/route:'Ruta hasta B1'/);
  assert.match(theme,/published:\{code:'B1\.1',sessions:8/);
  assert.match(read('es/preguntas/index.html'),/Pregúntanos por WhatsApp/); // D80 route
  const publicCopy=[home,read('es/preguntas/index.html'),read('es/reserva/index.html'),read('es/niveles/index.html'),theme.slice(0,theme.indexOf('swm-whatsapp-business')),
    read('niveles/index.html'),read('unidades/index.html'),read('privacidad/index.html'),
    read('assets/swm-ia.js')].join('\n');
  assert.doesNotMatch(publicCopy,/\b\d[\d.,]*\s*(EGP\b|LE\b|جنيه)/i);
  assert.doesNotMatch(publicCopy,/(EGP|جنيه)\s*\d/i);
  assert.doesNotMatch(publicCopy,/[٠-٩]+\s*جنيه/);
  assert.doesNotMatch(publicCopy,/96\s+sesiones/i);
  assert.doesNotMatch(publicCopy,/(máximo|maximo)(\s+de)?\s+6\s+(alumnos|estudiantes)|grupos?\s+de\s+6\b|6\s+(alumnos|estudiantes)\s+(máximo|maximo)/i);
  assert.doesNotMatch(publicCopy,/B2\.[123]/);
});

test('D52 fixed IA mobile bar cannot cover footer bottom',()=>{
  assert.match(themeCss,/body\[data-ia-page\] \.swm-footer-pro/);
  assert.match(themeCss,/padding-bottom:calc\(85px \+ env\(safe-area-inset-bottom\)\)/);
});
