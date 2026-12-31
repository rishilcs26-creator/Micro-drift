import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRoadsideLampColliders} from '../src/openWorldRoadsideLampCollision.js';
import {createRoadsideLightingPlan,buildRoadsideLighting} from '../src/roadsideLighting.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('lamp pole collision circles use the exact rendered lamp anchors',()=>{
 const result=createOpenWorldRoadsideLampColliders([{x:18,z:-42,yaw:.4,side:1}]);
 assert.equal(result.circles.length,1);
 assert.deepEqual([result.circles[0].x,result.circles[0].z],[18,-42]);
 assert.equal(result.circles[0].radius,.24);
 assert.equal(result.circles[0].kind,'roadside-lamp-pole');
});
test('generated roadside lighting plan receives bounded pole collision coverage',()=>{
 const roads=[{x:0,z:0,yaw:0,length:220,width:12},{x:260,z:90,yaw:.35,length:180,width:10}];
 const plan=createRoadsideLightingPlan(roads,{maxLights:28,spacing:72,shoulderOffset:6.5,minSpacing:30});
 const result=createOpenWorldRoadsideLampColliders(plan);
 assert.equal(result.circles.length,plan.length);
 assert.ok(result.circles.length<=28);
});
test('malformed lamp anchors are skipped and invalid limits are rejected',()=>{
 assert.throws(()=>createOpenWorldRoadsideLampColliders(null),/array/);
 assert.throws(()=>createOpenWorldRoadsideLampColliders([],{radius:0}),/settings/);
 const result=createOpenWorldRoadsideLampColliders([{x:NaN,z:0},{x:0,z:Infinity}]);
 assert.equal(result.circles.length,0);
});
test('lamp pole colliders reset and are wired only into open-world physics',()=>{
 assert.match(main,/createOpenWorldRoadsideLampColliders\(roadsideLampPlan\)/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ROADSIDE_LAMP_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ROADSIDE_LAMP_COLLIDERS\.circles/);
 assert.match(html,/build-489-roadside-lamp-collisions-1/);
});

test('roadside lamp rendering consumes the same generated plan used for collision placement',()=>{
 const roads=[{x:0,z:0,yaw:0,length:220,width:12}];
 const plan=createRoadsideLightingPlan(roads,{maxLights:4,spacing:72,shoulderOffset:6.5});
 const boxes=[];
 const count=buildRoadsideLighting({roads,plan,addBox:(...args)=>boxes.push(args),mat:()=>({})});
 assert.equal(count,plan.length);
 assert.equal(boxes.length,plan.length*5);
 if(plan.length)assert.deepEqual(boxes.slice(0,2).map(args=>args.slice(4,7)),[[plan[0].x,.09,plan[0].z],[plan[0].x,2.9,plan[0].z]]);
});
