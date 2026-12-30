import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTerrainPlan} from '../src/openWorldTerrain.js';
import {createOpenWorldTerrainBlendPlan} from '../src/openWorldTerrainBlend.js';
const palettes={grass:0x204060,dirt:0xe0a080,gravel:0x808080,rock:0x555555,sand:0xc0a060};
test('blended ground is a deterministic continuous indexed grid',()=>{
 const terrain=createOpenWorldTerrainPlan({halfExtent:1000,tileSize:200,baseSurface:'dirt',seed:4});
 const a=createOpenWorldTerrainBlendPlan({terrainPlan:terrain,palettes,subdivisionsPerTile:4}),b=createOpenWorldTerrainBlendPlan({terrainPlan:terrain,palettes,subdivisionsPerTile:4});
 assert.deepEqual(a,b);assert.equal(a.vertexCount,41*41);assert.equal(a.triangleCount,4*4*10*10*2);assert.equal(a.positions.length,a.vertexCount*3);assert.equal(a.colors.length,a.vertexCount*3);
});
test('surface colors blend smoothly across a tile boundary',()=>{
 const terrain={halfExtent:200,tileSize:200,count:2,tiles:[
  {surface:'grass'},{surface:'grass'},{surface:'dirt'},{surface:'dirt'}
 ]};
 const p=createOpenWorldTerrainBlendPlan({terrainPlan:terrain,palettes,subdivisionsPerTile:20,blendWidth:60,variationAmplitude:0});
 const row=20*2,at=x=>{const ix=Math.round((x+200)/10);return p.colors.slice((row*41+ix)*3,(row*41+ix)*3+3);};
 const left=at(-10),right=at(10),center=at(0);assert.ok(left.every((v,i)=>Math.abs((v+right[i])*.5-center[i])<.02));
 assert.ok(at(-60)[0]<at(0)[0]||at(-60)[1]>at(0)[1]);
});
test('world-space albedo breakup is bounded, deterministic and optional',()=>{
 const terrain=createOpenWorldTerrainPlan({halfExtent:1000,tileSize:200,seed:4});
 const varied=createOpenWorldTerrainBlendPlan({terrainPlan:terrain,palettes,subdivisionsPerTile:4});
 const repeated=createOpenWorldTerrainBlendPlan({terrainPlan:terrain,palettes,subdivisionsPerTile:4});
 const flat=createOpenWorldTerrainBlendPlan({terrainPlan:terrain,palettes,subdivisionsPerTile:4,variationAmplitude:0});
 assert.deepEqual(varied,repeated);assert.notDeepEqual(varied.colors,flat.colors);
 assert.ok(varied.colors.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 assert.equal(flat.variationAmplitude,0);
});
test('invalid terrain and blend settings are rejected',()=>{
 assert.throws(()=>createOpenWorldTerrainBlendPlan(),/valid open-world terrain plan/);
 const terrain=createOpenWorldTerrainPlan({halfExtent:500,tileSize:100});
 assert.throws(()=>createOpenWorldTerrainBlendPlan({terrainPlan:terrain,blendWidth:50}),/blend settings/);
 assert.throws(()=>createOpenWorldTerrainBlendPlan({terrainPlan:terrain,variationAmplitude:.13}),/blend settings/);
});
