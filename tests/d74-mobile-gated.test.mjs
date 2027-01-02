import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const niveles=readFileSync(new URL('../es/niveles/index.html',import.meta.url),'utf8');
const metodo=readFileSync(new URL('../es/metodo/index.html',import.meta.url),'utf8');
test('D74 mobile gated selector and listening dialog, no fake audio',()=>{
 assert.match(niveles,/swm-gated-selector/);assert.match(niveles,/swm-session-select/);
 assert.match(metodo,/swm-listening-dialog/);assert.match(metodo,/No publicamos una muestra sin una fuente aprobada/);
 assert.doesNotMatch(metodo,/id="swm-listening-dialog"[^>]*>[\s\S]*?<audio/);
});
