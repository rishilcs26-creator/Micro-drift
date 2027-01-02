import test from 'node:test';
import assert from 'node:assert/strict';
import {validateReferenceVehicleWheelRig} from '../src/vehicleWheelRuntimeValidation.js';
class FakeVector3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}clone(){return new FakeVector3(this.x,this.y,this.z);}length(){return Math.hypot(this.x,this.y,this.z);}distanceTo(other){return Math.hypot(this.x-other.x,this.y-other.y,this.z-other.z);}toArray(){return [this.x,this.y,this.z];}}
function makeRig({wheelMoves=true,bodyMoves=false,centerOffset=0,axisRatio=.48}={}){
 const pivot={rotation:{x:0},position:new FakeVector3(),children:[],getWorldPosition(target){return target.set(this.position.x,this.position.y,this.position.z);}};
 const wheel={isMesh:true,parent:pivot,geometry:{boundingBox:{getCenter(target){return target.set(centerOffset,0,0);},getSize(target){return target.set(axisRatio*.25,.25,.25);}},getAttribute(){return {count:2,getX:()=>0,getY:i=>i?1:0,getZ:i=>i?0:1};}},localToWorld(point){if(!wheelMoves)return point.set(point.x+pivot.position.x,point.y+pivot.position.y,point.z+pivot.position.z);const c=Math.cos(pivot.rotation.x),s=Math.sin(pivot.rotation.x),y=point.y*c-point.z*s,z=point.y*s+point.z*c;return point.set(point.x+pivot.position.x,y+pivot.position.y,z+pivot.position.z);}};
 pivot.children.push(wheel);
 const body={isMesh:true,geometry:{},matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}};
 const model={traverse(callback){callback(body);},updateMatrixWorld(){}};
 const chassis={getObjectByName(name){return name==='frontLeftWheelNode'?wheel:null;},updateMatrixWorld(){if(bodyMoves)body.matrixWorld.elements[12]=pivot.rotation.x;}};
 return {model,chassis,pivot,wheel,body};
}
const THREE={Vector3:FakeVector3},wheelNodeNames=['frontLeftWheelNode'];
const validate=(model,chassis,options={})=>validateReferenceVehicleWheelRig(model,chassis,{expectedWheelCount:1,...options});
test('live wheel-rig gate verifies centred geometry, local-X spin, stable pivot and unchanged chassis',()=>{const rig=makeRig(),result=validate(rig.model,rig.chassis,{THREE,wheelNodeNames});assert.equal(result.valid,true,result.failures.join(','));assert.equal(result.wheels.length,1);assert.ok(result.wheels[0].spinDistance>.005);assert.equal(result.wheels[0].pivotDrift,0);assert.equal(result.wheels[0].bodyMatrixDrift,0);});
test('production wheel-rig gate rejects partial or oversized wheel sets before articulation',()=>{
 const rig=makeRig();
 for(const names of [ ['frontLeftWheelNode','frontRightWheelNode','rearLeftWheelNode'], ['frontLeftWheelNode','frontRightWheelNode','rearLeftWheelNode','rearRightWheelNode','spareWheelNode'] ]){
  const result=validateReferenceVehicleWheelRig(rig.model,rig.chassis,{THREE,wheelNodeNames:names,expectedWheelCount:4});
  assert.equal(result.valid,false);
  assert.deepEqual(result.failures,['expected-4-wheel-nodes']);
  assert.equal(result.wheels.length,0,'no pivot may be mutated for an incomplete wheel set');
 }
});

