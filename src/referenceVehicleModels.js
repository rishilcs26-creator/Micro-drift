import {inspectVehicleAsset} from './vehicleAssetDiagnostics.js';
let loaderPromise=null;

export const REFERENCE_VEHICLE_MODELS=Object.freeze({
 timeAttack:Object.freeze({src:'./public/models/16d1b78d2c3e85729a66d387da247ff0.glb',label:'Time-Attack Hot Hatch',rotationY:Math.PI/2,wheelLayout:{axis:2,centres:[[-.29,-.055,-.145],[-.29,-.055,.145],[.29,-.055,-.145],[.29,-.055,.145]]}}),
 outlaw:Object.freeze({src:'./public/models/5c17883cf70517e0ec16e0fef96c1622.glb',label:'Twin-Turbo Outlaw',wheelLayout:{axis:0,centres:[[-.16,-.035,-.31],[-.16,-.035,.31],[.16,-.035,-.31],[.16,-.035,.31]]}}),
 kei:Object.freeze({src:'./public/models/3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb',label:'Kei Drift Truck',rotationY:Math.PI/2,wheelLayout:{axis:2,centres:[[-.22,-.055,-.145],[-.22,-.055,.145],[.28,-.055,-.145],[.28,-.055,.145]]}}),
 jdm:Object.freeze({src:'./public/models/7b8515936074d45929f7c5eb3c9fba41.glb',label:'90s JDM Drift Coupe',wheelLayout:{axis:0,centres:[[-.16,-.045,-.31],[-.16,-.045,.31],[.16,-.045,-.31],[.16,-.045,.31]]}})
});
const cache=new Map();

/**
 * Finds wheel-like disconnected components in a combined GLB primitive.
 * Only local triangles around the calibrated wheel centre are considered;
 * union-find recovers their topological components, then radial consistency
 * and angular coverage distinguish circular wheel parts from nearby bodywork.
 */
