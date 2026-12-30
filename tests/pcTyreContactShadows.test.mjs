import test from 'node:test';
import assert from 'node:assert/strict';
import {createPCTyreContactShadows,getPCTyreContactShadowOpacity} from '../src/pcTyreContactShadows.js';
test('contact shadows fade while airborne and scale with PC quality',()=>{assert.equal(getPCTyreContactShadowOpacity({airborne:true,profile:'ultra'}),0);assert.ok(getPCTyreContactShadowOpacity({profile:'ultra'})>getPCTyreContactShadowOpacity({profile:'high'}));assert.equal(getPCTyreContactShadowOpacity({profile:'mobile'}),0);});
test('suspension extension reduces tyre grounding opacity without invalid values',()=>{const a=getPCTyreContactShadowOpacity({profile:'ultra'}),b=getPCTyreContactShadowOpacity({profile:'ultra',suspensionTravel:1});assert.ok(a>b&&b>=0&&a<=.48);assert.equal(getPCTyreContactShadowOpacity({profile:'ultra',suspensionTravel:NaN}),a);});
test('four contact patches follow vehicle translation and yaw',()=>{class CircleGeometry{dispose(){this.disposed=true;}}class ShaderMaterial{constructor(o){Object.assign(this,o);}dispose(){this.disposed=true;}}class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.position={x:0,y:0,z:0};this.scale={set:(x,y,z)=>{this.s=[x,y,z];}};this.rotation={x:0};}}const scene={items:[],add(x){this.items.push(x);},remove(x){this.items=this.items.filter(y=>y!==x);}};const state=createPCTyreContactShadows({THREE:{CircleGeometry,ShaderMaterial,Mesh},scene,profile:'ultra'});assert.equal(state.spots.length,4);state.update({x:10,z:20,yaw:0,profile:'ultra'});assert.equal(state.spots[0].position.x,9.34);assert.equal(state.spots[0].position.z,20.68);state.update({x:10,z:20,yaw:Math.PI/2,profile:'ultra'});assert.ok(Math.abs(state.spots[0].position.x-10.68)<1e-9);assert.ok(Math.abs(state.spots[0].position.z-20.66)<1e-9);state.dispose();assert.equal(scene.items.length,0);assert.equal(state.spots[0].material.disposed,true);});

test('contact shadows follow actual wheel world positions for different vehicle layouts',()=>{
 class Vector3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}}
 class CircleGeometry{dispose(){this.disposed=true;}}
 class ShaderMaterial{constructor(o){Object.assign(this,o);}dispose(){this.disposed=true;}}
 class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.position={x:0,y:0,z:0};this.scale={set(){}};this.rotation={x:0};}}
 const added=[],removed=[];const scene={add(mesh){added.push(mesh);},remove(mesh){removed.push(mesh);}};
 const shadows=createPCTyreContactShadows({THREE:{Mesh,CircleGeometry,ShaderMaterial,Vector3},scene,profile:'high'});
 const positions=[[-1.1,0,1.35],[1.1,0,1.35],[-1.1,0,-1.35],[1.1,0,-1.35]];
 const entries=positions.map(([x,y,z])=>({mesh:{getWorldPosition(target){target.x=x;target.y=y;target.z=z;return target;}}}));
 shadows.update({wheelEntries:entries,suspension:[{travel:0},{travel:.2},{travel:.4},{travel:.6}]});
 assert.equal(added.length,4);
 for(let i=0;i<4;i++){assert.equal(shadows.spots[i].position.x,positions[i][0]);assert.equal(shadows.spots[i].position.z,positions[i][2]);}
 assert.ok(shadows.spots[0].material.uniforms.uOpacity.value>shadows.spots[3].material.uniforms.uOpacity.value);
 shadows.update({airborne:true,wheelEntries:entries});
 assert.ok(shadows.spots.every(spot=>spot.material.uniforms.uOpacity.value===0));
 shadows.dispose();
 assert.equal(removed.length,4);
 assert.ok(shadows.spots.every(spot=>spot.material.disposed));
});

