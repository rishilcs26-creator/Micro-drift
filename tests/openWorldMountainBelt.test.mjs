import test from 'node:test';
import assert from 'node:assert/strict';
import { createContinuousMountainBeltPlan, sampleContinuousMountainBeltHeight } from '../src/openWorldMountainBelt.js';
const peaks=Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2,r=1700+(i%3)*500;return{x:Math.cos(a)*r,z:Math.sin(a)*r,height:170+(i%5)*35,width:150};});
test('creates one bounded continuous annular terrain mesh with upward-facing triangles',()=>{const p=createContinuousMountainBeltPlan({peaks,angularSegments:96,radialSegments:10});assert.equal(p.vertexCount,11*97);assert.equal(p.triangleCount,96*10*2);const [a,b,c]=p.indices.slice(0,3);const v=i=>p.positions.slice(i*3,i*3+3);const A=v(a),B=v(b),C=v(c);const crossY=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);assert.ok(crossY>0);});
test('blends adjacent peaks into continuous mountain massifs and retains valleys',()=>{const close=[{x:1800,z:0,height:220,width:240},{x:1800*Math.cos(.12),z:1800*Math.sin(.12),height:210,width:240}];const p=createContinuousMountainBeltPlan({peaks:close,angularSegments:120,radialSegments:12});const ys=p.positions.filter((_,i)=>i%3===1);assert.ok(Math.max(...ys)>150);assert.ok(Math.min(...ys)<50);});
test('geology detail stays bounded and deterministic',()=>{const a=createContinuousMountainBeltPlan({peaks}),b=createContinuousMountainBeltPlan({peaks});assert.deepEqual(a.positions,b.positions);assert.deepEqual(a.indices,b.indices);assert.ok(Math.min(...a.positions.filter((_,i)=>i%3===1))>=-.13);assert.ok(Math.max(...a.positions.filter((_,i)=>i%3===1))<=419.87);});
test('rejects invalid ranges, geology and empty peak data',()=>{assert.throws(()=>createContinuousMountainBeltPlan({peaks:[]}),RangeError);assert.throws(()=>createContinuousMountainBeltPlan({peaks,outerRadius:1000}),RangeError);assert.throws(()=>createContinuousMountainBeltPlan({peaks,geologyAmplitude:99}),RangeError);assert.throws(()=>createContinuousMountainBeltPlan({peaks,blendPower:0}),RangeError);});

test('mountain height sampler matches the rendered polar mesh triangles',()=>{
 const plan=createContinuousMountainBeltPlan({peaks,angularSegments:96,radialSegments:10});
 const step=(plan.outerRadius-plan.innerRadius)/plan.radialSegments,ri=4,ai=17,row=plan.angularSegments+1;
 const vertex=(r,a)=>plan.positions[(r*row+a)*3+1]+.13;
 const radius=plan.innerRadius+(ri+.3)*step,angle=(ai+.2)/plan.angularSegments*Math.PI*2;
 const a=vertex(ri,ai),b=vertex(ri,ai+1),c=vertex(ri+1,ai),d=vertex(ri+1,ai+1);
 const expected=a*(1-.3-.2)+b*.2+c*.3;
 assert.ok(Math.abs(sampleContinuousMountainBeltHeight(plan,Math.cos(angle)*radius,Math.sin(angle)*radius)-expected)<1e-4);
 const u=.8,v=.7,radius2=plan.innerRadius+(ri+u)*step,angle2=(ai+v)/plan.angularSegments*Math.PI*2;
 const expected2=b*(1-u)+d*(u+v-1)+c*(1-v);
 assert.ok(Math.abs(sampleContinuousMountainBeltHeight(plan,Math.cos(angle2)*radius2,Math.sin(angle2)*radius2)-expected2)<1e-4);
});

test('mountain sampler returns flat road datum outside the annular mesh and handles invalid inputs',()=>{
 const plan=createContinuousMountainBeltPlan({peaks,angularSegments:96,radialSegments:10});
 assert.equal(sampleContinuousMountainBeltHeight(plan,0,0),0);
 assert.equal(sampleContinuousMountainBeltHeight(plan,plan.outerRadius+1,0),0);
 assert.equal(sampleContinuousMountainBeltHeight(plan,NaN,0),0);
 assert.equal(sampleContinuousMountainBeltHeight(null,0,0),0);
});

test('mountain heightfield supports dense PC terrain tessellation without changing its annular bounds',()=>{
 const plan=createContinuousMountainBeltPlan({peaks,angularSegments:384,radialSegments:64});
 assert.equal(plan.vertexCount,65*385);
 assert.equal(plan.triangleCount,384*64*2);
 assert.equal(plan.innerRadius,1350);
 assert.equal(plan.outerRadius,3650);
});

test('mountain belt is flattened along regional road corridors without flattening remote slopes',()=>{
 const road={x:2500,z:0,yaw:0,length:300,width:12};
 const settings={peaks,angularSegments:96,radialSegments:20};
 const natural=createContinuousMountainBeltPlan(settings);
 const roadCut=createContinuousMountainBeltPlan({...settings,roads:[road],roadClearance:34,roadBlend:76});
 assert.equal(sampleContinuousMountainBeltHeight(roadCut,2500,0),0);
 assert.equal(sampleContinuousMountainBeltHeight(roadCut,2550,0),0);
 assert.ok(sampleContinuousMountainBeltHeight(roadCut,2900,0)>0);
 assert.ok(Math.abs(sampleContinuousMountainBeltHeight(roadCut,2750,0)-sampleContinuousMountainBeltHeight(natural,2900,0))<1e-4);
 assert.ok(roadCut.roadCandidateChecks<roadCut.vertexCount);
});
