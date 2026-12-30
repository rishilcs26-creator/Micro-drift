import test from 'node:test';
import assert from 'node:assert/strict';
import {createDriftSmokeSystem} from '../src/driftEffects.js';

function createMockThree(){
 class Attribute{constructor(array,itemSize){this.array=array;this.itemSize=itemSize;this.needsUpdate=false;}setUsage(){}}
 class Geometry{constructor(){this.attributes={};this.index={};this.disposed=false;}setAttribute(name,value){this.attributes[name]=value;}dispose(){this.disposed=true;}}
 class PlaneGeometry extends Geometry{constructor(){super();this.attributes.position={array:new Float32Array(12)};this.attributes.uv={array:new Float32Array(8)};this.index={array:new Uint16Array([0,1,2,0,2,3])};}}
 class Vector3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}clone(){return new Vector3(this.x,this.y,this.z);}}
 class Vector2{constructor(x=0,y=0){this.set(x,y);}set(x,y){this.x=x;this.y=y;return this;}}
 class ShaderMaterial{constructor(options){Object.assign(this,options);this.disposed=false;}dispose(){this.disposed=true;}}
 class Mesh{constructor(geometry,material){Object.assign(this,{geometry,material,frustumCulled:true});}}
 return {InstancedBufferGeometry:Geometry,PlaneGeometry,InstancedBufferAttribute:Attribute,ShaderMaterial,Mesh,Vector3,Vector2,DynamicDrawUsage:1,NormalBlending:1,CanvasTexture:class{constructor(canvas){this.canvas=canvas;}dispose(){this.disposed=true;}}};
}
function withCanvas(fn){
 const previous=globalThis.document;
 globalThis.document={createElement(){return {width:0,height:0,getContext(){return {createRadialGradient(){return {addColorStop(){}};},fillRect(){},set fillStyle(value){}};}};}};
 try{return fn();}finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
}
const position={x:0,y:.1,z:0},velocity={x:2,y:0,z:1};

test('drift smoke updates only active particles and reuses ring slots without growing the active set',()=>withCanvas(()=>{
 const smoke=createDriftSmokeSystem({add(){},remove(){}},{THREE:createMockThree(),maxParticles:64});
 assert.equal(smoke.activeCount,0);
 for(let i=0;i<64;i++)assert.equal(smoke.emit(position,velocity,.8,'asphalt'),true);
 assert.equal(smoke.activeCount,64);
 smoke.emit(position,velocity,.8,'asphalt');
 assert.equal(smoke.activeCount,64);
 for(let i=0;i<70;i++)smoke.update(.05);
 assert.equal(smoke.activeCount,0);
 smoke.update(.05);
 assert.equal(smoke.activeCount,0);
 smoke.dispose();
}));

test('drift smoke rejects emissions below the slip threshold and after disposal',()=>withCanvas(()=>{
 const smoke=createDriftSmokeSystem({add(){},remove(){}},{THREE:createMockThree(),maxParticles:64});
 assert.equal(smoke.emit(position,velocity,.1,'asphalt'),false);
 assert.equal(smoke.activeCount,0);
 smoke.dispose();
 assert.equal(smoke.emit(position,velocity,.9,'asphalt'),false);
 assert.equal(smoke.activeCount,0);
}));
