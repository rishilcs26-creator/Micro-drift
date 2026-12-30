import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleTerrainSlopeAcceleration} from '../src/terrainSlopeForces.js';
import {readFile} from 'node:fs/promises';

test('gravity accelerates downhill along the local forward and lateral terrain axes',()=>{
 const forward=sampleTerrainSlopeAcceleration({pitch:-.12,roll:0});
 const backward=sampleTerrainSlopeAcceleration({pitch:.12,roll:0});
 const left=sampleTerrainSlopeAcceleration({pitch:0,roll:.12});
 const right=sampleTerrainSlopeAcceleration({pitch:0,roll:-.12});
 assert.ok(forward.longitudinal>0);
 assert.ok(backward.longitudinal<0);
 assert.ok(left.lateral<0);
 assert.ok(right.lateral>0);
});

test('flat ground and airborne states receive no terrain-grade acceleration',()=>{
 assert.deepEqual(sampleTerrainSlopeAcceleration({pitch:0,roll:0}),{longitudinal:0,lateral:0});
 assert.deepEqual(sampleTerrainSlopeAcceleration({pitch:.2,roll:.2,grounded:false}),{longitudinal:0,lateral:0});
});

test('slope acceleration remains finite and bounded for malformed or extreme angles',()=>{
 const result=sampleTerrainSlopeAcceleration({pitch:1000,roll:-1000,gravity:9.81,maxSlopeAngle:.2});
 assert.ok(Number.isFinite(result.longitudinal)&&Number.isFinite(result.lateral));
 assert.ok(Math.abs(result.longitudinal)<=9.81*Math.sin(.2)+1e-9);
 assert.ok(Math.abs(result.lateral)<=9.81*Math.sin(.2)+1e-9);
 const malformed=sampleTerrainSlopeAcceleration({pitch:NaN,roll:Infinity,gravity:NaN});
 assert.deepEqual(malformed,{longitudinal:0,lateral:0});
});

test('production vehicle integration applies terrain slope gravity only while grounded',async()=>{
 const engine=await readFile(new URL('../src/engine.js',import.meta.url),'utf8');
 assert.match(engine,/sampleTerrainSlopeAcceleration\(\{pitch:this\.terrainPitch,roll:this\.terrainRoll,grounded:this\.grounded/);
 assert.match(engine,/this\.vx\+=\(oldFx\*slopeAcceleration\.longitudinal\+oldRx\*slopeAcceleration\.lateral\)\*dt/);
 assert.match(engine,/this\.vz\+=\(oldFz\*slopeAcceleration\.longitudinal\+oldRz\*slopeAcceleration\.lateral\)\*dt/);
});
