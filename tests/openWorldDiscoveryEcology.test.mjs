import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldDiscoveryLandmarkPlan} from '../src/openWorldDiscoveryLandmarks.js';
import {createDiscoveryEcologyPlan,buildDiscoveryEcology} from '../src/openWorldDiscoveryEcology.js';
const stops=[{x:120,z:40,yaw:.3,side:1,length:28,width:12},{x:-220,z:80,yaw:-.8,side:-1,length:30,width:12},{x:360,z:-90,yaw:1.2,side:1,length:26,width:11}];
const landmarks=createOpenWorldDiscoveryLandmarkPlan({stops,discoveries:stops.map((_,i)=>({id:'eco-'+(i+1)}))});
test('destination ecology is deterministic and uses distinct authored themes',()=>{
 const a=createDiscoveryEcologyPlan({stops,landmarkPlan:landmarks,destinationId:'pencil'});
 assert.deepEqual(a,createDiscoveryEcologyPlan({stops,landmarkPlan:landmarks,destinationId:'pencil'}));
 assert.equal(a.theme,'dune-grass');assert.equal(a.feature,'driftwood');
 assert.equal(a.foliageCount,27);assert.equal(a.featureCount,15);
 assert.notEqual(createDiscoveryEcologyPlan({stops,landmarkPlan:landmarks,destinationId:'watch'}).theme,a.theme);
 assert.notEqual(createDiscoveryEcologyPlan({stops,landmarkPlan:landmarks,destinationId:'scholar'}).feature,a.feature);
});
test('ecology remains on the selected roadside shoulder and outside the pull-off deck',()=>{
 const plan=createDiscoveryEcologyPlan({stops,landmarkPlan:landmarks,destinationId:'desk'});
 for(let i=0;i<plan.sites.length;i++)for(const item of [...plan.sites[i].foliage,...plan.sites[i].features]){
  const stop=stops[i],outward=(item.x-stop.x)*Math.cos(stop.yaw)-(item.z-stop.z)*Math.sin(stop.yaw);
  assert.equal(Math.sign(outward),Math.sign(stop.side));assert.ok(Math.abs(outward)>=7.8);
  assert.ok(Number.isFinite(item.x)&&Number.isFinite(item.z)&&item.scale>0);
 }
});
test('renderer creates two bounded instanced batches with terrain-aware placement',()=>{
 const added=[],matCalls=[];
 class Object3D{position={set:(...v)=>this.p=v};rotation={set:(...v)=>this.r=v};scale={set:(...v)=>this.s=v};updateMatrix(){};matrix={};}
 class InstancedMesh{constructor(geometry,material,count){this.geometry=geometry;this.material=material;this.count=count;this.instanceMatrix={};}setMatrixAt(){}setColorAt(){}}
 class Geometry{constructor(...args){this.args=args;}}
 class Color{constructor(value){this.value=value;}}
 const THREE={Object3D,InstancedMesh,ConeGeometry:Geometry,CylinderGeometry:Geometry,BoxGeometry:Geometry,IcosahedronGeometry:Geometry,Color};
 const scene={add(mesh){added.push(mesh);}};
 const result=buildDiscoveryEcology({plan:createDiscoveryEcologyPlan({stops,landmarkPlan:landmarks}),THREE,scene,mat:(...args)=>{matCalls.push(args);return {args};},groundY:(x,z)=>x*.001+z*.002});
 assert.equal(result.foliageCount,27);assert.equal(result.featureCount,15);
 assert.deepEqual(added.map(mesh=>mesh.count),[27,15]);assert.equal(matCalls.length,2);
 assert.ok(added.every(mesh=>mesh.instanceMatrix.needsUpdate));
});
test('invalid plans fail clearly and empty valid plans stay empty',()=>{
 assert.throws(()=>createDiscoveryEcologyPlan({stops:null}),TypeError);
 assert.throws(()=>buildDiscoveryEcology({plan:{sites:[]}}),TypeError);
 const empty=createDiscoveryEcologyPlan({stops:[],landmarkPlan:{sites:[]}});
 assert.equal(empty.foliageCount,0);assert.equal(empty.featureCount,0);
});
