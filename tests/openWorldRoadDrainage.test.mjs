import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoadDrainagePlan } from '../src/openWorldRoadDrainage.js';
const roads=Array.from({length:6},(_,i)=>({x:i*160,z:0,yaw:i*.2,length:120-i*4,width:9.2}));

test('places a bounded set of cross-road culverts with full carriageway spans',()=>{
 const plan=createRoadDrainagePlan(roads,{maxCulverts:4,seed:1});
 assert.equal(plan.count,4);
 assert.equal(plan.culverts.length,4);
 assert.ok(plan.culverts.every(c=>c.pipeRadius===.82&&c.pipeLength>=9.2+14));
 assert.ok(plan.culverts.every(c=>c.wallWidth>=2.4&&c.wallWidth<3));
});

test('culvert axis is centred on roads and crosses both edges into the banks at every heading',()=>{
 for(const yaw of [0,Math.PI/2,.73,-1.1]){
  const road={x:73,z:-41,yaw,length:180,width:12};
  const c=createRoadDrainagePlan([road],{maxCulverts:1,bankInnerOffset:7,bankOuterOffset:27}).culverts[0];
  assert.equal(c.x,road.x);assert.equal(c.z,road.z);
  const half=c.pipeLength*.5;
  assert.ok(half>=road.width*.5+7);
  const outletA={x:c.x+Math.cos(c.yaw)*half,z:c.z-Math.sin(c.yaw)*half};
  const outletB={x:c.x-Math.cos(c.yaw)*half,z:c.z+Math.sin(c.yaw)*half};
  const lateral=p=>(p.x-road.x)*Math.cos(road.yaw)-(p.z-road.z)*Math.sin(road.yaw);
  assert.ok(lateral(outletA)>road.width*.5,'first outlet clears the road edge at yaw '+yaw);
  assert.ok(lateral(outletB)<-road.width*.5,'second outlet clears the opposite road edge at yaw '+yaw);
 }
});
test('uses deterministic side selection for a given seed',()=>{
 assert.deepEqual(createRoadDrainagePlan(roads,{seed:3}),createRoadDrainagePlan(roads,{seed:3}));
 assert.notDeepEqual(createRoadDrainagePlan(roads,{seed:3}),createRoadDrainagePlan(roads,{seed:4}));
});

test('rejects invalid settings and skips short or malformed roads',()=>{
 assert.throws(()=>createRoadDrainagePlan(roads,{pipeRadius:0}),/invalid/);
 assert.throws(()=>createRoadDrainagePlan(roads,{bankOuterOffset:3}),/invalid/);
 const empty=createRoadDrainagePlan([{x:0,z:0,yaw:0,length:10,width:9}],{minLength:68});
 assert.equal(empty.count,0);
});


import { createRoadDrainageOutletPlan } from '../src/openWorldRoadDrainage.js';

test('drainage outlet aprons and riprap reach both sides at varied road headings',()=>{
 for(const yaw of [0,Math.PI/2,.73,-1.1]){
  const culvert={x:73,z:-41,yaw,pipeLength:28,groundElevation:12};
  const plan=createRoadDrainageOutletPlan([culvert],{seed:19,terrainHeightAt:(x,z)=>12+x*.001-z*.002});
  assert.equal(plan.outletCount,2);
  assert.equal(plan.stoneCount,20);
  const axisX=Math.cos(yaw),axisZ=-Math.sin(yaw);
  const outlets=plan.aprons.map(a=>(a.x-culvert.x)*axisX+(a.z-culvert.z)*axisZ);
  assert.ok(outlets[0]<-14&&outlets[1]>14,'aprons must sit beyond both pipe mouths');
  assert.ok(plan.aprons.every(a=>a.length===5.5&&a.width===4.8&&Number.isFinite(a.y)));
  assert.ok(plan.stones.every(s=>Number.isFinite(s.x)&&Number.isFinite(s.y)&&Number.isFinite(s.z)&&s.scale>=.28&&s.scale<=.70));
 }
});

test('outlet dressing is deterministic, bounded and safely empty for invalid culverts',()=>{
 const culvert={x:0,z:0,yaw:.4,pipeLength:30,groundElevation:2};
 const a=createRoadDrainageOutletPlan([culvert,null,{x:NaN}],{seed:8,rockCountPerOutlet:6});
 assert.deepEqual(a,createRoadDrainageOutletPlan([culvert,null,{x:NaN}],{seed:8,rockCountPerOutlet:6}));
 assert.equal(a.outletCount,2);assert.equal(a.stoneCount,12);
 assert.equal(createRoadDrainageOutletPlan([]).stoneCount,0);
 assert.throws(()=>createRoadDrainageOutletPlan([],{rockCountPerOutlet:25}),/invalid/);
 assert.throws(()=>createRoadDrainageOutletPlan([],{apronLength:0}),/invalid/);
});

import {readFileSync} from 'node:fs';
test('renderer adds two annular precast mouth collars per culvert in one instanced batch',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/new THREE\.TorusGeometry\(\.9,\.075,6,14\)/);
 assert.match(source,/new THREE\.InstancedMesh\(collarGeometry,collarMaterial,drainage\.count\*2\)/);
 assert.match(source,/collarGeometry\.rotateY\(Math\.PI\/2\)/);
 assert.match(source,/mouthCollars\.instanceMatrix\.needsUpdate=true/);
 assert.match(source,/full-scale-culvert-mouth-concrete-collars/);
});

test('renderer batches four flared culvert wingwalls per selected culvert',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/drainage\.count\*4/);
 assert.match(source,/const wingwallBatch=new THREE\.InstancedMesh/);
 assert.match(source,/for\(const side of \[-1,1\]\)/);
 assert.match(source,/culvert\.yaw\+end\*side\*\.35/);
 assert.match(source,/wingwallBatch\.instanceMatrix\.needsUpdate=true/);
 assert.match(source,/full-scale-culvert-flared-wingwalls/);
});
