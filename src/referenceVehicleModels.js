import {inspectVehicleAsset} from './vehicleAssetDiagnostics.js';
let loaderPromise=null;

export const REFERENCE_VEHICLE_MODELS=Object.freeze({
 timeAttack:Object.freeze({src:'./public/models/16d1b78d2c3e85729a66d387da247ff0.glb',label:'Time-Attack Hot Hatch',rotationY:Math.PI/2,wheelLayout:{axis:2,radius:.095,halfWidth:.055,centres:[[-.29,-.055,-.145],[-.29,-.055,.145],[.29,-.055,-.145],[.29,-.055,.145]]}}),
 outlaw:Object.freeze({src:'./public/models/5c17883cf70517e0ec16e0fef96c1622.glb',label:'Twin-Turbo Outlaw',wheelLayout:{axis:0,radius:.095,halfWidth:.055,centres:[[-.16,-.035,-.31],[-.16,-.035,.31],[.16,-.035,-.31],[.16,-.035,.31]]}}),
 kei:Object.freeze({src:'./public/models/3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb',label:'Kei Drift Truck',rotationY:Math.PI/2,wheelLayout:{axis:2,radius:.095,halfWidth:.055,centres:[[-.22,-.055,-.145],[-.22,-.055,.145],[.28,-.055,-.145],[.28,-.055,.145]]}}),
 jdm:Object.freeze({src:'./public/models/7b8515936074d45929f7c5eb3c9fba41.glb',label:'90s JDM Drift Coupe',wheelLayout:{axis:0,radius:.095,halfWidth:.055,centres:[[-.16,-.045,-.31],[-.16,-.045,.31],[.16,-.045,-.31],[.16,-.045,.31]]}})
});
const cache=new Map();
/**
 * Partitions a combined vehicle primitive into four wheel regions and a body
 * index. The four layouts are calibrated from connected-component and
 * orthographic point-cloud inspection of the supplied GLBs.
 */
