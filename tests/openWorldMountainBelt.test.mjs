import test from 'node:test';
import assert from 'node:assert/strict';
import { createContinuousMountainBeltPlan } from '../src/openWorldMountainBelt.js';
const peaks=Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2,r=1700+(i%3)*500;return{x:Math.cos(a)*r,z:Math.sin(a)*r,height:170+(i%5)*35,width:150};});
test('creates one bounded continuous annular terrain mesh with upward-facing triangles',()=>{const p=createContinuousMountainBeltPlan({peaks,angularSegments:96,radialSegments:10});assert.equal(p.vertexCount,11*97);assert.equal(p.triangleCount,96*10*2);const [a,b,c]=p.indices.slice(0,3);const v=i=>p.positions.slice(i*3,i*3+3);const A=v(a),B=v(b),C=v(c);const crossY=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);assert.ok(crossY>0);});
test('blends adjacent peaks into continuous mountain massifs and retains valleys',()=>{const close=[{x:1800,z:0,height:220,width:240},{x:1800*Math.cos(.12),z:1800*Math.sin(.12),height:210,width:240}];const p=createContinuousMountainBeltPlan({peaks:close,angularSegments:120,radialSegments:12});const ys=p.positions.filter((_,i)=>i%3===1);assert.ok(Math.max(...ys)>150);assert.ok(Math.min(...ys)<50);});
test('geology detail stays bounded and deterministic',()=>{const a=createContinuousMountainBeltPlan({peaks}),b=createContinuousMountainBeltPlan({peaks});assert.deepEqual(a.positions,b.positions);assert.deepEqual(a.indices,b.indices);assert.ok(Math.min(...a.positions.filter((_,i)=>i%3===1))>=-.13);assert.ok(Math.max(...a.positions.filter((_,i)=>i%3===1))<=419.87);});
test('rejects invalid ranges, geology and empty peak data',()=>{assert.throws(()=>createContinuousMountainBeltPlan({peaks:[]}),RangeError);assert.throws(()=>createContinuousMountainBeltPlan({peaks,outerRadius:1000}),RangeError);assert.throws(()=>createContinuousMountainBeltPlan({peaks,geologyAmplitude:99}),RangeError);assert.throws(()=>createContinuousMountainBeltPlan({peaks,blendPower:0}),RangeError);});

test('mapped roads carve a level corridor through the mountain terrain mesh',()=>{
 const road={x:15,z:1500,length:500,width:10,yaw:Math.PI/2};
 const plan=createContinuousMountainBeltPlan({
  peaks:[{x:1500,z:0,height:280,width:210}],
  innerRadius:1000,outerRadius:2000,angularSegments:384,radialSegments:40,
  roads:[road],roadFlatClearance:48,roadBlendWidth:100
 });
 const at=(ri,ai)=>plan.positions[(ri*(384+1)+ai)*3+1];
 assert.ok(Math.abs(at(20,96)+.13)<1e-6,'off-grid road centreline should be carved to road level');
 assert.ok(at(20,0)>20,'mountain relief away from the road must remain');
});
test('mountain road corridor inputs are validated',()=>{
 const peak=[{x:1500,z:0,height:220,width:180}];
 assert.throws(()=>createContinuousMountainBeltPlan({peaks:peak,roads:[{x:0,z:0}]}),RangeError);
 assert.throws(()=>createContinuousMountainBeltPlan({peaks:peak,roadBlendWidth:0}),RangeError);
});
