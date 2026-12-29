import {inspectVehicleAsset,measureReferenceVehicleBounds} from './vehicleAssetDiagnostics.js';
import {validateReferenceVehicleRuntime} from './vehicleRuntimeQuality.js';
import {createVehicleFitDiagnostics} from './vehicleFitDiagnostics.js';
import {createVehiclePBRDetailMaps} from './vehiclePBRDetailMaps.js';
import {applyValidatedVehiclePBRTextures} from './vehiclePBRMaterialBinding.js';
import {applyReferenceVehiclePBRFinishes} from './vehiclePBRFinishes.js';
import {segmentReferenceWheelNodes} from './vehicleWheelSegmentation.js?v=build-235-wheel-seed-isolation';
let loaderPromise=null;
let mobileManifestPromise=null;
export function resolveReferenceVehicleAssetUrl(vehicleId,mobileOptimized=false,moduleUrl=import.meta.url){
 const source=getReferenceVehicleAssetSource(vehicleId,mobileOptimized);
 return source?new URL(source,moduleUrl).href:null;
}
export function resolveMobileVehicleManifestUrl(moduleUrl=import.meta.url){
 return new URL('../models/mobile/manifest.json',moduleUrl).href;
}

async function getMobileVehicleLodInfo(vehicleId){
 if(!mobileManifestPromise){
  mobileManifestPromise=fetch(resolveMobileVehicleManifestUrl()).then(response=>{
   if(!response.ok)throw new Error('Mobile vehicle LOD manifest unavailable');
   return response.json();
  }).then(manifest=>manifest?.vehicles||{}).catch(()=>({}));
 }
 const manifest=await mobileManifestPromise;
 return manifest[vehicleId]||null;
}

export const REFERENCE_VEHICLE_MODELS=Object.freeze({
 timeAttack:Object.freeze({src:'../models/16d1b78d2c3e85729a66d387da247ff0.glb',mobileSrc:'../models/mobile/16d1b78d2c3e85729a66d387da247ff0.glb',label:'Time-Attack Hot Hatch',rotationY:Math.PI/2,wheelCenters:{frontLeft:[-.323,-.0597,-.1669],frontRight:[-.2733,-.0585,.1773],rearLeft:[.3172,-.0433,-.1421],rearRight:[.2997,-.0525,.1534]}}),
 outlaw:Object.freeze({src:'../models/5c17883cf70517e0ec16e0fef96c1622.glb',mobileSrc:'../models/mobile/5c17883cf70517e0ec16e0fef96c1622.glb',label:'Twin-Turbo Outlaw',wheelCenters:{rearLeft:[-.1558,-.0443,-.2161],rearRight:[.1534,-.0425,-.2212],frontLeft:[-.174,-.0587,.3152],frontRight:[.1589,-.0599,.32]}}),
 kei:Object.freeze({src:'../models/3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb',mobileSrc:'../models/mobile/3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb',label:'Kei Drift Truck',rotationY:-Math.PI/2,wheelCenters:{frontLeft:[.2669,-.0763,.1791],frontRight:[.2627,-.0656,-.183],rearLeft:[-.2347,-.0614,.1864],rearRight:[-.2352,-.0667,-.1851]}}),
 jdm:Object.freeze({src:'../models/7b8515936074d45929f7c5eb3c9fba41.glb',mobileSrc:'../models/mobile/7b8515936074d45929f7c5eb3c9fba41.glb',label:'90s JDM Drift Coupe',wheelCenters:{rearLeft:[-.1744,-.0629,-.3204],rearRight:[.1792,-.0574,-.3046],frontLeft:[-.1736,-.0749,.3013],frontRight:[.1691,-.0699,.3009]}})
});
const cache=new Map();

export function getReferenceVehicleAssetSource(vehicleId,mobileOptimized=false){const entry=REFERENCE_VEHICLE_MODELS[vehicleId];return entry?(mobileOptimized?entry.mobileSrc:entry.src):null;}

