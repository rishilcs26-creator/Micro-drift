import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTrafficColliders} from '../src/openWorldTrafficCollision.js';
import {createOpenWorldTrafficPlan,sampleOpenWorldTraffic} from '../src/openWorldTraffic.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('traffic collision rectangle follows the sampled vehicle centre and heading',()=>{
 const result=createOpenWorldTrafficColliders([{x:10,z:20,yaw:0}]);
 assert.equal(result.segments.length,4);
 const xs=result.segments.map(s=>[s.x1,s.x2].sort((a,b)=>a-b));
 const zs=result.segments.map(s=>[s.z1,s.z2].sort((a,b)=>a-b));
 assert.ok(xs.some(v=>v[0]===8.95&&v[1]===8.95));
 assert.ok(xs.some(v=>v[0]===11.05&&v[1]===11.05));
 assert.ok(zs.some(v=>v[0]===17.75&&v[1]===22.25));
 assert.ok(result.segments.every(s=>s.radius===.24&&s.kind==='ambient-traffic-body'));
});
test('sampled generated ambient traffic gets four bounded body edges per vehicle',()=>{
 const plan=createOpenWorldTrafficPlan([[[0,0],[0,240]]],{maxVehicles:4,seed:4});
 const samples=sampleOpenWorldTraffic(plan,2);
 const result=createOpenWorldTrafficColliders(samples);
 assert.equal(result.segments.length,samples.length*4);
 assert.ok(result.segments.length<=40);
});
test('malformed samples are skipped and invalid collision settings are rejected',()=>{
 assert.throws(()=>createOpenWorldTrafficColliders(null),/array/);
 assert.throws(()=>createOpenWorldTrafficColliders([],{halfLength:0}),/settings/);
 const result=createOpenWorldTrafficColliders([{x:NaN,z:0,yaw:0},{x:0,z:0,yaw:Infinity}]);
 assert.equal(result.segments.length,0);
});
test('ambient traffic is wired as bounded gameplay scenery with player collision proxies, not QA fleet simulation',()=>{
 assert.match(main,/createOpenWorldTrafficPlan\(openWorldLayout\.ribbons\.map\(ribbon=>ribbon\.points\)/);
 assert.match(main,/setWorldEnvironmentState\('ambientTraffic',\{plan:trafficPlan,body,cabin,wheels,headlights,taillights/);
 assert.ok(main.includes('sampleOpenWorldTraffic(ambientTraffic.plan,getWorldEnvironmentTime(),player)'));
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_TRAFFIC_COLLIDERS=createOpenWorldTrafficColliders\(samples\)/);
 assert.match(main,/sampleTrafficHeadlightResponse\(\{nightBlend:light\.nightBlend/);
 assert.ok(main.includes("getCommittedWorldResource('collision')?.setDynamic(getOpenWorldCollisionRegistries().OPEN_WORLD_TRAFFIC_COLLIDERS)"));
 assert.match(main,/const ambientTraffic=getWorldEnvironmentState\('ambientTraffic'\)/);
 assert.match(main,/setWorldEnvironmentState\('collisionRegistries',createWorldCollisionRegistries\(\)\)/);
 assert.doesNotMatch(main,/createOpenWorldTestFleet|openWorldTestFleetWorker/);
 assert.match(html,/ambient-road-traffic-integration-1/);
});
