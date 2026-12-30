import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRoadReflectorColliders} from '../src/openWorldRoadReflectorCollision.js';
import {createRoadReflectorPlan} from '../src/openWorldRoadReflectors.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('delineator post collision circles follow exact visible post coordinates',()=>{
 const plan={posts:[{x:12,z:-8},{x:-4,z:17},{}],count:3};
 const result=createOpenWorldRoadReflectorColliders(plan);
 assert.equal(result.circles.length,2);
 assert.deepEqual(result.circles.map(c=>[c.x,c.z]),[[12,-8],[-4,17]]);
 assert.ok(result.circles.every(c=>c.radius===.18&&c.kind==='road-delineator-post'));
});
test('generated road reflector plan receives bounded collision coverage',()=>{
 const roads=[{x:0,z:0,yaw:0,length:180,width:12},{x:260,z:90,yaw:.35,length:150,width:10}];
 const plan=createRoadReflectorPlan(roads,{maxRoads:2,minLength:70,spacing:24,edgeOffset:3.2,maxPosts:120,seed:3});
 const result=createOpenWorldRoadReflectorColliders(plan);
 assert.equal(result.circles.length,plan.count);
 assert.ok(result.circles.length<=120);
});
test('malformed plans and invalid limits are rejected safely',()=>{
 assert.throws(()=>createOpenWorldRoadReflectorColliders(null),/plan/);
 assert.throws(()=>createOpenWorldRoadReflectorColliders({posts:[]},{radius:0}),/settings/);
 const result=createOpenWorldRoadReflectorColliders({posts:[{x:NaN,z:0},{x:0,z:Infinity}]});
 assert.equal(result.circles.length,0);
});
test('reflector collisions reset and enter open-world physics only',()=>{
 assert.match(main,/createOpenWorldRoadReflectorColliders\(reflectors\)/);
 assert.match(main,/OPEN_WORLD_ROAD_REFLECTOR_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.OPEN_WORLD_ROAD_REFLECTOR_COLLIDERS\.circles/);
 assert.match(html,/build-485-road-delineator-collisions-1/);
});