export function getReferenceVehicleLoadMode(enableWheelSegmentation=true,mobileOptimized=false){if(mobileOptimized)return enableWheelSegmentation?'articulated-mobile-lod':'static-mobile-lod';return enableWheelSegmentation?'articulated-pc':'static-complete-glb-preview';}
export function preserveCompleteVehicleOnWheelRecoveryFailure(loadMode,wheelRecovery,bodyTriangleCount=0){
 if(wheelRecovery?.loaded)return {loadMode,wheelRecovery,fallbackReason:null};
 const mobile=String(loadMode).includes('mobile');
 return {
  loadMode:mobile?'static-mobile-lod':'static-complete-glb-preview',
  wheelRecovery:{loaded:true,mode:mobile?'static-mobile-lod':'static-complete-glb-preview',wheelNodeNames:[],hiddenWheelVisuals:[],componentCount:0,wheelTriangleCounts:[],wheelAnchorCenters:[],bodyTriangleCount},
  fallbackReason:wheelRecovery?.reason||'wheel-recovery-failed'
 };
}

export function getReferenceVehicleWheelDiagnostics(loadMode,{mobileGeometryOptimized=false,fallbackReason=null}={}) {
 const articulated=loadMode.startsWith('articulated-');
 const mobile=loadMode.includes('mobile');
 return {
  wheelSegmentation:articulated?'connected-component-recovery':(mobile?'static-mobile-glb':'static-complete-glb-preview'),
  wheelCalibration:articulated?'asset-specific-measured-centres':'not-required-for-static-preview',
  wheelRecoveryFallbackReason:fallbackReason,
  mobileGeometryOptimized:mobile?Boolean(mobileGeometryOptimized):null
 };
}

export function resetVehicleWheelEntries(wheels){
 if(Array.isArray(wheels))wheels.length=0;
 return wheels;
}

export function hideProceduralVehiclePartsBehindReferenceModel(chassis, model) {
 const fallbackVisibility = [];
 const isModelAncestor = node => {
  for (let current = model; current; current = current.parent) if (current === node) return true;
  return false;
 };
 const isModelDescendant = node => {
  for (let current = node; current; current = current.parent) if (current === model) return true;
  return false;
 };
 const visit = node => {
  if (!node || isModelDescendant(node) || /flame|WheelPivot/i.test(node.name || '')) return;
  // The GLB is mounted inside the procedural bodywork group. Never hide an
  // ancestor of the imported model; descend and hide only its procedural siblings.
  if (isModelAncestor(node)) {
   for (const child of node.children || []) visit(child);
   return;
  }
  fallbackVisibility.push({ node, visible: node.visible });
  node.visible = false;
 };
 for (const child of chassis?.children || []) visit(child);
 return fallbackVisibility;
}

function disposeModelTree(root){
 if(!root?.traverse)return;
 root.traverse(node=>{
  node.geometry?.dispose?.();
  const materials=Array.isArray(node.material)?node.material:[node.material];
  for(const material of materials){
   for(const texture of material?.userData?.generatedDetailTextures||[])texture?.dispose?.();
   material?.dispose?.();
  }
 });
}

