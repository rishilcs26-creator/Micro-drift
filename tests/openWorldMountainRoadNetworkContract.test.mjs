import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
const callLine=name=>source.split('\n').find(line=>line.includes(name+'('))||'';
test('mountain terrain, ecology, meadows and streams share the active road network and one spatial index',()=>{
 for(const planner of ['createContinuousMountainBeltPlan','createMountainEcologyPlan','createMountainMeadowPlan','createMountainStreamPlan']){
  const line=callLine(planner);
  assert.ok(line,planner+' must be called');
  assert.match(line,/roads:trackData\.roads/,planner+' must receive active roads');
 }
 assert.match(source,/const mountainRoadIndex=createRoadEnvelopeIndex\(trackData\.roads,\{cellSize:128,margin:64\}\)/);
 for(const planner of ['createMountainEcologyPlan','createMountainMeadowPlan','createMountainStreamPlan']){
  assert.match(callLine(planner),/roadIndex:mountainRoadIndex/,planner+' must reuse the shared road index');
 }
});
test('road clearance remains explicit for each mountain consumer',()=>{
 assert.match(callLine('createMountainEcologyPlan'),/roadClearance:16/);
 assert.match(callLine('createMountainMeadowPlan'),/roadClearance:6/);
 assert.match(callLine('createMountainStreamPlan'),/roadClearance:12/);
});
