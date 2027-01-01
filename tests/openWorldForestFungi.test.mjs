import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createOpenWorldForestFungiPlan} from '../src/openWorldForestFungi.js';
const patches=Array.from({length:420},(_,i)=>({x:Math.cos(i*.41)*110,z:Math.sin(i*.41)*110,y:2,canopyCover:.45+(i%5)*.1}));
const logs=Array.from({length:90},(_,i)=>{const x=Math.cos(i*.37)*130,z=Math.sin(i*.37)*130;return {x,y:2,z,x1:x-1.8,y1:2,z1:z,x2:x+1.8,y2:2.1,z2:z+.2,length:3.61,radius:.13};});
const roads=[{x:0,z:0,length:240,width:9,yaw:0}],districts=[{x:210,z:170,radius:28}];
test('ground fruiting bodies and deadwood shelf fungi are deterministic and destination-coloured',()=>{
 const options={patches,logs,roads,districts,seed:71,maxMushrooms:500,maxBrackets:300,extent:500,destinationId:'watch'};
 const a=createOpenWorldForestFungiPlan(options),b=createOpenWorldForestFungiPlan(options);
 assert.deepEqual(a,b);assert.ok(a.mushroomCount>0&&a.mushroomCount<=500);assert.ok(a.bracketCount>0&&a.bracketCount<=300);
 assert.ok(a.mushrooms.every(m=>m.color>0&&m.capRadius>m.stemRadius&&m.canopyCover>=.12));
 assert.ok(a.brackets.every(v=>v.color>0&&v.width>=.16&&v.logIndex>=0&&v.logIndex<logs.length));
});
test('ground mushrooms preserve road and district envelopes and terrain slope',()=>{
 const plan=createOpenWorldForestFungiPlan({patches,logs:[],roads,districts,seed:12,maxMushrooms:500,extent:500,heightAt:(x,z)=>.015*x+.01*z,maxSlope:.1});
 for(const m of plan.mushrooms){
  const r=roads[0],dx=m.x-r.x,dz=m.z-r.z,along=Math.abs(Math.sin(r.yaw)*dx+Math.cos(r.yaw)*dz),lateral=Math.abs(Math.cos(r.yaw)*dx-Math.sin(r.yaw)*dz),outside=Math.max(0,along-r.length/2);
  assert.ok(Math.hypot(outside,Math.max(0,lateral-r.width/2))>=3.2-1e-8);
  assert.ok(Math.hypot(m.x-districts[0].x,m.z-districts[0].z)>=districts[0].radius+10-1e-8);
  assert.ok(Math.abs(m.y-(.015*m.x+.01*m.z+.012))<1e-8);
  assert.ok(Math.abs(m.slope-Math.hypot(.015,.01))<1e-8);
 }
});
test('rejects steep and invalid terrain samples without emitting floating mushrooms',()=>{
 const steep=createOpenWorldForestFungiPlan({patches,logs:[],seed:9,maxMushrooms:300,extent:500,heightAt:x=>x*.5,maxSlope:.1});
 assert.equal(steep.mushroomCount,0);assert.ok(steep.slopeRejectedCount>0);
 const invalid=createOpenWorldForestFungiPlan({patches,logs:[],seed:9,maxMushrooms:300,extent:500,heightAt:()=>NaN});
 assert.equal(invalid.mushroomCount,0);assert.ok(invalid.invalidHeightSampleCount>0);
});
test('shelf fungi are attached along fallen logs and respect output budgets',()=>{
 const p=createOpenWorldForestFungiPlan({patches:[],logs,seed:81,maxMushrooms:0,maxBrackets:25,extent:500,bracketChance:1});
 assert.ok(p.bracketCount>0&&p.bracketCount<=25);
 for(const v of p.brackets){const log=logs[v.logIndex],t=v.positionAlongLog;assert.ok(Math.abs(v.x-(log.x1+(log.x2-log.x1)*t-Math.sin(Math.atan2(log.z2-log.z1,log.x2-log.x1))*(log.radius+.025)))<1e-8);assert.ok(v.y>log.y1);}
});
test('validates budgets, inputs and probability controls',()=>{
 assert.equal(createOpenWorldForestFungiPlan({patches:[],logs:[]}).mushroomCount,0);
 assert.throws(()=>createOpenWorldForestFungiPlan({patches:null}),TypeError);
 assert.throws(()=>createOpenWorldForestFungiPlan({maxMushrooms:2401}),RangeError);
 assert.throws(()=>createOpenWorldForestFungiPlan({maxBrackets:1601}),RangeError);
 assert.throws(()=>createOpenWorldForestFungiPlan({mushroomChance:1.1}),RangeError);
 assert.throws(()=>createOpenWorldForestFungiPlan({heightAt:2}),RangeError);
});
test('fungal output uses bounded instancing in the streamed forest runtime',async()=>{
 const s=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(s,/createOpenWorldForestFungiPlan/);
 assert.match(s,/open-world-forest-floor-mushroom-caps/);
 assert.match(s,/open-world-deadwood-shelf-fungi/);
});


test('ground mushrooms retain normalized terrain normals for stem and cap alignment',()=>{
 const plan=createOpenWorldForestFungiPlan({patches,logs:[],roads:[],districts:[],seed:12,maxMushrooms:500,extent:500,heightAt:(x,z)=>.015*x+.01*z,maxSlope:.1});
 assert.ok(plan.mushroomCount>0);
 const expected=[-.015,1,-.01],length=Math.hypot(...expected);
 for(const mushroom of plan.mushrooms){
  assert.ok(Math.abs(Math.hypot(mushroom.normalX,mushroom.normalY,mushroom.normalZ)-1)<1e-12);
  assert.ok(Math.abs(mushroom.normalX-expected[0]/length)<1e-9);
  assert.ok(Math.abs(mushroom.normalY-expected[1]/length)<1e-9);
  assert.ok(Math.abs(mushroom.normalZ-expected[2]/length)<1e-9);
 }
});
test('flat and unavailable terrain keep upright fungal normals',()=>{
 const flat=createOpenWorldForestFungiPlan({patches,logs:[],seed:12,maxMushrooms:200,extent:500,heightAt:()=>3});
 const fallback=createOpenWorldForestFungiPlan({patches,logs:[],seed:12,maxMushrooms:200,extent:500});
 assert.ok(flat.mushroomCount>0&&fallback.mushroomCount>0);
 for(const mushroom of [...flat.mushrooms,...fallback.mushrooms])assert.deepEqual([mushroom.normalX,mushroom.normalY,mushroom.normalZ],[0,1,0]);
});
