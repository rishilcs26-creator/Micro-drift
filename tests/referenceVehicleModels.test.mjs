test('vehicle GLB loader reports HTTP and parse failures with the requested asset URL',()=>{
 const source=readFileSync(new URL('../src/referenceVehicleModels.js',import.meta.url),'utf8');
 assert.match(source,/fetch\(src,\{cache:'no-cache'\}\)/);
 assert.match(source,/Vehicle GLB request failed \('/);
 assert.match(source,/Vehicle GLB response is empty or truncated/);
 assert.match(source,/Vehicle GLB could not be parsed at /);
 assert.match(source,/const parsed=await loader\.parseAsync\(bytes,new URL\('\.',src\)\.href\);\s*return getTraversableGLTFScene\(parsed,src\)/);
});

test('runtime snapshot exposes full original-GLB failure diagnostics for browser inspection',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/vehicleAsset:car\?\{status:car\.userData\.referenceModelStatus\|\|null,fallbackReason:car\.userData\.referenceModelFallbackReason\|\|null,error:car\.userData\.referenceModelError\|\|null,diagnostics:car\.userData\.referenceModelDiagnostics\|\|null,dimensions:car\.userData\.referenceModelDimensions\|\|null,loaded:car\.userData\.referenceModelLoaded===true,selectedVehicleId\}/);
 assert.match(source,/DETAILS IN RUNTIME DIAGNOSTICS/);
});

