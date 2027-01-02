import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createMountainStreamDriftwoodPlan} from '../src/openWorldMountainStreamDriftwood.js';
import {sampleContinuousMountainBeltSurface} from '../src/openWorldMountainSurface.js';
import {distanceToRoadEnvelope} from '../src/openWorldRoadSafety.js';
const angularSegments=96,radialSegments=16,innerRadius=100,outerRadius=300,positions=[];
for(let r=0;r<=radialSegments;r++)for(let a=0;a<=angularSegments;a++){const radius=innerRadius+(outerRadius-innerRadius)*r/radialSegments,angle=a/angularSegments*Math.PI*2;positions.push(Math.cos(angle)*radius,28,Math.sin(angle)*radius);}
const terrainSurfacePlan={positions,angularSegments,radialSegments,innerRadius,outerRadius};
const points=Array.from({length:28},(_,i)=>{const a=-.23+i*.017,r=205;return{x:Math.cos(a)*r,y:28.32,z:Math.sin(a)*r};});
const args={paths:[{width:4.8,points}],terrainSurfacePlan,seed:41,maxLogs:12};
test('driftwood placement is deterministic, bounded and terrain-seated',()=>{const a=createMountainStreamDriftwoodPlan(args),b=createMountainStreamDriftwoodPlan(args);assert.deepEqual(a,b);assert.ok(a.count>0&&a.count<=12);for(const log of a.logs){assert.ok(Number.isFinite(log.y+log.pitch+log.yaw));assert.ok(log.length>=2.4&&log.length<=6.8);const before=points[log.pointIndex-2],after=points[log.pointIndex+2],dx=after.x-before.x,dz=after.z-before.z,len=Math.hypot(dx,dz),tx=dx/len,tz=dz/len;for(const s of [-.5,0,.5]){const surface=sampleContinuousMountainBeltSurface(terrainSurfacePlan,log.x+tx*log.length*s,log.z+tz*log.length*s);assert.ok(surface);assert.ok(surface.slope<=24);}}});
test('rejects road envelopes at log centre and both ends',()=>{const road={x:205,z:0,length:200,width:12,yaw:Math.PI/2},p=createMountainStreamDriftwoodPlan({...args,roads:[road],roadClearance:30});for(const log of p.logs){const dx=-Math.sin(log.yaw),dz=Math.cos(log.yaw);for(const s of [-.5,0,.5])assert.ok(distanceToRoadEnvelope(log.x+dx*log.length*s,log.z+dz*log.length*s,road)>=30);}});
test('validates settings and ignores malformed stream paths',()=>{assert.throws(()=>createMountainStreamDriftwoodPlan({...args,maxLogs:65}),RangeError);assert.throws(()=>createMountainStreamDriftwoodPlan({...args,maxSlope:0}),RangeError);assert.equal(createMountainStreamDriftwoodPlan({...args,paths:[null,{width:0,points:[]}]}).count,0);});
test('renderer batches driftwood into regional instanced meshes',()=>{const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');assert.match(main,/createMountainStreamDriftwoodPlan\(/);assert.match(main,/open-world-mountain-stream-driftwood-/);assert.match(main,/partitionOpenWorldInstances\(driftwoodPlan\.logs/);});
