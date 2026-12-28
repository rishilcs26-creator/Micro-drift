import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldNightSkyPlan,sampleOpenWorldNightSky} from '../src/openWorldNightSky.js';
test('night sky plan is deterministic and immutable',()=>{
 const a=createOpenWorldNightSkyPlan({seed:42}),b=createOpenWorldNightSkyPlan({seed:42});
 assert.deepEqual(a,b);assert.ok(Object.isFrozen(a));assert.ok(Object.isFrozen(a.stars));
});
test('star count, positions and scales remain bounded',()=>{
 const plan=createOpenWorldNightSkyPlan({count:700,radius:900,seed:3});
 assert.equal(plan.count,600);assert.equal(plan.stars.length,600);
 for(const star of plan.stars){assert.ok(Number.isFinite(star.x+star.y+star.z+star.size+star.phase));assert.ok(Math.hypot(star.x,star.y,star.z)<=plan.radius+1e-6);assert.ok(star.y>0);}
});
test('invalid and empty plans fall back safely',()=>{
 assert.equal(createOpenWorldNightSkyPlan({count:0}).stars.length,0);
 assert.equal(createOpenWorldNightSkyPlan({count:NaN}).stars.length,220);
 assert.ok(createOpenWorldNightSkyPlan({radius:NaN}).radius>=800);
});
test('night visibility fades smoothly with the day-night blend',()=>{
 const day=sampleOpenWorldNightSky(0,0),twilight=sampleOpenWorldNightSky(.5,100),night=sampleOpenWorldNightSky(1,200);
 assert.equal(day.visible,false);assert.ok(twilight.opacity>0&&twilight.opacity<night.opacity);
 assert.equal(night.visible,true);assert.equal(night.moonOpacity,.92);
});
test('invalid blend and time values are clamped safely',()=>{
 const sample=sampleOpenWorldNightSky(Infinity,NaN);
 assert.deepEqual(sample,sampleOpenWorldNightSky(0,0));
 assert.equal(sampleOpenWorldNightSky(2,-4).opacity,.88);
});