test('browser loader runs the live pivot gate and restores the full GLB on a failed wheel rig',()=>{
 const source=readFileSync(new URL('../src/referenceVehicleModels.js',import.meta.url),'utf8');
 assert.match(source,/validateReferenceVehicleWheelRig\(model,chassis/);assert.match(source,/runtime-wheel-pivot-validation-failed/);assert.match(source,/restoreWheelRecoveryState\(model,chassis,wheelRecoveryState\)/);
});

import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {REFERENCE_VEHICLE_MODELS,getTraversableGLTFScene,getReferenceVehicleAssetSource,resolveReferenceVehicleAssetUrl,resolveMobileVehicleManifestUrl,getReferenceVehicleLoadMode,getReferenceVehicleWheelDiagnostics,preserveCompleteVehicleOnWheelRecoveryFailure,loadReferenceVehicleModel,resetVehicleWheelEntries,hideProceduralVehiclePartsBehindReferenceModel,restoreReferenceVehicleRenderVisibility,disposeReferenceVehicleModel,prepareOriginalGLBMeshes} from '../src/referenceVehicleModels.js';

test('four supplied GLB references are mapped to the correct garage vehicles',()=>{
 assert.deepEqual(Object.keys(REFERENCE_VEHICLE_MODELS),['timeAttack','outlaw','kei','jdm']);
 assert.match(REFERENCE_VEHICLE_MODELS.timeAttack.src,/16d1b78d2c3e85729a66d387da247ff0\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.timeAttack.mobileSrc,/^\.\.\/models\/mobile\//);
 assert.match(REFERENCE_VEHICLE_MODELS.outlaw.src,/5c17883cf70517e0ec16e0fef96c1622\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.kei.src,/3d286c81-54f0-488d-9c09-c9168e8a3a47_0\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.jdm.src,/7b8515936074d45929f7c5eb3c9fba41\.glb$/);
});

test('Hot Attack forward axis and wheel corner calibration match its nose-forward driving orientation',()=>{
 const hot=REFERENCE_VEHICLE_MODELS.timeAttack;
 assert.equal(hot.rotationY,-Math.PI/2);
 assert.ok(hot.wheelCenters.frontLeft[0]>0&&hot.wheelCenters.frontRight[0]>0);
 assert.ok(hot.wheelCenters.rearLeft[0]<0&&hot.wheelCenters.rearRight[0]<0);
 assert.ok(hot.wheelCenters.frontLeft[2]>0&&hot.wheelCenters.rearLeft[2]>0);
 assert.ok(hot.wheelCenters.frontRight[2]<0&&hot.wheelCenters.rearRight[2]<0);
});

test('Kei Truck forward axis and wheel corner calibration match its nose-forward driving orientation',()=>{
 const kei=REFERENCE_VEHICLE_MODELS.kei;
 assert.equal(kei.rotationY,-Math.PI/2);
 // Under -90 degrees, original +X is vehicle-forward (+Z); left is negative X.
 assert.ok(kei.wheelCenters.frontLeft[0]>0&&kei.wheelCenters.frontRight[0]>0);
 assert.ok(kei.wheelCenters.rearLeft[0]<0&&kei.wheelCenters.rearRight[0]<0);
 assert.ok(kei.wheelCenters.frontLeft[2]>0&&kei.wheelCenters.rearLeft[2]>0);
 assert.ok(kei.wheelCenters.frontRight[2]<0&&kei.wheelCenters.rearRight[2]<0);
});

test('all reference GLB URLs resolve from the src module to the deployed root vehicle asset directory',()=>{
 for(const entry of Object.values(REFERENCE_VEHICLE_MODELS)){
  assert.ok(entry.src.startsWith('../models/'));
  assert.ok(entry.src.endsWith('.glb'));
  assert.ok(entry.label.length>5);
 }
});

test('mobile preview loads the complete supplied GLB without expensive wheel extraction',()=>{
 assert.equal(getReferenceVehicleLoadMode(false),'static-complete-glb-preview');
 assert.equal(getReferenceVehicleLoadMode(true),'static-complete-glb-preview','articulation must stay disabled until this exact asset has a verified wheel-component whitelist');
 assert.equal(getReferenceVehicleLoadMode(true,true),'static-mobile-lod');
 assert.equal(getReferenceVehicleLoadMode(false,true),'static-mobile-lod');
 assert.equal(getReferenceVehicleLoadMode(true,false,true),'articulated-pc','explicitly verified assets may opt in');
 assert.equal(getReferenceVehicleLoadMode(true,true,true),'static-mobile-lod');
 for(const entry of Object.values(REFERENCE_VEHICLE_MODELS))assert.equal(entry.wheelIsolationVerified,true);
 for(const entry of Object.values(REFERENCE_VEHICLE_MODELS))assert.ok(entry.mobileSrc.startsWith('../models/mobile/'));
});


test('original GLB and mobile manifest URLs resolve under the GitHub Pages repository path',()=>{
 const moduleUrl='https://rishilcs26-creator.github.io/Micro-drift/src/referenceVehicleModels.js';
 const expected={
  timeAttack:'/Micro-drift/models/16d1b78d2c3e85729a66d387da247ff0.glb',
  outlaw:'/Micro-drift/models/5c17883cf70517e0ec16e0fef96c1622.glb',
  kei:'/Micro-drift/models/3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb',
  jdm:'/Micro-drift/models/7b8515936074d45929f7c5eb3c9fba41.glb'
 };
 for(const [id,path] of Object.entries(expected)){
  assert.equal(new URL(resolveReferenceVehicleAssetUrl(id,false,moduleUrl)).pathname,path);
 }
 assert.equal(new URL(resolveMobileVehicleManifestUrl(moduleUrl)).pathname,'/Micro-drift/models/mobile/manifest.json');
 assert.equal(resolveReferenceVehicleAssetUrl('unknown',false,moduleUrl),null);
});

test('vehicle swaps clear stale wheel animation entries before rebuilding a car',()=>{
 const wheels=[{id:1},{id:2},{id:3},{id:4}];
 assert.equal(resetVehicleWheelEntries(wheels),wheels);
 assert.equal(wheels.length,0);
});


test('geometry-verified original GLBs use articulated PC wheels while mobile LOD remains static',()=>{
 for(const entry of Object.values(REFERENCE_VEHICLE_MODELS)){
  assert.equal(entry.wheelIsolationVerified,true);
  assert.equal(getReferenceVehicleLoadMode(true,false,entry.wheelIsolationVerified),'articulated-pc');
  assert.equal(getReferenceVehicleLoadMode(false,true,entry.wheelIsolationVerified),'static-mobile-lod');
 }
});

test('each supplied GLB has four asset-specific measured wheel centres',()=>{
 for(const entry of Object.values(REFERENCE_VEHICLE_MODELS)){
  assert.deepEqual(Object.keys(entry.wheelCenters).sort(),['frontLeft','frontRight','rearLeft','rearRight']);
  assert.ok(entry.wheelEnvelope.radius>0&&entry.wheelEnvelope.radius<=.2);
  assert.ok(entry.wheelEnvelope.halfWidth>0&&entry.wheelEnvelope.halfWidth<=.12);
  for(const centre of Object.values(entry.wheelCenters)){
   assert.equal(centre.length,3);
   assert.ok(centre.every(Number.isFinite));
  }
 }
});


test('reference vehicle retry cleanup removes recovered wheels and restores procedural bodywork',()=>{
 const disposed={geometry:0,material:0,wheelGeometry:0,wheelMaterial:0,sourceGeometry:0};
 const makeTree=(name,geometryKey,materialKey)=>({
  name,
  geometry:{dispose(){disposed[geometryKey]++;}},
  material:{dispose(){disposed[materialKey]++;}},
  userData:{recoveredFromCombinedGLB:name==='frontWheelNode'},
  traverse(callback){callback(this);}
 });
 const wheel=makeTree('frontWheelNode','wheelGeometry','wheelMaterial');
 wheel.parent={remove(node){assert.equal(node,wheel);}};
 const imported=makeTree('supplied-reference-vehicle-model','geometry','material');
 imported.userData.referenceSourceGeometry={dispose(){disposed.sourceGeometry++;}};
 imported.parent={remove(node){assert.equal(node,imported);}};
 const fallback={visible:false};
 const legacyWheelVisual={visible:false};
 const chassis={getObjectByName(name){if(name==='frontWheelNode')return wheel;if(name==='bodywork')return fallback;return null;}};
 const car={userData:{chassisRoot:chassis,referenceModel:imported,referenceWheelNodes:['frontWheelNode'],referenceHiddenWheelVisuals:[{node:legacyWheelVisual,visible:true}],referenceFallbackVisibility:{bodywork:false},referenceModelLoaded:true}};
 assert.equal(disposeReferenceVehicleModel(car),true);
 assert.deepEqual(disposed,{geometry:1,material:1,wheelGeometry:1,wheelMaterial:1,sourceGeometry:1});
 assert.equal(fallback.visible,false);
 assert.equal(legacyWheelVisual.visible,true);
 assert.equal(car.userData.referenceHiddenWheelVisuals,undefined);
 assert.equal(car.userData.referenceFallbackVisibility,undefined);
 assert.equal(car.userData.referenceModel,undefined);
 assert.equal(car.userData.referenceModelLoaded,undefined);
});


test('reference vehicle cleanup clears stale load status before a retry',()=>{
 const car={userData:{referenceModelStatus:{state:'failed',reason:'unavailable'}}};
 assert.equal(disposeReferenceVehicleModel(car),false);
 assert.equal(car.userData.referenceModelStatus,undefined);
});

test('unmapped vehicle requests expose a structured failure state',async()=>{
 const car={userData:{}};
 const result=await loadReferenceVehicleModel(car,'unknown-vehicle');
 assert.equal(result.loaded,false);
 assert.equal(result.reason,'unmapped');
 assert.deepEqual(car.userData.referenceModelStatus,{state:'failed',vehicleId:'unknown-vehicle',reason:'unmapped'});
});

test('mobile LOD wheel diagnostics remain static even when full-resolution geometry is verified',()=>{
 const recovered=getReferenceVehicleWheelDiagnostics('static-mobile-lod',{mobileGeometryOptimized:true});
 assert.deepEqual(recovered,{
  wheelSegmentation:'static-mobile-glb',
  wheelCalibration:'not-required-for-static-preview',
  wheelRecoveryFallbackReason:null,
  mobileGeometryOptimized:true
 });
 const fallback=getReferenceVehicleWheelDiagnostics('static-mobile-lod',{mobileGeometryOptimized:false,fallbackReason:'four-wheel-corners-not-confidently-detected'});
 assert.deepEqual(fallback,{
  wheelSegmentation:'static-mobile-glb',
  wheelCalibration:'not-required-for-static-preview',
  wheelRecoveryFallbackReason:'four-wheel-corners-not-confidently-detected',
  mobileGeometryOptimized:false
 });
 const desktop=getReferenceVehicleWheelDiagnostics('articulated-pc');
 assert.equal(desktop.mobileGeometryOptimized,null);
 assert.equal(desktop.wheelSegmentation,'connected-component-recovery');
});


test('reference GLB and mobile manifest URLs resolve to deployed root models directory',()=>{
 const moduleUrl='https://example.test/src/referenceVehicleModels.js';
 for(const entry of Object.values(REFERENCE_VEHICLE_MODELS)){
  assert.ok(new URL(entry.src,moduleUrl).pathname.startsWith('/models/'));
  assert.ok(new URL(entry.mobileSrc,moduleUrl).pathname.startsWith('/models/mobile/'));
 }
});


test('full-resolution original GLBs are selected when mobile optimization is disabled',()=>{
 for(const [id,entry] of Object.entries(REFERENCE_VEHICLE_MODELS)){
  assert.equal(getReferenceVehicleAssetSource(id,false),entry.src);
  assert.equal(getReferenceVehicleAssetSource(id,true),entry.mobileSrc);
 }
});


test('wheel segmentation failure preserves the complete full-resolution GLB instead of hiding the car',()=>{
 const fallback=preserveCompleteVehicleOnWheelRecoveryFailure('articulated-pc',{loaded:false,reason:'four-wheel-corners-not-confidently-detected'},123456);
 assert.equal(fallback.loadMode,'static-complete-glb-preview');
 assert.equal(fallback.wheelRecovery.loaded,true);
 assert.deepEqual(fallback.wheelRecovery.wheelNodeNames,[]);
 assert.equal(fallback.wheelRecovery.bodyTriangleCount,123456);
 assert.equal(fallback.fallbackReason,'four-wheel-corners-not-confidently-detected');
});

test('mobile full-resolution GLB remains visible when wheel extraction fails',()=>{
 const fallback=preserveCompleteVehicleOnWheelRecoveryFailure('articulated-pc',{loaded:false,reason:'wheel-component-triangles-incomplete'},654321);
 assert.equal(fallback.loadMode,'static-complete-glb-preview');
 assert.equal(fallback.wheelRecovery.loaded,true);
 assert.equal(fallback.wheelRecovery.bodyTriangleCount,654321);
});

test('successful wheel recovery retains articulated rig mode',()=>{
 const recovery={loaded:true,wheelNodeNames:['frontLeftWheelNode']};
 const result=preserveCompleteVehicleOnWheelRecoveryFailure('articulated-pc',recovery,10);
 assert.equal(result.loadMode,'articulated-pc');
 assert.equal(result.wheelRecovery,recovery);
 assert.equal(result.fallbackReason,null);
});


test('original GLB materials and geometry are cloned per vehicle without losing embedded maps',()=>{
 const embeddedBase={isTexture:true,name:'embedded-base-colour'};
 const embeddedNormal={isTexture:true,name:'embedded-normal'};
 const material={name:'authored-glb-material',map:embeddedBase,normalMap:embeddedNormal,roughness:.37,metalness:.42,clearcoat:.1,clone(){return {...this,cloned:true};}};
 const geometry={clone(){return {cloned:true};}};
 const mesh={isMesh:true,geometry,material,castShadow:false,receiveShadow:false};
 const root={traverse(callback){callback(mesh);}};
 const result=prepareOriginalGLBMeshes(root);
 assert.equal(result.materialSource,'original-glb-cloned-per-instance');
 assert.equal(result.externalPBRMapsApplied,false);
 assert.notEqual(mesh.material,material,'mounted vehicle must own a disposable material instance');
 assert.equal(mesh.material.cloned,true);
 assert.equal(mesh.material.map,embeddedBase,'embedded GLB texture remains assigned');
 assert.equal(mesh.material.normalMap,embeddedNormal);
 assert.equal(mesh.material.roughness,.37);
 assert.equal(mesh.material.metalness,.42);
 assert.deepEqual(mesh.geometry,{cloned:true});
 assert.equal(mesh.castShadow,true);
 assert.equal(mesh.receiveShadow,true);
 assert.equal(material.cloned,undefined,'cached source material must remain untouched');
});

test('Build 614 invalidates browser module caches for the vehicle resource and runtime diagnostic fixes',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(source,/build-612-per-instance-glb-resource-ownership-1&build-251-gltf-scene-extraction-1/);
 assert.match(html,/build-613-vehicle-runtime-diagnostics-1/);
 assert.match(html,/build-614-entry-cache-refresh-1/);
 assert.match(html,/build-1282-four-wheel-count-gate-1/);
});

test('player vehicle loader import uses the live wheel gate cache-busting URL',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(source.includes("referenceVehicleModels.js?v=build-244-vehicle-fetch-diagnostics-1&build-603-procedural-launch-fallback-1&build-603-vehicle-runtime-diagnostics-1&build-611-device-aware-vehicle-reload-1&build-246-visible-glb-guard-1&build-612-per-instance-glb-resource-ownership-1&build-251-gltf-scene-extraction-1&build-258-actual-asset-tier-1&build-260-wheel-cache-integration-1&build-1271-pivot-mesh-isolation-1&build-1280-mobile-lod-original-fallback-1&build-1282-four-wheel-count-gate-1"));
 assert.ok(!source.includes("referenceVehicleModels.js?v=build-224-original-glb-cache-bust-1"));
});


