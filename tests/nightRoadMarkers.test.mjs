import test from 'node:test';
import assert from 'node:assert/strict';
import {createNightRoadMarkerPlan,sampleNightRoadMarkerGlow} from '../src/nightRoadMarkers.js';
const roads=[{x:0,z:0,length:120,width:12,yaw:0}];
test('road markers are placed on both safe shoulders',()=>{const p=createNightRoadMarkerPlan(roads);assert.ok(p.length>0);assert.ok(p.every(m=>Math.abs(m.x)>=9.3));});
test('road marker placement is deterministic and bounded',()=>{const a=createNightRoadMarkerPlan(roads),b=createNightRoadMarkerPlan(roads);assert.deepEqual(a,b);assert.ok(a.length<=520);assert.ok(Object.isFrozen(a));});
test('invalid roads are ignored and cap is respected',()=>{assert.equal(createNightRoadMarkerPlan([null,{}, {x:0,z:0,length:4,width:8,yaw:0}]).length,0);assert.ok(createNightRoadMarkerPlan(Array(20).fill(roads[0]),{maxMarkers:30}).length<=30);});
test('marker glow follows night and rain intensity',()=>{const day=sampleNightRoadMarkerGlow(0,0),night=sampleNightRoadMarkerGlow(1,0),wet=sampleNightRoadMarkerGlow(1,1);assert.equal(day.opacity,0);assert.ok(night.opacity>day.opacity);assert.ok(wet.emissiveIntensity>night.emissiveIntensity);});
