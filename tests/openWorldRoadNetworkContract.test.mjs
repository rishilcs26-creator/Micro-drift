import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
const callLine=name=>source.split('\n').find(line=>line.includes(name+'('))||'';
test('mountain terrain, ecology, meadow, streams and collision share the active map road network',()=>{
 for(const planner of ['createContinuousMountainBeltPlan','createMountainEcologyPlan','createMountainMeadowPlan','createMountainStreamPlan']){
  const line=callLine(planner);
  assert.ok(line,planner+' must be called');
  assert.match(line,/roads:trackData\.roads/,planner+' must receive active roads');
 }
 const collision=source.split('\n').find(line=>line.includes('createOpenWorldObstacleColliders('))||'';
 assert.match(collision,/roads:trackData\.roads/,'physical mountain and obstacle collision must receive the same road descriptors');
});
test('mountain road clearance values remain explicit and non-zero',()=>{
 assert.match(callLine('createContinuousMountainBeltPlan'),/roadFlatClearance:48,roadBlendWidth:100/);
 assert.match(callLine('createMountainEcologyPlan'),/roadClearance:16/);
 assert.match(callLine('createMountainMeadowPlan'),/roadClearance:6/);
 assert.match(callLine('createMountainStreamPlan'),/roadClearance:12/);
 assert.match(source,/mountainGateClearance:64/);
});
