import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRoadDrainageScourChannelPlan} from '../src/openWorldDrainageScour.js';
const culverts=[{x:20,z:-15,yaw:0,pipeLength:28,groundElevation:8},{x:-30,z:40,yaw:Math.PI/2,pipeLength:30,groundElevation:4}];

test('builds two bounded scour channels per valid culvert with a connected indexed ribbon',()=>{
 const plan=createRoadDrainageScourChannelPlan(culverts,{maxChannels:4,rows:8,columns:6,terrainHeightAt:(x,z)=>x*.04+z*.02});
 assert.equal(plan.channelCount,4);
 assert.equal(plan.vertexCount,4*9*7);
 assert.equal(plan.triangleCount,4*8*6*2);
 assert.equal(plan.positions.length,plan.vertexCount*3);
 assert.equal(plan.colors.length,plan.vertexCount*3);
 assert.equal(plan.indices.length,plan.triangleCount*3);
 assert.ok(plan.positions.every(Number.isFinite));
 assert.ok(plan.colors.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 assert.ok(plan.indices.every(i=>Number.isInteger(i)&&i>=0&&i<plan.vertexCount));
});

test('channel direction follows downhill terrain while continuing away from both culvert mouths',()=>{
 const plan=createRoadDrainageScourChannelPlan([culverts[0]],{terrainHeightAt:(x,z)=>x*.12+z*.015});
 assert.equal(plan.channelCount,2);
 for(const channel of plan.channels){
  const outward=channel.end===1?1:-1;
  const dot=channel.directionX*outward;
  assert.ok(dot>=.17,'channel must continue away from the road edge');
  assert.ok(channel.length===24&&channel.width===5.4);
 }
});

test('flat or invalid terrain samples safely fall back to outward flow and culvert datum',()=>{
 const flat=createRoadDrainageScourChannelPlan([culverts[0]],{terrainHeightAt:()=>NaN});
 assert.equal(flat.channelCount,2);
 for(const channel of flat.channels){
  assert.ok(channel.directionX*(channel.end===1?1:-1)>.999);
  const first=channel.baseVertex*3;
  assert.ok(Math.abs(flat.positions[first+1]-8-.014)<.03);
 }
});

test('planner is deterministic, respects hard channel budgets and skips malformed culverts',()=>{
 const input=[...culverts,null,{x:NaN,z:0,yaw:0,pipeLength:10}];
 const a=createRoadDrainageScourChannelPlan(input,{seed:17,maxChannels:3});
 const b=createRoadDrainageScourChannelPlan(input,{seed:17,maxChannels:3});
 assert.deepEqual(a,b);
 assert.equal(a.channelCount,3);
 assert.equal(createRoadDrainageScourChannelPlan(input,{maxChannels:0}).channelCount,0);
});

test('rejects unsafe mesh dimensions and sampler configuration',()=>{
 assert.throws(()=>createRoadDrainageScourChannelPlan(culverts,{terrainHeightAt:3}),RangeError);
 assert.throws(()=>createRoadDrainageScourChannelPlan(culverts,{width:0}),RangeError);
 assert.throws(()=>createRoadDrainageScourChannelPlan(culverts,{rows:1}),RangeError);
 assert.throws(()=>createRoadDrainageScourChannelPlan(culverts,{columns:3}),RangeError);
 assert.throws(()=>createRoadDrainageScourChannelPlan(culverts,{maxChannels:65}),RangeError);
});

const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
test('runtime builds one shared vertex-coloured scour mesh using authoritative terrain samples',()=>{
 assert.match(main,/createRoadDrainageScourChannelPlan/);
 assert.match(main,/terrainHeightAt:getOpenWorldRuntimeState\(\)\.terrainHeightSampler,maxChannels:16,length:24,width:5\.4/);
 assert.match(main,/new THREE\.Float32BufferAttribute\(scour\.colors,3\)/);
 assert.match(main,/terrain-following-culvert-scour-channel-dressing/);
});
