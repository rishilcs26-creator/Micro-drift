import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRegionalRoadPlan} from '../src/openWorldRegionalRoads.js';

const core=[
 [[0,54],[-28,42],[-46,16],[-34,-18],[-4,-48],[34,-42],[50,-12],[30,22],[0,34],[-18,10]],
 [[0,34],[8,4],[0,-18],[-4,-48]],
 [[-34,-18],[-8,-8],[30,22]],
 [[-28,42],[8,4],[50,-12]]
];

test('regional network creates a deterministic full-region connected road hierarchy',()=>{
 const options={mapId:'desk',seed:41,existingPaths:core};
 const a=createOpenWorldRegionalRoadPlan(options),b=createOpenWorldRegionalRoadPlan(options);
 assert.deepEqual(a,b);
 assert.equal(a.arterialCount,8);
 assert.ok(a.pathCount>=18);
 assert.ok(a.feederCount>0,'destination streets should connect into the regional distributor');
 assert.ok(a.totalLength>15000,'network must provide a substantial full-region driving distance');
 assert.ok(a.bounds.minX<=-500&&a.bounds.maxX>=500,'road network should span most of the 10 km map width');
 assert.ok(a.bounds.minZ<=-500&&a.bounds.maxZ>=500,'road network should span most of the 10 km map depth');
 assert.ok(a.bounds.minX<=-108&&a.bounds.maxX>=108);
 assert.ok(a.bounds.minZ<=-108&&a.bounds.maxZ>=108);
 assert.ok(a.paths.every(path=>path.points.length>=2&&path.width>=8&&path.width<=14));
 const loops=a.paths.filter(path=>path.closed);
 assert.equal(loops.length,10,'distributor, regional loop and eight local loops are closed ribbons');
 assert.ok(loops.every(path=>Math.hypot(path.points[0].x-path.points.at(-1).x,path.points[0].z-path.points.at(-1).z)>1e-3),'closed paths omit duplicate terminal vertices');
});

test('all radial arterials terminate on the inner and outer loops and outer hubs',()=>{
 const plan=createOpenWorldRegionalRoadPlan({mapId:'coast',seed:9,existingPaths:core});
 const arterial=plan.paths.filter(path=>path.kind==='arterial');
 assert.equal(arterial.length,8);
 for(let i=0;i<arterial.length;i++){
  const path=arterial[i],inner=plan.innerNodes[i],outer=plan.outerNodes[i];
  assert.ok(Math.hypot(path.points[0].x-inner.x,path.points[0].z-inner.z)<1e-9);
  assert.ok(Math.hypot(path.points.at(-1).x-outer.x,path.points.at(-1).z-outer.z)<1e-9);
  const hub=plan.paths.find(candidate=>candidate.kind==='local-access'&&candidate.points[0]===outer);
  assert.ok(hub,'every arterial terminus must have a local access loop');
 }
});

test('map identity changes regional road geometry without breaking bounds',()=>{
 const a=createOpenWorldRegionalRoadPlan({mapId:'desk',seed:1});
 const b=createOpenWorldRegionalRoadPlan({mapId:'attic',seed:1});
 assert.notDeepEqual(a.paths,b.paths);
 for(const plan of [a,b]){
  assert.ok(plan.bounds.minX>=-600&&plan.bounds.maxX<=600);
  assert.ok(plan.bounds.minZ>=-600&&plan.bounds.maxZ<=600);
  assert.ok(plan.paths.every(path=>path.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z))));
 }
});

test('rejects invalid road graph settings',()=>{
 assert.throws(()=>createOpenWorldRegionalRoadPlan({outerRadius:10}),RangeError);
 assert.throws(()=>createOpenWorldRegionalRoadPlan({outerRadius:601}),RangeError);
 assert.throws(()=>createOpenWorldRegionalRoadPlan({radialCount:20}),RangeError);
 assert.throws(()=>createOpenWorldRegionalRoadPlan({ringSegments:31}),RangeError);
 assert.throws(()=>createOpenWorldRegionalRoadPlan({hubRadius:30}),RangeError);
});
