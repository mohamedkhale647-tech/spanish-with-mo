import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const home = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const metodo = readFileSync(new URL("../es/metodo/index.html", import.meta.url), "utf8");
const niveles = readFileSync(new URL("../es/niveles/index.html", import.meta.url), "utf8");
const contract = readFileSync(new URL("../assets/swm-contract.css", import.meta.url), "utf8");

test("homepage matches approved screenshot structure", () => {
  assert.match(home, /<body class="swm-home">/);
  assert.match(home, /Cohorte en vivo · Zoom \(B1\.1\)/);
  assert.match(home, /Fecha y enlace de Zoom en tu panel/);
  assert.doesNotMatch(home, /Próxima sesión: Miércoles/);
  for (const label of ["Empezar ahora", "Hacer el test de nivel", "Ver cómo funciona",
    "El método", "Qué recibes", "Cómo funciona", "Entrar", "Empezar"]) {
    assert.ok(home.includes(label), label);
  }
  // Expresión/Vídeo fundamentals preserved in footer
  assert.match(home, /swm-foot-extra[\s\S]*\/expresiones\/[\s\S]*\/es\/videos\//);
  // B2 stays unadvertised; nine sublevels A1.1-B1.3
  assert.match(niveles, /Nueve subniveles, de A1\.1 a B1\.3/);
  assert.doesNotMatch(home, /B2\.1|Avanzado/);
  // duplicated 7-step card grid removed; sample kept once
  assert.equal((metodo.match(/class="sample"/g) || []).length, 1);
  assert.doesNotMatch(metodo, /id="metodo"[\s\S]{0,400}class="grid"/);
});

test("homepage responsive rules live in shared contract tokens", () => {
  assert.match(contract, /body\.swm-home header \.wrap\.nav\{padding:10px 24px!important;width:100%!important/);
  assert.match(contract, /max-width:1280px/);
  assert.match(contract, /min-width:761px\) and \(max-width:1024px/);
  assert.match(contract, /#0F2744|var\(--swm-navy\)/);
});
