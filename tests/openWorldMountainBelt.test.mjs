import test from 'node:test';
import assert from 'node:assert/strict';
import { createContinuousMountainBeltPlan } from '../src/openWorldMountainBelt.js';
const peaks=Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2,r=1700+(i%3)*500;return{x:Math.cos(a)*r,z:Math.sin(a)*r,height:170+(i%5)*35,width:150};});
test('creates one bounded continuous annular terrain mesh',()=>{
 const p=createContinuousMountainBeltPlan({peaks,angularSegments:96,radialSegments:10});
 assert.equal(p.vertexCount,11*97);assert.equal(p.triangleCount,96*10*2);
 assert.equal(p.positions.length,p.vertexCount*3);assert.equal(p.indices.length,p.triangleCount*3);const [a,b,c]=p.indices.slice(0,3);const v=i=>p.positions.slice(i*3,i*3+3);const A=v(a),B=v(b),C=v(c);const crossY=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);assert.ok(crossY>0,'terrain faces point upward');
});
test('terrain connects foothills and peak zones without exceeding height bounds',()=>{
 const p=createContinuousMountainBeltPlan({peaks,angularSegments:120,radialSegments:12});
 const ys=p.positions.filter((_,i)=>i%3===1);
 assert.ok(Math.min(...ys)>=-.13);assert.ok(Math.max(...ys)<=419.87);
 assert.ok(ys.some(y=>y>80));assert.ok(ys.some(y=>y<30));
});
test('same peak layout produces deterministic terrain',()=>{
 const a=createContinuousMountainBeltPlan({peaks}),b=createContinuousMountainBeltPlan({peaks});
 assert.deepEqual(a.positions,b.positions);assert.deepEqual(a.indices,b.indices);
});
test('rejects invalid ranges and empty peak data',()=>{
 assert.throws(()=>createContinuousMountainBeltPlan({peaks:[]}),RangeError);
 assert.throws(()=>createContinuousMountainBeltPlan({peaks,outerRadius:1000}),RangeError);
 assert.throws(()=>createContinuousMountainBeltPlan({peaks,angularSegments:12}),RangeError);
});
