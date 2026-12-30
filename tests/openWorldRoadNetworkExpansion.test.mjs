import test from 'node:test';
import assert from 'node:assert/strict';
import {createOuterRegionalRoadPlan,extendOpenWorldRegionalNetwork} from '../src/openWorldRoadNetworkExpansion.js';
test('outer regional network adds a closed circulation loop and twelve spokes',()=>{
 const plan=createOuterRegionalRoadPlan({mapId:'pencil'});
 assert.equal(plan.loopSegments,32);assert.equal(plan.spokeCount,12);assert.equal(plan.roads.length,44);
 assert.deepEqual(plan.ribbons[0][0],plan.ribbons[0].at(-1));
 assert.ok(plan.roads.every(r=>[r.x,r.z,r.length,r.width,r.yaw].every(Number.isFinite)&&r.length>0));\n const expectedStartRadius=1040+Math.sin(0*5+1*.7)*34;\n assert.ok(Math.abs(Math.hypot(...plan.spokes[0][0])-expectedStartRadius)<1e-6);
});
test('all eleven destinations receive deterministic but distinct outer network geometry',()=>{
 const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
 const plans=ids.map(mapId=>createOuterRegionalRoadPlan({mapId}));
 assert.equal(new Set(plans.map(p=>p.points[0].map(v=>v.toFixed(3)).join(','))).size,ids.length);
});
test('extension mutates the world road and ribbon arrays exactly once',()=>{
 const layout={roads:[],ribbons:[],regionalNetwork:{innerRadius:625,outerRadius:1040,roadSegments:0}};
 const first=extendOpenWorldRegionalNetwork({layout,mapId:'desk'});
 assert.equal(layout.roads.length,44);assert.equal(layout.ribbons.length,13);assert.equal(first.outerRadius,1760);
 extendOpenWorldRegionalNetwork({layout,mapId:'desk'});assert.equal(layout.roads.length,44);
});
test('invalid topology and malformed layouts fail early',()=>{
 assert.throws(()=>createOuterRegionalRoadPlan({segments:8}),RangeError);
 assert.throws(()=>extendOpenWorldRegionalNetwork({layout:{roads:[]}}),TypeError);
});

test('regional terrain and ecology extend beyond the new outer road belt',async()=>{
 const source=await (await import('node:fs/promises')).readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/extent:1940,segments:192/);assert.match(source,/treeCount:1200,extent:1900/);assert.match(source,/maxCount:3200,extent:1880/);assert.match(source,/maxCount:640,extent:1900/);
});
