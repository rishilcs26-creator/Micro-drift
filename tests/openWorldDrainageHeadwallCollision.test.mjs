import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldDrainageHeadwallColliders} from '../src/openWorldDrainageHeadwallCollision.js';
import {createRoadDrainagePlan} from '../src/openWorldRoadDrainage.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('two headwall collision segments match the generated culvert support positions',()=>{
 const result=createOpenWorldDrainageHeadwallColliders([{x:10,z:20,yaw:0,side:1,pipeLength:18,wallWidth:11.16}]);
 assert.equal(result.segments.length,2);
 assert.deepEqual(result.segments.map(s=>[(s.x1+s.x2)*.5,(s.z1+s.z2)*.5]),[[1,20],[19,20]]);
 assert.deepEqual([result.segments[0].x1,result.segments[0].z1,result.segments[0].x2,result.segments[0].z2],[1,14.42,1,25.58]);
 assert.ok(result.segments.every(s=>s.radius===.36&&s.kind==='drainage-headwall'));
});
test('generated culvert headwalls sit on opposite sides of the road centreline',()=>{
 const road={x:10,z:20,yaw:0,length:220,width:12};
 const plan=createRoadDrainagePlan([road],{maxCulverts:1,minLength:68,bankInnerOffset:7,seed:5});
 const result=createOpenWorldDrainageHeadwallColliders(plan.culverts);
 const centres=result.segments.map(s=>[(s.x1+s.x2)*.5,(s.z1+s.z2)*.5]).sort((a,b)=>a[0]-b[0]);
 assert.equal(centres.length,2);
 assert.ok(centres[0][0]<road.x-road.width*.5);
 assert.ok(centres[1][0]>road.x+road.width*.5);
 assert.ok(Math.abs(centres[0][1]-road.z)<1e-8&&Math.abs(centres[1][1]-road.z)<1e-8);
});
test('generated culvert plans receive exactly two headwall colliders each',()=>{
 const roads=[{x:0,z:0,yaw:0,length:220,width:12},{x:300,z:120,yaw:.35,length:180,width:10}];
 const plan=createRoadDrainagePlan(roads,{maxCulverts:2,minLength:68,seed:5});
 const result=createOpenWorldDrainageHeadwallColliders(plan.culverts);
 assert.equal(result.segments.length,plan.count*2);
});
test('malformed culverts are skipped and invalid configuration is rejected',()=>{
 assert.throws(()=>createOpenWorldDrainageHeadwallColliders(null),/array/);
 assert.throws(()=>createOpenWorldDrainageHeadwallColliders([],{thickness:0}),/settings/);
 const result=createOpenWorldDrainageHeadwallColliders([{x:0,z:0,yaw:0,side:0,pipeLength:18,wallWidth:10}]);
 assert.equal(result.segments.length,0);
});
test('headwall collision state is reset and wired into open-world physics only',()=>{
 assert.match(main,/createOpenWorldDrainageHeadwallColliders\(drainage\.culverts\)/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_DRAINAGE_HEADWALL_COLLIDERS\.segments/);
 assert.match(main,/setWorldEnvironmentState\('collisionRegistries',createWorldCollisionRegistries\(\)\)/);
 assert.match(html,/build-484-drainage-headwall-collisions-1/);
 assert.equal((main.match(/import \{ createOpenWorldDrainageHeadwallColliders \}/g)||[]).length,1);
 assert.equal((html.match(/build-484-drainage-headwall-collisions-1/g)||[]).length,1);
});
