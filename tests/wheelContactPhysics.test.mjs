import test from 'node:test';
import assert from 'node:assert/strict';
import {solveFourWheelContacts} from '../src/wheelContactPhysics.js';
const ramp={x:0,z:0,yaw:0,width:5,length:8,height:1.2};
test('four independent wheel patches return finite ground contacts',()=>{
 const contacts=solveFourWheelContacts({x:0,z:0,yaw:0,height:0},{ramps:[]});
 assert.equal(contacts.length,4);for(const c of contacts){assert.ok(Number.isFinite(c.x));assert.equal(c.height,0);assert.ok(c.load>=.15&&c.load<=1.65);}
});
test('front and rear wheel contacts follow ramp height independently',()=>{
 const contacts=solveFourWheelContacts({x:0,z:0,yaw:0,height:.2},{ramps:[ramp]});
 assert.equal(contacts.length,4);assert.notEqual(contacts[0].height,contacts[1].height);
 assert.ok(contacts.every(c=>c.normalY>0&&c.normalY<=1));
});
test('wheel contact layout rotates with vehicle yaw',()=>{
 const c=solveFourWheelContacts({x:0,z:0,yaw:Math.PI/2,height:0});
 assert.ok(Math.abs(c[0].x-c[1].x)>1);assert.ok(Math.abs(c[0].z-c[1].z)<.01);
});
test('invalid vehicle pose and wheel geometry recover to finite contact patches',()=>{
 const contacts=solveFourWheelContacts({x:NaN,z:Infinity,yaw:NaN,height:Infinity},{wheelbase:0,trackWidth:NaN,wheelRadius:-1});
 assert.equal(contacts.length,4);
 for(const c of contacts)for(const value of Object.values(c))assert.ok(Number.isFinite(value));
});
test('malformed ramp dimensions are ignored without corrupting wheel contacts',()=>{
 const bad=[{...ramp,width:0},{...ramp,length:-1},{...ramp,height:NaN},{...ramp,width:Infinity}];
 const actual=solveFourWheelContacts({x:0,z:0,yaw:0,height:0},{ramps:bad});
 const baseline=solveFourWheelContacts({x:0,z:0,yaw:0,height:0},{ramps:[]});
 assert.deepEqual(actual,baseline);
});
test('non-finite or throwing terrain samples fall back to a stable flat contact',()=>{
 for(const sampler of [()=>NaN,()=>Infinity,()=>{throw new Error('terrain sample failed');}]){
  const contacts=solveFourWheelContacts({x:2,z:3,yaw:.4,height:0},{terrainHeightAt:sampler});
  assert.equal(contacts.length,4);
  for(const c of contacts){assert.equal(c.height,0);assert.equal(c.normalY,1);assert.ok(Number.isFinite(c.compression));}
 }
});
test('ramp normal is used only when the ramp supplies the highest contact surface',()=>{
 const lowRamp=solveFourWheelContacts({x:0,z:0,yaw:0,height:0},{ramps:[{...ramp,height:.001}],terrainHeightAt:(x,z)=>Math.hypot(x-ramp.x,z-ramp.z)<1e-9?0:.02});
 assert.ok(lowRamp.every(c=>c.height===.02&&c.normalY===1));
 const onRamp=solveFourWheelContacts({x:0,z:0,yaw:0,height:0},{ramps:[ramp]});
 assert.ok(onRamp.every(c=>c.normalY<1));
});

test('wheel compression is relative to the shared ground elevation, not world zero',()=>{
 const flat=solveFourWheelContacts({x:0,z:0,yaw:0,height:0},{terrainHeightAt:()=>0});
 const hill=solveFourWheelContacts({x:0,z:0,yaw:0,height:0},{terrainHeightAt:()=>24});
 assert.ok(hill.every(contact=>contact.height===24));
 assert.ok(hill.every((contact,index)=>Math.abs(contact.compression-flat[index].compression)<1e-9));
 assert.ok(hill.every((contact,index)=>Math.abs(contact.load-flat[index].load)<1e-9));
});

test('wheel contacts follow a sloped heightfield and include ramp elevation above local terrain',()=>{
 const terrainHeightAt=(x,z)=>12+z*.08;
 const contacts=solveFourWheelContacts({x:0,z:0,yaw:0,height:0},{terrainHeightAt});
 assert.ok(contacts[1].height>contacts[0].height,'front contacts sample the uphill grade');
 assert.ok(contacts.every(contact=>contact.normalY<1&&contact.normalY>0));
 const rampContacts=solveFourWheelContacts({x:0,z:0,yaw:0,height:0},{ramps:[ramp],terrainHeightAt:()=>24});
 assert.ok(rampContacts.some(contact=>contact.height>24),'ramp surface is offset from its local terrain base');
});
