import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldLoadingCanopyPlan} from '../src/openWorldLoadingCanopies.js';
const docks=[
 {x:10,z:20,yaw:0,width:12,depth:4.4,frontOffset:12.2,platformHeight:.72},
 {x:-30,z:45,yaw:Math.PI/2,width:10,depth:4.4,frontOffset:12.2,platformHeight:.72},
 {x:0,z:0,yaw:0,width:4,depth:4,frontOffset:2,platformHeight:.7},
 null
];
test('plans deterministic canopies over valid loading docks only',()=>{
 const a=createOpenWorldLoadingCanopyPlan(docks);
 assert.deepEqual(a,createOpenWorldLoadingCanopyPlan(docks));
 assert.equal(a.canopyCount,2);
 assert.equal(a.canopies[0].width,14.2);
 assert.ok(Math.abs(a.canopies[0].frontOffset-14.4)<1e-9);
});
test('keeps canopy roofs above vehicle clearance and posts inside roof corners',()=>{
 const [a,b]=createOpenWorldLoadingCanopyPlan(docks).canopies;
 assert.ok(a.clearHeight>4.5);
 assert.ok(a.postInset<a.width*.5&&a.postInset<a.depth*.5);
 assert.equal(b.yaw,Math.PI/2);
});
test('caps output and validates canopy configuration',()=>{
 assert.equal(createOpenWorldLoadingCanopyPlan([...docks,...docks],{maxCanopies:1}).canopyCount,1);
 assert.throws(()=>createOpenWorldLoadingCanopyPlan(docks,{maxCanopies:129}),RangeError);
 assert.throws(()=>createOpenWorldLoadingCanopyPlan(docks,{roofHeight:2}),RangeError);
});
test('ignores malformed and undersized dock records',()=>{
 assert.equal(createOpenWorldLoadingCanopyPlan([null,{}, {x:0,z:0,yaw:0,width:4,depth:4,frontOffset:2,platformHeight:.7}]).canopyCount,0);
});
test('runtime builds canopies in the streamed architecture detail cell',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldLoadingCanopyPlan/);
 assert.match(main,/loadingCanopyRoof/);assert.match(main,/loadingCanopyFrame/);
});
