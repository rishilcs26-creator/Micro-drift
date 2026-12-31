import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldArchitectureColliders} from '../src/openWorldArchitectureCollision.js';
import {createOpenWorldArchitecturePlan} from '../src/openWorldArchitecture.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('building footprint follows rendered foundation dimensions and orientation',()=>{
 const result=createOpenWorldArchitectureColliders({buildings:[{x:100,z:200,yaw:0,width:18,depth:22}]});
 assert.equal(result.segments.length,4);
 const xs=result.segments.map(s=>[s.x1,s.x2].sort((a,b)=>a-b));
 const zs=result.segments.map(s=>[s.z1,s.z2].sort((a,b)=>a-b));
 assert.ok(xs.some(v=>v[0]===90.1&&v[1]===109.9));
 assert.ok(zs.some(v=>v[0]===188.1&&v[1]===188.1));
 assert.ok(zs.some(v=>v[0]===211.9&&v[1]===211.9));
 assert.ok(result.segments.every(s=>s.radius===.22&&s.kind==='destination-building-foundation'));
});
test('generated destination architecture receives four foundation edges per building',()=>{
 const districts=[{id:'garage',kind:'garage',x:240,z:160,radius:40}];
 const roads=[{x:0,z:0,yaw:0,length:100,width:12}];
 const plan=createOpenWorldArchitecturePlan({roads,districts,seed:12});
 const result=createOpenWorldArchitectureColliders(plan);
 assert.equal(result.segments.length,plan.buildings.length*4);
 assert.ok(result.segments.length<=160);
});
test('malformed building records are skipped and invalid settings rejected',()=>{
 assert.throws(()=>createOpenWorldArchitectureColliders(null),/plan/);
 assert.throws(()=>createOpenWorldArchitectureColliders({buildings:[]},{foundationMargin:-1}),/settings/);
 const result=createOpenWorldArchitectureColliders({buildings:[{x:NaN,z:0,yaw:0,width:10,depth:10},{x:0,z:0,yaw:0,width:-1,depth:10}]});
 assert.equal(result.segments.length,0);
});
test('building colliders reset and enter open-world physics only',()=>{
 assert.match(main,/createOpenWorldArchitectureColliders\(architecturePlan\)/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ARCHITECTURE_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ARCHITECTURE_COLLIDERS\.segments/);
 assert.match(html,/build-490-destination-building-collisions-1/);
});
