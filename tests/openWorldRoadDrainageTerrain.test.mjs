import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoadDrainagePlan} from '../src/openWorldRoadDrainage.js';
const roads=[{x:100,z:200,yaw:0,length:120,width:12},{x:-300,z:80,yaw:Math.PI/2,length:90,width:10}];

test('terrain sampler sets a shared elevation for culvert pipe and headwalls',()=>{
 const plan=createRoadDrainagePlan(roads,{maxCulverts:2,seed:2,terrainHeightAt:(x,z)=>x*.01+z*.02});
 assert.equal(plan.count,2);
 for(const culvert of plan.culverts)assert.ok(Math.abs(culvert.elevation-(culvert.x*.01+culvert.z*.02))<1e-10);
});

test('missing sampler preserves the legacy zero elevation datum',()=>{
 const plan=createRoadDrainagePlan(roads,{maxCulverts:2});
 assert.ok(plan.culverts.every(c=>c.elevation===0));
});

test('non-finite terrain samples safely fall back to the legacy datum',()=>{
 const plan=createRoadDrainagePlan(roads,{maxCulverts:2,terrainHeightAt:()=>NaN});
 assert.ok(plan.culverts.every(c=>c.elevation===0));
});

test('culvert candidate ordering and side placement remain deterministic',()=>{
 const a=createRoadDrainagePlan(roads,{maxCulverts:2,seed:7,terrainHeightAt:()=>4});
 const b=createRoadDrainagePlan(roads,{maxCulverts:2,seed:7,terrainHeightAt:()=>4});
 assert.deepEqual(a,b);
});

test('invalid terrain sampler and drainage dimensions are rejected',()=>{
 assert.throws(()=>createRoadDrainagePlan(roads,{terrainHeightAt:4}),RangeError);
 assert.throws(()=>createRoadDrainagePlan(roads,{pipeRadius:0}),RangeError);
});

import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
test('open-world drainage runtime passes the authoritative terrain sampler and uses one elevation for pipe and headwalls',()=>{
 assert.match(main,/terrainHeightAt:openWorldTerrainHeightSampler/);
 assert.match(main,/pipeTransform\.position\.set\(culvert\.x,culvert\.elevation-\.04,culvert\.z\)/);
 assert.match(main,/culvert\.elevation\+\.35,z,0,culvert\.yaw,0/);
});
