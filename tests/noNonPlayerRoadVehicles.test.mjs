import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('playable runtime creates no non-player road vehicles',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.doesNotMatch(main,/openWorldTraffic(?:Lighting|Collision)?\.js|ambientTraffic|trafficPlan|sampleOpenWorldTraffic|createOpenWorldTraffic|OPEN_WORLD_TRAFFIC_COLLIDERS/);
 assert.doesNotMatch(main,/new THREE\.InstancedMesh\([^\n]*(?:traffic|npc|test.?car)/i);
});
