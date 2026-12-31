import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('D74 mobile gated selector and listening dialog, no fake audio',()=>{
 assert.match(html,/swm-gated-selector/);assert.match(html,/swm-session-select/);
 assert.match(html,/swm-listening-dialog/);assert.match(html,/No publicamos una muestra sin una fuente aprobada/);
 assert.doesNotMatch(html,/id="swm-listening-dialog"[^>]*>[\s\S]*?<audio/);
});
