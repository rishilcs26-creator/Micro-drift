import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
import {createWorldDriveQaRoutePlans,getWorldDriveQaRouteForAgent} from '../src/worldDriveQaRoutePlan.js';

test('closed road ribbons loop continuously without adding a duplicate source point',()=>{
 const [route]=createWorldDriveQaRoutePlans([{kind:'plaza-loop',width:9,closed:true,points:[[0,0],[3,0],[3,4]]}]);
 assert.equal(route.kind,'plaza-loop');assert.equal(route.closed,true);assert.equal(route.physicalLength,12);assert.equal(route.totalLength,12);
 assert.deepEqual(route.pointAt(0),[0,0]);assert.deepEqual(route.pointAt(12),[0,0]);assert.equal(route.segments.length,3);assert.deepEqual(route.recoveryRoute.at(-1),[0,0]);
});
test('open roads are traversed forward and backward with continuous endpoint turns',()=>{
 const [route]=createWorldDriveQaRoutePlans([{kind:'connector',width:8.5,closed:false,points:[[0,0],[10,0],[10,10]]}]);
 assert.equal(route.physicalLength,20);assert.equal(route.totalLength,40);
 assert.deepEqual(route.pointAt(0),[0,0]);assert.deepEqual(route.pointAt(20),[10,10]);assert.deepEqual(route.pointAt(40),[0,0]);
 assert.deepEqual(route.pointAt(25),[10,5]);assert.deepEqual(route.pointAt(35),[5,0]);assert.equal(route.segments.length,4);
});
test('agent assignment deterministically covers every ribbon before repeating',()=>{
 const routes=createWorldDriveQaRoutePlans([{kind:'a',width:8,closed:false,points:[[0,0],[10,0]]},{kind:'b',width:9,closed:true,points:[[0,0],[0,10],[10,10]]},{kind:'c',width:10,closed:false,points:[[0,0],[0,20]]}]);
 assert.equal(getWorldDriveQaRouteForAgent(routes,0),routes[0]);assert.equal(getWorldDriveQaRouteForAgent(routes,1),routes[1]);assert.equal(getWorldDriveQaRouteForAgent(routes,2),routes[2]);assert.equal(getWorldDriveQaRouteForAgent(routes,3),routes[0]);
 assert.throws(()=>getWorldDriveQaRouteForAgent([],0),RangeError);
});
test('all eleven open-world destinations produce deterministic traversable routes for every ribbon',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map),routes=createWorldDriveQaRoutePlans(layout.ribbons);
  assert.equal(routes.length,layout.ribbons.length,map.name+' every road ribbon gets a QA route');
  assert.ok(routes.some(route=>['arterial','regional-loop','distributor'].includes(route.kind)),map.name+' regional hierarchy is represented');
  assert.ok(routes.every(route=>route.totalLength>0&&route.segments.length>=1&&route.width>=5.8),map.name+' route geometry is valid');
  assert.equal(new Set(Array.from({length:200},(_,i)=>getWorldDriveQaRouteForAgent(routes,i).sourceIndex)).size,routes.length,map.name+' 200 agents cover every generated ribbon');
  for(const route of routes){assert.ok(route.pointAt(0).every(Number.isFinite));assert.ok(route.pointAt(route.totalLength/2).every(Number.isFinite));}
 }
});
test('malformed ribbons and route distances are rejected',()=>{
 assert.throws(()=>createWorldDriveQaRoutePlans(null),TypeError);assert.throws(()=>createWorldDriveQaRoutePlans([]),TypeError);
 assert.throws(()=>createWorldDriveQaRoutePlans([{width:0,closed:false,points:[[0,0],[1,1]]}]),TypeError);
 assert.throws(()=>createWorldDriveQaRoutePlans([{width:8,closed:false,points:[[0,0],[NaN,1]]}]),TypeError);
 const [route]=createWorldDriveQaRoutePlans([{width:8,closed:false,points:[[0,0],[1,0]]}]);assert.throws(()=>route.pointAt(NaN),TypeError);
});
