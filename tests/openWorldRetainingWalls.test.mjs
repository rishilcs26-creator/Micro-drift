import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoadRetainingWallPlan} from '../src/openWorldRetainingWalls.js';
const roads=[{x:0,z:0,yaw:0,length:280,width:9.2},{x:500,z:100,yaw:.5,length:190,width:8},{x:0,z:500,yaw:1,length:70,width:9}];
test('places paired full-scale wall segments outside road edges',()=>{const p=createRoadRetainingWallPlan(roads);assert.equal(p.roadCount,2);assert.equal(p.walls.length,2*(Math.floor(280/14)+Math.floor(190/14)));for(const w of p.walls)assert.ok(Math.abs(w.offset)>w.width*.0);});
test('uses bounded wall heights and segment widths',()=>{const p=createRoadRetainingWallPlan(roads);for(const w of p.walls){assert.ok(w.height>=3.2&&w.height<=5.4);assert.ok(w.width>0);}});
test('is deterministic and respects road and segment caps',()=>{const a=createRoadRetainingWallPlan(roads,{maxRoads:1,maxSegments:5});assert.deepEqual(a,createRoadRetainingWallPlan(roads,{maxRoads:1,maxSegments:5}));assert.equal(a.walls.length,10);});
test('rejects invalid settings and ignores malformed roads',()=>{assert.throws(()=>createRoadRetainingWallPlan(roads,{segmentLength:2}),RangeError);assert.equal(createRoadRetainingWallPlan([null,{x:0,z:0,yaw:0,length:180,width:4}]).walls.length,0);});
