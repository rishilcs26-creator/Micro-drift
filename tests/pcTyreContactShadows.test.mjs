import test from 'node:test';
import assert from 'node:assert/strict';
import {createPCTyreContactShadows,getPCTyreContactShadowOpacity} from '../src/pcTyreContactShadows.js';

class Vector3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}}
class CircleGeometry{constructor(radius,segments){this.radius=radius;this.segments=segments;this.disposed=false;}dispose(){this.disposed=true;}}
class ShaderMaterial{constructor(options){this.uniforms=options.uniforms;this.disposed=false;}dispose(){this.disposed=true;}}
class Mesh{constructor(geometry,material){this.geometry=geometry;this.material=material;this.position={x:0,y:0,z:0};this.scale={set(){}};this.rotation={x:0};} }
const THREE={Mesh,CircleGeometry,ShaderMaterial,Vector3};

test('contact shadow opacity is bounded and responds to airborne state and suspension travel',()=>{
 assert.equal(getPCTyreContactShadowOpacity({airborne:true}),0);
 assert.equal(getPCTyreContactShadowOpacity({profile:'off'}),0);
 assert.ok(getPCTyreContactShadowOpacity({profile:'ultra'})<=.48);
 assert.ok(getPCTyreContactShadowOpacity({suspensionTravel:1})<getPCTyreContactShadowOpacity({suspensionTravel:0}));
});

test('contact shadows follow actual wheel world positions for different vehicle layouts',()=>{
 const added=[],removed=[];const scene={add(mesh){added.push(mesh);},remove(mesh){removed.push(mesh);}};
 const shadows=createPCTyreContactShadows({THREE,scene,profile:'high'});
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
