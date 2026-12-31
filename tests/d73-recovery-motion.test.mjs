import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../assets/swm-design-system.css',import.meta.url),'utf8');
test('D73 native motion keeps identity and reduced-motion guard',()=>{
  assert.match(css,/D73 recovery: native motion\/theme layer/);
  assert.match(css,/#0F2744\/#FAF8F3\/#C99A2E/);
  assert.match(css,/--swm-ease-out:cubic-bezier\(\.22,1,\.36,1\)/);
  assert.match(css,/font-variant-numeric:tabular-nums lining-nums/);
  assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{[^}]*dialog\[open\]\{animation:none!important\}/s);
  assert.doesNotMatch(css,/liquid-glass|backdrop-filter:\s*blur\(2[0-9]px\)/i);
});