export function partitionWheelTriangleIndices(positionArray,indexArray,layout){
 const body=[],wheel=[[],[],[],[]],axis=layout.axis,radialAxes=[0,1,2].filter(value=>value!==axis);
 const radiusSq=layout.radius*layout.radius,half=layout.halfWidth,centres=layout.centres;
 for(let i=0;i+2<indexArray.length;i+=3){
  const a=indexArray[i],b=indexArray[i+1],c=indexArray[i+2];let assigned=-1;
  for(let w=0;w<4&&assigned<0;w++){
   const centre=centres[w];let inside=true;
   for(const vertex of [a,b,c]){
    const offset=vertex*3,dx=positionArray[offset+radialAxes[0]]-centre[radialAxes[0]],dy=positionArray[offset+radialAxes[1]]-centre[radialAxes[1]],axial=Math.abs(positionArray[offset+axis]-centre[axis]);
    if(dx*dx+dy*dy>radiusSq||axial>half){inside=false;break;}
   }
   if(inside)assigned=w;
  }
  const target=assigned<0?body:wheel[assigned];target.push(a,b,c);
 }
 return {bodyIndices:Uint32Array.from(body),wheelIndices:wheel.map(indices=>Uint32Array.from(indices))};
}
function indexedGeometry(source,indices,THREE){
 const geometry=new THREE.BufferGeometry();
 for(const [name,attribute] of Object.entries(source.attributes))geometry.setAttribute(name,attribute);
 if(source.morphAttributes)for(const [name,attributes] of Object.entries(source.morphAttributes))geometry.morphAttributes[name]=attributes;
 geometry.setIndex(indices);geometry.computeBoundingSphere();
 return geometry;
}
function splitCombinedWheels(model,entry,THREE,chassis,wheels,fit){
 const layout=entry.wheelLayout;
 if(!layout||!Array.isArray(wheels)||wheels.length!==4)return {split:false,reason:'wheel-layout-or-animation-hooks-unavailable'};
 const meshes=[];model.traverse(node=>{if(node.isMesh&&node.geometry)meshes.push(node);});
 if(meshes.length!==1)return {split:false,reason:'expected-one-combined-mesh'};
 const source=meshes[0],geometry=source.geometry,position=geometry.attributes.position;
 if(!position||position.itemSize!==3)return {split:false,reason:'missing-position-attribute'};
 const indices=geometry.index?.array||Uint32Array.from({length:position.count},(_,i)=>i);
 const partition=partitionWheelTriangleIndices(position.array,indices,layout);
 const counts=partition.wheelIndices.map(value=>value.length/3);
 if(counts.some(count=>count<1200)||partition.bodyIndices.length<3000)return {split:false,reason:'wheel-segmentation-confidence-too-low',wheelTriangleCounts:counts};
 source.geometry=indexedGeometry(geometry,partition.bodyIndices,THREE);
 const rotationY=entry.rotationY||0;
 for(let i=0;i<4;i++){
  const centre=new THREE.Vector3(...layout.centres[i]);
  const transformed=centre.clone().multiplyScalar(fit.scale).applyEuler(model.rotation).add(model.position);
  const pivot=new THREE.Group();
  const side=transformed.x<0?'Left':'Right',front=transformed.z>0;
  pivot.name=(front?'front':'rear')+side+'ImportedWheelPivot';
  pivot.position.copy(transformed);pivot.userData.baseY=transformed.y;pivot.userData.importedWheel=true;
  const wheelGeometry=indexedGeometry(geometry,partition.wheelIndices[i],THREE);
  const wheelMesh=new THREE.Mesh(wheelGeometry,source.material);
  wheelMesh.name=pivot.name.replace('Pivot','Geometry');
  wheelMesh.position.copy(centre).multiplyScalar(-1);
  wheelMesh.scale.setScalar(fit.scale);wheelMesh.rotation.y=rotationY;
  wheelMesh.castShadow=true;wheelMesh.receiveShadow=true;pivot.add(wheelMesh);
  chassis.add(pivot);
  const entryWheel=wheels.find(item=>Boolean(item.front)===front&&(!item.importedWheelAssigned||item.importedWheelAssigned!==true));
  if(!entryWheel){chassis.remove(pivot);return {split:false,reason:'wheel-animation-entry-missing',wheelTriangleCounts:counts};}
  if(entryWheel.brakeGlow&&entryWheel.mesh){
   entryWheel.mesh.remove(entryWheel.brakeGlow);pivot.add(entryWheel.brakeGlow);
  }
  if(entryWheel.mesh?.parent)entryWheel.mesh.parent.remove(entryWheel.mesh);
  entryWheel.mesh=pivot;entryWheel.baseY=transformed.y;entryWheel.importedWheelAssigned=true;
 }
 return {split:true,wheelNodeNames:wheels.map(item=>item.mesh.name),wheelTriangleCounts:counts,bodyTriangleCount:partition.bodyIndices.length/3};
}

const WHEEL_NODE=/(^|[ _-])(wheel|wheels|tire|tyre|rim|rims)([ _-]|$)/i;
const BODY_TARGET=Object.freeze({width:1.62,height:1.34,length:2.24});

