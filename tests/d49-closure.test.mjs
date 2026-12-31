import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(p, 'utf8');

test('D49 closure S06 bank shows all 24 existing words with example, no fabricated 48', () => {
  const s = read('es/clase/b11-s06-quiero-que/index.html');
  const tarjetas = s.match(/var TARJETAS = \[([\s\S]*?)\n  \];/)[1];
  assert.equal((tarjetas.match(/^\s*\["/gm) || []).length, 24);
  assert.match(s, /banco-resto/);
  assert.match(s, /Ver las otras/);
  assert.match(s, /el\("p","ejemplo"/);
  assert.doesNotMatch(s, /48 en total/);
});

test('D49 closure reading highlights connected S04 S05 S07 S08', () => {
  const s04 = read('es/clase/b11-s04-harias-tu/index.html');
  assert.match(s04, /class="hl-vocab"/); assert.match(s04, /class="hl-que"/);
  const s05 = read('es/clase/b11-s05-oportunidad/index.html');
  assert.equal((s05.match(/<mark class="hl-vocab">/g) || []).length, 4);
  assert.doesNotMatch(s05, /<mark>/);
  for (const f of ['es/clase/b11-s07-te-recomiendo-que/index.html', 'es/clase/b11-s08-evaluacion/index.html']) {
    const s = read(f);
    assert.match(s, /id="bloqueLectura"/, f);
    assert.match(s, /class="hl[ "]/, f);
    assert.match(s, /libro-leyenda/, f);
  }
  const ds = read('assets/swm-design-system.css');
  assert.match(ds, /\.hl-vocab,\.hl-que,mark\.hl/);
});

test('D49 closure extraction controls in both workers, mobile ls-top wraps', () => {
  for (const f of ['src/worker.js', 'preview/worker.js']) {
    const s = read(f);
    assert.match(s, /function lessonTools/, f);
    for (const label of ['Presentar', 'Panel', 'بالعربي', 'Libro de estudio', 'Descargar libro PDF'])
      assert.ok(s.includes(label), f + ' ' + label);
    assert.match(s, /lessonTools\(sn,slug,name,sec\)/, f);
    assert.match(s, /swm-lesson-tools\.js\?v=20261230-d60/, f);
    assert.match(s, /@media\(max-width:640px\)\{\.ls-top\{flex-wrap:wrap\}/, f);
    assert.match(s, /libro\/libro\.pdf/, f); // Pass 4 book PDF
  }
});

test('D49 closure S08 images default-deny text cards preserve captions', () => {
  const s = read('es/clase/b11-s08-evaluacion/index.html');
  assert.equal((s.match(/tarjeta-texto/g) || []).length >= 84, true);
  assert.equal((s.match(/<img\b/g) || []).length, 0);
  assert.doesNotMatch(s, /Foto: [^<]*· Pexels/);
  assert.match(s, /antes \/ ahora/);
  assert.match(s, /el consejo/);
});
