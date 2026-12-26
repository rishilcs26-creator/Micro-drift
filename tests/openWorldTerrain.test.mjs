import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTerrainPlan,openWorldSurfaceAt} from '../src/openWorldTerrain.js';

test('open-world terrain covers the full free-roam envelope with deterministic tiles',()=>{
 const a=createOpenWorldTerrainPlan({baseSurface:'wood',seed:7}),b=createOpenWorldTerrainPlan({baseSurface:'wood',seed:7});
 assert.equal(a.tiles.length,400);assert.deepEqual(a.tiles,b.tiles);
 assert.equal(a.tiles[0].x,-4750);assert.equal(a.tiles.at(-1).z,4750);
});
test('open-world surface lookup returns the matching material region and handles edges',()=>{
 const plan=createOpenWorldTerrainPlan({baseSurface:'cloth',seed:3});
 assert.equal(openWorldSurfaceAt(plan.tiles[0].x,plan.tiles[0].z,plan),plan.tiles[0].surface);
 assert.equal(openWorldSurfaceAt(-5001,0,plan),'paper');
 assert.equal(openWorldSurfaceAt(0,0,null),'paper');
});
test('every generated off-road surface is supported by the vehicle engine',()=>{
 const plan=createOpenWorldTerrainPlan({baseSurface:'metal',seed:12});
 const supported=new Set(['paper','wood','cardboard','cloth','metal','oak','varnished','brushed','honey','plastic','trainwood','floorboard']);
 for(const tile of plan.tiles)assert.ok(supported.has(tile.surface),tile.surface);
});
