import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldDiscoveryLandmarkPlan} from '../src/openWorldDiscoveryLandmarks.js';
import {createDiscoveryLandscapeTransitionPlan,buildDiscoveryLandscapeTransitions} from '../src/openWorldDiscoveryLandscape.js';

const stops=[{x:120,z:40,yaw:.3,side:1,length:28,width:12},{x:-220,z:80,yaw:-.8,side:-1,length:30,width:12},{x:360,z:-90,yaw:1.2,side:1,length:26,width:11}];
const landmarks=createOpenWorldDiscoveryLandmarkPlan({stops,discoveries:stops.map((_,i)=>({id:'valley-'+(i+1)}))});
test('landscape transition plans are deterministic and connected to each landmark',()=>{
 const a=createDiscoveryLandscapeTransitionPlan({stops,landmarkPlan:landmarks}),b=createDiscoveryLandscapeTransitionPlan({stops,landmarkPlan:landmarks});
 assert.deepEqual(a,b);
 assert.equal(a.sites.length,3);
 assert.equal(a.stoneCount,15);
 assert.equal(a.rockCount,24);
 assert.equal(a.shrubCount,30);
 assert.ok(a.sites.every((s,i)=>s.id===landmarks.sites[i].id&&s.stones.length===5));
});
test('trails and natural clusters extend outward on the correct roadside shoulder',()=>{
 const plan=createDiscoveryLandscapeTransitionPlan({stops,landmarkPlan:landmarks});
 for(let i=0;i<stops.length;i++){
  const stop=stops[i],site=plan.sites[i];
  const outward=site.stones.map(p=>(p.x-stop.x)*Math.cos(stop.yaw)-(p.z-stop.z)*Math.sin(stop.yaw));
  assert.ok(outward.every((v,j)=>Math.sign(v)===Math.sign(stop.side)));
  assert.ok(Math.abs(outward[4])>Math.abs(outward[0]));
  assert.ok(site.rocks.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.scale>0));
 }
});
test('landscape batches use bounded instancing and do not create physics colliders',()=>{
 const calls=[],added=[];
 class Object3D{position={set(){}};rotation={set(){}};scale={set(){}};updateMatrix(){};matrix={};}
 class InstancedMesh{constructor(geometry,material,count){this.geometry=geometry;this.material=material;this.count=count;this.instanceMatrix={};}setMatrixAt(){}setColorAt(){}}
 class Geometry{constructor(...args){this.args=args;}}
 class Color{constructor(value){this.value=value;}}
 const THREE={Object3D,InstancedMesh,IcosahedronGeometry:Geometry,ConeGeometry:Geometry,Color};
 const scene={add(mesh){added.push(mesh);}};
 const result=buildDiscoveryLandscapeTransitions({plan:createDiscoveryLandscapeTransitionPlan({stops,landmarkPlan:landmarks}),THREE,scene,addBox:(...args)=>calls.push(args),mat:(...args)=>({args})});
 assert.equal(result.stoneCount,15);
 assert.equal(result.rockCount,24);
 assert.equal(result.shrubCount,30);
 assert.equal(added.length,2);
 assert.deepEqual(added.map(x=>x.count),[24,30]);
 assert.equal(calls.length,15);
 assert.ok(calls.every(args=>args[0]===scene));
});
test('invalid landscape plans and renderer dependencies fail clearly',()=>{
 assert.throws(()=>createDiscoveryLandscapeTransitionPlan({stops:null}),TypeError);
 assert.throws(()=>buildDiscoveryLandscapeTransitions({plan:{sites:[]}}),TypeError);
 assert.equal(createDiscoveryLandscapeTransitionPlan({stops:[],landmarkPlan:{sites:[]}}).stoneCount,0);
});
