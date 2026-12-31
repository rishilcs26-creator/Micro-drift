import test from 'node:test';
import assert from 'node:assert/strict';
import { createDestinationLoopGatePlan } from '../src/destinationLoopGates.js';

const ids=['bigsur','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','agumbe','waikiki07'];
const nodes=Array.from({length:8},(_,i)=>({x:540*Math.cos(i*Math.PI/4),z:540*Math.sin(i*Math.PI/4)}));

test('each imported destination receives distinct inbound and outbound perimeter connectors',()=>{
 const plans=ids.map(mapId=>createDestinationLoopGatePlan({mapId,mapIds:ids,outerNodes:nodes}));
 assert.equal(plans.length,9);
 for(let i=0;i<plans.length;i++){
  const p=plans[i];
  assert.equal(p.nextMapId,ids[(i+1)%ids.length]);
  assert.equal(p.previousMapId,ids[(i-1+ids.length)%ids.length]);
  assert.equal(p.snapshot.connectorCount,2);
  assert.equal(p.snapshot.gateCount,2);
  assert.equal(p.paths.length,2);
  assert.equal(p.paths.every(path=>path.kind==='inter-map-loop-connector'),true);
  assert.ok(Math.abs(Math.hypot(p.outbound.position.x,p.outbound.position.z)-4960)<1e-6);
  assert.ok(Math.abs(Math.hypot(p.inbound.position.x,p.inbound.position.z)-4960)<1e-6);
 }
});

test('inbound gate points into its destination while outbound gate points away',()=>{
 const p=createDestinationLoopGatePlan({mapId:'bigsur',mapIds:ids,outerNodes:nodes});
 assert.ok(Math.abs(Math.atan2(Math.sin(p.inbound.entryYaw-p.inbound.outwardYaw-Math.PI),Math.cos(p.inbound.entryYaw-p.inbound.outwardYaw-Math.PI)))<1e-9);
 assert.equal(p.outbound.entryYaw,p.outbound.outwardYaw);
});

test('gate plans reject unknown maps, malformed rings and invalid dimensions',()=>{
 assert.throws(()=>createDestinationLoopGatePlan({mapId:'missing',mapIds:ids,outerNodes:nodes}),/known map/);
 assert.throws(()=>createDestinationLoopGatePlan({mapId:'bigsur',mapIds:ids,outerNodes:[{x:1,z:2}]}),/outer ring/);
 assert.throws(()=>createDestinationLoopGatePlan({mapId:'bigsur',mapIds:ids,outerNodes:nodes,worldScale:0}),/positive/);
});
