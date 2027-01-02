import {inspectVehicleAsset,measureReferenceVehicleBounds} from './vehicleAssetDiagnostics.js';
import {validateReferenceVehicleRuntime} from './vehicleRuntimeQuality.js';
import {createVehicleFitDiagnostics} from './vehicleFitDiagnostics.js';
import {segmentReferenceWheelNodes} from './vehicleWheelSegmentation.js?v=build-259-multi-island-wheel-recovery-1';
import {validateReferenceVehicleWheelRig} from './vehicleWheelRuntimeValidation.js?v=build-1282-four-wheel-count-gate-1';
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
 timeAttack:Object.freeze({src:'../models/16d1b78d2c3e85729a66d387da247ff0.glb',mobileSrc:'../models/mobile/16d1b78d2c3e85729a66d387da247ff0.glb',label:'Time-Attack Hot Hatch',rotationY:-Math.PI/2,wheelCenters:{frontLeft:[.2997,-.0525,.1534],frontRight:[.3172,-.0433,-.1421],rearLeft:[-.2733,-.0585,.1773],rearRight:[-.323,-.0597,-.1669]},wheelEnvelope:{radius:.135,halfWidth:.075},wheelIsolationVerified:true}),
 outlaw:Object.freeze({src:'../models/5c17883cf70517e0ec16e0fef96c1622.glb',mobileSrc:'../models/mobile/5c17883cf70517e0ec16e0fef96c1622.glb',label:'Twin-Turbo Outlaw',wheelCenters:{rearLeft:[-.1558,-.0443,-.2161],rearRight:[.1534,-.0425,-.2212],frontLeft:[-.174,-.0587,.3152],frontRight:[.1589,-.0599,.32]},wheelEnvelope:{radius:.145,halfWidth:.085},wheelIsolationVerified:true}),
 kei:Object.freeze({src:'../models/3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb',mobileSrc:'../models/mobile/3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb',label:'Kei Drift Truck',rotationY:-Math.PI/2,wheelCenters:{frontLeft:[.2669,-.0763,.1791],frontRight:[.2627,-.0656,-.183],rearLeft:[-.2347,-.0614,.1864],rearRight:[-.2352,-.0667,-.1851]},wheelEnvelope:{radius:.135,halfWidth:.075},wheelIsolationVerified:true}),
 jdm:Object.freeze({src:'../models/7b8515936074d45929f7c5eb3c9fba41.glb',mobileSrc:'../models/mobile/7b8515936074d45929f7c5eb3c9fba41.glb',label:'90s JDM Drift Coupe',wheelCenters:{rearLeft:[-.1744,-.0629,-.3204],rearRight:[.1792,-.0574,-.3046],frontLeft:[-.1736,-.0749,.3013],frontRight:[.1691,-.0699,.3009]},wheelEnvelope:{radius:.14,halfWidth:.08},wheelIsolationVerified:true})
});
const cache=new Map();

export function getReferenceVehicleAssetSource(vehicleId,mobileOptimized=false){const entry=REFERENCE_VEHICLE_MODELS[vehicleId];return entry?(mobileOptimized?entry.mobileSrc:entry.src):null;}

export function getReferenceVehicleLoadMode(enableWheelSegmentation=true,mobileOptimized=false,wheelIsolationVerified=false){if(mobileOptimized)return 'static-mobile-lod';const allowArticulation=enableWheelSegmentation&&wheelIsolationVerified;return allowArticulation?'articulated-pc':'static-complete-glb-preview';}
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
  // These are intentional player-selected add-on groups, not duplicate bodywork. Keep them visible with the supplied GLB.
  if (/^(aero|engineBay|exhausts|vehicleRollCage)$/i.test(node.name || '')) return;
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
 const geometries=new Set();
 root.traverse(node=>{
  if(node.geometry)geometries.add(node.geometry);
  // Wheel recovery replaces the combined GLB geometry with a body-only
  // geometry that shares its original vertex attributes. Keep the detached
  // source geometry owned by the model until teardown so its GPU resources
  // can be released together with the replacement geometry.
  if(node.userData?.referenceSourceGeometry)geometries.add(node.userData.referenceSourceGeometry);
  const materials=Array.isArray(node.material)?node.material:[node.material];
  for(const material of materials){
   for(const texture of material?.userData?.generatedDetailTextures||[])texture?.dispose?.();
   material?.dispose?.();
  }
 });
 for(const geometry of geometries)geometry?.dispose?.();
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