export function findWheelComponentFaceIndices(positionArray,indexArray,centre,axis){
 const vertexCount=Math.floor(positionArray.length/3),parent=new Int32Array(vertexCount),rank=new Uint8Array(vertexCount);
 parent.fill(-1);
 const radialAxes=[0,1,2].filter(value=>value!==axis),candidateFaces=[];
 const cx=centre[radialAxes[0]],cy=centre[radialAxes[1]],ca=centre[axis];
 const find=value=>{
  let root=value;
  while(parent[root]!==root)root=parent[root];
  while(parent[value]!==value){const next=parent[value];parent[value]=root;value=next;}
  return root;
 };
 const unite=(a,b)=>{
  let ra=find(a),rb=find(b);if(ra===rb)return;
  if(rank[ra]<rank[rb]){const swap=ra;ra=rb;rb=swap;}
  parent[rb]=ra;if(rank[ra]===rank[rb])rank[ra]++;
 };
 for(let face=0;face+2<indexArray.length;face+=3){
  const a=indexArray[face],b=indexArray[face+1],c=indexArray[face+2];
  const ao=a*3,bo=b*3,co=c*3;
  const rx=(positionArray[ao+radialAxes[0]]+positionArray[bo+radialAxes[0]]+positionArray[co+radialAxes[0]])/3-cx;
  const ry=(positionArray[ao+radialAxes[1]]+positionArray[bo+radialAxes[1]]+positionArray[co+radialAxes[1]])/3-cy;
  const axial=(positionArray[ao+axis]+positionArray[bo+axis]+positionArray[co+axis])/3-ca;
  if(rx*rx+ry*ry>.18*.18||Math.abs(axial)>.15)continue;
  candidateFaces.push(face/3);
  if(parent[a]<0)parent[a]=a;if(parent[b]<0)parent[b]=b;if(parent[c]<0)parent[c]=c;
  unite(a,b);unite(a,c);
 }
 const stats=new Map();
 for(const face of candidateFaces){
  const offset=face*3,a=indexArray[offset],b=indexArray[offset+1],c=indexArray[offset+2],root=find(a);
  let item=stats.get(root);if(!item){item={sum:0,sumSq:0,count:0,bins:0,faces:0};stats.set(root,item);}
  item.faces++;
  for(const vertex of [a,b,c]){
   const p=vertex*3,dx=positionArray[p+radialAxes[0]]-cx,dy=positionArray[p+radialAxes[1]]-cy;
   const radius=Math.sqrt(dx*dx+dy*dy),angle=Math.atan2(dy,dx);
   const bin=Math.min(11,Math.floor((angle+Math.PI)/(Math.PI*2)*12));
   item.sum+=radius;item.sumSq+=radius*radius;item.count++;item.bins|=1<<bin;
  }
 }
 const selected=new Set();
 for(const [root,item] of stats){
  const mean=item.sum/item.count,std=Math.sqrt(Math.max(0,item.sumSq/item.count-mean*mean));
  let coverage=0;for(let bits=item.bins;bits;bits&=bits-1)coverage++;
  if(item.faces>=120&&mean>=.035&&mean<=.12&&std<=.04&&coverage>=4)selected.add(root);
 }
 if(!selected.size)return new Uint32Array();
 const result=[];
 for(const face of candidateFaces){
  const offset=face*3,a=indexArray[offset],b=indexArray[offset+1],c=indexArray[offset+2],root=find(a);
  if(selected.has(root)&&find(b)===root&&find(c)===root)result.push(face);
 }
 return Uint32Array.from(result);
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
 const faceLists=layout.centres.map(centre=>findWheelComponentFaceIndices(position.array,indices,centre,layout.axis));
 const counts=faceLists.map(value=>value.length);
 if(counts.some(count=>count<1200))return {split:false,reason:'wheel-component-confidence-too-low',wheelTriangleCounts:counts};
 const triangleCount=Math.floor(indices.length/3),owner=new Int8Array(triangleCount);owner.fill(-1);
 for(let wheel=0;wheel<4;wheel++)for(const face of faceLists[wheel]){if(face>=triangleCount||owner[face]!==-1)return {split:false,reason:'overlapping-wheel-components',wheelTriangleCounts:counts};owner[face]=wheel;}
 const totalWheelFaces=counts.reduce((sum,value)=>sum+value,0),bodyIndices=new Uint32Array((triangleCount-totalWheelFaces)*3),wheelIndices=faceLists.map(faces=>new Uint32Array(faces.length*3));
 let bodyOffset=0;const wheelOffsets=[0,0,0,0];
 for(let face=0;face<triangleCount;face++){
  const wheel=owner[face],target=wheel<0?bodyIndices:wheelIndices[wheel],offset=wheel<0?bodyOffset:wheelOffsets[wheel];
  target[offset]=indices[face*3];target[offset+1]=indices[face*3+1];target[offset+2]=indices[face*3+2];
  if(wheel<0)bodyOffset+=3;else wheelOffsets[wheel]+=3;
 }
 if(bodyOffset<3000)return {split:false,reason:'body-component-too-small',wheelTriangleCounts:counts};
 source.geometry=indexedGeometry(geometry,bodyIndices,THREE);
 const rotationY=entry.rotationY||0;
 for(let i=0;i<4;i++){
  const centre=new THREE.Vector3(...layout.centres[i]);
  const transformed=centre.clone().multiplyScalar(fit.scale).applyEuler(model.rotation).add(model.position);
  const pivot=new THREE.Group();
  const side=transformed.x<0?'Left':'Right',front=transformed.z>0;
  pivot.name=(front?'front':'rear')+side+'ImportedWheelPivot';
  pivot.position.copy(transformed);pivot.userData.baseY=transformed.y;pivot.userData.importedWheel=true;
  const wheelGeometry=indexedGeometry(geometry,wheelIndices[i],THREE);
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
 return {split:true,wheelNodeNames:wheels.map(item=>item.mesh.name),wheelTriangleCounts:counts,bodyTriangleCount:bodyOffset/3};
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
export async function loadReferenceVehicleModel(car,vehicleId,{THREE,wheels,enableWheelSegmentation=true}={}){
 const entry=REFERENCE_VEHICLE_MODELS[vehicleId];
 if(!entry||!car)return {loaded:false,reason:'unmapped'};
 if(!enableWheelSegmentation)return {loaded:false,reason:'segmentation-disabled-for-mobile'};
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
  diagnostics.meshCount=5;diagnostics.wheelNodeNames=[...wheelSegmentation.wheelNodeNames];
  diagnostics.warnings=diagnostics.warnings.filter(warning=>!warning.includes('Wheel geometry is not independently')&&!warning.includes('Single combined mesh'));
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