test('contact shadows conform independently to sampled terrain height at each wheel',()=>{
 class Vector3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}}
 class CircleGeometry{dispose(){}}
 class ShaderMaterial{constructor(o){Object.assign(this,o);}dispose(){}}
 class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.position={x:0,y:0,z:0};this.scale={set(){}};this.rotation={x:0};}}
 const scene={add(){},remove(){}};
 const shadows=createPCTyreContactShadows({THREE:{Mesh,CircleGeometry,ShaderMaterial,Vector3},scene,profile:'high'});
 const heights=[.4,1.1,2.3,-.2];
 const entries=heights.map((height,i)=>({mesh:{getWorldPosition(target){target.x=i*2;target.y=height+.3;target.z=i;return target;}}}));
 const sampled=[];
 shadows.update({wheelEntries:entries,groundHeightAt:(x,z)=>{sampled.push([x,z]);return heights[Math.round(x/2)];}});
 assert.equal(sampled.length,20);
 for(let i=0;i<4;i++)assert.ok(Math.abs(shadows.spots[i].position.y-(heights[i]+.018))<1e-9);
 shadows.dispose();
});

test('contact shadow planes align to the local sampled terrain normal',()=>{
 class Vector3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}normalize(){const n=Math.hypot(this.x,this.y,this.z)||1;this.x/=n;this.y/=n;this.z/=n;return this;}}
 class CircleGeometry{dispose(){}}
 class ShaderMaterial{constructor(o){Object.assign(this,o);}dispose(){}}
 class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.position={x:0,y:0,z:0};this.scale={set(){}};this.rotation={x:0,z:0};this.quaternion={setFromUnitVectors(from,to){this.from={x:from.x,y:from.y,z:from.z};this.to={x:to.x,y:to.y,z:to.z};}};}}
 const shadows=createPCTyreContactShadows({THREE:{Mesh,CircleGeometry,ShaderMaterial,Vector3},scene:{add(){},remove(){}},profile:'high'});
 const wheel={mesh:{getWorldPosition(target){target.x=2;target.y=0;target.z=3;return target;}}};
 const height=(x,z)=>.2*x+.1*z;
 shadows.update({wheelEntries:[wheel],groundHeightAt:height});
 const q=shadows.spots[0].quaternion;
 assert.ok(Math.abs(q.to.x+0.2/Math.sqrt(1.05))<1e-9);
 assert.ok(Math.abs(q.to.z+0.1/Math.sqrt(1.05))<1e-9);
 assert.ok(Math.abs(shadows.spots[0].position.y-(height(2,3)+.018))<1e-9);
 shadows.dispose();
});

test('shared named wheel snapshots anchor shadows in front-left, front-right, rear-left, rear-right order',()=>{
 const scene={add(){},remove(){}};
 const THREE={
  Vector3:class{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}normalize(){return this;}setFromUnitVectors(){return this;}},
  CircleGeometry:class{dispose(){}},
  ShaderMaterial:class{constructor(options){Object.assign(this,options);}dispose(){}},
  Mesh:class{constructor(geometry,material){this.geometry=geometry;this.material=material;this.position={x:0,y:0,z:0};this.rotation={x:0,z:0};this.scale={set(){}};this.quaternion={setFromUnitVectors(){}};}}
 };
 const state=createPCTyreContactShadows({THREE,scene,profile:'high'});
 state.update({wheelPositions:{
  frontLeft:{x:-1,z:10},frontRight:{x:1,z:10},
  rearLeft:{x:-1,z:-10},rearRight:{x:1,z:-10}
 }});
 assert.deepEqual(state.spots.map(spot=>[spot.position.x,spot.position.z]),[[-1,10],[1,10],[-1,-10],[1,-10]]);
 state.dispose();
});
