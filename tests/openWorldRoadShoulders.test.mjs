import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoadShoulderRumblePlan} from '../src/openWorldRoadShoulders.js';
const roads=[{x:12,z:-8,yaw:0,length:140,width:34},{x:-4,z:20,yaw:Math.PI/2,length:90,width:30}];
test('creates paired rumble bars along selected roads',()=>{const p=createRoadShoulderRumblePlan(roads);assert.ok(p.length>0);assert.equal(p.length%2,0);});
test('keeps every bar outside asphalt with a positive gap',()=>{const p=createRoadShoulderRumblePlan([roads[0]],{maxRoads:1});for(const b of p)assert.ok(b.asphaltClearance>0);});
test('placement is deterministic and respects the instance cap',()=>{const a=createRoadShoulderRumblePlan(roads,{maxBars:40}),b=createRoadShoulderRumblePlan(roads,{maxBars:40});assert.deepEqual(a,b);assert.equal(a.length,40);});
test('rejects invalid settings and skips malformed roads',()=>{assert.throws(()=>createRoadShoulderRumblePlan(roads,{spacing:0}),RangeError);assert.doesNotThrow(()=>createRoadShoulderRumblePlan([null,{x:0,z:0,yaw:0,length:0,width:12}]));});
