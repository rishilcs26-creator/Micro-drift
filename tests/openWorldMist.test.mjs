import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldMistPlan,sampleOpenWorldMistField,sampleOpenWorldMistOpacity} from '../src/openWorldMist.js';

test('mist plans are deterministic and bounded for mobile rendering',()=>{
 const a=createOpenWorldMistPlan({count:48,seed:9});
 assert.deepEqual(a,createOpenWorldMistPlan({count:48,seed:9}));
 assert.equal(a.count,48);assert.equal(a.particles.length,48);
 assert.ok(a.particles.every(p=>p.x>=-66&&p.x<=66&&p.y>=1.4&&p.y<=7.2&&p.z>=-77&&p.z<=77));
 assert.equal(createOpenWorldMistPlan({count:200,seed:9}).count,96);
});

test('mist banks drift smoothly with the prevailing wind and remain in the local field',()=>{
 const plan=createOpenWorldMistPlan({seed:3});
 const a=sampleOpenWorldMistField(plan,0,{x:.8,z:-.3});
 const b=sampleOpenWorldMistField(plan,1,{x:.8,z:-.3});
 assert.equal(a.length,48);assert.equal(b.length,48);
 assert.ok(a.every((p,i)=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)&&Math.abs(p.x-b[i].x)<3&&Math.abs(p.z-b[i].z)<3));
 assert.ok(b.every(p=>p.x>=-66&&p.x<=66&&p.z>=-77&&p.z<=77));
});

test('mist opacity tracks weather density and disables in clear conditions',()=>{
 assert.deepEqual(sampleOpenWorldMistOpacity(0),{opacity:0,visible:false,activeCount:0});
 assert.ok(sampleOpenWorldMistOpacity(.2).visible);
 assert.ok(sampleOpenWorldMistOpacity(.8).opacity>sampleOpenWorldMistOpacity(.2).opacity);
 assert.equal(sampleOpenWorldMistOpacity(1).activeCount,48);
});
