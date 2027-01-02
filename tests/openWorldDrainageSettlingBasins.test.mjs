import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRoadDrainageSettlingBasinPlan} from '../src/openWorldDrainageSettlingBasins.js';

const channels=[
 {startX:10,startZ:20,directionX:1,directionZ:0,length:24},
 {startX:-8,startZ:4,directionX:0,directionZ:-1,length:24}
];

test('places a bounded terrain-sampled settling basin beyond each scour ribbon',()=>{
 const plan=createRoadDrainageSettlingBasinPlan(channels,{terrainHeightAt:(x,z)=>x*.02+z*.01});
 assert.equal(plan.count,2);assert.equal(plan.basins.length,2);
 assert.ok(plan.basins[0].x>channels[0].startX+24);
 assert.ok(plan.basins[1].z<channels[1].startZ-24);
 assert.ok(plan.basins.every(b=>b.length===8.5&&b.width===6.2&&Number.isFinite(b.y)));
});

test('basin heading follows channel direction and placement is deterministic',()=>{
 const a=createRoadDrainageSettlingBasinPlan(channels,{seed:7});
 assert.deepEqual(a,createRoadDrainageSettlingBasinPlan(channels,{seed:7}));
 assert.ok(Math.abs(a.basins[0].yaw)<1e-9);
 assert.ok(Math.abs(a.basins[1].yaw-Math.PI/2)<1e-9);
});

test('skips malformed channels, handles invalid terrain samples and enforces caps',()=>{
 const plan=createRoadDrainageSettlingBasinPlan([...channels,null,{startX:NaN}],{maxBasins:1,terrainHeightAt:()=>NaN});
 assert.equal(plan.count,1);assert.equal(plan.truncatedCount,2);assert.equal(plan.capTruncatedCount,1);assert.equal(plan.basins[0].y,0);
 assert.equal(createRoadDrainageSettlingBasinPlan(channels,{maxBasins:0}).count,0);
});

test('rejects invalid planner settings',()=>{
 assert.throws(()=>createRoadDrainageSettlingBasinPlan(channels,{width:0}),RangeError);
 assert.throws(()=>createRoadDrainageSettlingBasinPlan(channels,{maxBasins:65}),RangeError);
 assert.throws(()=>createRoadDrainageSettlingBasinPlan(channels,{terrainHeightAt:3}),RangeError);
});

test('renderer integrates one bounded instanced batch at the scour ribbon endpoint',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createRoadDrainageSettlingBasinPlan\(scour\.channels/);
 assert.match(main,/new THREE\.SphereGeometry\(1,12,6\)/);
 assert.match(main,/new THREE\.InstancedMesh\(basinGeometry,basinMaterial,settling\.basins\.length\)/);
 assert.match(main,/culvert-downstream-gravel-settling-basins/);
 assert.match(main,/basinBatch\.instanceMatrix\.needsUpdate=true/);
});
