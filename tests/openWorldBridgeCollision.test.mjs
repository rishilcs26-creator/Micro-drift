import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldBridgeColliders} from '../src/openWorldBridgeCollision.js';
import {buildBridgePlan} from '../src/roadsideInfrastructure.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('bridge piers become two oriented collision circles per structure',()=>{
 const result=createOpenWorldBridgeColliders([{x:10,z:20,yaw:0,supportOffset:6}]);
 assert.equal(result.circles.length,2);
 assert.deepEqual(result.circles.map(p=>[p.x,p.z]),[[4,20],[16,20]]);
 assert.ok(result.circles.every(p=>p.radius===.34&&p.kind==='bridge-pier'));
});
test('generated bridge plans receive two bounded pier colliders each',()=>{
 const plan=buildBridgePlan([{x:0,z:0,yaw:Math.PI/2,length:60,width:12}],{maxStructures:1,minLength:24,minSpacing:34,shoulder:1.35,clearance:5.2});
 const result=createOpenWorldBridgeColliders(plan,{maxStructures:1});
 assert.equal(result.circles.length,plan.length*2);
 assert.ok(result.circles.length<=2);
});
test('invalid plans and limits are rejected while malformed records fail closed',()=>{
 assert.throws(()=>createOpenWorldBridgeColliders(null),TypeError);
 assert.throws(()=>createOpenWorldBridgeColliders([],{radius:0}),RangeError);
 assert.equal(createOpenWorldBridgeColliders([{x:NaN,z:0,yaw:0,supportOffset:4}]).circles.length,0);
});
test('bridge piers reset and enter open-world physics only',()=>{
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_BRIDGE_COLLIDERS=openWorldLayout\?createOpenWorldBridgeColliders\(bridgePlan\):\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_BRIDGE_COLLIDERS\.circles/);
 assert.match(html,/road-bridge-pier-colliders-1/);
});
