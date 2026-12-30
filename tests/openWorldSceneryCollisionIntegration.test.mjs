import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('open-world scenery collision is connected to vehicle physics',()=>{
 assert.match(main,/createOpenWorldSceneryColliders\(\{trees:landscape\.trees\}\)/);
 assert.match(main,/buildings:architecturePlan\.buildings/);
 assert.match(main,/rocks:geologyPlan\.rocks/);
 assert.match(main,/geologyColliders\.circles/);
 assert.match(main,/colliders:activeGameMode==='openWorld'\?OPEN_WORLD_SCENERY_COLLIDERS:TRACK_COLLIDERS/);
 assert.match(main,/OPEN_WORLD_SCENERY_COLLIDERS=\{segments:\[\],circles:\[\]\};/);
 assert.match(html,/build-476-open-world-scenery-collision-1/);
});
