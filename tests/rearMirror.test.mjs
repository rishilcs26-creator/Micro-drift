import test from 'node:test';
import assert from 'node:assert/strict';
import {collectRearMirrorContacts} from '../src/rearMirror.js';
test('rear mirror includes every rival and traffic vehicle behind player',()=>{
 const contacts=collectRearMirrorContacts({playerX:0,playerZ:0,yaw:0,rivals:[{engine:{x:0,z:-12}},{engine:{x:4,z:-30}}],traffic:[{x:-3,z:-18}]});
 assert.equal(contacts.length,3);assert.equal(contacts[0].behind,-30);assert.equal(contacts[0].label,'RIVAL');assert.equal(contacts[2].label,'RIVAL');
});
test('rear mirror excludes forward and out-of-range contacts',()=>{
 const contacts=collectRearMirrorContacts({playerX:0,playerZ:0,yaw:0,rivals:[{engine:{x:0,z:12}},{engine:{x:0,z:-150}}],traffic:[{x:0,z:-10}]});
 assert.equal(contacts.length,1);assert.equal(contacts[0].label,'TRAFFIC');
});
test('rear mirror transforms lateral offsets with vehicle yaw',()=>{
 const contacts=collectRearMirrorContacts({playerX:0,playerZ:0,yaw:Math.PI/2,traffic:[{x:-10,z:2}]});
 assert.equal(contacts.length,1);assert.ok(Math.abs(contacts[0].behind+10)<1e-8);assert.ok(Math.abs(contacts[0].lateral-2)<1e-8);
});
test('malformed world samples are ignored',()=>{
 const contacts=collectRearMirrorContacts({rivals:[{engine:{x:NaN,z:0}}],traffic:[{x:Infinity,z:0},{x:0,z:-4}]});
 assert.equal(contacts.length,1);
});
