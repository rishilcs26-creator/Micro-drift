import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRainImpactState,stepOpenWorldRainImpacts} from '../src/openWorldRainImpacts.js';

test('rain impacts remain deterministic and follow the sampled ground surface',()=>{
 const make=()=>createOpenWorldRainImpactState({capacity:32,seed:71,radius:18});
 const a=make(),b=make();
 const options={rainIntensity:.8,anchorX:120,anchorZ:-60,windX:2,windZ:-1,surfaceAt:(x,z)=>x*.002-z*.001};
 for(let i=0;i<12;i++){stepOpenWorldRainImpacts(a,.05,options);stepOpenWorldRainImpacts(b,.05,options);}
 assert.deepEqual(a,b);
 assert.ok(a.activeCount>0&&a.activeCount<=a.capacity);
 for(const p of a.particles)if(p.active){assert.ok(Math.abs(p.y-(p.x*.002-p.z*.001+.018))<1e-9);assert.ok(p.fade>=0&&p.fade<=1);assert.ok(p.scale>0);}
});

test('dry weather does not spawn splashes and existing impacts fade out',()=>{
 const state=createOpenWorldRainImpactState({capacity:16,seed:3});
 stepOpenWorldRainImpacts(state,.1,{rainIntensity:1});
 assert.ok(state.activeCount>0);
 for(let i=0;i<20;i++)stepOpenWorldRainImpacts(state,.1,{rainIntensity:0});
 assert.equal(state.activeCount,0);
 assert.equal(state.spawnAccumulator,0);
});

test('rain splash allocation is bounded and invalid settings are rejected',()=>{
 assert.throws(()=>createOpenWorldRainImpactState({capacity:513}),RangeError);
 const state=createOpenWorldRainImpactState({capacity:8,seed:9,radius:12});
 const sample=stepOpenWorldRainImpacts(state,.1,{rainIntensity:1,surfaceAt:()=>NaN});
 assert.ok(sample.spawnCount<=8&&sample.activeCount<=8);
 for(const p of sample.particles)if(p.active)assert.equal(p.y,.018);
});
