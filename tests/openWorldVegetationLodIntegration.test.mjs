import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('open-world vegetation batches consume the active destination LOD profile',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/getOpenWorldVegetationLodProfile\(activeMapId,\{pc:pcGraphicsDevice\}\)/);
 assert.match(main,/farDensityRatio\?\?=lodProfile\.farDensityRatio/);
 assert.match(main,/minFarInstances\?\?=lodProfile\.minFarInstances/);
 assert.match(main,/enterDistance\*\.42\*lodProfile\.detailDistanceScale/);
 assert.match(main,/openWorldInstanceLod\.js\?v=far-field-instance-density-lod-1/);
});