test('HTML entry point invalidates the cached main module after vehicle loader fixes',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.ok(html.includes('build-243-unique-wheel-pivot-gate'));
 assert.ok(!html.includes('build-233-kei-truck-orientation-1'));
});


test('real GLB remains visible inside bodywork while procedural siblings hide and restore',()=>{
 const model={name:'supplied-glb',visible:true,children:[]};
 const aero={name:'aero',visible:true,children:[]};
 const cage={name:'roll-cage',visible:true,children:[]};
 const bodywork={name:'bodywork',visible:true,children:[model,aero,cage]};
 model.parent=bodywork;aero.parent=bodywork;cage.parent=bodywork;
 const windupKey={name:'windupKey',visible:true,children:[]};
 const wheelPivot={name:'frontLeftWheelPivot',visible:true,children:[]};
 const flame={name:'exhaust-flame-effect',visible:true,children:[]};
 const chassis={children:[bodywork,windupKey,wheelPivot,flame]};
 for(const child of chassis.children)child.parent=chassis;
 const visibility=hideProceduralVehiclePartsBehindReferenceModel(chassis,model);
 assert.equal(bodywork.visible,true,'model host must remain visible');
 assert.equal(model.visible,true);
 assert.equal(aero.visible,true,'player-selected aero upgrades must remain visible with the imported GLB');
 assert.equal(cage.visible,false,'unrelated procedural cage geometry must remain hidden');
 assert.equal(windupKey.visible,false);
 assert.equal(wheelPivot.visible,true);
 assert.equal(flame.visible,true);
 assert.deepEqual(visibility.map(entry=>entry.node.name),['roll-cage','windupKey']);
 for(const entry of visibility)entry.node.visible=entry.visible;
 assert.equal(aero.visible,true);
 assert.equal(cage.visible,true);
 assert.equal(windupKey.visible,true);
 assert.equal(bodywork.visible,true);
});


