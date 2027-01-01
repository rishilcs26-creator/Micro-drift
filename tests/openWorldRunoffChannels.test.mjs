import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoadRunoffPlan} from '../src/openWorldRunoffChannels.js';
const roads=Array.from({length:8},(_,i)=>({x:i*140,z:-20,yaw:i*.17,length:130-i*3,width:10}));

test('creates paired bounded runoff channels on both sides of selected roads',()=>{
 const p=createRoadRunoffPlan(roads,{maxRoads:4});
 assert.equal(p.roadCount,4);assert.equal(p.channelCount,8);
 assert.equal(p.vertexCount,8*17*3);assert.equal(p.triangleCount,8*16*4);
 assert.deepEqual(p.channels.map(c=>c.side),[-1,1,-1,1,-1,1,-1,1]);
});

test('keeps both channels outside the road edge with the configured clearance',()=>{
 const r=roads[0],p=createRoadRunoffPlan([r],{maxRoads:1,innerOffset:2.5,outerOffset:6.5});
 for(const channel of p.channels){
  const start=channel.vertexStart*3;
  const x=p.positions[start],z=p.positions[start+2];
  const signed=(x-r.x)*Math.cos(r.yaw)-(z-r.z)*Math.sin(r.yaw);
  assert.equal(Math.sign(signed),channel.side);
  assert.ok(Math.abs(signed)>=r.width/2+2.49);
 }
});

test('samples terrain at every cross-section and depresses only the swale bottom',()=>{
 const p=createRoadRunoffPlan([roads[0]],{maxRoads:1,terrainHeightAt:(x,z)=>3+x*.01-z*.02});
 for(let i=0;i<p.positions.length;i+=9){
  const x=p.positions[i+3],z=p.positions[i+5],bottom=p.positions[i+4];
  assert.ok(Math.abs(bottom-(3+x*.01-z*.02))<=.421);
  const left=p.positions[i+1],right=p.positions[i+7];
  assert.ok(Number.isFinite(left)&&Number.isFinite(right));
 }
 const endpoint=createRoadRunoffPlan([roads[0]],{maxRoads:1,depth:.4});
 assert.equal(endpoint.positions[1],-.105);
});

test('is deterministic and terrain callback is applied to both sides',()=>{
 const a=createRoadRunoffPlan(roads,{seed:4,terrainHeightAt:()=>7});
 const b=createRoadRunoffPlan(roads,{seed:4,terrainHeightAt:()=>7});
 assert.deepEqual(a,b);
 assert.ok(a.positions.filter((_,i)=>i%3===1).every(y=>y<=7));
});

test('rejects invalid geometry and ignores malformed or short roads',()=>{
 assert.throws(()=>createRoadRunoffPlan(roads,{depth:-1}),/invalid/);
 assert.throws(()=>createRoadRunoffPlan(roads,{terrainHeightAt:2}),/invalid/);
 assert.equal(createRoadRunoffPlan([{x:0,z:0,yaw:0,length:2,width:5}]).roadCount,0);
});
