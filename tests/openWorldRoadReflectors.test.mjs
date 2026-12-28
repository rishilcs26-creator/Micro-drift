import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoadReflectorPlan} from '../src/openWorldRoadReflectors.js';
const roads=Array.from({length:9},(_,i)=>({x:i*160,z:10,yaw:i*.12,length:160-i*4,width:12}));
test('creates paired delineators on selected full-scale roads',()=>{const p=createRoadReflectorPlan(roads,{maxRoads:3,spacing:24});assert.equal(p.roadCount,3);assert.ok(p.count>0);assert.equal(p.posts.filter(x=>x.side===-1).length,p.posts.filter(x=>x.side===1).length);});
test('keeps every post outside the asphalt edge',()=>{const p=createRoadReflectorPlan([roads[0]],{maxRoads:1,edgeOffset:3.2});for(const q of p.posts){const lateral=Math.abs((q.x-roads[0].x)*Math.cos(q.yaw)-(q.z-roads[0].z)*Math.sin(q.yaw));assert.ok(lateral>=roads[0].width/2+3.19);}});
test('is deterministic and respects the global post cap',()=>{assert.deepEqual(createRoadReflectorPlan(roads,{seed:8}),createRoadReflectorPlan(roads,{seed:8}));assert.ok(createRoadReflectorPlan(roads,{maxPosts:17}).count<=17);});
test('rejects invalid settings and ignores malformed roads',()=>{assert.throws(()=>createRoadReflectorPlan(roads,{spacing:0}),/invalid/);assert.equal(createRoadReflectorPlan([{x:0,z:0,yaw:0,length:3,width:5}]).count,0);});