test('garage vehicle swaps and stale-load retries preserve device-aware mobile LOD selection',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const swap=source.slice(source.indexOf('function replaceLiveVehicle()'),source.indexOf('function selectVehicle('));
 assert.match(swap,/loadReferenceVehicleModel\(car,selectedVehicleId,\{THREE,enableWheelSegmentation:true,mobileOptimized:mobileGraphics\}\)/);
 const launch=source.slice(source.indexOf('async function launchSelectedGame'),source.indexOf('function startGame()'));
 assert.match(launch,/loadReferenceVehicleModel\(launchCar,selectedVehicleId,\{THREE,enableWheelSegmentation:true,mobileOptimized:mobileGraphics\}\)/);
});


test('failed GLB cleanup removes the model from its actual host parent',()=>{
 const source=readFileSync(new URL('../src/referenceVehicleModels.js',import.meta.url),'utf8');
 assert.match(source,/if\(model\?\.parent\)model\.parent\.remove\(model\)/);
 assert.doesNotMatch(source,/if\(model\?\.parent===chassis\)chassis\.remove\(model\)/);
});


test('Build 246 restores hidden GLB mesh, ancestor and material visibility before fallback replacement',()=>{
 const material={visible:false};
 const mesh={name:'body-mesh',isMesh:true,geometry:{},material,visible:false,parent:null};
 const hiddenGroup={name:'hidden-export-group',visible:false,children:[mesh],parent:null};
 const root={name:'vehicle-root',visible:true,children:[hiddenGroup],traverse(callback){
  const visit=node=>{callback(node);for(const child of node.children||[])visit(child);};
  visit(this);
 }};
 hiddenGroup.parent=root;mesh.parent=hiddenGroup;
 const result=restoreReferenceVehicleRenderVisibility(root);
 assert.deepEqual(result,{meshCount:1,repairedMeshCount:1,repairedAncestorCount:1,repairedMaterialCount:1,renderable:true});
 assert.equal(mesh.visible,true);
 assert.equal(hiddenGroup.visible,true);
 assert.equal(material.visible,true);
});

