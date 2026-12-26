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
