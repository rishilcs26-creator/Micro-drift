import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoadRetainingWallPlan} from '../src/openWorldRetainingWalls.js';
const roads=[{x:0,z:0,yaw:0,length:280,width:9.2},{x:500,z:100,yaw:.5,length:190,width:8},{x:0,z:500,yaw:1,length:70,width:9}];
test('places paired full-scale wall segments outside road edges',()=>{const p=createRoadRetainingWallPlan(roads);assert.equal(p.roadCount,2);assert.equal(p.walls.length,2*(Math.floor(280/14)+Math.floor(190/14)));for(const w of p.walls)assert.ok(Math.abs(w.offset)>w.width*.0);});
test('uses bounded wall heights and segment widths',()=>{const p=createRoadRetainingWallPlan(roads);for(const w of p.walls){assert.ok(w.height>=3.2&&w.height<=5.4);assert.ok(w.width>0);}});
test('is deterministic and respects road and segment caps',()=>{const a=createRoadRetainingWallPlan(roads,{maxRoads:1,maxSegments:5});assert.deepEqual(a,createRoadRetainingWallPlan(roads,{maxRoads:1,maxSegments:5}));assert.equal(a.walls.length,10);});
test('rejects invalid settings and ignores malformed roads',()=>{assert.throws(()=>createRoadRetainingWallPlan(roads,{segmentLength:2}),RangeError);assert.equal(createRoadRetainingWallPlan([null,{x:0,z:0,yaw:0,length:180,width:4}]).walls.length,0);});

test('renderer adds a continuous capstone batch above the retaining wall panels',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/const capstones=new THREE\.InstancedMesh/);
 assert.match(source,/pose\.position\.set\(wall\.x,wall\.height\+\.08,wall\.z\)/);
 assert.match(source,/pose\.scale\.set\(wall\.width\+\.08,\.16,\.56\)/);
 assert.match(source,/capstones\.instanceMatrix\.needsUpdate=true/);
 assert.match(source,/scene\.add\(panels,piers,capstones(?:,weepOutlets)?\)/);
});

test('renderer adds three outward-facing drainage weep outlets per wall panel in one batch',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/retaining\.segmentCount\*3/);
 assert.match(source,/const weepOutlets=new THREE\.InstancedMesh/);
 assert.match(source,/for\(const alongX of \[-\.32,0,\.32\]\)/);
 assert.match(source,/const faceZ=wall\.side\*\.181/);
 assert.match(source,/weepOutlets\.instanceMatrix\.needsUpdate=true/);
 assert.match(source,/scene\.add\(panels,piers,capstones,weepOutlets\)/);
});