test('Build 246 rejects a cloned GLB with no renderable mesh geometry before hiding fallback bodywork',()=>{
 const source=readFileSync(new URL('../src/referenceVehicleModels.js',import.meta.url),'utf8');
 assert.match(source,/const renderVisibility=restoreReferenceVehicleRenderVisibility\(model\)/);
 assert.match(source,/if\(!renderVisibility\.renderable\)throw new Error\('Imported vehicle contains no renderable mesh geometry'\)/);
 assert.match(source,/diagnostics\.renderVisibility=renderVisibility/);
});

test('intentional garage add-on groups remain visible beside the supplied GLB',()=>{
 const source=readFileSync(new URL('../src/referenceVehicleModels.js',import.meta.url),'utf8');
 assert.match(source,/\^\(aero\|engineBay\|exhausts\|vehicleRollCage\)\$/);
});


test('GLTFLoader container is normalized to its traversable default scene before inspection and cloning',()=>{
 const scene={name:'GLTF default scene',traverse(callback){callback(this);},clone(){return {name:'cloned scene'};}};
 const parsed={scene,scenes:[scene],animations:[]};
 assert.equal(getTraversableGLTFScene(parsed,'kei.glb'),scene);
 assert.equal(getTraversableGLTFScene(scene,'legacy-scene.glb'),scene);
 assert.throws(()=>getTraversableGLTFScene({scene:{}},'broken.glb'),/no traversable default scene at broken\.glb/);
});

