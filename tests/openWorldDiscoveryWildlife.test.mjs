import test from 'node:test';
import assert from 'node:assert/strict';
import {createDiscoveryWildlifePlan,sampleDiscoveryWildlife,buildDiscoveryWildlife} from '../src/openWorldDiscoveryWildlife.js';

const stops=[{x:120,z:40,yaw:.3},{x:-220,z:80,yaw:-.8},{x:360,z:-90,yaw:1.2}];
const landmarks={sites:stops.map((_,i)=>({id:'wildlife-'+i}))};

test('wildlife plans are deterministic, bounded and destination-seeded',()=>{
 const a=createDiscoveryWildlifePlan({stops,landmarkPlan:landmarks,destinationId:'pencil'});
 assert.deepEqual(a,createDiscoveryWildlifePlan({stops,landmarkPlan:landmarks,destinationId:'pencil'}));
 assert.equal(a.sites.length,3);assert.equal(a.birdCount,21);
 assert.notDeepEqual(a,createDiscoveryWildlifePlan({stops,landmarkPlan:landmarks,destinationId:'watch'}));
 assert.ok(a.sites.every(site=>site.birds.length===7&&site.birds.every(b=>b.radius>=21&&b.radius<=28&&b.height>=14&&b.height<=20)));
});

test('flocks glide smoothly around scenic stops without entering road-level space',()=>{
 const plan=createDiscoveryWildlifePlan({stops,landmarkPlan:landmarks});
 const a=sampleDiscoveryWildlife(plan,0),b=sampleDiscoveryWildlife(plan,8);
 assert.equal(a.length,21);assert.equal(b.length,21);
 assert.ok(a.every(p=>p.y>=13&&p.y<=21&&Number.isFinite(p.yaw)));
 assert.ok(a.some((p,i)=>Math.hypot(p.x-b[i].x,p.z-b[i].z)>.5));
 assert.ok(a.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.scale>0));
});

test('renderer uses two fixed instanced wing batches and updates transforms',()=>{
 const added=[];
 class Object3D{position={set:(...v)=>this.p=v};rotation={set:(...v)=>this.r=v};scale={set:(...v)=>this.s=v};updateMatrix(){this.matrix={p:this.p,r:this.r,s:this.s};}matrix={};}
 class InstancedMesh{constructor(geometry,material,count){this.geometry=geometry;this.material=material;this.count=count;this.instanceMatrix={};this.matrices=[];}setMatrixAt(i,m){this.matrices[i]=m;}}
 class ConeGeometry{constructor(...args){this.args=args;}}
 const THREE={Object3D,InstancedMesh,ConeGeometry};
 const plan=createDiscoveryWildlifePlan({stops,landmarkPlan:landmarks});
 const result=buildDiscoveryWildlife({plan,THREE,scene:{add:m=>added.push(m)},mat:(...args)=>({args})});
 assert.equal(result.birdCount,21);assert.equal(added.length,2);
 assert.deepEqual(added.map(m=>m.count),[21,21]);
 result.update(4);
 assert.ok(added.every(m=>m.instanceMatrix.needsUpdate&&m.matrices.length===21));
});

test('invalid dependencies fail clearly and empty plans create no meshes',()=>{
 assert.throws(()=>createDiscoveryWildlifePlan({stops:null}),TypeError);
 assert.throws(()=>sampleDiscoveryWildlife(null),TypeError);
 assert.throws(()=>buildDiscoveryWildlife({plan:{sites:[]}}),TypeError);
 const empty=createDiscoveryWildlifePlan({stops:[],landmarkPlan:{sites:[]}});
 assert.equal(buildDiscoveryWildlife({plan:empty,THREE:{},scene:{add(){}},mat(){}}).birdCount,0);
});
