import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainMeadowPlan} from '../src/openWorldMountainMeadows.js';
import {distanceToRoadEnvelope} from '../src/openWorldRoadSafety.js';
const angularSegments=48,radialSegments=8,innerRadius=1000,outerRadius=2600;
const terrain=Array.from({length:(radialSegments+1)*(angularSegments+1)},(_,i)=>{const ri=Math.floor(i/(angularSegments+1)),ai=i%(angularSegments+1),r=innerRadius+(outerRadius-innerRadius)*ri/radialSegments,a=ai/angularSegments*Math.PI*2;return[Math.cos(a)*r,76+Math.sin(a*3)*28,Math.sin(a)*r];}).flat();
const args={terrain,angularSegments,radialSegments,innerRadius,outerRadius,grassCount:55,flowerCount:24};
test('creates bounded meadow groundcover with finite terrain positions',()=>{const p=createMountainMeadowPlan(args);assert.ok(p.grassCount<=55&&p.flowerCount<=24);for(const v of [...p.grass,...p.flowers])assert.ok([v.x,v.y,v.z,v.scale,v.rotation].every(Number.isFinite)&&v.scale>0);});
test('placement is deterministic for a fixed seed',()=>assert.deepEqual(createMountainMeadowPlan({...args,seed:7}),createMountainMeadowPlan({...args,seed:7})));
test('seed changes meadow distribution',()=>assert.notDeepEqual(createMountainMeadowPlan({...args,seed:4}).grass,createMountainMeadowPlan({...args,seed:5}).grass));
test('rejects malformed grids and excessive counts',()=>{assert.throws(()=>createMountainMeadowPlan({terrain:[]}),RangeError);assert.throws(()=>createMountainMeadowPlan({...args,flowerCount:999}),RangeError);});
test('keeps plants outside exposed peak rock clearance',()=>{const peaks=[{x:1700,z:0,width:180,height:250}];const p=createMountainMeadowPlan({...args,peaks,seed:18});for(const v of [...p.grass,...p.flowers])assert.ok(Math.hypot(v.x-1700,v.z)>=180*.72+78);});

test('meadow grass and flowers stay outside mapped road envelopes',()=>{
 const road={x:0,z:1800,length:900,width:10,yaw:Math.PI/2};
 const p=createMountainMeadowPlan({...args,roads:[road],roadClearance:6,seed:31});
 for(const item of [...p.grass,...p.flowers])assert.ok(distanceToRoadEnvelope(item.x,item.z,road)>=6);
});
test('rejects malformed meadow road descriptors',()=>assert.throws(()=>createMountainMeadowPlan({...args,roads:[{x:0,z:0}]}),RangeError));