test('live wheel-rig gate rejects geometry that is not centred on its pivot',()=>{const rig=makeRig({centerOffset:.08}),result=validate(rig.model,rig.chassis,{THREE,wheelNodeNames});assert.equal(result.valid,false);assert.ok(result.failures.includes('frontLeftWheelNode:wheel-geometry-not-centred'));});
test('live wheel-rig gate rejects wheels that do not spin or that move the chassis',()=>{const stalled=makeRig({wheelMoves:false}),stalledResult=validateReferenceVehicleWheelRig(stalled.model,stalled.chassis,{THREE,wheelNodeNames});assert.ok(stalledResult.failures.includes('frontLeftWheelNode:wheel-geometry-did-not-spin'));const body=makeRig({bodyMoves:true}),bodyResult=validateReferenceVehicleWheelRig(body.model,body.chassis,{THREE,wheelNodeNames});assert.ok(bodyResult.failures.includes('frontLeftWheelNode:chassis-mesh-moved-during-wheel-spin'));});
test('live wheel-rig gate rejects a misaligned local-X spin axis and missing wheels',()=>{const misaligned=makeRig({axisRatio:1.2}),badAxis=validateReferenceVehicleWheelRig(misaligned.model,misaligned.chassis,{THREE,wheelNodeNames});assert.ok(badAxis.failures.includes('frontLeftWheelNode:wheel-spin-axis-not-local-x'));const missing=validateReferenceVehicleWheelRig(misaligned.model,misaligned.chassis,{THREE,wheelNodeNames:['missingWheelNode']});assert.ok(missing.failures.includes('missingWheelNode:wheel-or-pivot-missing'));});


test('live wheel-rig gate rejects duplicate wheel node names and node references',()=>{
 const rig=makeRig();
 const duplicateName=validate(rig.model,rig.chassis,{THREE,wheelNodeNames:['frontLeftWheelNode','frontLeftWheelNode']});
 assert.equal(duplicateName.valid,false);
 assert.ok(duplicateName.failures.includes('frontLeftWheelNode:duplicate-wheel-node-name'));
 rig.chassis.getObjectByName=name=>name==='frontLeftWheelNode'||name==='frontRightWheelNode'?rig.wheel:null;
 const sharedNode=validate(rig.model,rig.chassis,{THREE,wheelNodeNames:['frontLeftWheelNode','frontRightWheelNode']});
 assert.equal(sharedNode.valid,false);
 assert.ok(sharedNode.failures.includes('frontRightWheelNode:duplicate-wheel-node-reference'));
});

test('live wheel-rig gate rejects distinct wheel meshes that share one rotating pivot',()=>{
 const rig=makeRig();
 const secondWheel={...rig.wheel,parent:rig.pivot};
 rig.chassis.getObjectByName=name=>name==='frontLeftWheelNode'?rig.wheel:name==='frontRightWheelNode'?secondWheel:null;
 const result=validate(rig.model,rig.chassis,{THREE,wheelNodeNames:['frontLeftWheelNode','frontRightWheelNode']});
 assert.equal(result.valid,false);
 assert.ok(result.failures.includes('frontRightWheelNode:shared-wheel-pivot'));
});

test('live wheel-rig gate rejects extra visible meshes attached to a rotating wheel pivot',()=>{
 const rig=makeRig();
 rig.pivot.children.push({name:'unrelated-fender-fragment',isMesh:true,visible:true,children:[]});
 const result=validate(rig.model,rig.chassis,{THREE,wheelNodeNames});
 assert.equal(result.valid,false);
 assert.ok(result.failures.some(reason=>reason.includes('unexpected-visible-pivot-meshes:unrelated-fender-fragment')));
});
test('live wheel-rig gate allows the intentional brake heat ring on a wheel pivot',()=>{
 const rig=makeRig();
 rig.pivot.children.push({name:'heat-responsive-brake-ring',isMesh:true,visible:true,children:[]});
 const result=validate(rig.model,rig.chassis,{THREE,wheelNodeNames});
 assert.equal(result.valid,true,result.failures.join(','));
});
test('live wheel-rig gate ignores hidden pivot meshes and descendants',()=>{
 const rig=makeRig();
 rig.pivot.children.push({name:'hidden-procedural-wheel',isMesh:true,visible:false,children:[{name:'hidden-detail',isMesh:true,visible:true,children:[]}]});
 const result=validate(rig.model,rig.chassis,{THREE,wheelNodeNames});
 assert.equal(result.valid,true,result.failures.join(','));
});
