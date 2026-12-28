import test from 'node:test';
import assert from 'node:assert/strict';
import {createEmergencyShoulderPlan} from '../src/openWorldEmergencyShoulders.js';
const paths=[{points:[[0,0],[0,100]],width:9.2},{points:[[20,0],[20,80]],width:8,closed:false}];
test('creates full-width paved shoulder bands around eligible roads',()=>{const p=createEmergencyShoulderPlan(paths);assert.equal(p.length,2);assert.equal(p[0].shoulderWidth,15.6);assert.equal(p[0].extraWidth,6.4);});
test('preserves path geometry and closed state',()=>{const p=createEmergencyShoulderPlan([{...paths[0],closed:true}]);assert.equal(p[0].closed,true);assert.deepEqual(p[0].points,paths[0].points);});
test('is deterministic and respects road count cap',()=>{assert.deepEqual(createEmergencyShoulderPlan(paths,{maxRoads:1}),createEmergencyShoulderPlan(paths,{maxRoads:1}));assert.equal(createEmergencyShoulderPlan(paths,{maxRoads:1}).length,1);});
test('rejects invalid settings and filters malformed paths',()=>{assert.throws(()=>createEmergencyShoulderPlan(paths,{extraWidth:0}),RangeError);assert.equal(createEmergencyShoulderPlan([null,{points:[[0,0]],width:10}]).length,0);});
