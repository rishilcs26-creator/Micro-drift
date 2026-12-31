import test from 'node:test';
import assert from 'node:assert/strict';
import { applyDestinationLoopHandoff } from '../src/destinationLoopHandoff.js';
function fixture(){
 const engine={x:2,z:3,yaw:0,vx:12,vz:0,speed:12,rpm:5100,gear:3,boostCharge:42,damage:.12,tireCondition:[.9,.8,.95,.85],brakeTemperature:[100,110,105,115],height:2,verticalVelocity:3,grounded:false,airborne:true};
 const car={position:{set(x,y,z){this.x=x;this.y=y;this.z=z;}},rotation:{set(x,y,z){this.x=x;this.y=y;this.z=z;}}};
 const state={speed:0,yaw:0,rpm:0,gear:0};return {engine,car,state};
}
const gate={x:0,z:5000,entryYaw:Math.PI};
test('handoff changes pose while preserving powertrain and condition state',()=>{
 const f=fixture(),before={rpm:f.engine.rpm,gear:f.engine.gear,boostCharge:f.engine.boostCharge,damage:f.engine.damage,tires:[...f.engine.tireCondition],brakes:[...f.engine.brakeTemperature]};
 const result=applyDestinationLoopHandoff({...f,inboundGate:gate,terrainHeightAt:()=>17,inwardOffset:40});
 assert.equal(result.x,0);assert.equal(result.z,4960);assert.equal(f.engine.yaw,Math.PI);
 assert.ok(Math.abs(f.engine.vx+12)<1e-9);assert.ok(Math.abs(f.engine.vz)<1e-9);
 assert.deepEqual({rpm:f.engine.rpm,gear:f.engine.gear,boostCharge:f.engine.boostCharge,damage:f.engine.damage,tires:f.engine.tireCondition,brakes:f.engine.brakeTemperature},{...before,tires:before.tires,brakes:before.brakes});
 assert.equal(f.engine.height,0);assert.equal(f.engine.verticalVelocity,0);assert.equal(f.engine.grounded,true);
 assert.equal(f.car.position.y,17.08);assert.equal(f.state.gear,3);
});
test('handoff rotates velocity by the inbound heading delta',()=>{
 const f=fixture();f.engine.vx=0;f.engine.vz=8;f.engine.yaw=Math.PI/2;
 const result=applyDestinationLoopHandoff({...f,inboundGate:{x:0,z:-5000,entryYaw:0},terrainHeightAt:()=>0});
 assert.ok(Math.abs(result.vx-8)<1e-9);assert.ok(Math.abs(result.vz)<1e-9);
});
test('invalid terrain fails before mutating engine or vehicle',()=>{
 const f=fixture(),before={...f.engine};
 assert.throws(()=>applyDestinationLoopHandoff({...f,inboundGate:gate,terrainHeightAt:()=>NaN}),/invalid elevation/);
 assert.deepEqual(f.engine,before);assert.equal(f.car.position.x,undefined);
});
test('invalid handoff input is rejected',()=>{
 const f=fixture();assert.throws(()=>applyDestinationLoopHandoff({...f,engine:null,inboundGate:{x:0,z:5000,entryYaw:0}}),/requires a live engine/);
});