/** Remove a previously imported model and its recovered wheels before retrying. */
export function disposeReferenceVehicleModel(car){
 if(!car?.userData)return false;
 const chassis=car.userData.chassisRoot||car;
 for(const entry of car.userData.referenceHiddenWheelVisuals||[]){
  if(entry?.node)entry.node.visible=entry.visible;
 }
 for(const name of car.userData.referenceWheelNodes||[]){
  const wheel=chassis.getObjectByName?.(name);
  if(wheel?.userData?.recoveredFromCombinedGLB){
   wheel.parent?.remove(wheel);
   disposeModelTree(wheel);
  }
 }
 const model=car.userData.referenceModel;
 if(model){
  model.parent?.remove(model);
  disposeModelTree(model);
 }
 const fallbackVisibility=car.userData.referenceFallbackVisibility;
 if(Array.isArray(fallbackVisibility)){
  for(const entry of fallbackVisibility)if(entry?.node)entry.node.visible=entry.visible;
 }else if(fallbackVisibility){
  // Compatibility with pre-Build 235 saved cleanup state.
  for(const [name,visible] of Object.entries(fallbackVisibility)){
   const fallback=chassis.getObjectByName?.(name);
   if(fallback)fallback.visible=visible;
  }
 }
 delete car.userData.referenceModel;
 delete car.userData.referenceModelLoaded;
 delete car.userData.referenceModelDimensions;
 delete car.userData.referenceModelDiagnostics;
 delete car.userData.referenceWheelNodes;
 delete car.userData.referenceHiddenWheelVisuals;
 delete car.userData.referenceFallbackVisibility;
 delete car.userData.referenceModelError;
 delete car.userData.referenceModelStatus;
 return Boolean(model);
}
const BODY_TARGET=Object.freeze({width:1.62,height:1.34,length:2.24});

