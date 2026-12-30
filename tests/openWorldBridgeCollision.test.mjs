import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldBridgeColliders} from '../src/openWorldBridgeCollision.js';
import {buildBridgePlan} from '../src/roadsideInfrastructure.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('bridge support piers become two oriented collision circles per bridge',()=>{
 const result=createOpenWorldBridgeColliders([{x:10,z:20,yaw:0,supportOffset:6}]);
 assert.equal(result.segments.length,0);assert.equal(result.circles.length,2);
 assert.deepEqual(result.circles.map(p=>[p.x,p.z]),[[4,20],[16,20]]);
 assert.ok(result.circles.every(p=>p.radius===.34&&p.kind==='bridge-pier'));
});
test('bridge pier colliders follow the generated bridge plan',()=>{
 const plan=buildBridgePlan([{x:0,z:0,yaw:Math.PI/2,length:60,width:12}],{maxStructures:1,minLength:24,minSpacing:34,shoulder:1.35,clearance:5.2});
 const result=createOpenWorldBridgeColliders(plan);
 assert.equal(result.circles.length,plan.length*2);
 assert.ok(result.circles.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)));
});
test('invalid bridge plans and collision radii are rejected while malformed entries are skipped',()=>{
 assert.throws(()=>createOpenWorldBridgeColliders(null),TypeError);
 assert.throws(()=>createOpenWorldBridgeColliders([],{radius:0}),RangeError);
 assert.equal(createOpenWorldBridgeColliders([{x:NaN,z:0,yaw:0,supportOffset:4}]).circles.length,0);
});
test('bridge pier colliders are reset and wired only into open-world physics',()=>{
 assert.match(main,/OPEN_WORLD_BRIDGE_COLLIDERS=openWorldLayout\?createOpenWorldBridgeColliders\(bridgePlan\):\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/OPEN_WORLD_BRIDGE_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/OPEN_WORLD_BRIDGE_COLLIDERS\.circles/);
 assert.match(html,/build-479-open-world-bridge-pier-collisions-1/);
});