async function getModel(src){
 if(!cache.has(src))cache.set(src,(async()=>{
  if(!loaderPromise)loaderPromise=import('three/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader());
  const loader=await loaderPromise;
  return new Promise((resolve,reject)=>loader.load(src,gltf=>resolve(gltf.scene),undefined,reject));
 })());
 return cache.get(src);
}
function preparePhysicalMaterials(root,THREE){
 root.traverse(node=>{
  if(!node.isMesh)return;
  node.castShadow=true;node.receiveShadow=true;
  if(node.geometry)node.geometry=node.geometry.clone();
  if(WHEEL_NODE.test(node.name||'')){node.visible=false;return;}
  const source=Array.isArray(node.material)?node.material:[node.material];
  const materials=source.map(material=>{
   if(!material)return material;
   const upgraded=new THREE.MeshPhysicalMaterial();
   upgraded.copy(material);
   upgraded.clearcoat=Math.max(Number(upgraded.clearcoat)||0,.55);
   upgraded.clearcoatRoughness=Math.min(Number(upgraded.clearcoatRoughness)||.22,.24);
   if('envMapIntensity' in upgraded)upgraded.envMapIntensity=Math.max(Number(upgraded.envMapIntensity)||0,1.15);
   upgraded.needsUpdate=true;
   return upgraded;
  });
  node.material=Array.isArray(node.material)?materials:materials[0];
  if(node.geometry&&!node.geometry.attributes.normal)node.geometry.computeVertexNormals();
 });
}
function fitModel(root,THREE){
 root.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(root);
 const size=new THREE.Vector3();bounds.getSize(size);
 if(!Number.isFinite(size.x+size.y+size.z)||size.x<.001||size.y<.001||size.z<.001)throw new Error('Vehicle GLB has invalid or empty geometry');
 const scale=Math.min(BODY_TARGET.width/size.x,BODY_TARGET.height/size.y,BODY_TARGET.length/size.z);
 root.scale.setScalar(scale);root.updateMatrixWorld(true);
 const fitted=new THREE.Box3().setFromObject(root),centre=new THREE.Vector3();fitted.getCenter(centre);
 root.position.x-=centre.x;root.position.z-=centre.z;root.position.y-=fitted.min.y;
 root.updateMatrixWorld(true);
 return {scale,dimensions:{width:size.x*scale,height:size.y*scale,length:size.z*scale}};
}

/**
 * Loads the player's supplied GLB asynchronously. The procedural body remains
 * visible until the asset is fully loaded and validated, so a missing or broken
 * upload never leaves the player without a vehicle.
 */
export async function loadReferenceVehicleModel(car,vehicleId,{THREE,wheels}={}){
 const entry=REFERENCE_VEHICLE_MODELS[vehicleId];
 if(!entry||!car)return {loaded:false,reason:'unmapped'};
 const token=Symbol(vehicleId);car.userData.referenceModelToken=token;
 try{
  const THREE_NS=THREE||await import('three');
  const source=await getModel(entry.src);
  if(car.userData.referenceModelToken!==token||!car.parent)return {loaded:false,reason:'stale'};
  const diagnostics=inspectVehicleAsset(source,{THREE:THREE_NS});
  const model=source.clone(true);
  model.name='supplied-reference-vehicle-model';
  const chassis=car.userData.chassisRoot||car;
  if(entry.rotationY)model.rotation.y=entry.rotationY;
  const fit=fitModel(model,THREE_NS);
  preparePhysicalMaterials(model,THREE_NS);
  const wheelSegmentation=splitCombinedWheels(model,entry,THREE_NS,chassis,wheels,fit);
  if(!wheelSegmentation.split)throw new Error('Supplied GLB wheel segmentation was not safe: '+wheelSegmentation.reason);
  chassis.add(model);
  for(const name of ['bodywork','aero','engineBay','exhausts']){
   const fallback=chassis.getObjectByName(name);
   if(fallback)fallback.visible=false;
  }
  car.userData.referenceModel=model;
  car.userData.referenceModelLoaded=true;
  car.userData.referenceModelDimensions=fit.dimensions;
  car.userData.referenceModelDiagnostics=diagnostics;
  car.userData.referenceWheelNodes=wheelSegmentation.wheelNodeNames;
  car.userData.referenceWheelTriangleCounts=wheelSegmentation.wheelTriangleCounts;
  return {loaded:true,vehicleId,src:entry.src,dimensions:fit.dimensions,diagnostics,wheelSegmentation};
 }catch(error){
  if(car.userData.referenceModelToken===token)car.userData.referenceModelError=String(error?.message||error);
  return {loaded:false,reason:'unavailable',src:entry.src,error:String(error?.message||error)};
 }
}
export function clearReferenceVehicleModelCache(){cache.clear();}
