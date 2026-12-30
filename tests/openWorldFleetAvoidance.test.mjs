import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleFleetAvoidance} from '../src/openWorldFleetAvoidance.js';

test('preserves the route-following command when no obstacles are predicted',()=>{
 const result=sampleFleetAvoidance({x:0,z:0,yaw:0,speed:10,desiredSteer:.18,currentSteer:.65,staticColliders:{segments:[],circles:[]}});
 assert.equal(result.steer,.18);
 assert.equal(result.active,false);
 assert.equal(result.risk,0);
 assert.equal(result.speedScale,1);
});

test('samples alternate steering trajectories around a static wall before contact',()=>{
 const result=sampleFleetAvoidance({x:0,z:0,yaw:0,speed:10,desiredSteer:0,staticColliders:{segments:[{x1:-12,z1:6,x2:12,z2:6,radius:.2}],circles:[]}});
 assert.ok(result.active,'avoidance should change the desired steering');
 assert.ok(Math.abs(result.steer)>.2,'the chosen path should turn around the obstruction');
 assert.ok(Math.abs(result.steer)<=1);
 assert.equal(Number.isFinite(result.risk),true);
});

test('predicts moving-neighbour occupancy and chooses a collision-free steering candidate',()=>{
 const result=sampleFleetAvoidance({x:0,z:0,yaw:0,speed:10,desiredSteer:0,neighbors:[{x:0,z:6,vx:0,vz:0}]});
 assert.ok(result.active);
 assert.ok(Math.abs(result.steer)>.2);
});


test('reports requested obstacle risk separately from residual risk after safe steering',()=>{const r=sampleFleetAvoidance({x:0,z:0,yaw:0,speed:10,desiredSteer:0,staticColliders:{segments:[{x1:-12,z1:6,x2:12,z2:6,radius:.2}],circles:[]}});assert.equal(r.active,true);assert.ok(r.requestedRisk>0);assert.equal(r.risk,r.requestedRisk);assert.ok(r.residualRisk<=r.requestedRisk);assert.equal(r.speedScale,1);});
test('reduces QA throttle when every sampled trajectory remains obstructed',()=>{
 const result=sampleFleetAvoidance({x:0,z:0,yaw:0,speed:10,desiredSteer:0,staticColliders:{segments:[],circles:[{x:0,z:6,radius:30}]}});
 assert.ok(result.risk>0);
 assert.ok(result.speedScale>=.25&&result.speedScale<1);
});

test('handles circles, reverse direction and malformed optional obstacles safely',()=>{
 const circle=sampleFleetAvoidance({x:0,z:0,yaw:0,speed:8,desiredSteer:0,staticColliders:{segments:[],circles:[{x:0,z:6,radius:1}]}});
 assert.ok(circle.active);
 const reverse=sampleFleetAvoidance({x:0,z:0,yaw:0,speed:-8,desiredSteer:0,staticColliders:{segments:[{x1:-5,z1:-6,x2:5,z2:-6,radius:.2}],circles:[]}});
 assert.ok(reverse.active,'reverse path should avoid an obstruction behind the vehicle');
 assert.ok(Number.isFinite(reverse.steer));
 const malformed=sampleFleetAvoidance({x:NaN,z:0,yaw:0,speed:0,desiredSteer:.2});
 assert.equal(malformed.steer,.2);
});
