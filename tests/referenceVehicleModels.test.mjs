import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {REFERENCE_VEHICLE_MODELS,getReferenceVehicleAssetSource,resolveReferenceVehicleAssetUrl,resolveMobileVehicleManifestUrl,getReferenceVehicleLoadMode,getReferenceVehicleWheelDiagnostics,preserveCompleteVehicleOnWheelRecoveryFailure,loadReferenceVehicleModel,resetVehicleWheelEntries,hideProceduralVehiclePartsBehindReferenceModel,disposeReferenceVehicleModel,preparePhysicalMaterials} from '../src/referenceVehicleModels.js';

test('four supplied GLB references are mapped to the correct garage vehicles',()=>{
 assert.deepEqual(Object.keys(REFERENCE_VEHICLE_MODELS),['timeAttack','outlaw','kei','jdm']);
 assert.match(REFERENCE_VEHICLE_MODELS.timeAttack.src,/16d1b78d2c3e85729a66d387da247ff0\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.timeAttack.mobileSrc,/^\.\.\/models\/mobile\//);
 assert.match(REFERENCE_VEHICLE_MODELS.outlaw.src,/5c17883cf70517e0ec16e0fef96c1622\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.kei.src,/3d286c81-54f0-488d-9c09-c9168e8a3a47_0\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.jdm.src,/7b8515936074d45929f7c5eb3c9fba41\.glb$/);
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
 assert.equal(getReferenceVehicleLoadMode(true),'articulated-pc');
 assert.equal(getReferenceVehicleLoadMode(true,true),'articulated-mobile-lod');
 assert.equal(getReferenceVehicleLoadMode(false,true),'static-mobile-lod');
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


test('each supplied GLB has four asset-specific measured wheel centres',()=>{
 for(const entry of Object.values(REFERENCE_VEHICLE_MODELS)){
  assert.deepEqual(Object.keys(entry.wheelCenters).sort(),['frontLeft','frontRight','rearLeft','rearRight']);
  for(const centre of Object.values(entry.wheelCenters)){
   assert.equal(centre.length,3);
   assert.ok(centre.every(Number.isFinite));
  }
 }
});


test('reference vehicle retry cleanup removes recovered wheels and restores procedural bodywork',()=>{
 const disposed={geometry:0,material:0,wheelGeometry:0,wheelMaterial:0};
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
 imported.parent={remove(node){assert.equal(node,imported);}};
 const fallback={visible:false};
 const legacyWheelVisual={visible:false};
 const chassis={getObjectByName(name){if(name==='frontWheelNode')return wheel;if(name==='bodywork')return fallback;return null;}};
 const car={userData:{chassisRoot:chassis,referenceModel:imported,referenceWheelNodes:['frontWheelNode'],referenceHiddenWheelVisuals:[{node:legacyWheelVisual,visible:true}],referenceFallbackVisibility:{bodywork:false},referenceModelLoaded:true}};
 assert.equal(disposeReferenceVehicleModel(car),true);
 assert.deepEqual(disposed,{geometry:1,material:1,wheelGeometry:1,wheelMaterial:1});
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

test('wheel diagnostics distinguish recovered mobile rigs from safe static fallbacks',()=>{
 const recovered=getReferenceVehicleWheelDiagnostics('articulated-mobile-lod',{mobileGeometryOptimized:true});
 assert.deepEqual(recovered,{
  wheelSegmentation:'connected-component-recovery',
  wheelCalibration:'asset-specific-measured-centres',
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


test('GLB material preparation safely upgrades Basic, Lambert and Phong materials without copy()',()=>{
 class MockColor{
  constructor(r=1,g=1,b=1){this.isColor=true;this.r=r;this.g=g;this.b=b;}
  copy(value){this.r=value.r;this.g=value.g;this.b=value.b;return this;}
 }
 class MockVector{
  constructor(x=1,y=1){this.x=x;this.y=y;}
  set(x,y){this.x=x;this.y=y;return this;}
 }
 class MockPhysicalMaterial{
  constructor(){
   this.color=new MockColor();this.emissive=new MockColor(0,0,0);
   this.sheenColor=new MockColor();this.attenuationColor=new MockColor();
   this.specularColor=new MockColor();this.normalScale=new MockVector();
   this.clearcoatNormalScale=new MockVector();this.userData={};
   this.roughness=.5;this.metalness=0;this.clearcoat=0;
   this.clearcoatRoughness=.2;
  }
 }
 const texture={isTexture:true,name:'embedded-normal'};
 const sourceMaterials=['MeshBasicMaterial','MeshLambertMaterial','MeshPhongMaterial'].map((type,index)=>({
  type,name:type,opacity:.7+index*.1,transparent:index===0,
  color:new MockColor(.2+index*.1,.3,.4),normalMap:texture,
  copy(){throw new Error('Unsafe source material copy must never run');}
 }));
 const geometry={attributes:{normal:{}},clone(){return this;}};
 const mesh={isMesh:true,geometry,material:sourceMaterials,castShadow:false,receiveShadow:false};
 const root={traverse(callback){callback(mesh);}};
 const generated=preparePhysicalMaterials(root,{MeshPhysicalMaterial:MockPhysicalMaterial});
 assert.equal(generated,0);
 assert.equal(mesh.castShadow,true);assert.equal(mesh.receiveShadow,true);
 assert.equal(mesh.material.length,3);
 for(let i=0;i<3;i++){
  const upgraded=mesh.material[i];
  assert.ok(upgraded instanceof MockPhysicalMaterial);
  assert.equal(upgraded.name,sourceMaterials[i].name);
  assert.equal(upgraded.opacity,sourceMaterials[i].opacity);
  assert.equal(upgraded.transparent,sourceMaterials[i].transparent);
  assert.equal(upgraded.normalMap,texture);
  assert.equal(upgraded.color.r,sourceMaterials[i].color.r);
  assert.ok(upgraded.normalScale.x===1&&upgraded.normalScale.y===1);
  assert.ok(upgraded.clearcoat>=.55);
 }
});

test('player vehicle loader import uses the Build 234 cache-busting URL',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(source.includes("referenceVehicleModels.js?v=build-234-deterministic-wheel-assignment-1"));
 assert.ok(!source.includes("referenceVehicleModels.js?v=build-224-original-glb-cache-bust-1"));
});


test('HTML entry point invalidates the cached main module after vehicle loader fixes',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.ok(html.includes('build-234-deterministic-wheel-assignment-1'));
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
 assert.equal(aero.visible,false);
 assert.equal(cage.visible,false);
 assert.equal(windupKey.visible,false);
 assert.equal(wheelPivot.visible,true);
 assert.equal(flame.visible,true);
 assert.deepEqual(visibility.map(entry=>entry.node.name),['aero','roll-cage','windupKey']);
 for(const entry of visibility)entry.node.visible=entry.visible;
 assert.equal(aero.visible,true);
 assert.equal(cage.visible,true);
 assert.equal(windupKey.visible,true);
 assert.equal(bodywork.visible,true);
});
