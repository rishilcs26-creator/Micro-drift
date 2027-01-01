import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainMeadowPlan} from '../src/openWorldMountainMeadows.js';
import {distanceToRoadEnvelope} from '../src/openWorldRoadSafety.js';
import {sampleContinuousMountainBeltSurface} from '../src/openWorldMountainSurface.js';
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


test('meadow plants carry finite unit terrain normals aligned against the sampled heightfield',()=>{
 const p=createMountainMeadowPlan({...args,seed:27});assert.ok(p.grass.length>0&&p.flowers.length>0);
 for(const plant of [...p.grass,...p.flowers]){const n=Math.hypot(plant.normalX,plant.normalY,plant.normalZ);assert.ok([plant.normalX,plant.normalY,plant.normalZ].every(Number.isFinite));assert.ok(Math.abs(n-1)<1e-9);assert.ok(plant.normalY>0);}
});

test('terrain normals respond to the direction of a planar meadow slope',()=>{
 const slopeTerrain=Array.from({length:(radialSegments+1)*(angularSegments+1)},(_,i)=>{const ri=Math.floor(i/(angularSegments+1)),ai=i%(angularSegments+1),r=innerRadius+(outerRadius-innerRadius)*ri/radialSegments,a=ai/angularSegments*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;return[x,70+.08*x-.035*z,z];}).flat();
 const p=createMountainMeadowPlan({...args,terrain:slopeTerrain,seed:42,minSlope:0,maxSlope:15});assert.ok(p.grass.length>0);
 const mean=p.grass.reduce((sum,v)=>({x:sum.x+v.normalX/p.grass.length,z:sum.z+v.normalZ/p.grass.length}),{x:0,z:0});
 assert.ok(mean.x<-.04,'normal leans uphill against positive X grade');assert.ok(mean.z>.015,'normal leans uphill against negative Z grade');
});


test('meadow normals and slope match the exact rendered terrain triangle',()=>{
 const p=createMountainMeadowPlan({...args,seed:27});
 const plan={positions:terrain,angularSegments,radialSegments,innerRadius,outerRadius};
 for(const plant of [...p.grass,...p.flowers]){const surface=sampleContinuousMountainBeltSurface(plan,plant.x,plant.z);assert.ok(surface);assert.ok(Math.abs(plant.normalX-surface.normalX)<1e-12);assert.ok(Math.abs(plant.normalY-surface.normalY)<1e-12);assert.ok(Math.abs(plant.normalZ-surface.normalZ)<1e-12);}
});

test('meadow slope rejection uses the rendered triangle facet slope',()=>{
 const p=createMountainMeadowPlan({...args,minSlope:0,maxSlope:8,seed:83});
 const plan={positions:terrain,angularSegments,radialSegments,innerRadius,outerRadius};
 for(const plant of [...p.grass,...p.flowers]){const surface=sampleContinuousMountainBeltSurface(plan,plant.x,plant.z);assert.ok(surface.slope>=0&&surface.slope<=8+1e-9);}
});
