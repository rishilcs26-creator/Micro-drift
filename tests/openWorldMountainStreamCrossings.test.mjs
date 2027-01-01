import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createMountainStreamCrossingPlan} from '../src/openWorldMountainStreamCrossings.js';
const path={id:0,width:5.2,points:[{x:-24,y:-1.68,z:0},{x:-12,y:-1.88,z:0},{x:0,y:-2.08,z:0},{x:12,y:-2.28,z:0},{x:24,y:-2.48,z:0}]};
const road={x:0,z:0,yaw:0,length:100,width:9};
const args={paths:[path],roads:[road],maxCrossings:12,bankWidth:1.8,wallThickness:.72,innerRise:2.15,roadMargin:1.6,segments:16,seed:17};

test('detects a transverse stream-road intersection and builds a closed stone arch barrel',()=>{
 const plan=createMountainStreamCrossingPlan(args);
 assert.equal(plan.crossingCount,1);
 assert.equal(plan.crossings[0].pathIndex,0);
 assert.equal(plan.crossings[0].roadIndex,0);
 assert.ok(Math.abs(plan.crossings[0].x)<1e-9&&Math.abs(plan.crossings[0].z)<1e-9);
 assert.equal(plan.crossings[0].barrelLength,12.2);
 assert.equal(plan.vertexCount,16*16+8);
 assert.equal(plan.positions.length,plan.vertexCount*3);
 assert.equal(plan.indices.length,plan.triangleCount*3);
 assert.equal(plan.triangleCount,16*8+4);
 assert.ok(plan.positions.every(Number.isFinite));
 assert.ok(plan.indices.every(i=>Number.isInteger(i)&&i>=0&&i<plan.vertexCount));
});

test('arch spans stream width and bank shelves while keeping a clear opening above water',()=>{
 const plan=createMountainStreamCrossingPlan(args),crossing=plan.crossings[0];
 assert.ok(crossing.outerHalfSpan>path.width*.5+args.bankWidth);
 assert.ok(crossing.innerRise>=1.2&&crossing.innerRise<=4);
 const ys=[];for(let i=1;i<plan.positions.length;i+=3)ys.push(plan.positions[i]);
 assert.ok(Math.max(...ys)<=-.22+1e-9);
 assert.ok(Math.max(...ys)-Math.min(...ys)>2);
});

test('rejects road-parallel channels and roads that do not cross the stream centreline',()=>{
 const parallel=createMountainStreamCrossingPlan({...args,paths:[{...path,points:path.points.map(p=>({x:p.x,y:p.y,z:p.z+20}))}],roads:[{...road,yaw:Math.PI/2}]});
 assert.equal(parallel.crossingCount,0);
 const offset=createMountainStreamCrossingPlan({...args,roads:[{...road,x:100}]});
 assert.equal(offset.crossingCount,0);
});

test('deduplicates adjacent road-segment intersections along the same stream crossing',()=>{
 const adjacent=[{...road,x:-2,length:12},{...road,x:2,length:12}];
 const plan=createMountainStreamCrossingPlan({...args,roads:adjacent});
 assert.equal(plan.crossingCount,1);
});

test('respects crossing budget and remains deterministic for fixed terrain paths and roads',()=>{
 const longPath={...path,points:Array.from({length:9},(_,i)=>({x:-240+i*60,y:-2-i*.02,z:0}))};
 const roads=Array.from({length:8},(_,i)=>({...road,x:i*60-210,z:0}));
 const p=createMountainStreamCrossingPlan({...args,paths:[longPath],roads,maxCrossings:3});
 assert.equal(p.candidateCount,8);
 assert.equal(p.crossingCount,3);
 assert.deepEqual(p,createMountainStreamCrossingPlan({...args,paths:[longPath],roads,maxCrossings:3}));
 assert.equal(createMountainStreamCrossingPlan({...args,maxCrossings:0}).crossingCount,0);
});

test('rejects malformed geometry settings and road descriptors',()=>{
 assert.throws(()=>createMountainStreamCrossingPlan({...args,bankWidth:0}),RangeError);
 assert.throws(()=>createMountainStreamCrossingPlan({...args,segments:40}),RangeError);
 assert.throws(()=>createMountainStreamCrossingPlan({...args,maxCrossings:33}),RangeError);
 assert.throws(()=>createMountainStreamCrossingPlan({...args,roads:[{x:0,z:0}]}),RangeError);
});

test('supports unrouted stream paths without creating phantom bridge structures',()=>{
 const plan=createMountainStreamCrossingPlan({...args,paths:[{...path,points:[]}]});
 assert.equal(plan.crossingCount,0);
 assert.deepEqual(plan.positions,[]);
});

test('rejects a crossing whose water surface cannot fit below the road crown',()=>{
 const highWater={...path,points:path.points.map(p=>({...p,y:p.y+3}))};
 const plan=createMountainStreamCrossingPlan({...args,paths:[highWater]});
 assert.equal(plan.crossingCount,0);
 assert.equal(plan.rejectedClearanceCount,1);
});

test('runtime integrates the bounded crossing planner and one combined arch mesh',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createMountainStreamCrossingPlan\(\{paths:streamPlan\.paths,roads:trackData\.roads,maxCrossings:12/);
 assert.match(main,/mountainStreamCrossingReport/);
 assert.match(main,/open-world-mountain-stream-stone-arch-culvert-crossings/);
});
