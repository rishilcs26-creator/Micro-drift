import test from 'node:test';
import assert from 'node:assert/strict';
import { createOpenWorldArchitecturePlan, getOpenWorldArchitectureProfile, OPEN_WORLD_ARCHITECTURE_IDS } from '../src/openWorldArchitecture.js';
const roads=[{x:0,z:0,length:180,width:9.2,yaw:Math.PI/2},{x:0,z:110,length:140,width:9.2,yaw:0}];
const districts=[{id:'depot',kind:'garage',x:130,z:40},{id:'tower',kind:'tower',x:-130,z:40},{id:'garden',kind:'garden',x:130,z:-130},{id:'stunt',kind:'stunt',x:-130,z:-130}];
test('architecture plan is deterministic and uses full-size building dimensions',()=>{
 const a=createOpenWorldArchitecturePlan({roads,districts,seed:9}),b=createOpenWorldArchitecturePlan({roads,districts,seed:9});
 assert.deepEqual(a,b);assert.ok(a.buildings.length>=8);
 assert.ok(a.buildings.every(item=>item.width>=13&&item.height>=7&&item.depth>=16));
});
test('building footprints maintain a road safety margin',()=>{
 const plan=createOpenWorldArchitecturePlan({roads,districts,seed:9});
 assert.ok(plan.buildings.every(item=>item.clearance>=7));
});
test('invalid plan inputs are rejected',()=>{
 assert.throws(()=>createOpenWorldArchitecturePlan({roads:null,districts}),TypeError);
 assert.throws(()=>createOpenWorldArchitecturePlan({roads,districts,seed:1.5}),TypeError);
});

test('all eleven destinations receive unique architectural styles and material palettes',()=>{
 assert.equal(OPEN_WORLD_ARCHITECTURE_IDS.length,11);
 const profiles=OPEN_WORLD_ARCHITECTURE_IDS.map(id=>getOpenWorldArchitectureProfile(id));
 assert.equal(new Set(profiles.map(profile=>profile.style)).size,11);
 assert.ok(profiles.every(profile=>Number.isInteger(profile.wall)&&Number.isInteger(profile.roof)&&Number.isInteger(profile.stone)));
 assert.ok(profiles.every(Object.isFrozen));
});
test('destination identity is preserved on every generated building',()=>{
 const plans=OPEN_WORLD_ARCHITECTURE_IDS.map(destinationId=>createOpenWorldArchitecturePlan({roads,districts,seed:9,destinationId}));
 assert.ok(plans.every(plan=>plan.buildings.length>=8));
 assert.ok(plans.every(plan=>plan.buildings.every(building=>building.style===getOpenWorldArchitectureProfile(plan.destinationId).style)));
 assert.equal(new Set(plans.map(plan=>plan.style)).size,11);
});
test('unknown destination architecture falls back deterministically to Alpine lodge',()=>{
 assert.deepEqual(getOpenWorldArchitectureProfile('unknown'),getOpenWorldArchitectureProfile('desk'));
});
