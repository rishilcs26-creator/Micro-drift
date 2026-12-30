import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
test('ground fragment values are declared in color_fragment before roughness consumes them',()=>{
 const color=source.indexOf("replace('#include <color_fragment>'");
 const rough=source.indexOf("replace('#include <roughnessmap_fragment>'");
 assert.ok(color>=0&&rough>=0);
 const colorBlock=source.slice(color,rough);
 for(const name of ['groundDetailFade','groundMacro','groundMeso','groundMicro','puddleMask','groundFine','groundMineral'])assert.ok(colorBlock.includes('float '+name)||colorBlock.includes(name+'='));
 const roughBlock=source.slice(rough,source.indexOf("customProgramCacheKey",rough));
 assert.ok(roughBlock.includes('groundMeso')&&roughBlock.includes('groundFine')&&roughBlock.includes('puddleMask'));
});
