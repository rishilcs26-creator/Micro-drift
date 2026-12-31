import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldDiscoveryLandmarkPlan,buildOpenWorldDiscoveryLandmarks} from '../src/openWorldDiscoveryLandmarks.js';

const stops=[{x:120,z:40,yaw:.3,length:28,width:12},{x:-220,z:80,yaw:-.8,length:30,width:12},{x:360,z:-90,yaw:1.2,length:26,width:11}];
const discoveries=stops.map((_,i)=>({id:'alpine-'+(i+1)}));
test('landmark sites are deterministic and tied to their discovery identity',()=>{
 const a=createOpenWorldDiscoveryLandmarkPlan({stops,discoveries});
 const b=createOpenWorldDiscoveryLandmarkPlan({stops,discoveries});
 assert.deepEqual(a,b);
 assert.equal(a.sites.length,3);
 assert.deepEqual(a.sites.map(x=>x.id),['alpine-1','alpine-2','alpine-3']);
 assert.deepEqual(a.sites.map(x=>x.style),[0,1,2]);
 assert.ok(a.sites.every(x=>Number.isFinite(x.x)&&Number.isFinite(x.z)));
});
test('invalid or incomplete stop records are safely excluded',()=>{
 assert.throws(()=>createOpenWorldDiscoveryLandmarkPlan({stops:null}),TypeError);
 const plan=createOpenWorldDiscoveryLandmarkPlan({stops:[stops[0],{x:NaN,z:2,yaw:0,length:20,width:8}],discoveries});
 assert.equal(plan.sites.length,1);
});
test('physical structures build all three distinct silhouettes with scenery-only boxes',()=>{
 const plan=createOpenWorldDiscoveryLandmarkPlan({stops,discoveries});
 const calls=[],materials=[];
 const addBox=(...args)=>calls.push(args);
 const mat=(...args)=>{const m={args};materials.push(m);return m;};
 const count=buildOpenWorldDiscoveryLandmarks({plan,destinationId:'pencil',scene:{name:'world'},addBox,mat});
 assert.equal(count,3);
 assert.equal(materials.length,4);
 assert.ok(calls.length>=18);
 assert.ok(calls.every(args=>args[0].name==='world'&&[1,2,3,5,6,7].every(i=>Number.isFinite(args[i]))));
});
test('empty plans are valid and missing rendering dependencies are rejected',()=>{
 assert.equal(buildOpenWorldDiscoveryLandmarks({plan:{sites:[]},addBox(){},mat(){}}),0);
 assert.throws(()=>buildOpenWorldDiscoveryLandmarks({plan:{sites:[]},mat(){}}),TypeError);
});

test('nineteen scenic discovery sites produce nineteen physical landmark structures',()=>{
 const manyStops=Array.from({length:19},(_,i)=>({x:i*80,z:600,yaw:i*.08,length:30,width:14}));
 const manyDiscoveries=manyStops.map((_,i)=>({id:'remote-'+(i+1)}));
 const plan=createOpenWorldDiscoveryLandmarkPlan({stops:manyStops,discoveries:manyDiscoveries});
 assert.equal(plan.sites.length,19);
 const calls=[],count=buildOpenWorldDiscoveryLandmarks({plan,addBox:(...args)=>calls.push(args),mat:()=>({})});
 assert.equal(count,19);
 assert.ok(calls.length>90);
});
