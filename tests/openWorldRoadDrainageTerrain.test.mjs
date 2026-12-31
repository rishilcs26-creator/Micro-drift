import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRoadDrainagePlan} from '../src/openWorldRoadDrainage.js';
const roads=[{x:100,z:200,yaw:0,length:120,width:12},{x:-300,z:80,yaw:Math.PI/2,length:90,width:10}];

test('terrain sampler buries culvert crowns just below the shared road datum',()=>{
 const plan=createRoadDrainagePlan(roads,{maxCulverts:2,seed:2,terrainHeightAt:(x,z)=>x*.01+z*.02});
 assert.equal(plan.count,2);
 for(const culvert of plan.culverts){
  assert.ok(Math.abs(culvert.groundElevation-(culvert.x*.01+culvert.z*.02))<1e-10);
  assert.ok(Math.abs(culvert.elevation-(culvert.groundElevation-culvert.pipeRadius*1.1))<1e-10);
  assert.ok(culvert.elevation+culvert.pipeRadius<culvert.groundElevation,'pipe crown remains below terrain datum');
 }
});

test('missing or non-finite terrain samples use the bounded road datum fallback',()=>{
 const missing=createRoadDrainagePlan(roads,{maxCulverts:2});
 const invalid=createRoadDrainagePlan(roads,{maxCulverts:2,terrainHeightAt:()=>NaN});
 assert.ok(missing.culverts.every(c=>c.groundElevation===0&&c.elevation<0));
 assert.deepEqual(invalid,missing);
});

test('culvert candidate ordering and side selection remain deterministic',()=>{
 const a=createRoadDrainagePlan(roads,{maxCulverts:2,seed:7,terrainHeightAt:()=>4});
 const b=createRoadDrainagePlan(roads,{maxCulverts:2,seed:7,terrainHeightAt:()=>4});
 assert.deepEqual(a,b);
});

test('invalid sampler and drainage dimensions are rejected',()=>{
 assert.throws(()=>createRoadDrainagePlan(roads,{terrainHeightAt:4}),RangeError);
 assert.throws(()=>createRoadDrainagePlan(roads,{pipeRadius:0}),RangeError);
});

const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
test('runtime scales a cross-road pipe to its plan span and aligns both headwalls',()=>{
 assert.match(main,/terrainHeightAt:getOpenWorldRuntimeState\(\)\.terrainHeightSampler/);
 assert.match(main,/new THREE\.CylinderGeometry\(\.82,\.82,1,10,1,true\)/);
 assert.match(main,/pipeTransform\.scale\.set\(culvert\.pipeLength,culvert\.pipeRadius\/\.82,culvert\.pipeRadius\/\.82\)/);
 assert.match(main,/pipeTransform\.position\.set\(culvert\.x,culvert\.elevation,culvert\.z\)/);
 assert.match(main,/culvert\.elevation\+\.35,z,0,culvert\.yaw,0/);
});
