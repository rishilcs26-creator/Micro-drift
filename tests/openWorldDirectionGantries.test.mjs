import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoadDirectionGantryPlan} from '../src/openWorldDirectionGantries.js';
const roads=[{x:0,z:0,yaw:0,length:260,width:9.2},{x:20,z:40,yaw:1,length:180,width:8},{x:500,z:0,yaw:.5,length:120,width:10}];
test('creates full-scale overhead gantries with safe support clearance',()=>{const p=createRoadDirectionGantryPlan(roads);assert.equal(p.length,2);assert.ok(p[0].beamHeight>=6);assert.ok(p[0].supportOffset>p[0].width/2);assert.ok(p[0].span>p[0].width);});
test('sorts long roads first and respects spacing and count caps',()=>{const p=createRoadDirectionGantryPlan(roads,{maxGantries:2,minSpacing:180});assert.equal(p.length,2);assert.equal(p[0].roadLength,260);assert.ok(Math.hypot(p[0].x-p[1].x,p[0].z-p[1].z)>=180);});
test('keeps deterministic dimensions and ignores malformed roads',()=>{assert.deepEqual(createRoadDirectionGantryPlan(roads),createRoadDirectionGantryPlan(roads));assert.equal(createRoadDirectionGantryPlan([null,{x:0,z:0,yaw:0,length:200,width:3}]).length,0);});
test('rejects invalid settings',()=>{assert.throws(()=>createRoadDirectionGantryPlan(roads,{beamHeight:4}),RangeError);assert.throws(()=>createRoadDirectionGantryPlan(roads,{maxGantries:-1}),RangeError);});
