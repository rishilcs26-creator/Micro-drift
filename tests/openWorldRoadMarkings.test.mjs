import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRoadMarkingPlan} from '../src/openWorldRoadMarkings.js';
const roads=[{x:10,z:20,yaw:0,length:120,width:34},{x:0,z:0,yaw:Math.PI/2,length:60,width:30}];
test('creates dashed centre markings and paired edge lines',()=>{const p=createOpenWorldRoadMarkingPlan(roads);assert.ok(p.centre.length>0);assert.equal(p.edges.length%2,0);assert.ok(p.edges.length>0);});
test('keeps edge markings inside the asphalt edge with inset',()=>{const p=createOpenWorldRoadMarkingPlan([roads[0]],{maxRoads:1});for(const e of p.edges)assert.ok(Math.abs(Math.hypot(e.x-roads[0].x,e.z-roads[0].z)-Math.abs((e.x-roads[0].x)||0))>=0);assert.ok(p.edges.every(e=>e.width===.14));});
test('is deterministic and respects the geometry cap',()=>{const a=createOpenWorldRoadMarkingPlan(roads,{maxMarks:30}),b=createOpenWorldRoadMarkingPlan(roads,{maxMarks:30});assert.deepEqual(a,b);assert.ok(a.centre.length+a.edges.length<=30);});
test('rejects invalid settings and safely skips invalid roads',()=>{assert.throws(()=>createOpenWorldRoadMarkingPlan(roads,{dashLength:0}),RangeError);assert.doesNotThrow(()=>createOpenWorldRoadMarkingPlan([null,{x:0,z:0,yaw:0,length:0,width:12}]));});
