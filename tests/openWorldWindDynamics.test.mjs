import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {sampleOpenWorldWindDynamics} from '../src/openWorldWindDynamics.js';

test('wind gusts are deterministic, coherent and bounded',()=>{
 const profile={windX:2.8,windZ:-1.2,phase:1.1};
 const a=sampleOpenWorldWindDynamics(profile,42),b=sampleOpenWorldWindDynamics(profile,42);
 assert.deepEqual(a,b);
 assert.ok(a.sway>0&&a.sway<=1);
 assert.ok(a.gust>=.56&&a.gust<=1);
 assert.ok(a.turbulence>=0&&a.turbulence<=1);
 assert.ok(Math.abs(Math.hypot(a.x,a.z)-1)<1e-12);
});

test('slow gust fronts change force smoothly over time',()=>{
 const profile={windX:2,windZ:.4,phase:.7};
 const values=Array.from({length:120},(_,i)=>sampleOpenWorldWindDynamics(profile,i*.25));
 assert.ok(Math.max(...values.map(v=>v.gust))-Math.min(...values.map(v=>v.gust))>.04);
 for(let i=1;i<values.length;i++){
  assert.ok(Math.abs(values[i].sway-values[i-1].sway)<.03);
  assert.ok(Math.abs(values[i].x-values[i-1].x)<.03);
  assert.ok(Math.abs(values[i].z-values[i-1].z)<.03);
 }
});

test('calm destination profiles stay still with finite outputs',()=>{
 assert.deepEqual(sampleOpenWorldWindDynamics({windX:0,windZ:0},15),{x:0,z:0,sway:0,gust:0,turbulence:0,magnitude:0});
 assert.deepEqual(sampleOpenWorldWindDynamics(null,15),{x:0,z:0,sway:0,gust:0,turbulence:0,magnitude:0});
});

test('invalid elapsed time and extreme wind cannot produce unbounded shader values',()=>{
 const sample=sampleOpenWorldWindDynamics({windX:10000,windZ:0,phase:0},NaN);
 assert.ok(Number.isFinite(sample.x)&&Number.isFinite(sample.z));
 assert.equal(sample.sway,1);
 assert.ok(sample.gust>=.56&&sample.gust<=1);
 assert.ok(sample.turbulence>=0&&sample.turbulence<=1);
});

test('weather gust fronts intensify foliage response within shader bounds',()=>{const p={windX:2,windZ:.5,phase:1.4},calm=sampleOpenWorldWindDynamics(p,30,{windX:1,windZ:.2,rainIntensity:0,mistIntensity:0,windGustFactor:.8}),storm=sampleOpenWorldWindDynamics(p,30,{windX:3,windZ:.8,rainIntensity:1,mistIntensity:.6,windGustFactor:1.12,windTurbulence:.9});assert.ok(storm.sway>=calm.sway);assert.ok(storm.turbulence>=calm.turbulence);assert.ok(storm.sway<=1&&storm.turbulence<=1);assert.ok(Math.abs(Math.hypot(storm.x,storm.z)-1)<1e-12);});

test('main stream-wind shader wiring uses real source line breaks',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const start=main.indexOf('shader.uniforms.uStreamScale=streamFlowUniforms.scale;');
 const end=main.indexOf('shader.vertexShader=',start);
 const block=main.slice(start,end);
 assert.ok(start>=0&&end>start,'stream shader uniform block must exist');
 assert.match(block,/uStreamScale=streamFlowUniforms\.scale;\n\s*shader\.uniforms\.uStreamWind/);
 assert.doesNotMatch(block,/uStreamScale=streamFlowUniforms\.scale;\\n/);
});
