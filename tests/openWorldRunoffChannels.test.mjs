import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoadRunoffPlan} from '../src/openWorldRunoffChannels.js';
const roads=Array.from({length:8},(_,i)=>({x:i*140,z:-20,yaw:i*.17,length:130-i*3,width:10}));
test('creates bounded full-scale runoff channels',()=>{const p=createRoadRunoffPlan(roads,{maxRoads:4});assert.equal(p.roadCount,4);assert.equal(p.vertexCount,4*17*3);assert.equal(p.triangleCount,4*16*4);});
test('keeps channels outside the road edge',()=>{const p=createRoadRunoffPlan([roads[0]],{maxRoads:1,innerOffset:2.5,outerOffset:6.5});const r=roads[0],v=p.positions;for(let i=0;i<v.length;i+=9){const dx=v[i]-r.x,dz=v[i+2]-r.z;const lateral=Math.abs(dx*Math.cos(r.yaw)-dz*Math.sin(r.yaw));assert.ok(lateral>=r.width/2+2.49);}});
test('is deterministic and seed-selects the side',()=>{assert.deepEqual(createRoadRunoffPlan(roads,{seed:4}),createRoadRunoffPlan(roads,{seed:4}));assert.notDeepEqual(createRoadRunoffPlan(roads,{seed:4}),createRoadRunoffPlan(roads,{seed:5}));});
test('rejects invalid geometry and ignores malformed or short roads',()=>{assert.throws(()=>createRoadRunoffPlan(roads,{depth:-1}),/invalid/);assert.equal(createRoadRunoffPlan([{x:0,z:0,yaw:0,length:2,width:5}]).roadCount,0);});
