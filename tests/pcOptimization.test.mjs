import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrameProfiler} from '../src/pcOptimization.js';

test('frame profiler keeps a bounded rolling window and renderer counters',()=>{
 const renderer={info:{render:{calls:12,triangles:340},memory:{geometries:4,textures:8}}};
 const p=createFrameProfiler(renderer,{targetFps:60,sampleWindow:3});
 [10,20,30,40].forEach(v=>p.record(v));
 const stats=p.getStats();
 assert.equal(stats.avgMs,30);assert.equal(stats.lastMs,40);assert.equal(stats.fps,33);
 assert.equal(stats.drawCalls,12);assert.equal(stats.triangles,340);assert.equal(stats.geometries,4);assert.equal(stats.textures,8);
});
test('invalid frame samples do not pollute profiler statistics',()=>{
 const p=createFrameProfiler({info:{}},{sampleWindow:2});
 p.record(0);p.record(NaN);p.record(16);
 assert.equal(p.getStats().avgMs,16);assert.equal(p.getStats().lastMs,16);
});
test('profile tiers expose increasing PC scene and particle budgets',async()=>{
 const {getPCGraphicsProfile}=await import('../src/pcGraphicsControl.js');
 const s=getPCGraphicsProfile('standard'),h=getPCGraphicsProfile('high'),u=getPCGraphicsProfile('ultra');
 assert.ok(s.maxSmokeParticles<h.maxSmokeParticles&&h.maxSmokeParticles<u.maxSmokeParticles);
 assert.ok(s.maxSkidSegments<h.maxSkidSegments&&h.maxSkidSegments<u.maxSkidSegments);
 assert.ok(s.adaptiveScaleMin<h.adaptiveScaleMin&&h.adaptiveScaleMin<u.adaptiveScaleMin);
});
