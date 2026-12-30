import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const start=source.indexOf('const groundMaterial=');
const color=source.indexOf("replace('#include <color_fragment>'",start);
const rough=source.indexOf("replace('#include <roughnessmap_fragment>'",start);
test('ground shader declares per-fragment values in color_fragment before roughness uses them',()=>{
 assert.equal((source.match(/const groundDetail=createOpenWorldGroundDetailConfig\(\)/g)||[]).length,1);
 assert.ok(start>=0&&color>start&&rough>start);
 const colorBlock=source.slice(color,source.indexOf("');",color));
 const roughBlock=source.slice(rough,source.indexOf("');",rough));
 for(const name of ['groundDetailFade','groundMacro','groundMeso','groundMicro','puddleMask','groundFine','groundMineral'])assert.ok(colorBlock.includes('float '+name)||colorBlock.includes(name+'='));
 assert.ok(roughBlock.includes('groundMeso')&&roughBlock.includes('groundFine')&&roughBlock.includes('puddleMask'));
});