async function getModel(src){
 if(!cache.has(src)){
  const pending=(async()=>{
   if(!loaderPromise)loaderPromise=import('three/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader());
   const loader=await loaderPromise;
   return new Promise((resolve,reject)=>loader.load(src,gltf=>resolve(gltf.scene),undefined,reject));
  })();
  cache.set(src,pending);
  pending.catch(()=>{
   if(cache.get(src)===pending)cache.delete(src);
  });
 }
 return cache.get(src);
}
export function preparePhysicalMaterials(root,THREE){
 let generatedDetailMapCount=0;
 root.traverse(node=>{
  if(!node.isMesh)return;
  node.castShadow=true;node.receiveShadow=true;
  if(node.geometry)node.geometry=node.geometry.clone();
  const source=Array.isArray(node.material)?node.material:[node.material];
  const materials=source.map(material=>{
   if(!material)return material;
   // Avoid MeshPhysicalMaterial.copy() on arbitrary GLTF materials.
   // Three r160 assumes MeshStandard/Physical vector fields exist on the source;
   // Basic/Lambert/Phong materials omit some of them and Vector.copy(undefined)
   // throws the Safari "undefined is not an object (v.x)" error.
   const upgraded=new THREE.MeshPhysicalMaterial();
   const scalarProperties=[
    'name','opacity','transparent','alphaTest','side','vertexColors','visible',
    'depthTest','depthWrite','colorWrite','blending','blendSrc','blendDst',
    'blendEquation','blendSrcAlpha','blendDstAlpha','blendEquationAlpha','blendAlpha',
    'roughness','metalness','emissiveIntensity','aoMapIntensity','lightMapIntensity',
    'bumpScale','displacementScale','displacementBias','normalMapType','envMapIntensity',
    'wireframe','wireframeLinewidth','flatShading','fog','toneMapped','polygonOffset',
    'polygonOffsetFactor','polygonOffsetUnits','dithering','alphaToCoverage',
    'clearcoat','clearcoatRoughness','ior','iridescence','iridescenceIOR','sheen',
    'sheenRoughness','transmission','thickness','attenuationDistance',
    'specularIntensity','anisotropy','anisotropyRotation'
   ];
   for(const key of scalarProperties)if(material[key]!==undefined)upgraded[key]=material[key];
   const textureProperties=[
    'map','alphaMap','aoMap','lightMap','emissiveMap','bumpMap','normalMap',
    'displacementMap','roughnessMap','metalnessMap','envMap','clearcoatMap',
    'clearcoatRoughnessMap','clearcoatNormalMap','iridescenceMap',
    'iridescenceThicknessMap','sheenColorMap','sheenRoughnessMap',
    'transmissionMap','thicknessMap','specularIntensityMap','specularColorMap',
    'anisotropyMap'
   ];
   for(const key of textureProperties)if(material[key]!==undefined)upgraded[key]=material[key];
   for(const key of ['color','emissive','sheenColor','attenuationColor','specularColor']){
    const sourceColor=material[key],targetColor=upgraded[key];
    if(sourceColor?.isColor&&targetColor?.copy)targetColor.copy(sourceColor);
   }
   for(const key of ['normalScale','clearcoatNormalScale']){
    const sourceVector=material[key],targetVector=upgraded[key];
    if(targetVector?.set)targetVector.set(
     Number.isFinite(sourceVector?.x)?sourceVector.x:1,
     Number.isFinite(sourceVector?.y)?sourceVector.y:1
    );
   }
   if(Array.isArray(material.iridescenceThicknessRange))upgraded.iridescenceThicknessRange=[...material.iridescenceThicknessRange];
   upgraded.clearcoat=Math.max(Number(upgraded.clearcoat)||0,.55);
   upgraded.clearcoatRoughness=Math.min(Number(upgraded.clearcoatRoughness)||.22,.24);
   if('envMapIntensity' in upgraded)upgraded.envMapIntensity=Math.max(Number(upgraded.envMapIntensity)||0,1.15);
   if(upgraded.map&&!upgraded.normalMap&&!upgraded.roughnessMap){
    let detailMaps=null;
    try{detailMaps=createVehiclePBRDetailMaps(upgraded.map,THREE);}catch{}
    if(detailMaps){
     upgraded.normalMap=detailMaps.normalMap;
     upgraded.roughnessMap=detailMaps.roughnessMap;
     upgraded.normalScale?.set?.(.16,.16);
     upgraded.userData.generatedDetailTextures=[detailMaps.normalMap,detailMaps.roughnessMap];
     generatedDetailMapCount+=2;
     upgraded.roughness=Math.min(Math.max(Number(upgraded.roughness)||.34,.24),.46);
    }
   }
   upgraded.needsUpdate=true;
   return upgraded;
  });
  node.material=Array.isArray(node.material)?materials:materials[0];
  if(node.geometry&&!node.geometry.attributes.normal)node.geometry.computeVertexNormals();
 });
 return generatedDetailMapCount;
}
function fitModel(root,THREE){
 root.updateMatrixWorld(true);
 const bounds=measureReferenceVehicleBounds(root);
 const size=bounds?.size;
 if(!size||!size.every(value=>Number.isFinite(value)&&value>=.001))throw new Error('Vehicle GLB has invalid or empty geometry');
 const scale=Math.min(BODY_TARGET.width/size[0],BODY_TARGET.height/size[1],BODY_TARGET.length/size[2]);
 root.scale.setScalar(scale);root.updateMatrixWorld(true);
 const fitted=measureReferenceVehicleBounds(root);
 if(!fitted)throw new Error('Vehicle GLB bounds became unavailable after fitting');
 const centre=[(fitted.min[0]+fitted.max[0])*.5,(fitted.min[1]+fitted.max[1])*.5,(fitted.min[2]+fitted.max[2])*.5];
 root.position.x-=centre[0];root.position.z-=centre[2];root.position.y-=fitted.min[1];
 root.updateMatrixWorld(true);
 return {scale,sourceDimensions:{width:size[0],height:size[1],length:size[2]},dimensions:{width:size[0]*scale,height:size[1]*scale,length:size[2]*scale}};
}

/**
 * Loads the player's supplied GLB asynchronously. The procedural body remains
 * visible until the asset is fully loaded and validated, so a missing or broken
 * upload never leaves the player without a vehicle.
 */
export async function loadReferenceVehicleModel(car,vehicleId,{THREE,enableWheelSegmentation=true,mobileOptimized=false,pbrTexturePackage=null}={}){
 const entry=REFERENCE_VEHICLE_MODELS[vehicleId];
 if(!car)return {loaded:false,reason:'unmapped'};
 if(!entry){car.userData.referenceModelStatus={state:'failed',vehicleId,reason:'unmapped'};return {loaded:false,reason:'unmapped'};}
 const chassis=car.userData.chassisRoot||car;
 let modelSrc=resolveReferenceVehicleAssetUrl(vehicleId,mobileOptimized)||resolveReferenceVehicleAssetUrl(vehicleId,false);
 let mobileLodActive=mobileOptimized;
 let mobileGeometryOptimized=false;
 car.userData.referenceModelToken=Symbol('superseded');
 disposeReferenceVehicleModel(car);
 let model=null;
 const token=Symbol(vehicleId);car.userData.referenceModelToken=token;
 car.userData.referenceModelStatus={state:'loading',vehicleId,src:modelSrc};
 try{
  if(mobileOptimized){const lodInfo=await getMobileVehicleLodInfo(vehicleId);mobileGeometryOptimized=lodInfo?.geometryReduced===true;}
  const THREE_NS=THREE||await import('three');
  let source;
  try{source=await getModel(modelSrc);}
  catch(error){
   if(!mobileOptimized||modelSrc===entry.src)throw error;
   // Local previews or incomplete deploy artifacts can still use the original GLB.
   source=await getModel(resolveReferenceVehicleAssetUrl(vehicleId,false));modelSrc=resolveReferenceVehicleAssetUrl(vehicleId,false);mobileLodActive=false;mobileGeometryOptimized=false;
  }
  if(car.userData.referenceModelToken!==token||!car.parent)return {loaded:false,reason:'stale'};
  const diagnostics=inspectVehicleAsset(source,{THREE:THREE_NS});
  model=source.clone(true);
  model.name='supplied-reference-vehicle-model';
  if(entry.rotationY)model.rotation.y=entry.rotationY;
  const fit=fitModel(model,THREE_NS);
  const fitDiagnostics=createVehicleFitDiagnostics({sourceDimensions:fit.sourceDimensions,scale:fit.scale,fittedDimensions:fit.dimensions,rotationY:entry.rotationY||0,targetDimensions:BODY_TARGET});
  diagnostics.fit=fitDiagnostics;
  const runtimeQuality=validateReferenceVehicleRuntime(diagnostics,fit.dimensions);
  diagnostics.runtimeQuality=runtimeQuality;
  if(!runtimeQuality.valid)throw new Error('Imported vehicle failed runtime quality gate: '+runtimeQuality.errors.join(', '));
  const modelHost=chassis.getObjectByName?.('bodywork')||chassis;
  modelHost.add(model);
  chassis.updateMatrixWorld(true);
  const generatedPBRDetailMapCount=preparePhysicalMaterials(model,THREE_NS);
  const pbrTextureResult=pbrTexturePackage?applyValidatedVehiclePBRTextures(model,{...pbrTexturePackage,vehicleId,THREE:THREE_NS}):{applied:false,reason:'no-verified-package'};
  const requestedLoadMode=getReferenceVehicleLoadMode(enableWheelSegmentation&&(!mobileOptimized||mobileGeometryOptimized),mobileLodActive);
  let attemptedWheelRecovery;
  if(requestedLoadMode.startsWith('articulated-')){
   try{
    attemptedWheelRecovery=segmentReferenceWheelNodes(model,chassis,{THREE:THREE_NS,rotationY:entry.rotationY||0,wheelCenters:entry.wheelCenters});
   }catch(error){
    // Wheel articulation is optional. A segmentation fault must never prevent
    // an otherwise valid, fully textured GLB from becoming the player vehicle.
    attemptedWheelRecovery={loaded:false,reason:'wheel-recovery-exception',detail:String(error?.stack||error?.message||error)};
   }
  }else{
   attemptedWheelRecovery={loaded:true,mode:'static-complete-glb',wheelNodeNames:[],hiddenWheelVisuals:[],componentCount:0,wheelTriangleCounts:[],wheelAnchorCenters:[],bodyTriangleCount:diagnostics.triangleCount};
  }
  // A wheel-rig failure must never discard a valid imported chassis. Keep the
  // complete GLB visible with its own static wheels and report why articulation failed.
  const preserved=preserveCompleteVehicleOnWheelRecoveryFailure(requestedLoadMode,attemptedWheelRecovery,diagnostics.triangleCount);
  const loadMode=preserved.loadMode;
  const wheelRecovery=preserved.wheelRecovery;
  const wheelRecoveryFailureReason=preserved.fallbackReason;
  const pbrFinish=applyReferenceVehiclePBRFinishes(model,chassis,wheelRecovery.wheelNodeNames,vehicleId);
  diagnostics.pbrFinish=pbrFinish;
  diagnostics.runtimeQuality=runtimeQuality;
  diagnostics.generatedPBRDetailMaps=generatedPBRDetailMapCount;
  diagnostics.generatedPBRDetailMapSource='derived-from-embedded-base-colour';
  diagnostics.authoredPBRPackage=pbrTextureResult;
  diagnostics.wheelNodeNames=wheelRecovery.wheelNodeNames;
  diagnostics.warnings=diagnostics.warnings.filter(warning=>!warning.startsWith('Wheel geometry is not independently addressable')&&!warning.startsWith('Single combined mesh limits per-part'));
  Object.assign(diagnostics,getReferenceVehicleWheelDiagnostics(loadMode,{mobileGeometryOptimized,fallbackReason:wheelRecoveryFailureReason}));
  diagnostics.wheelRecoveryError=attemptedWheelRecovery?.detail||null;
  diagnostics.recoveredWheelComponents=wheelRecovery.componentCount;
  diagnostics.wheelTriangleCounts=wheelRecovery.wheelTriangleCounts;
  diagnostics.wheelAnchorCenters=wheelRecovery.wheelAnchorCenters;
  diagnostics.bodyTriangleCount=wheelRecovery.bodyTriangleCount;
  const fallbackWheelVisuals=[];
  if(!loadMode.startsWith('articulated-')){
   for(const name of ['frontLeftWheelPivot','frontRightWheelPivot','rearLeftWheelPivot','rearRightWheelPivot']){
    const pivot=chassis.getObjectByName(name);
    for(const child of pivot?.children||[]){
     if(child.name==='heat-responsive-brake-ring')continue;
     fallbackWheelVisuals.push({node:child,visible:child.visible});child.visible=false;
    }
   }
  }
  const fallbackVisibility=hideProceduralVehiclePartsBehindReferenceModel(chassis,model);
  car.userData.referenceModel=model;
  car.userData.referenceModelLoaded=true;
  car.userData.referenceModelStatus={state:'loaded',vehicleId,src:modelSrc,dimensions:fit.dimensions,fit:fitDiagnostics,mobileGeometryOptimized:mobileLodActive?mobileGeometryOptimized:null,wheelCount:loadMode.startsWith('articulated-')?wheelRecovery.wheelNodeNames.length:4,wheelAnimation:loadMode.startsWith('articulated-')?'recovered':'static-preview'};
  car.userData.referenceModelDimensions=fit.dimensions;
  car.userData.referenceModelDiagnostics=diagnostics;
  car.userData.referenceWheelNodes=wheelRecovery.wheelNodeNames;
  car.userData.referenceHiddenWheelVisuals=[...(wheelRecovery.hiddenWheelVisuals||[]),...fallbackWheelVisuals];
  car.userData.referenceFallbackVisibility=fallbackVisibility;
  return {loaded:true,vehicleId,src:modelSrc,dimensions:fit.dimensions,diagnostics,wheelRecovery};
 }catch(error){
  if(model?.parent===chassis)chassis.remove(model);
  if(model)disposeModelTree(model);
  if(car.userData.referenceModelToken===token){
   car.userData.referenceModelError=String(error?.stack||error?.message||error);
   car.userData.referenceModelStatus={state:'failed',vehicleId,src:modelSrc,reason:'unavailable',detail:car.userData.referenceModelError};
  }
  return {loaded:false,reason:'unavailable',src:modelSrc,error:String(error?.stack||error?.message||error)};
 }
}
export function clearReferenceVehicleModelCache(){cache.clear();loaderPromise=null;}