test('vehicle loader inspects and clones the normalized GLTF scene rather than the GLTF container',()=>{
 const source=readFileSync(new URL('../src/referenceVehicleModels.js',import.meta.url),'utf8');
 assert.match(source,/const parsed=await loader\.parseAsync\(bytes,new URL\('\.',src\)\.href\);\s*return getTraversableGLTFScene\(parsed,src\);/);
 assert.match(source,/const diagnostics=inspectVehicleAsset\(source/);
 assert.match(source,/model=source\.clone\(true\)/);
});


test('mobile LOD runtime-quality failures retry the pinned original GLB before procedural fallback',()=>{
 const source=readFileSync(new URL('../src/referenceVehicleModels.js',import.meta.url),'utf8');
 assert.match(source,/mobileOptimized&&mobileLodActive&&modelSrc!==resolveReferenceVehicleAssetUrl\(vehicleId,false\)/);
 assert.match(source,/Mobile LOD failed:/);
 assert.match(source,/mobileLodFallback:true/);
 assert.match(source,/const runtimeQuality=validateReferenceVehicleRuntime\(diagnostics,fit\.dimensions,modelSrc\)/);
 assert.match(source,/if\(!runtimeQuality\.valid\)throw new Error\('Imported vehicle failed runtime quality gate:/);
});

test('mobile LOD retry restores partially recovered wheel geometry before disposing the rejected model',()=>{
 const source=readFileSync(new URL('../src/referenceVehicleModels.js',import.meta.url),'utf8');
 assert.match(source,/if\(model&&wheelRecoveryState\)restoreWheelRecoveryState\(model,chassis,wheelRecoveryState\)/);
 assert.match(source,/wheelRecoveryState=captureWheelRecoveryState\(model,chassis\)/);
});

test('vehicle loader cache URL is invalidated for mobile LOD-to-original fallback',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/referenceVehicleModels\.js\?v=[^'"]*build-1280-mobile-lod-original-fallback-1/);
});


test('HTML entry point invalidates cached main module for mobile vehicle fallback',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/build-1281-mobile-lod-entry-cache-1/);
});