/** GLTFLoader.parseAsync returns a GLTF container; runtime vehicle systems need its default Scene. */
export function getTraversableGLTFScene(parsed,src='unknown asset'){
 const scene=parsed?.scene;
 if(scene&&typeof scene.traverse==='function')return scene;
 if(parsed&&typeof parsed.traverse==='function')return parsed;
 throw new TypeError('Vehicle GLB parser returned no traversable default scene at '+src);
}

async function getModel(src){
 if(!cache.has(src)){
  const pending=(async()=>{
   if(!loaderPromise)loaderPromise=import('three/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader());
   const loader=await loaderPromise;
   // Fetch explicitly before parsing so browser failures expose the real HTTP
   // status and URL instead of GLTFLoader's opaque "Load failed" event.
   const response=await fetch(src,{cache:'no-cache'});
   if(!response.ok)throw new Error('Vehicle GLB request failed ('+response.status+' '+response.statusText+') at '+src);
   const bytes=await response.arrayBuffer();
   if(bytes.byteLength<20)throw new Error('Vehicle GLB response is empty or truncated ('+bytes.byteLength+' bytes) at '+src);
   try{
    const parsed=await loader.parseAsync(bytes,new URL('.',src).href);
    return getTraversableGLTFScene(parsed,src);
   }catch(error){throw new Error('Vehicle GLB could not be parsed at '+src+': '+String(error?.message||error));}
  })();
  cache.set(src,pending);
  pending.catch(()=>{
   if(cache.get(src)===pending)cache.delete(src);
  });
 }
 return cache.get(src);
}
/**
 * Preserve the GLB's authored materials and embedded texture assignments.
 * Only clone mesh geometry for safe wheel recovery and enable scene shadows.
 */
export function prepareOriginalGLBMeshes(root){
 root.traverse(node=>{
  if(!node.isMesh)return;
  node.castShadow=true;
  node.receiveShadow=true;
  // clone(true) copies the scene graph but shares geometry and material
  // references with the cached GLTF source. Give each mounted vehicle its
  // own disposable resources so swapping/retrying a car cannot invalidate
  // the cached source used by later loads.
  if(node.geometry)node.geometry=node.geometry.clone();
  if(Array.isArray(node.material))node.material=node.material.map(material=>material?.clone?.()||material);
  else if(node.material)node.material=node.material.clone?.()||node.material;
 });
 return {materialSource:'original-glb-cloned-per-instance',externalPBRMapsApplied:false};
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
 * GLB exporters can leave renderable meshes or their parent nodes hidden.
 * Geometry inspection alone counts those meshes, so the loader must repair
 * visibility before it is allowed to replace the visible procedural fallback.
 */
export function restoreReferenceVehicleRenderVisibility(root){
 let meshCount=0,repairedMeshCount=0,repairedAncestorCount=0,repairedMaterialCount=0;
 root?.traverse?.(node=>{
  if(!node.isMesh||!node.geometry)return;
  meshCount++;
  if(node.visible===false){node.visible=true;repairedMeshCount++;}
  for(let parent=node.parent;parent;parent=parent.parent){
   if(parent.visible===false){parent.visible=true;repairedAncestorCount++;}
  }
  const materials=Array.isArray(node.material)?node.material:[node.material];
  for(const material of materials){
   if(material&&material.visible===false){material.visible=true;repairedMaterialCount++;}
  }
 });
 return {meshCount,repairedMeshCount,repairedAncestorCount,repairedMaterialCount,renderable:meshCount>0};
}

/**
 * Loads the player's supplied GLB asynchronously. The procedural body remains
 * visible until the asset is fully loaded and validated, so a missing or broken
 * upload never leaves the player without a vehicle.
 */
function captureWheelRecoveryState(model,chassis){
 const geometries=new Map();model.traverse(node=>{if(node.isMesh&&node.geometry)geometries.set(node,node.geometry);});
 const pivots=new Map();for(const name of ['frontLeftWheelPivot','frontRightWheelPivot','rearLeftWheelPivot','rearRightWheelPivot']){const pivot=chassis.getObjectByName?.(name);if(pivot)pivots.set(pivot,{position:pivot.position.clone(),referenceBaseY:pivot.userData?.referenceBaseY,children:new Map((pivot.children||[]).map(child=>[child,child.visible]))});}
 return {geometries,pivots};
}
function restoreWheelRecoveryState(model,chassis,state){
 for(const [pivot,snapshot] of state.pivots){for(const child of [...(pivot.children||[])])if(child.userData?.recoveredFromCombinedGLB){pivot.remove(child);child.geometry?.dispose?.();}for(const [child,visible] of snapshot.children)if(child.parent===pivot)child.visible=visible;pivot.position.copy(snapshot.position);if(snapshot.referenceBaseY===undefined)delete pivot.userData.referenceBaseY;else pivot.userData.referenceBaseY=snapshot.referenceBaseY;}
 for(const [node,geometry] of state.geometries)if(node.geometry!==geometry){
  if(node.userData?.referenceSourceGeometry===geometry)delete node.userData.referenceSourceGeometry;
  node.geometry?.dispose?.();node.geometry=geometry;
 }
 model.updateMatrixWorld(true);chassis.updateMatrixWorld(true);
}
export async function loadReferenceVehicleModel(car,vehicleId,{THREE,enableWheelSegmentation=true,mobileOptimized=false}={}){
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
 let wheelRecoveryState=null;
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
  const renderVisibility=restoreReferenceVehicleRenderVisibility(model);
  if(!renderVisibility.renderable)throw new Error('Imported vehicle contains no renderable mesh geometry');
  if(entry.rotationY)model.rotation.y=entry.rotationY;
  const fit=fitModel(model,THREE_NS);
  const fitDiagnostics=createVehicleFitDiagnostics({sourceDimensions:fit.sourceDimensions,scale:fit.scale,fittedDimensions:fit.dimensions,rotationY:entry.rotationY||0,targetDimensions:BODY_TARGET});
  diagnostics.fit=fitDiagnostics;
  diagnostics.renderVisibility=renderVisibility;
  const runtimeQuality=validateReferenceVehicleRuntime(diagnostics,fit.dimensions,modelSrc);
  diagnostics.runtimeQuality=runtimeQuality;
  if(!runtimeQuality.valid)throw new Error('Imported vehicle failed runtime quality gate: '+runtimeQuality.errors.join(', '));
  const modelHost=chassis.getObjectByName?.('bodywork')||chassis;
  modelHost.add(model);
  chassis.updateMatrixWorld(true);
  const materialSource=prepareOriginalGLBMeshes(model);
  const requestedLoadMode=getReferenceVehicleLoadMode(enableWheelSegmentation&&(!mobileOptimized||mobileGeometryOptimized),mobileLodActive,entry.wheelIsolationVerified===true);
  let attemptedWheelRecovery;
  if(requestedLoadMode.startsWith('articulated-')){
   wheelRecoveryState=captureWheelRecoveryState(model,chassis);
   try{
    attemptedWheelRecovery=segmentReferenceWheelNodes(model,chassis,{THREE:THREE_NS,rotationY:entry.rotationY||0,wheelCenters:entry.wheelCenters,wheelEnvelope:entry.wheelEnvelope});
    if(attemptedWheelRecovery.loaded){
     const runtimeValidation=validateReferenceVehicleWheelRig(model,chassis,{THREE:THREE_NS,wheelNodeNames:attemptedWheelRecovery.wheelNodeNames,expectedWheelCount:4});
     attemptedWheelRecovery={...attemptedWheelRecovery,runtimeValidation};
     if(!runtimeValidation.valid){restoreWheelRecoveryState(model,chassis,wheelRecoveryState);attemptedWheelRecovery={...attemptedWheelRecovery,loaded:false,reason:'runtime-wheel-pivot-validation-failed',detail:runtimeValidation.failures.join('; ')};}
    }else restoreWheelRecoveryState(model,chassis,wheelRecoveryState);
   }catch(error){
    restoreWheelRecoveryState(model,chassis,wheelRecoveryState);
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
  diagnostics.materialSource=materialSource.materialSource;
  diagnostics.externalPBRMapsApplied=materialSource.externalPBRMapsApplied;
  diagnostics.runtimeQuality=runtimeQuality;
  diagnostics.wheelNodeNames=wheelRecovery.wheelNodeNames;
  diagnostics.warnings=diagnostics.warnings.filter(warning=>!warning.startsWith('Wheel geometry is not independently addressable')&&!warning.startsWith('Single combined mesh limits per-part'));
  Object.assign(diagnostics,getReferenceVehicleWheelDiagnostics(loadMode,{mobileGeometryOptimized,fallbackReason:wheelRecoveryFailureReason}));
  diagnostics.wheelRecoveryError=attemptedWheelRecovery?.detail||null;
  diagnostics.wheelRuntimeValidation=attemptedWheelRecovery?.runtimeValidation||null;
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
  car.userData.referenceModelStatus={state:'loaded',vehicleId,src:modelSrc,dimensions:fit.dimensions,fit:fitDiagnostics,mobileGeometryOptimized:mobileLodActive?mobileGeometryOptimized:null,wheelCount:loadMode.startsWith('articulated-')?wheelRecovery.wheelNodeNames.length:4,wheelAnimation:loadMode.startsWith('articulated-')?'recovered':'static-preview',wheelRuntimeValidation:attemptedWheelRecovery?.runtimeValidation||null};
  car.userData.referenceModelDimensions=fit.dimensions;
  car.userData.referenceModelDiagnostics=diagnostics;
  car.userData.referenceWheelNodes=wheelRecovery.wheelNodeNames;
  car.userData.referenceHiddenWheelVisuals=[...(wheelRecovery.hiddenWheelVisuals||[]),...fallbackWheelVisuals];
  car.userData.referenceFallbackVisibility=fallbackVisibility;
  return {loaded:true,vehicleId,src:modelSrc,dimensions:fit.dimensions,diagnostics,wheelRecovery,wheelRuntimeValidation:attemptedWheelRecovery?.runtimeValidation||null};
 }catch(error){
  // Restore any partially recovered wheel geometry before disposing a failed LOD.
  if(model&&wheelRecoveryState)restoreWheelRecoveryState(model,chassis,wheelRecoveryState);
  // The imported GLB is normally attached to the bodywork group, not the
  // chassis root. Remove it from its actual parent on every failure path.
  if(model?.parent)model.parent.remove(model);
  if(model)disposeModelTree(model);
  const failureDetail=String(error?.stack||error?.message||error);
  // A mobile LOD can be fetchable and parseable yet still fail the runtime
  // geometry/dimension gate. Retry the pinned original GLB before exposing
  // the procedural default car; never let an optional LOD failure hide a car.
  if(mobileOptimized&&mobileLodActive&&modelSrc!==resolveReferenceVehicleAssetUrl(vehicleId,false)){
   const fallback=await loadReferenceVehicleModel(car,vehicleId,{THREE,enableWheelSegmentation,mobileOptimized:false});
   if(fallback.loaded){
    car.userData.referenceModelFallbackReason='mobile-lod-rejected: '+failureDetail;
    car.userData.referenceModelStatus={...car.userData.referenceModelStatus,mobileLodFallback:true,mobileLodFailure:failureDetail};
    return {...fallback,mobileLodFallback:true,mobileLodFailure:failureDetail};
   }
   const combinedError='Mobile LOD failed: '+failureDetail+'; original GLB retry failed: '+String(fallback.error||fallback.reason);
   if(car.userData.referenceModelToken!==token)return fallback;
   car.userData.referenceModelError=combinedError;
   car.userData.referenceModelStatus={state:'failed',vehicleId,src:modelSrc,reason:'mobile-and-original-unavailable',detail:combinedError};
   return {loaded:false,reason:'unavailable',src:modelSrc,error:combinedError};
  }
  if(car.userData.referenceModelToken===token){
   car.userData.referenceModelError=failureDetail;
   car.userData.referenceModelStatus={state:'failed',vehicleId,src:modelSrc,reason:'unavailable',detail:failureDetail};
  }
  return {loaded:false,reason:'unavailable',src:modelSrc,error:failureDetail};
 }
}
export function clearReferenceVehicleModelCache(){cache.clear();loaderPromise=null;}
