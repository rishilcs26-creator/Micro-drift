import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {REFERENCE_GLB_ASSETS,inspectGLBBuffer} from './verifyReferenceVehicleAssets.mjs';
import {REFERENCE_VEHICLE_MODELS} from '../src/referenceVehicleModels.js';
import {measureReferenceVehicleBounds} from '../src/vehicleAssetDiagnostics.js';
import {segmentReferenceWheelNodes} from '../src/vehicleWheelSegmentation.js';
import {validateReferenceVehicleWheelRig} from '../src/vehicleWheelRuntimeValidation.js';

const BODY_TARGET={width:1.62,height:1.34,length:2.24};
const TYPES={
 5120:[1,'getInt8',Int8Array],5121:[1,'getUint8',Uint8Array],
 5122:[2,'getInt16',Int16Array],5123:[2,'getUint16',Uint16Array],
 5125:[4,'getUint32',Uint32Array],5126:[4,'getFloat32',Float32Array]
};
const COMPONENTS={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
function parseGLB(buffer){
 const valid=inspectGLBBuffer(buffer);if(!valid.valid)throw new Error('Invalid GLB: '+valid.reason);
 let offset=12,json=null,binary=null;
 while(offset<buffer.length){
  const length=buffer.readUInt32LE(offset),kind=buffer.toString('ascii',offset+4,offset+8),start=offset+8,end=start+length;
  if(end>buffer.length)throw new Error('GLB chunk exceeds file length');
  if(kind==='JSON')json=JSON.parse(buffer.toString('utf8',start,end).replace(/\0+$/g,''));
  else if(kind.slice(0,3)==='BIN'&&kind.charCodeAt(3)===0)binary=buffer.subarray(start,end);
  offset=end;
 }
 if(!json||!binary)throw new Error('GLB requires JSON and BIN chunks');
 return {json,binary};
}
function readAccessor(gltf,binary,index){
 const accessor=gltf.accessors?.[index],view=gltf.bufferViews?.[accessor?.bufferView];
 if(!accessor||!view)throw new Error('Missing accessor or buffer view '+index);
 const components=COMPONENTS[accessor.type],info=TYPES[accessor.componentType];
 if(!components||!info)throw new Error('Unsupported accessor '+index);
 const [bytes,method,ArrayType]=info,stride=view.byteStride||components*bytes;
 const data=new DataView(binary.buffer,binary.byteOffset,binary.byteLength);
 const start=(view.byteOffset||0)+(accessor.byteOffset||0),out=new ArrayType(accessor.count*components);
 for(let i=0;i<accessor.count;i++)for(let c=0;c<components;c++){
  const at=start+i*stride+c*bytes;
  if(at+bytes>binary.length)throw new Error('Accessor exceeds BIN chunk '+index);
  out[i*components+c]=data[method](at,true);
 }
 return {array:out,itemSize:components,count:accessor.count,normalized:!!accessor.normalized};
}
function createSourceMesh(json,binary,THREE_NS){
 if((json.meshes||[]).length!==1)throw new Error('Expected exactly one source mesh');
 const primitives=json.meshes[0].primitives||[];
 if(primitives.length!==1)throw new Error('Expected exactly one indexed source primitive');
 const primitive=primitives[0];
 if(primitive.mode!==undefined&&primitive.mode!==4)throw new Error('Source primitive is not triangles');
 const geometry=new THREE_NS.BufferGeometry();
 for(const [semantic,index] of Object.entries(primitive.attributes||{})){
  const name=semantic==='POSITION'?'position':semantic==='NORMAL'?'normal':semantic==='TEXCOORD_0'?'uv':semantic.toLowerCase();
  const attribute=readAccessor(json,binary,index);
  geometry.setAttribute(name,new THREE_NS.BufferAttribute(attribute.array,attribute.itemSize,attribute.normalized));
 }
 if(!geometry.getAttribute('position'))throw new Error('Source mesh has no POSITION attribute');
 let indices;
 if(primitive.indices===undefined)indices=Uint32Array.from({length:geometry.getAttribute('position').count},(_,i)=>i);
 else indices=readAccessor(json,binary,primitive.indices).array;
 if(indices.length%3)throw new Error('Source index count is not divisible by three');
 geometry.setIndex(new THREE_NS.BufferAttribute(indices,1));
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return {geometry,triangleCount:indices.length/3};
}
function fitSourceModel(model,THREE_NS){
 model.updateMatrixWorld(true);
 const bounds=measureReferenceVehicleBounds(model),size=bounds?.size;
 if(!size||!size.every(value=>Number.isFinite(value)&&value>=.001))throw new Error('Source vehicle bounds are invalid');
 const scale=Math.min(BODY_TARGET.width/size[0],BODY_TARGET.height/size[1],BODY_TARGET.length/size[2]);
 model.scale.setScalar(scale);model.updateMatrixWorld(true);
 const fitted=measureReferenceVehicleBounds(model);
 if(!fitted)throw new Error('Fitted source bounds are unavailable');
 model.position.x-=(fitted.min[0]+fitted.max[0])*.5;
 model.position.z-=(fitted.min[2]+fitted.max[2])*.5;
 model.position.y-=fitted.min[1];
 model.updateMatrixWorld(true);
 return {scale,sourceDimensions:size,fittedDimensions:[size[0]*scale,size[1]*scale,size[2]*scale]};
}
function matrixSnapshot(matrix){return matrix.elements.map(value=>Number(value.toFixed(7)));}
function verifyAsset(asset,sourceDirectory){
 const entry=REFERENCE_VEHICLE_MODELS[asset.id];
 if(!entry)throw new Error('Missing runtime profile for '+asset.id);
 const file=join(resolve(sourceDirectory),asset.file),buffer=readFileSync(file);
 const hash=createHash('sha256').update(buffer).digest('hex');
 if(hash!==asset.sha256)throw new Error(asset.id+' source SHA-256 does not match the pinned manifest');
 const {json,binary}=parseGLB(buffer),source=createSourceMesh(json,binary,THREE);
 const chassis=new THREE.Group();
 const pivotNames=['frontLeftWheelPivot','frontRightWheelPivot','rearLeftWheelPivot','rearRightWheelPivot'];
 const pivots=new Map();
 for(const name of pivotNames){const pivot=new THREE.Group();pivot.name=name;chassis.add(pivot);pivots.set(name,pivot);}
 const model=new THREE.Group();model.name='source-vehicle';
 model.rotation.y=entry.rotationY||0;
 const mesh=new THREE.Mesh(source.geometry,new THREE.MeshBasicMaterial({color:0xffffff}));
 mesh.name='combined-source-mesh';model.add(mesh);
 const fit=fitSourceModel(model,THREE);
 chassis.add(model);chassis.updateMatrixWorld(true);
 const recovery=segmentReferenceWheelNodes(model,chassis,{
  THREE,rotationY:entry.rotationY||0,wheelCenters:entry.wheelCenters,wheelEnvelope:entry.wheelEnvelope
 });
 if(!recovery.loaded)throw new Error(asset.id+' wheel recovery failed: '+recovery.reason);
 const runtimeGate=validateReferenceVehicleWheelRig(model,chassis,{THREE,wheelNodeNames:recovery.wheelNodeNames});if(!runtimeGate.valid)throw new Error(asset.id+' browser-equivalent live wheel-rig gate failed: '+runtimeGate.failures.join('; '));
 if(recovery.wheelNodeNames.length!==4)throw new Error(asset.id+' did not recover exactly four wheel nodes');
 const expectedNames=['frontLeftWheelNode','frontRightWheelNode','rearLeftWheelNode','rearRightWheelNode'];
 if(expectedNames.some(name=>!recovery.wheelNodeNames.includes(name)))throw new Error(asset.id+' wheel node names do not match calibrated corners');
 if(recovery.bodyTriangleCount<=0)throw new Error(asset.id+' body mesh became empty after wheel isolation');
 const wheelResults=[];
 for(const name of expectedNames){
  const wheel=chassis.getObjectByName(name);
  if(!wheel?.geometry?.index||!wheel.geometry.boundingBox)throw new Error(asset.id+' missing compact wheel geometry '+name);
  const pivotName=name.replace('WheelNode','WheelPivot'),pivot=pivots.get(pivotName);
  if(!pivot)throw new Error(asset.id+' missing pivot '+pivotName);
  const box=wheel.geometry.boundingBox,size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const envelope=entry.wheelEnvelope,allowedX=envelope.halfWidth*2*fit.scale+.025,allowedRadial=envelope.radius*2*fit.scale+.025;
  if(size.x>allowedX||size.y>allowedRadial||size.z>allowedRadial)throw new Error(asset.id+' '+name+' exceeds the calibrated wheel cylinder: '+size.toArray().join(','));
  const pivotOffset=center.length();
  const before=wheel.getWorldPosition(new THREE.Vector3());
  const bodyMatrixBefore=matrixSnapshot(mesh.matrixWorld);
  const position=wheel.geometry.getAttribute('position');
  let probeIndex=0,probeRadius=0;
  for(let i=0;i<position.count;i++){
   const radial=Math.hypot(position.getY(i),position.getZ(i));
   if(radial>probeRadius){probeRadius=radial;probeIndex=i;}
  }
  const probeLocal=new THREE.Vector3(position.getX(probeIndex),position.getY(probeIndex),position.getZ(probeIndex));
  const probeBefore=wheel.localToWorld(probeLocal.clone());
  pivot.rotation.x=.37;chassis.updateMatrixWorld(true);
  const after=wheel.getWorldPosition(new THREE.Vector3());
  const probeAfter=wheel.localToWorld(probeLocal.clone());
  const bodyMatrixAfter=matrixSnapshot(mesh.matrixWorld);
  pivot.rotation.x=0;chassis.updateMatrixWorld(true);
  if(before.distanceTo(after)>1e-6)throw new Error(asset.id+' '+name+' pivot rotation moved the wheel centre');
  if(probeBefore.distanceTo(probeAfter)<Math.max(1e-4,probeRadius*.05))throw new Error(asset.id+' '+name+' wheel geometry did not rotate around its pivot');
  if(bodyMatrixBefore.some((value,index)=>Math.abs(value-bodyMatrixAfter[index])>1e-7))throw new Error(asset.id+' '+name+' pivot rotation moved the chassis mesh');
  wheelResults.push({name,triangles:wheel.geometry.index.count/3,bounds:size.toArray().map(v=>Number(v.toFixed(5))),pivotCentre:center.toArray().map(v=>Number(v.toFixed(5))),pivotOffset:Number(pivotOffset.toFixed(5)),aligned:pivotOffset<=.06,wheelSpin:'PASS',spinAxis:'local-X'});
 }
 const recoveredTriangles=wheelResults.reduce((sum,item)=>sum+item.triangles,0);
 if(recoveredTriangles+recovery.bodyTriangleCount!==source.triangleCount)throw new Error(asset.id+' triangle accounting is not lossless');
 const geometryAlignment=wheelResults.every(item=>item.aligned)?'PASS':'REVIEW';
 return {id:asset.id,sha256:hash,sourceTriangles:source.triangleCount,bodyTriangles:recovery.bodyTriangleCount,recoveredTriangles,fitScale:fit.scale,wheelResults,runtimeGate,geometryRecovery:'PASS',pivotIsolation:'PASS',geometryAlignment,wheelIsolationVerified:entry.wheelIsolationVerified===true,runtimeArticulation:entry.wheelIsolationVerified===true?'PC_GEOMETRY_ENABLED':'STATIC_UNVERIFIED'};
}
export function verifyReferenceVehicleWheelRuntime(sourceDirectory,outputFile){
 const vehicles=REFERENCE_GLB_ASSETS.map(asset=>verifyAsset(asset,sourceDirectory));
 const report={schemaVersion:1,generatedAt:new Date().toISOString(),classification:vehicles.every(vehicle=>vehicle.geometryAlignment==='PASS'&&vehicle.pivotIsolation==='PASS')?'RUNTIME_GEOMETRY_PASS':'RUNTIME_GEOMETRY_ALIGNMENT_REVIEW',articulationApproval:vehicles.every(vehicle=>vehicle.wheelIsolationVerified&&vehicle.runtimeGate?.valid)?'PC_GEOMETRY_AND_LIVE_PIVOT_GATE_PASS; BROWSER_VISUAL_REVIEW_PENDING; MOBILE_LOD_STATIC':'PENDING_WHEEL_ISOLATION_VERIFICATION',vehicles};
 mkdirSync(resolve(outputFile,'..'),{recursive:true});writeFileSync(outputFile,JSON.stringify(report,null,2)+'\n');
 return report;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [source,output]=process.argv.slice(2);
 if(!source||!output){console.error('Usage: node scripts/verifyReferenceVehicleWheelRuntime.mjs <source-model-dir> <output-json>');process.exitCode=2;}
 else try{const report=verifyReferenceVehicleWheelRuntime(source,output);for(const vehicle of report.vehicles)console.log(vehicle.id+': recovery '+vehicle.geometryRecovery+', pivot isolation '+vehicle.pivotIsolation+', alignment '+vehicle.geometryAlignment+'; '+vehicle.wheelResults.map(w=>w.name+' offset='+w.pivotOffset).join(', '));console.log('Runtime report classification: '+report.classification+'. Browser visual articulation approval remains pending.');}
 catch(error){console.error(error.stack||error);process.exitCode=1;}
}
