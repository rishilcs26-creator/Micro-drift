import test from 'node:test';
import assert from 'node:assert/strict';
import { updateVehicleWheelPresentation } from '../src/vehicleWheelPresentation.js';

function wheel(front,baseY=.31){
  return {
    front,brakeHeat:0,
    mesh:{rotation:{x:0,y:0},position:{y:0},userData:{referenceBaseY:baseY}},
    brakeGlow:{visible:false,material:{emissiveIntensity:0,opacity:0}}
  };
}
const snapshot={speed:12,suspension:[{travel:.1},{travel:.2},{travel:.15},{travel:.05}]};

test('wheel presentation applies the physics snapshot without changing it',()=>{
  const wheels=[wheel(true),wheel(false),wheel(true),wheel(false)];
  const sim=structuredClone(snapshot);
  updateVehicleWheelPresentation({wheels,sim,state:{steer:.5,brake:false,handbrake:false},dt:.1,suspensionTravel:.2});
  assert.ok(Math.abs(wheels[0].mesh.rotation.x-12*.1/.28)<1e-9);
  assert.equal(wheels[0].mesh.rotation.y,.24);
  assert.equal(wheels[1].mesh.rotation.y,0);
  assert.equal(wheels[0].mesh.position.y,.31+(.2*.42-.1));
  assert.deepEqual(sim,snapshot);
});

test('brake and handbrake heat are applied to the correct axles',()=>{
  const wheels=[wheel(true),wheel(false)];
  const lamps={emissiveIntensity:0};
  updateVehicleWheelPresentation({wheels,sim:{speed:24,suspension:[{travel:0},{travel:0}]},state:{steer:0,brake:false,handbrake:true},dt:.5,suspensionTravel:.2,tailLampMaterial:lamps});
  assert.equal(lamps.emissiveIntensity,1.45);
  assert.equal(wheels[0].brakeHeat,0);
  assert.ok(wheels[1].brakeHeat>0);
  assert.equal(wheels[1].brakeGlow.visible,true);
});

test('service braking heats all wheels and lights the tail lamps',()=>{
  const wheels=[wheel(true),wheel(false)];
  const lamps={emissiveIntensity:0};
  updateVehicleWheelPresentation({wheels,sim:{speed:-12,suspension:[{travel:0},{travel:0}]},state:{steer:0,brake:true,handbrake:false},dt:.25,suspensionTravel:.2,tailLampMaterial:lamps});
  assert.equal(lamps.emissiveIntensity,2.1);
  assert.ok(wheels.every(item=>item.brakeHeat>0));
});

test('missing suspension data is rejected rather than silently misaligning wheels',()=>{
  assert.throws(()=>updateVehicleWheelPresentation({wheels:[wheel(true)],sim:{speed:1,suspension:[]},state:{},dt:.016,suspensionTravel:.2}),/missing wheel suspension/);
});

test('visual wheel pivots follow their own signed angular velocities',()=>{
  const wheels=[wheel(false),wheel(true),wheel(false),wheel(true)];
  const sim={speed:12,wheelAngularVelocity:[10,20,-30,-40],suspension:[{travel:0},{travel:0},{travel:0},{travel:0}]};
  updateVehicleWheelPresentation({wheels,sim,state:{steer:0,brake:false,handbrake:false},dt:.1,suspensionTravel:.2});
  assert.deepEqual(wheels.map(item=>item.mesh.rotation.x),[1,2,-3,-4]);
});

test('reverse wheel rotation follows signed wheel angular speed instead of speed magnitude',()=>{
  const wheels=[wheel(false),wheel(true),wheel(false),wheel(true)];
  const sim={speed:8,wheelAngularVelocity:[-12,-12,-12,-12],suspension:[{travel:0},{travel:0},{travel:0},{travel:0}]};
  updateVehicleWheelPresentation({wheels,sim,state:{steer:0,brake:false,handbrake:false},dt:.25,suspensionTravel:.2});
  assert.ok(wheels.every(item=>item.mesh.rotation.x<0));
});
