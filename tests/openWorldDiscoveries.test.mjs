import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldDiscoveryPlan,findNearbyOpenWorldDiscovery,countOpenWorldDiscoveries} from '../src/openWorldDiscoveries.js';

const stops=[{x:100,z:40},{x:-220,z:80},{x:360,z:-90}];
test('discovery plan maps scenic pull-offs to stable destination-specific entries',()=>{
 const a=createOpenWorldDiscoveryPlan({stops,destinationId:'attic'});
 const b=createOpenWorldDiscoveryPlan({stops,destinationId:'attic'});
 assert.deepEqual(a,b);
 assert.equal(a.discoveries.length,3);
 assert.equal(a.discoveries[0].id,'attic-1');
 assert.notEqual(a.discoveries[0].title,a.discoveries[1].title);
});
test('nearby discovery returns the closest undiscovered stop only inside its radius',()=>{
 const plan=createOpenWorldDiscoveryPlan({stops,destinationId:'desk'});
 assert.equal(findNearbyOpenWorldDiscovery({discoveries:plan.discoveries,position:{x:40,z:40}}),null);
 const result=findNearbyOpenWorldDiscovery({discoveries:plan.discoveries,position:{x:104,z:42}});
 assert.equal(result.discovery.id,'desk-1');
 assert.ok(result.distance<5);
});
test('previously discovered stops are skipped without hiding later discoveries',()=>{
 const plan=createOpenWorldDiscoveryPlan({stops,destinationId:'pencil'});
 const result=findNearbyOpenWorldDiscovery({discoveries:plan.discoveries,position:{x:100,z:40},discoveredIds:['pencil-1']});
 assert.equal(result,null);
 const next=findNearbyOpenWorldDiscovery({discoveries:plan.discoveries,position:{x:-220,z:80},discoveredIds:['pencil-1']});
 assert.equal(next.discovery.id,'pencil-2');
 assert.equal(countOpenWorldDiscoveries(plan.discoveries,['pencil-1','pencil-3']),2);
});
test('invalid discovery input fails safely and malformed positions do not discover',()=>{
 assert.throws(()=>createOpenWorldDiscoveryPlan({stops:null}),TypeError);
 const plan=createOpenWorldDiscoveryPlan({stops,destinationId:'unknown'});
 assert.equal(findNearbyOpenWorldDiscovery({discoveries:plan.discoveries,position:{x:NaN,z:0}}),null);
 assert.equal(countOpenWorldDiscoveries(null,null),0);
});

test('discovery plan supports three destination POIs plus eight named outer settlements',()=>{
 const extended=[...stops,...Array.from({length:8},(_,i)=>({x:500+i*180,z:900,settlementName:'Outer Settlement '+(i+1)}))];
 const plan=createOpenWorldDiscoveryPlan({stops:extended,destinationId:'attic'});
 assert.equal(plan.discoveries.length,11);
 assert.equal(plan.discoveries[0].title,'Frontier Vista');
 assert.equal(plan.discoveries[3].title,'Outer Settlement 1');
 assert.equal(plan.discoveries[10].id,'attic-11');
 assert.equal(new Set(plan.discoveries.map(point=>point.title)).size,11);
});

test('three inner stops, eight settlement stops and eight remote lookouts produce nineteen stable discoveries',()=>{
 const extended=[...stops,...Array.from({length:8},(_,i)=>({x:500+i*180,z:900,settlementName:'Outer Settlement '+(i+1)})),...Array.from({length:8},(_,i)=>({x:-900+i*180,z:-1100,remoteTrailName:['Cloudbreak Overlook','Stonewind Rise','North Rim Vista','Highland Beacon','Far Ridge Point','Wildflower Crest','Outer Horizon','Skyline Pass'][i]}))];
 const plan=createOpenWorldDiscoveryPlan({stops:extended,destinationId:'attic'});
 assert.equal(plan.discoveries.length,19);
 assert.equal(plan.discoveries[10].id,'attic-11');
 assert.equal(plan.discoveries[11].id,'attic-12');
 assert.equal(plan.discoveries[11].title,'Cloudbreak Overlook');
 assert.equal(plan.discoveries[18].title,'Skyline Pass');
 assert.equal(new Set(plan.discoveries.map(point=>point.id)).size,19);
});
