import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldGeologyPlan} from '../src/openWorldGeology.js';
import {distanceToRoadEnvelope} from '../src/openWorldRoadSafety.js';

const roads=[{x:0,z:0,length:280,width:9.2,yaw:0},{x:140,z:150,length:240,width:8.5,yaw:Math.PI/2}];
const districts=[{x:220,z:220,radius:34}];

test('roadside geology is deterministic and respects its count cap',()=>{
 const a=createOpenWorldGeologyPlan({roads,districts,seed:11,destinationId:'watch',maxCount:90});
 const b=createOpenWorldGeologyPlan({roads,districts,seed:11,destinationId:'watch',maxCount:90});
 assert.deepEqual(a,b);assert.ok(a.count>0&&a.count<=90);
});

test('outcrops remain outside road corridors and district footprints',()=>{
 const plan=createOpenWorldGeologyPlan({roads,districts,seed:19,maxCount:120});
 for(const rock of plan.rocks){
  for(const road of roads){
   assert.ok(distanceToRoadEnvelope(rock.x,rock.z,road)>=Math.hypot(rock.scaleX,rock.scaleZ)+8-1e-8);
  }
  assert.ok(Math.hypot(rock.x-districts[0].x,rock.z-districts[0].z)>=50-1e-8);
 }
});

test('rock transforms, palette and minimum spacing are bounded',()=>{
 const plan=createOpenWorldGeologyPlan({roads,districts,seed:7,maxCount:100,minSpacing:9});
 for(let i=0;i<plan.rocks.length;i++){
  const r=plan.rocks[i];
  assert.ok(Math.abs(r.x)<=520&&Math.abs(r.z)<=520);
  assert.ok(r.scaleX>=1.8&&r.scaleX<=5.4&&r.scaleY>=.75&&r.scaleY<=2.25&&r.scaleZ>=1.5&&r.scaleZ<=4.6);
  assert.ok(Number.isFinite(r.rotation)&&Number.isFinite(r.tiltX)&&Number.isFinite(r.tiltZ));
  for(let j=0;j<i;j++)assert.ok(Math.hypot(r.x-plan.rocks[j].x,r.z-plan.rocks[j].z)>=9-1e-8);
 }
 const other=createOpenWorldGeologyPlan({roads,districts,destinationId:'pencil'});
 assert.notDeepEqual(plan.rocks[0]?.color,other.rocks[0]?.color);
});

test('empty and invalid requests are handled safely',()=>{
 const empty=createOpenWorldGeologyPlan({roads:[],maxCount:0});
 assert.deepEqual(empty.rocks,[]);assert.equal(empty.count,0);assert.equal(empty.candidateCount,0);assert.equal(empty.spacingChecks,0);
 assert.throws(()=>createOpenWorldGeologyPlan({roads:null}),TypeError);
 assert.throws(()=>createOpenWorldGeologyPlan({maxCount:2001}),RangeError);
 assert.throws(()=>createOpenWorldGeologyPlan({extent:20}),RangeError);
});


test('spatial-hash spacing matches deterministic greedy placement with bounded neighbour checks',()=>{
 const denseRoads=[{x:0,z:0,length:2400,width:8,yaw:0}];
 const minSpacing=80,plan=createOpenWorldGeologyPlan({roads:denseRoads,seed:37,maxCount:800,minSpacing,extent:1800});
 assert.ok(plan.candidateCount>100,'long roadside corridor should generate a dense candidate set');
 assert.ok(plan.count>0&&plan.candidateCount>plan.count,'greedy spacing should reject nearby candidates');
 assert.equal(plan.spacingCellSize,minSpacing);
 assert.ok(plan.spacingChecks>0&&plan.spacingChecks<plan.candidateCount*12,'local hash checks '+plan.spacingChecks+' for '+plan.candidateCount+' candidates');
 for(let i=0;i<plan.rocks.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(plan.rocks[i].x-plan.rocks[j].x,plan.rocks[i].z-plan.rocks[j].z)>=minSpacing-1e-8);
});

test('zero geology budget never emits a rock even when valid road candidates exist',()=>{
 const plan=createOpenWorldGeologyPlan({roads,seed:5,maxCount:0});
 assert.equal(plan.count,0);assert.deepEqual(plan.rocks,[]);
});

test('terrain-aware outcrops retain sampled ground height and follow local slope',()=>{
 const heightAt=(x,z)=>.08*x-.035*z+Math.sin(x*.01)*.4;
 const plan=createOpenWorldGeologyPlan({roads,districts,seed:23,maxCount:80,heightAt,maxSlope:1.2,slopeSampleSpacing:3});
 assert.equal(plan.terrainConforming,true);
 assert.ok(plan.count>0);
 for(const rock of plan.rocks){
  assert.ok(Math.abs(rock.y-heightAt(rock.x,rock.z))<1e-9);
  assert.ok(rock.slope>=0&&rock.slope<=1.2);
  assert.ok(Number.isFinite(rock.tiltX)&&Number.isFinite(rock.tiltZ));
 }
});

test('steep and invalid terrain samples are rejected and diagnosed',()=>{
 const steep=createOpenWorldGeologyPlan({roads,districts,seed:29,maxCount:100,heightAt:(x)=>x*2,maxSlope:.2});
 assert.equal(steep.count,0);
 assert.ok(steep.slopeRejectedCount>0);
 const invalid=createOpenWorldGeologyPlan({roads,districts,seed:29,maxCount:100,heightAt:()=>NaN});
 assert.equal(invalid.count,0);
 assert.ok(invalid.invalidHeightSampleCount>0);
 assert.equal(invalid.terrainConforming,true);
});

test('terrain sampling settings are validated',()=>{
 assert.throws(()=>createOpenWorldGeologyPlan({heightAt:3}),RangeError);
 assert.throws(()=>createOpenWorldGeologyPlan({maxSlope:3}),RangeError);
 assert.throws(()=>createOpenWorldGeologyPlan({slopeSampleSpacing:0}),RangeError);
});

test('main scene uses shared stratified geometry and authoritative terrain sampling',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/createOpenWorldRockOutcropGeometryData/);
 assert.match(source,/heightAt:sampleOpenWorldGroundHeight,maxSlope:1\.15,slopeSampleSpacing:4/);
 assert.match(source,/new THREE\.InstancedMesh\(facetedGeometry,geologyMaterial/);
 assert.match(source,/Number\.isFinite\(rock\.y\)\?rock\.y:sampleOpenWorldGroundHeight/);
 assert.match(source,/vertexColors:true/);
});
