import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
test('mountain belt, ecology, meadow and stream consumers share one terrain grid',()=>{
 assert.match(source,/const mountainAngularSegments=384,mountainRadialSegments=40;/);
 for(const planner of ['createContinuousMountainBeltPlan','createMountainEcologyPlan','createMountainMeadowPlan','createMountainStreamPlan']){
  const line=source.split('\n').find(value=>value.includes(planner+'('));
  assert.ok(line,planner+' call exists');
  assert.match(line,/angularSegments:mountainAngularSegments,radialSegments:mountainRadialSegments/);
 }
});
