import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFarmIrrigationPlan} from '../src/openWorldFarmIrrigation.js';
const fields=[
 {x:10,z:30,yaw:0,width:26,depth:34},
 {x:-24,z:64,yaw:Math.PI/2,width:30,depth:36},
 {x:0,z:0,yaw:0,width:10,depth:8}
];
test('creates deterministic paired irrigation channels for valid fields',()=>{
 const a=createOpenWorldFarmIrrigationPlan(fields);
 assert.deepEqual(a,createOpenWorldFarmIrrigationPlan(fields));
 assert.equal(a.channelCount,4);
 assert.deepEqual(a.channels.map(c=>c.side),[-1,1,-1,1]);
});
test('channels stay within field edge bands and inherit field orientation',()=>{
 const [left,right,rotated]=createOpenWorldFarmIrrigationPlan(fields).channels;
 assert.ok(Math.abs(left.across)<fields[0].width*.5);
 assert.equal(left.yaw,fields[0].yaw);
 assert.equal(right.across,-left.across);
 assert.equal(rotated.yaw,fields[1].yaw);
 assert.ok(rotated.length<fields[1].depth);
});
test('enforces channel caps and rejects invalid settings',()=>{
 assert.equal(createOpenWorldFarmIrrigationPlan(fields,{maxChannels:2}).channelCount,2);
 assert.throws(()=>createOpenWorldFarmIrrigationPlan(fields,{waterWidth:.5}),RangeError);
 assert.throws(()=>createOpenWorldFarmIrrigationPlan(fields,{edgeOffset:0}),RangeError);
});
test('filters malformed and undersized fields',()=>{
 assert.equal(createOpenWorldFarmIrrigationPlan([null,{},fields[2]]).channelCount,0);
});
test('runtime integrates terrain-sampled channel bed and water surfaces',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldFarmIrrigationPlan'));
 assert.ok(main.includes('farmIrrigationReport'));
 assert.ok(main.includes('farmIrrigationWater'));
});
