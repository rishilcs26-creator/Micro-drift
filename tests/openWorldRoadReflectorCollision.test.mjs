import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRoadReflectorColliders} from '../src/openWorldRoadReflectorCollision.js';
import {createRoadReflectorPlan} from '../src/openWorldRoadReflectors.js';
import {createRoadDelineatorPlan,buildRoadDelineators} from '../src/roadDelineators.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const classic=readFileSync(new URL('../classic-race.html',import.meta.url),'utf8');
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
 assert.match(main,/createOpenWorldRoadReflectorColliders\(reflectors,\{maxPosts:512\}\)/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ROAD_REFLECTOR_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ROAD_REFLECTOR_COLLIDERS\.circles/);
 assert.match(html,/build-485-road-delineator-collisions-1/);
});


test('full-scale road delineator meshes and collision proxies consume the same deterministic plan',()=>{
 const roads=[{x:0,z:0,yaw:0,length:180,width:12},{x:260,z:90,yaw:.35,length:150,width:10}];
 const posts=createRoadDelineatorPlan(roads,{maxPosts:160,spacing:30,edgeOffset:2.2,minSpacing:12});
 const result=createOpenWorldRoadReflectorColliders({posts},{radius:.24,maxPosts:160});
 assert.equal(result.circles.length,posts.length);
 assert.deepEqual(result.circles.map(c=>[c.x,c.z]),posts.map(p=>[p.x,p.z]));
 assert.ok(result.circles.every(c=>c.radius===.24&&c.kind==='road-delineator-post'));
 let boxes=0;
 const built=buildRoadDelineators({roads,plan:posts,addBox:()=>{boxes++;},mat:()=>({})});
 assert.equal(built,posts.length);
 assert.equal(boxes,posts.length*3,'each shared plan post must emit base, post and reflector meshes');
});

test('delineator planner validates spacing and honours a zero-post budget',()=>{
 const roads=[{x:0,z:0,yaw:0,length:120,width:10}];
 assert.deepEqual(createRoadDelineatorPlan(roads,{maxPosts:0}),[]);
 assert.throws(()=>createRoadDelineatorPlan(roads,{maxPosts:1.5}),/dimensions/);
 assert.throws(()=>createRoadDelineatorPlan(roads,{minSpacing:0}),/dimensions/);
 assert.throws(()=>createRoadDelineatorPlan(roads,{minSpacing:NaN}),/dimensions/);
});

test('road delineator collision is open-world-only, reset per map, and included in static spatial broadphase',()=>{
 assert.match(main,/const delineatorPlan=createRoadDelineatorPlan\(trackData\.roads\)/);
 assert.match(main,/if\(openWorldLayout\)getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ROAD_DELINEATOR_COLLIDERS=createOpenWorldRoadReflectorColliders\(\{posts:delineatorPlan\},\{radius:\.24,maxPosts:160\}\)/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ROAD_DELINEATOR_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ROAD_DELINEATOR_COLLIDERS\.circles/);
 assert.match(main,/plan:delineatorPlan/,'rendering must consume the exact collider source plan');
 assert.match(html,/build-576-road-delineator-collision-1/);
 assert.match(classic,/build-576-road-delineator-collision-1/);
});
