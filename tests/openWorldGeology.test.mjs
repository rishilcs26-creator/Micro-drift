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
 assert.deepEqual(createOpenWorldGeologyPlan({roads:[],maxCount:0}),{rocks:[],count:0});
 assert.throws(()=>createOpenWorldGeologyPlan({roads:null}),TypeError);
 assert.throws(()=>createOpenWorldGeologyPlan({maxCount:2001}),RangeError);
 assert.throws(()=>createOpenWorldGeologyPlan({extent:20}),RangeError);
});
