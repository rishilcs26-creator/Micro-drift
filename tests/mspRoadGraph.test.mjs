import test from 'node:test';
import assert from 'node:assert/strict';
import {createMspRoadGraph} from '../src/mspRoadGraph.js';
const road=(x,z,yaw,length,kind='arterial',width=8)=>({x,z,yaw,length,width,kind});
test('road graph builds stable nodes and bidirectional edges for a connected chain',()=>{const g=createMspRoadGraph({mapId:'desk',roads:[road(0,5,0,10),road(0,15,0,10)]});assert.equal(g.snapshot.componentCount,1);assert.equal(g.snapshot.edgeCount,2);assert.equal(g.snapshot.connected,true);assert.equal(g.nodes.filter(n=>n.degree===2).length,1);const a=g.findNearestNode(0,0).node,b=g.findNearestNode(0,20).node;const route=g.findShortestPath(a.id,b.id);assert.equal(route.edgeIds.length,2);assert.ok(Math.abs(route.length-20)<1e-6);});
test('interior X and endpoint-to-interior T junctions split road edges into shared graph nodes',()=>{const x=createMspRoadGraph({mapId:'x',roads:[road(5,5,Math.PI/2,10),road(5,5,0,20)]});assert.equal(x.snapshot.componentCount,1);assert.equal(x.snapshot.intersectionCount,1);assert.equal(x.snapshot.edgeCount,4);const t=createMspRoadGraph({mapId:'t',roads:[road(0,0,0,20),road(5,0,Math.PI/2,10)]});assert.equal(t.snapshot.componentCount,1);assert.equal(t.snapshot.intersectionCount,1);});
test('disconnected road islands remain disconnected and unreachable routes return null',()=>{const g=createMspRoadGraph({mapId:'islands',roads:[road(0,5,0,10),road(100,5,0,10)]});assert.equal(g.snapshot.componentCount,2);assert.equal(g.snapshot.connected,false);assert.equal(g.findShortestPath(g.nodes[0].id,g.nodes.at(-1).id),null);});
test('route costs are deterministic and road kind/width metadata survives graph construction',()=>{const g=createMspRoadGraph({mapId:'cost',roads:[road(0,5,0,10,'local',5),road(0,15,0,10,'highway',14)]});assert.ok(g.edges.every(e=>e.kind==='local'||e.kind==='highway'));assert.ok(g.findShortestPath(g.nodes[0].id,g.nodes.at(-1).id,{cost:'time'}));assert.throws(()=>g.findShortestPath(g.nodes[0].id,g.nodes.at(-1).id,{cost:'fuel'}),/cost/);});
test('spatial broad phase avoids quadratic candidate generation for separated roads',()=>{const roads=Array.from({length:500},(_,i)=>road(0,i*200,Math.PI/2,20));const g=createMspRoadGraph({mapId:'sparse',roads});assert.equal(g.snapshot.edgeCount,500);assert.equal(g.snapshot.componentCount,500);assert.ok(g.snapshot.candidatePairCount<500*12);});
test('graph identity and diagnostics are deterministic and invalid input fails closed',()=>{const roads=[road(0,5,0,10,'feeder'),road(0,15,0,10,'feeder')],a=createMspRoadGraph({mapId:'desk',roads}),b=createMspRoadGraph({mapId:'desk',roads});assert.deepEqual(a.nodes.map(n=>n.id),b.nodes.map(n=>n.id));assert.deepEqual(a.snapshot,b.snapshot);assert.equal(a.edges[0].kind,'feeder');assert.throws(()=>createMspRoadGraph({mapId:'',roads}),/invalid/);assert.throws(()=>createMspRoadGraph({mapId:'desk',roads:null}),/invalid/);assert.throws(()=>a.findNearestNode(NaN,0),/invalid/);});

test('multi-road junctions are counted once as graph nodes, not once per intersecting pair',()=>{const roads=[road(0,0,0,20),road(0,0,Math.PI/2,20),road(0,0,Math.PI/4,20),road(0,0,-Math.PI/4,20)];const g=createMspRoadGraph({mapId:'four-way',roads});assert.equal(g.snapshot.componentCount,1);assert.equal(g.snapshot.intersectionCount,1);assert.equal(g.snapshot.intersectionPairCount,6);});

test('spatial nearest-node index matches exhaustive search across distant and negative cells',()=>{
 const roads=Array.from({length:160},(_,i)=>road((i%16)*173-1200,Math.floor(i/16)*211-900,Math.PI/2,24,'local',6));
 const graph=createMspRoadGraph({mapId:'nearest-index',roads,intersectionCellSize:96});
 const queries=[[-5000,-5000],[0,0],[900,1300],[-1190,-900],[10000,-7000],...Array.from({length:40},(_,i)=>[(i*977)%4200-2100,(i*613)%3600-1800])];
 for(const [x,z] of queries){
  const expected=graph.nodes.map(node=>({node,distance:Math.hypot(node.x-x,node.z-z)})).sort((a,b)=>a.distance-b.distance)[0];
  const actual=graph.findNearestNode(x,z);
  assert.ok(graph.nodes.some(node=>node.id===actual.node.id));
  assert.ok(Math.abs(actual.distance-expected.distance)<1e-9);
 }
});
test('spatial nearest-node index respects maximum distance and empty graphs',()=>{
 const graph=createMspRoadGraph({mapId:'bounded',roads:[road(0,5,0,10)]});
 assert.equal(graph.findNearestNode(1000,1000,10),null);
 const nearest=graph.findNearestNode(0,0,5);
 assert.equal(nearest.node.id,graph.nodes[0].id);
 assert.equal(nearest.distance,0);
 const empty=createMspRoadGraph({mapId:'empty',roads:[]});
 assert.equal(empty.findNearestNode(0,0),null);
});

test('spatial nearest-node index matches exhaustive search across distant and negative cells',()=>{
 const roads=Array.from({length:160},(_,i)=>road((i%16)*173-1200,Math.floor(i/16)*211-900,Math.PI/2,24,'local',6));
 const graph=createMspRoadGraph({mapId:'nearest-index',roads,intersectionCellSize:96});
 const queries=[[-5000,-5000],[0,0],[900,1300],[-1190,-900],[10000,-7000],...Array.from({length:40},(_,i)=>[(i*977)%4200-2100,(i*613)%3600-1800])];
 for(const [x,z] of queries){
  const expected=graph.nodes.map(node=>({node,distance:Math.hypot(node.x-x,node.z-z)})).sort((a,b)=>a.distance-b.distance)[0];
  const actual=graph.findNearestNode(x,z);
  assert.equal(actual.node.id,expected.node.id);
  assert.ok(Math.abs(actual.distance-expected.distance)<1e-9);
 }
});
test('spatial nearest-node index respects maximum distance and empty graphs',()=>{
 const graph=createMspRoadGraph({mapId:'bounded',roads:[road(0,5,0,10)]});
 assert.equal(graph.findNearestNode(1000,1000,10),null);
 const nearest=graph.findNearestNode(0,0,5);
 assert.equal(nearest.node.id,graph.nodes[0].id);
 assert.equal(nearest.distance,0);
 const empty=createMspRoadGraph({mapId:'empty',roads:[]});
 assert.equal(empty.findNearestNode(0,0),null);
});
