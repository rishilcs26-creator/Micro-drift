import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('frame loop reaches input helpers only through module-scope hooks', () => {
  const frame = main.slice(main.indexOf('function frame(){'));
  assert.ok(!frame.includes('syncInputs();'), 'frame must not call bind-local syncInputs directly');
  assert.ok(frame.includes('frameSyncInputs();'));
  assert.ok(main.includes('let frameSyncInputs=()=>{},frameClearHeldControls=()=>{},frameClearBoostRequest=()=>{};'));
  assert.ok(main.includes('frameSyncInputs=syncInputs;frameClearHeldControls=clearHeldControls;'));
  assert.ok(main.includes("function togglePause(trigger={source:'unknown'}){if(!state.started)return;lastPauseAction="));
});

test('helpers used by gear, boost, and load UI and phone touch are declared', () => {
  assert.ok(main.includes('function showToast('));
  assert.ok(main.includes('driveTouchId=null'));
});

test('runtime snapshot reports frame, physics, input and JavaScript errors', () => {
  assert.ok(main.includes('window.__macroDriftRuntime={snapshot:'));
  assert.ok(main.includes('runtimeFrameCount++'));
  assert.ok(main.includes('runtimePhysicsStepCount++'));
  assert.ok(main.includes("addEventListener('error'"));
  assert.ok(main.includes("addEventListener('unhandledrejection'"));
  assert.ok(main.includes('lastRuntimeError'));
  assert.ok(main.includes('lastRuntimeErrorStack'));
  assert.ok(main.includes('event.error?.stack'));
  assert.ok(main.includes('event.reason?.stack'));
  assert.ok(main.includes('errorStack:snap.lastRuntimeErrorStack'));
  assert.ok(main.includes('lastPhysicsStepAt'));
  assert.ok(main.includes('collisionBroadphase:getCollisionSpatialGridStats(OPEN_WORLD_COLLISION_QUERY.spatialGrid)'));
});


test('scene resource cleanup uses deduplicated scene teardown and preserves single-object cleanup',()=>{
  assert.ok(main.includes('function disposeSceneResources(root)'));
  assert.ok(main.includes('disposeUniqueSceneResources(root,{preserveGeometry:unitBoxGeometry})'));
  assert.ok(main.includes('worldSceneScope.disposeCurrent();scene=null;'));
  assert.ok(main.includes('worldSceneScope=createWorldSceneScope({disposeScene:disposeSceneResources})'));
  assert.ok(main.includes('disposeSceneResources(oldCar)'));
});


test('optional modification label is guarded so missing garage markup cannot abort gameplay startup',()=>{assert.match(main,/const node=\$\(label\);if\(node\)node\.textContent=value/);});


test('settings menu tolerates pages without the optional modification vehicle label',()=>{assert.match(main,/const modsVehicleLabel=\$\('modsVehicleLabel'\);if\(modsVehicleLabel\)modsVehicleLabel\.textContent/);});

test('garage display sync never reads the frame-local sim variable',()=>{
  const match=main.match(/function syncGarageDisplay\(\)\{([\s\S]*?)\n\}/);
  assert.ok(match,'garage display sync function must exist');
  assert.ok(!match[1].includes('updateEngineAudio'),'garage sync must not depend on a removed audio system');
  assert.ok(!/\bsim\b/.test(match[1]),'garage sync must not reference frame-local sim');
});

test('selected-game launch resets the vehicle exactly once through startGame',()=>{
  const launch=main.match(/function launchSelectedGame\(\)\{([\s\S]*?)\n\}/)?.[1]||'';
  const start=main.match(/function startGame\(\)\{([\s\S]*?)\n\}/)?.[1]||'';
  assert.ok(launch.includes('resetRaceProgress()'));
  assert.ok(launch.includes('startGame()'));
  assert.ok(!/\bresetCar\(\)/.test(launch),'launch wrapper must not reset the vehicle before startGame resets it');
  assert.equal((start.match(/\bresetCar\(\)/g)||[]).length,1,'startGame must perform one vehicle reset');
});


test('custom audio system and all player-facing audio controls are removed without touching vehicle simulation',async()=>{
  assert.ok(!main.includes('DrivingAudioEngine'));
  const [index,classic]=await Promise.all([readFileSync(new URL('../index.html', import.meta.url),'utf8'),readFileSync(new URL('../classic-race.html', import.meta.url),'utf8')]);
  for(const html of [index,classic])assert.doesNotMatch(html,/id="(?:settingsSoundBtn|soundBtn)"/);
  assert.ok(!main.includes('AudioContext'));
  assert.ok(!main.includes('drivingAudio'));
  assert.ok(!main.includes('playImpact('));
  assert.ok(!main.includes('playDriveBy('));
  assert.ok(!main.includes('function beep('));
  assert.ok(main.includes('engine.step(dt,'));
  assert.ok(main.includes('updateExhaustEffects(dt,sim)'));
});

test('mobile 3D startup imports the shadow-map tier helper it invokes',()=>{
  assert.match(main,/import \{[^}]*mobileShadowMapSize[^}]*\} from '\.\/mobilePerformance\.js/);
  assert.ok(main.includes('mobileShadowMapSize(mobilePerformanceState.qualityTier)'));
});


test('iPadOS desktop-site Safari is classified as mobile graphics, not a PC GPU',()=>{
  assert.ok(main.includes("const ipadOSDesktopMode=navigator.maxTouchPoints>1&&(navigator.platform==='MacIntel'||/Macintosh/.test(navigator.userAgent));"));
  assert.ok(main.includes("const mobileGraphics=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||ipadOSDesktopMode;"));
  assert.ok(main.includes("const pcGraphicsDevice=!mobileGraphics&&!/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent);"));
  assert.ok(main.includes('deviceClass:{platform:navigator.platform,mobileGraphics,pcGraphicsDevice,maxTouchPoints:navigator.maxTouchPoints}'));
});

test('live vehicle replacement disposes its complete resource graph as one deduplicated ownership set',()=>{
  const match=main.match(/function replaceLiveVehicle\(\)\{([\s\S]*?)\n\}/);
  assert.ok(match,'live vehicle replacement function must exist');
  assert.ok(match[1].includes('scene.remove(oldCar)'));
  assert.ok(match[1].includes('disposeSceneResources(oldCar)'));
  assert.ok(!match[1].includes('oldCar.traverse('),'vehicle teardown must not dispose shared resources one object at a time');
  assert.ok(match[1].indexOf('scene.remove(oldCar)')<match[1].indexOf('disposeSceneResources(oldCar)'));
});


test('road surface elevation profile is initialized in parent scope before every road layer consumes it',()=>{
  const loopStart=main.indexOf('for(let i=0;i<roadPaths.length;i++){');
  const profileDeclaration=main.indexOf('const roadSurfaceElevation=getRoadSurfaceElevationProfile(openWorldLayout);');
  const earthworkUse=main.indexOf('roadSurfaceElevation.earthwork',loopStart);
  const emergencyUse=main.indexOf('roadSurfaceElevation.emergencyShoulder',loopStart);
  const shoulderUse=main.indexOf('roadSurfaceElevation.shoulder',loopStart);
  const asphaltUse=main.indexOf('roadSurfaceElevation.asphalt',loopStart);
  assert.ok(profileDeclaration>=0&&loopStart>profileDeclaration,'profile is initialized before the road ribbon loop');
  for(const [label,use] of [['emergency shoulder',emergencyUse],['shoulder',shoulderUse],['asphalt',asphaltUse]]){
    assert.ok(use>loopStart, label+' consumer must be inside the road loop');
    assert.ok(use>profileDeclaration,profileDeclaration+' must precede '+label+' use');
  }
  assert.equal((main.slice(0,loopStart).match(/const roadSurfaceElevation=/g)||[]).length,1,'one parent-scope profile per world build');
  assert.ok(!main.includes('roadSurfaceLevels'),'old block-scoped identifier must not remain');
  const earthworkBlock=main.slice(loopStart,main.indexOf("// Wide paved emergency shoulders",loopStart));
  assert.ok(earthworkBlock.includes('conformRoadEarthworkRibbon(outer.positions,terrainHeightAt'));
  assert.ok(earthworkBlock.includes('earth.position.y=0'),'terrain-conformed vertices must not receive a second vertical offset');
});


test('both game entrypoints invalidate cached main.js after the latest world-readiness startup hotfix',()=>{
  const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const classic=readFileSync(new URL('../classic-race.html',import.meta.url),'utf8');
  const token='build-569-world-readiness-gate-2';
  for(const [name,html] of [['open-world',index],['classic-race',classic]]){
    const script=html.match(/<script type="module" src="\.\/src\/main\.js\?v=[^"]+"><\/script>/)?.[0]||'';
    assert.ok(script.includes(token),name+' must request a fresh main.js URL');
  }
});


test('core world is built before optional UI binding and studio setup',()=>{
  const start=main.indexOf('async function init(){');
  const end=main.indexOf('\ninit();',start);
  const init=main.slice(start,end);
  assert.ok(init.includes('buildWorld();'));
  assert.ok(init.indexOf('buildWorld();')<init.indexOf("name:'ui-bindings'"),'optional UI binding must not gate world construction');
  assert.ok(init.indexOf('buildWorld();')<init.indexOf("name:'garage-studio'"),'garage studio must not gate world construction');
  assert.ok(init.indexOf('clock=new THREE.Clock();')>init.indexOf('buildWorld();'));
  assert.ok(init.includes('worldInitializationError=err'));
  assert.ok(init.includes('bindLaunchControls();'));
});

test('launch gate and runtime snapshot share the tested world-readiness helper',()=>{
  assert.ok(main.includes('getWorldReadinessSnapshot({worldReady,scene,renderer,car,clock})'));
  assert.ok(main.includes('readiness.bootError?.message'));
  assert.ok(main.includes('Driving world unavailable at '));
  assert.ok(main.includes('worldReadiness:{...getWorldReadinessSnapshot('));
});

test('critical launch controls are bound independently and exactly once',()=>{
  assert.ok(main.includes('function bindLaunchControls(){'));
  assert.ok(main.includes("for(const id of ['startRaceBtn','garageStartBtn'])"));
  assert.ok(main.includes("button.dataset.launchHandlerBound!=='true'"));
  assert.ok(!main.includes("$('startRaceBtn').addEventListener('click',launchSelectedGame)"));
  assert.ok(!main.includes("$('garageStartBtn').addEventListener('click',launchSelectedGame)"));
});


test('mountain profile is initialized in buildWorld function scope before downstream mountain rendering',()=>{
  const start=main.indexOf('function buildWorld()');
  const end=main.indexOf('\nfunction ',start+1);
  const build=end<0?main.slice(start):main.slice(start,end);
  assert.match(build,/let mountainPlan=null,mountainBelt=null,mountainProfile=null;/,'mountain profile must live in buildWorld scope, not a nested map branch');
  assert.ok(build.includes('mountainProfile=getOpenWorldMountainProfile(map.id);'));
  assert.ok(!build.includes('const mountainProfile='),'nested const must not shadow or hide the profile from later mountain mesh construction');
  const initialized=build.indexOf('mountainProfile=getOpenWorldMountainProfile(map.id);');
  const used=build.indexOf('mountainProfile.');
  assert.ok(initialized>=0&&used>initialized,'profile must be initialized before its first property read');
});


test('road surface elevation profile is initialized in parent scope before road-path iteration',()=>{
  const loop=main.indexOf('for(let i=0;i<roadPaths.length;i++){');
  const declaration=main.indexOf('const roadSurfaceElevation=getRoadSurfaceElevationProfile(openWorldLayout);');
  assert.ok(declaration>=0&&loop>declaration,'road elevation must be initialized before entering the loop');
  const end=main.indexOf('\n  }',loop);
  const roadLoop=main.slice(loop,end);
  assert.ok(roadLoop.includes('conformRoadEarthworkRibbon(outer.positions,terrainHeightAt'));
  assert.ok(roadLoop.includes('roadSurfaceElevation.emergencyShoulder'));
  assert.ok(roadLoop.includes('roadSurfaceElevation.shoulder'));
  assert.ok(roadLoop.includes('roadSurfaceElevation.asphalt'));
  assert.ok(!main.includes('roadSurfaceLevels'),'old block-scoped identifier must not remain');
});


test('MSP road graph is built from selected open-world centreline data and exposed in runtime diagnostics',()=>{
  assert.match(main,/createMspRoadGraph/);
  assert.ok(main.includes('roads:trackData.roads'));
  assert.match(main,/roadGraph:getOpenWorldRuntimeState\(\)\.roadGraph/);
  assert.match(main,/roadGraphBuildMs:getOpenWorldRuntimeState\(\)\.roadGraphBuildMs/);
});

test('MSP terrain LOD lifecycle uses the spatial generation adapter',()=>{
  assert.match(main,/mspTerrainLodLifecycle/);
  assert.match(main,/build-600-spatial-terrain-chunk-keys-1/);
  assert.match(main,/return previousGeometry/);
});

test('isolated 200-per-map QA fleet starts after open-world boot and stops on pagehide',()=>{
  const fleetImport=main.indexOf("worldDriveQaFleetRuntime.js?v=build-573-worldwide-terrain-survey-1&build-578-surface-aware-swarm-1&build-582-live-world-collision-qa-1&build-583-rendered-ground-survey-1&build-587-generated-road-live-collider-exact-terrain-qa-1");
  const syncStart=main.indexOf("function syncQaFleetRuntime(){");
  const initStart=main.indexOf("async function init(){");
  const frameStart=main.indexOf("frame();",initStart);
  const initSync=main.indexOf("syncQaFleetRuntime()",initStart);
  assert.ok(fleetImport>=0,'runtime module must be imported');
  assert.ok(syncStart>=0,'fleet lifecycle helper must exist');
  assert.ok(frameStart>=0&&initSync>frameStart,'initial fleet scheduling must occur after the player render loop');
  assert.match(main,/agentsPerMap:200/);
  assert.match(main,/maxStepsPerTick:mobileGraphics\?2:8/);
  assert.match(main,/maxMillisecondsPerTick:mobileGraphics\?1\.5:4/);
  assert.match(main,/getStepBudget:\(\{playerActive,maxStepsPerTick\}\)=>mobileGraphics&&mobilePerformanceState\.averageFrameMs>24\?1:\(playerActive\?2:maxStepsPerTick\)/);
  assert.match(main,/state\.started&&!state\.paused/);
  assert.match(main,/addEventListener\('pagehide',\(\)=>qaFleetRuntime\?\.stop\(\)/);
  assert.match(main,/qaFleet:qaFleetRuntime\?\.snapshot\?\.\(\)\?\?null/);
  for(const [name,html] of [['open-world',readFileSync(new URL('../index.html',import.meta.url),'utf8')],['classic-race',readFileSync(new URL('../classic-race.html',import.meta.url),'utf8')]]){
    assert.match(html,/build-570-adaptive-qa-fleet-budget-1/,name+' must request the adaptive fleet-enabled main module');
    assert.match(html,/build-571-diverse-driving-swarm-1/,name+' must request the diversified fleet runtime');
    assert.match(html,/build-572-open-world-qa-mode-gate-1/,name+' must request the open-world-only fleet lifecycle');
    assert.match(html,/build-573-worldwide-terrain-survey-1/,name+' must request the world survey runtime');
  }
});


test('autonomous QA fleet runs only in open-world mode and pauses for race mode',()=>{
  const sync=main.match(/function syncQaFleetRuntime\(\)\{([\s\S]*?)\n\}/)?.[1]||'';
  assert.ok(sync.includes("activeGameMode!=='openWorld'"),'route QA fleet must be gated to open-world mode');
  assert.ok(sync.includes('qaFleetRuntime?.stop()'),'race mode must stop fleet scheduling');
  assert.ok(sync.includes('agentsPerMap:200'),'keep 200 QA agents per destination');
  assert.ok(sync.includes('getStepBudget:'),'preserve adaptive frame-pressure budgeting');
  assert.ok(sync.includes('qaFleetRuntime.start()'),'open-world mode must start the isolated fleet');
  const mode=main.match(/function setGameMode\(mode\)\{([\s\S]*?)\n\}/)?.[1]||'';
  assert.ok(mode.includes('syncQaFleetRuntime()'),'mode changes must update QA fleet scheduling');
  const init=main.match(/async function init\(\)\{([\s\S]*?)\n\}/)?.[1]||'';
  assert.ok(init.includes('syncQaFleetRuntime()'),'initial mode must determine QA fleet startup');
});


test('QA fleet runtime traverses generated ribbons while preserving rendered-ground and live-collider bindings',()=>{
 const runtime=readFileSync(new URL('../src/worldDriveQaFleetRuntime.js',import.meta.url),'utf8');
 assert.ok(runtime.includes("import {MAPS,buildTrackGeometry,buildOpenWorldGeometry} from './maps.js?v=build-590-remote-lookout-discoveries-1&build-595-lookout-route-integration-1'"));
 assert.ok(runtime.includes('createWorldDriveQaRoutePlans(layout.ribbons)'));
 assert.ok(runtime.includes('route.width')&&runtime.includes('route.recoveryRoute'));
 assert.ok(runtime.includes('setMapCollisionQuery')&&runtime.includes('clearMapCollisionQueries'));
 assert.ok(runtime.includes('setMapTerrainSampler')&&runtime.includes('clearMapTerrainSamplers'));
 assert.ok(runtime.includes("surface:map.offroad,surfaceAt"));
});

test('remote lookout access aprons load with both game entrypoints and use the live ground sampler',()=>{
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const classic=readFileSync(new URL('../classic-race.html',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldRemoteLookoutAccessPads'));
 assert.ok(main.includes('lookoutApronMaterial'));
 assert.ok(main.includes('sampleOpenWorldGroundHeight(x,z)'));
 assert.match(index,/build-592-remote-lookout-access-aprons-1/);
 assert.match(classic,/build-592-remote-lookout-access-aprons-1/);
});

test('remote access trails load their dedicated reflective edge marker plan',()=>{
 assert.ok(main.includes('createOpenWorldRemoteTrailReflectorPlan'));
 assert.ok(main.includes('remoteTrailReflectors'));
 assert.ok(main.includes('createOpenWorldRoadReflectorColliders(reflectors,{maxPosts:512})'));
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8'),classic=readFileSync(new URL('../classic-race.html',import.meta.url),'utf8');
 assert.match(index,/build-593-remote-trail-reflective-delineators-1/);assert.match(classic,/build-593-remote-trail-reflective-delineators-1/);
});

test('road reflector posts and reflective faces follow the active terrain contact height',()=>{
 assert.match(main,/const groundY=sampleOpenWorldGroundHeight\(post\.x,post\.z\)/);
 assert.match(main,/postPose\.position\.set\(post\.x,groundY\+\.525,post\.z\)/);
 assert.match(main,/reflectorPose\.position\.set\(post\.x,groundY\+\.79,post\.z\)/);
});


test('remote lookout access connectors are integrated into the authoritative map route graph',()=>{
 const maps=readFileSync(new URL('../src/maps.js',import.meta.url),'utf8');
 const routes=readFileSync(new URL('../src/openWorldRemoteLookoutAccessRoutes.js',import.meta.url),'utf8');
 assert.ok(maps.includes('createOpenWorldRemoteLookoutAccessRoutes'));
 assert.ok(maps.includes('ribbons.push(...lookoutAccessRoutes.routes)'));
 assert.ok(routes.includes("kind:'remote-lookout-access'"));
 assert.ok(main.includes("maps.js?v=msp-nine-imported-destinations-2"));
});

test('MSP world foundation is loaded by the QA runtime and both game entrypoints',()=>{
 assert.ok(main.includes('build-598-msp-world-foundations-1'));
 assert.ok(main.includes('createWorldDriveQaFleetRuntime'));
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8'),classic=readFileSync(new URL('../classic-race.html',import.meta.url),'utf8');
 assert.match(index,/build-598-msp-world-foundations-1/);assert.match(classic,/build-598-msp-world-foundations-1/);
});

test('MSP chunk lifecycle owns regional terrain LOD mesh replacements and diagnostics',()=>{
 assert.ok(main.includes('createMspTerrainLodLifecycle'));
 assert.ok(main.includes('getOpenWorldRuntimeState().terrainLifecycle.applyChanged(changedTerrainChunks)'));
 assert.ok(main.includes('terrainChunkLifecycle:getOpenWorldRuntimeState().terrainLifecycle?.snapshot?.()??null'));
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8'),classic=readFileSync(new URL('../classic-race.html',import.meta.url),'utf8');
 assert.match(index,/build-599-terrain-lod-chunk-lifecycle-1/);assert.match(classic,/build-599-terrain-lod-chunk-lifecycle-1/);
});


test('imported map selection is bound independently of optional menu wiring and stale map ids are normalized',()=>{
  assert.match(main,/let activeMapId=ACTIVE_MAPS\[playerPreferences\.map\]\?playerPreferences\.map:Object\.keys\(ACTIVE_MAPS\)\[0\];/);
  assert.match(main,/function bindCriticalMapSelection\(\)/);
  assert.match(main,/bindCriticalMapSelection\(\);/);
  assert.match(main,/button\.dataset\.mapSelectionBound==='true'/);
  assert.ok(main.includes('Map cards are bound by bindCriticalMapSelection before optional UI setup.'));
});

test('map selection only changes the pending destination and never rebuilds or resets the live world',()=>{
  const selection=main.match(/function selectMap\(id\)\{([\s\S]*?)\n\}/)?.[1]||'';
  assert.ok(selection.includes('activeMapId=id'));
  assert.ok(!selection.includes('buildWorld()'),'map cards must not rebuild the world on every tap');
  assert.ok(!selection.includes('resetCar()'),'map cards must not reset the player vehicle');
  assert.match(main,/if\(builtWorldMapId!==activeMapId\)\{[\s\S]*?buildWorld\(\);builtWorldMapId=activeMapId/);
  assert.match(main,/if\(builtWorldMapId!==activeMapId\)\{\$\('menu'\)\.classList\.add\('hidden'\);launchSelectedGame\(\);return;\}/);
});

test('imported map source terrain, roads, trails and scenery are all renderable',()=>{
  assert.match(main,/function loadImportedMapGeometry\(map,targetScene\)/);
  assert.match(main,/classifyImportedMapMesh\(node,\{ancestors\}\)/);


  assert.match(main,/node\.visible=true/);
  assert.match(main,/layerCounts\[classification\.layer\]\+\+/);
  assert.match(main,/classifiedMeshCount:layerSummary\.classifiedMeshCount/);
  assert.match(main,/unclassifiedMeshCount:layerSummary\.unclassifiedMeshCount/);
  assert.doesNotMatch(main,/hiddenUnvalidatedDriveSurfaces/);
});

test('imported 3MF geometry is converted from source millimetres and Z-up into metre-scale Y-up world space',()=>{
  assert.match(main,/applyImportedMapAssetTransform\(root\)/);
  const transform=readFileSync(new URL('../src/importedMapAssetTransform.js',import.meta.url),'utf8');
  assert.match(transform,/root\.rotation\.x = -Math\.PI \/ 2/);
  assert.match(transform,/root\.scale\.setScalar\(IMPORTED_MAP_SOURCE_TO_WORLD_SCALE\)/);
  assert.match(transform,/IMPORTED_MAP_SOURCE_TO_WORLD_SCALE = 6\.25/);
  assert.match(transform,/sourceUnits: 'millimetres'/);
  assert.match(transform,/sourceUpAxis: IMPORTED_MAP_SOURCE_UP_AXIS/);
  assert.match(transform,/worldUpAxis: IMPORTED_MAP_WORLD_UP_AXIS/);
  assert.match(transform,/export const IMPORTED_MAP_SOURCE_UP_AXIS = 'Z'/);
  assert.match(transform,/export const IMPORTED_MAP_WORLD_UP_AXIS = 'Y'/);
});

test('imported map scenery loader uses generation-safe lifecycle and is wired into world construction',()=>{
  assert.match(main,/import \{GLTFLoader\} from 'three\/addons\/loaders\/GLTFLoader\.js'/);
  assert.match(main,/function loadImportedMapGeometry\(map,targetScene\)/);
  assert.match(main,/createImportedMapLoadLifecycle/);
  assert.match(main,/isTargetCurrent:targetScene=>scene===targetScene/);
  assert.match(main,/layerCounts\[classification\.layer\]\+\+/);
  assert.match(main,/classifiedMeshCount:layerSummary\.classifiedMeshCount/);
  assert.match(main,/unclassifiedMeshCount:layerSummary\.unclassifiedMeshCount/);
  assert.match(main,/loadImportedMapGeometry\(map,scene\)/);
});


test('a failed original vehicle GLB does not block gameplay; complete procedural vehicle remains as launch fallback',()=>{
 const launch=main.match(/async function launchSelectedGame\(\)\{([\s\S]*?)\n\}/)?.[1]||'';
 assert.ok(launch.includes("reason:'load-rejected'"),'rejected asset promises must become diagnosable fallback results');
 assert.ok(launch.includes('referenceModelFallbackReason'),'the failed original asset reason must remain available in runtime diagnostics');
 assert.ok(launch.includes('ORIGINAL CAR UNAVAILABLE · BACKUP VEHICLE ACTIVE'),'player must be told when the procedural fallback is used');
 assert.ok(launch.includes('resetRaceProgress()')&&launch.includes('startGame()'),'asset failure must not block the actual game start');
 assert.match(main,/procedural-fallback-body/,'fallback must contain a visible chassis rather than an empty rig');
 assert.match(main,/procedural-fallback-wheels/,'fallback must contain visible wheel geometry');
 assert.ok(!launch.includes('selected GLB could not be prepared as the player vehicle'),'the former hard launch gate must be removed');
});


test('runtime snapshot exposes original vehicle GLB status and procedural fallback reason',()=>{
 assert.match(main,/vehicleAsset:car\?\{status:car\.userData\.referenceModelStatus\|\|null,fallbackReason:car\.userData\.referenceModelFallbackReason\|\|null,error:car\.userData\.referenceModelError\|\|null,diagnostics:car\.userData\.referenceModelDiagnostics\|\|null,dimensions:car\.userData\.referenceModelDimensions\|\|null,loaded:car\.userData\.referenceModelLoaded===true,selectedVehicleId\}:null/);
});


test('player vehicle loader selects reduced GLB LOD on mobile and full-resolution originals on PC',()=>{
 assert.match(main,/loadReferenceVehicleModel\(car,selectedVehicleId,\{THREE,enableWheelSegmentation:true,mobileOptimized:mobileGraphics\}\)/);
 assert.match(main,/const mobileGraphics=/);
});


test('the nine imported map cards use the responsive selectable grid class',()=>{
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const style=readFileSync(new URL('../style.css',import.meta.url),'utf8');
 assert.match(index,/class="map-picker"/);
 assert.doesNotMatch(index,/class="map-grid"/);
 assert.match(style,/\.map-picker\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.equal((index.match(/data-map="/g)||[]).length,9);
});


test('mountain range generation clamps invalid destination relief and peak-width profiles before validation',()=>{
 assert.match(main,/const mountainRelief=Number\.isFinite\(destinationProfile\?\.relief\)\?Math\.max\(0,Math\.min\(250,destinationProfile\.relief\)\):118/);
 assert.match(main,/const mountainWidthScale=Number\.isFinite\(mountainProfile\?\.peakWidthScale\)\?Math\.max\(\.65,Math\.min\(1\.6,mountainProfile\.peakWidthScale\)\):1/);
 assert.match(main,/mountainPlan=createDistantMountainRangePlan\(\{seed:mountainSeed,layers:mountainRelief<28\?1:mountainRelief<60\?2:3/);
});


test('mobile PWA manifest and service worker provide install metadata and bounded shell caching',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'));
 const worker=readFileSync(new URL('../service-worker.js',import.meta.url),'utf8');
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const classic=readFileSync(new URL('../classic-race.html',import.meta.url),'utf8');
 assert.equal(manifest.display,'standalone');
 assert.equal(manifest.orientation,'landscape');
 assert.equal(manifest.icons.length,2);
 assert.ok(manifest.icons.every(icon=>icon.src.startsWith('./icons/')));
 assert.match(worker,/self\.addEventListener\('install'/);
 assert.match(worker,/self\.addEventListener\('fetch'/);
 assert.match(worker,/glb\|gltf\|3mf\|zip/);
 assert.match(index,/rel="manifest"/);
 assert.match(index,/navigator\.serviceWorker\.register/);
 assert.match(classic,/navigator\.serviceWorker\.register/);
});


test('imported map GLBs preserve all original mesh layers while physics alignment remains gated',()=>{
    assert.match(main,/createImportedMapLoadLifecycle/);
  assert.ok(main.includes('load:(asset,onLoad,onError)=>importedMapAssetLoader.load(asset,onLoad,undefined,onError)'));
  assert.ok(main.includes("scene=new THREE.Scene();worldSceneScope.adopt(scene);worldBuildContext.set('scene',scene);loadImportedMapGeometry(map,scene);"));
  assert.match(main,/node\.visible=true/);
  assert.doesNotMatch(main,/node\.name==='Base'\)\{node\.visible=false/);
  assert.doesNotMatch(main,/node\.name==='Roads'\|\|node\.name==='Paths & Trails'\)\{\s*node\.visible=false/);
  assert.match(main,/layerCounts\[classification\.layer\]\+\+/);
  assert.match(main,/classifiedMeshCount:layerSummary\.classifiedMeshCount/);
  assert.match(main,/unclassifiedMeshCount:layerSummary\.unclassifiedMeshCount/);
  assert.match(main,/imported-map-geometry-ready/);
  assert.match(main,/imported-map-geometry-unavailable/);
});

test('imported destination loop gates are baked into the full-scale open-world road ribbons',()=>{
 const maps=readFileSync(new URL('../src/maps.js',import.meta.url),'utf8');
 assert.match(maps,/createDestinationLoopGatePlan/);
 assert.match(maps,/destinationLoopGates\s*=\s*importedLoopIds\.includes\(map\.id\)/);
 assert.match(maps,/pathSpecs\.push\(\.\.\.destinationLoopGates\.paths\)/);
 assert.match(maps,/pathSpecs\.map\(path=>\(\{points:path\.points\.map/);
 assert.match(maps,/destinationLoopGates/);
 assert.match(maps,/regionalRoads:\{/);
});

test('terrain bundle is declared in world-build scope and remains available to runtime ownership after open-world construction',()=>{const decl=main.search(/let terrainBundle=null(?:,environmentBundle=null)?;/),create=main.indexOf('terrainBundle=createWorldTerrainBundle(',decl),openWorld=main.lastIndexOf('if(openWorldLayout){',create),runtime=main.indexOf('terrain:terrainBundle,collision:collisionBundle',create);assert.ok(decl>=0);assert.ok(openWorld>decl);assert.ok(create>openWorld);assert.ok(runtime>create);});

test('environment bundle is registered in the destination context and owned by runtime teardown',()=>{assert.match(main,/const environmentBundle=createWorldEnvironmentBundle\(\{mapId:map\.id\}\)/);assert.match(main,/worldBuildContext\.set\('environment',environmentBundle\)/);assert.match(main,/resources:\[environmentBundle\]/);});

test('weather clock resolves the committed environment owner through the world context instead of a build-local variable',()=>{assert.match(main,/getActiveWorldResource\('environment'\)\?\.advance\(dt\)/);assert.doesNotMatch(main,/weatherClock=environmentBundle\?\.advance/);});

test('main weather and day-night systems read time from the active environment owner without a mutable weatherClock global',()=>{assert.match(main,/function getWorldEnvironmentTime\(\)\{return getActiveWorldResource\('environment'\)\?\.elapsedSeconds\?\?0;\}/);assert.match(main,/getActiveWorldResource\('environment'\)\?\.advance\(dt\);/);assert.doesNotMatch(main,/\bweatherClock\b/);assert.match(main,/sampleOpenWorldWeather\(getWorldEnvironmentState\('weatherProfile'\),getWorldEnvironmentTime\(\)\)/);});

test('weather and day-night profiles are owned by the destination environment context, not module globals',()=>{assert.doesNotMatch(main,/let weatherProfile=null/);assert.doesNotMatch(main,/dayNightLighting=null/);assert.match(main,/setWorldEnvironmentState\('weatherProfile'/);assert.match(main,/setWorldEnvironmentState\('dayNightLighting'/);assert.match(main,/getWorldEnvironmentState\('weatherProfile'\)/);assert.match(main,/getWorldEnvironmentState\('dayNightLighting'\)/);});

test('ambient traffic runtime instances are stored in the world environment owner, not a module global',()=>{assert.doesNotMatch(main,/ambientTraffic=null/);assert.match(main,/setWorldEnvironmentState\('ambientTraffic',\{plan:trafficPlan/);assert.match(main,/const ambientTraffic=getWorldEnvironmentState\('ambientTraffic'\)/);});


test('night-sky and night-road visual instances are owned by the active destination environment, not module globals',()=>{for(const name of ['nightSky','nightRoadMarkers','roadsideLuminaires','destinationWindowGlow']){assert.doesNotMatch(main,new RegExp('\\b'+name+'\\s*=\\s*null'));assert.match(main,new RegExp("setWorldEnvironmentState\\('"+name+"'"));assert.match(main,new RegExp("getWorldEnvironmentState\\('"+name+"'"));}});


test('weather visuals, weather material registries and atmospheric baselines are owned by the destination environment',()=>{for(const name of ['weatherRain','weatherRainImpacts','weatherMist','weatherMaterials','roadWetnessMaterials','weatherBaseFog','weatherBaseBackground','groundDetailMaterial']){assert.doesNotMatch(main,new RegExp('\\b'+name+'\\s*=\\s*(?:null|\\[)'));assert.match(main,new RegExp("setWorldEnvironmentState\\('"+name+"'"));assert.match(main,new RegExp("getWorldEnvironmentState\\('"+name+"'"));}});


test('soft-ground rut visuals and PC volumetric clouds are destination-environment owned',()=>{assert.doesNotMatch(main,/\bsoftGroundRutVisuals=null/);assert.doesNotMatch(main,/\bsoftGroundRutVisualClock\b/);assert.doesNotMatch(main,/\bpcCloudState=null/);for(const name of ['softGroundRutVisuals','pcCloudState']){assert.match(main,new RegExp("setWorldEnvironmentState\\('"+name+"'"));assert.match(main,new RegExp("getWorldEnvironmentState\\('"+name+"'"));}});


test('scene-bound graphics pipelines are stored and disposed by their destination environment owner',()=>{for(const name of ['pcCascadedShadowState','pcHeightFogState','pcTyreContactShadowState','pcComposerState','pcBloomSelectionCar','pcVehicleReflectionState','mobileHeatHazeState']){assert.match(main,new RegExp("setWorldEnvironmentState\\('"+name+"'"));assert.match(main,new RegExp("getWorldEnvironmentState\\('"+name+"'"));}for(const name of ['pcCascadedShadowState','pcHeightFogState','pcTyreContactShadowState','pcComposerState','pcVehicleReflectionState','mobileHeatHazeState'])assert.match(main,new RegExp("environmentBundle\\.getState\\('"+name+"'"));});


test('sun shadow lights and adaptive shadow-fit state are destination-environment owned',()=>{for(const name of ['shadowRig']){assert.match(main,new RegExp("setWorldEnvironmentState\\('"+name+"'"));assert.match(main,new RegExp("getWorldEnvironmentState\\('"+name+"'"));}for(const name of ['mobileShadowLight','pcGraphicsLight','pcShadowFitState','pcCinematicShadowSoftness'])assert.doesNotMatch(main,new RegExp('\\b'+name+'\\b'));});


test('road markings, foliage wind and water-flow shader registries are destination-environment owned',()=>{for(const name of ['roadMarkingMaterials','foliageWindMaterials','waterfallFlowMaterials','poolRippleMaterials','mountainStreamFlowMaterials']){assert.doesNotMatch(main,new RegExp('\\b'+name+'\\s*=\\s*\\[\\]'));assert.match(main,new RegExp("setWorldEnvironmentState\\('"+name+"'"));assert.match(main,new RegExp("getWorldEnvironmentState\\('"+name+"'"));}});


test('discovery wildlife instance and simulation clocks are destination-environment owned',()=>{assert.doesNotMatch(main,/discoveryWildlifeClock|discoveryWildlifeTime/);assert.doesNotMatch(main,/let discoveryWildlife=null/);assert.match(main,/setWorldEnvironmentState\('discoveryWildlife',\{instance:buildDiscoveryWildlife/);assert.match(main,/getWorldEnvironmentState\('discoveryWildlife'\)/);assert.doesNotMatch(main,/\bpcGraphicsLight\b/);});


test('open-world vegetation visibility batches and sweep scheduler are destination-environment owned',()=>{for(const name of ['openWorldVegetationVisibilityBatches','openWorldVegetationVisibilityCursor','openWorldVegetationVisibilityLastUpdate','openWorldVegetationVisibilityGate'])assert.doesNotMatch(main,new RegExp('\\b'+name+'\\b'));assert.match(main,/setWorldEnvironmentState\('vegetationVisibility'/);assert.match(main,/getWorldEnvironmentState\('vegetationVisibility'/);});


test('open-world terrain, road graph, audit and loop-gate runtime are destination-environment owned',()=>{for(const name of ['openWorldTerrainPlan','openWorldTerrainHeightSampler','openWorldTerrainLod','openWorldTerrainLodMeshes','openWorldTerrainLodApply','openWorldTerrainLifecycle','openWorldRoadGradeReport','openWorldRoadNetworkReport','openWorldRoadGraph','openWorldRoadGraphBuildMs','openWorldRoadCorridorReport','openWorldRoadSurfaceReport','openWorldWaterNetworkReport','openWorldLoopGates'])assert.doesNotMatch(main,new RegExp('(?:let|const|var) [^\\n]*\\b'+name+'\\b'));assert.match(main,/setWorldEnvironmentState\('openWorldRuntime'/);assert.match(main,/function getOpenWorldRuntimeState\(\)/);});


test('open-world discovery journal data, scan clock and audit-map identity are destination-owned',()=>{for(const name of ['activeOpenWorldDiscoveries','discoveryScanClock','openWorldAuditMapId'])assert.doesNotMatch(main,new RegExp('(?:let|const|var) [^\\n]*\\b'+name+'\\b'));assert.match(main,/getOpenWorldRuntimeState\(\)\.discoveries/);assert.match(main,/getOpenWorldRuntimeState\(\)\.discoveryScanClock/);assert.match(main,/getOpenWorldRuntimeState\(\)\.auditMapId/);});


test('map collision registries are destination-owned rather than shared module globals',()=>{
 for(const name of ['OPEN_WORLD_MOUNTAIN_CLIFF_COLLIDERS','OPEN_WORLD_ARCHITECTURE_COLLIDERS','OPEN_WORLD_BARRIER_COLLIDERS','OPEN_WORLD_BRIDGE_COLLIDERS','OPEN_WORLD_ROADSIDE_COLLIDERS','OPEN_WORLD_RETAINING_WALL_COLLIDERS','OPEN_WORLD_ROAD_CUT_COLLIDERS','OPEN_WORLD_DRAINAGE_HEADWALL_COLLIDERS','OPEN_WORLD_ROAD_REFLECTOR_COLLIDERS','OPEN_WORLD_ROAD_DELINEATOR_COLLIDERS','OPEN_WORLD_ROADSIDE_LAMP_COLLIDERS','OPEN_WORLD_SCENIC_STOP_COLLIDERS','OPEN_WORLD_TRAFFIC_COLLIDERS','OPEN_WORLD_NIGHT_MARKER_COLLIDERS','OPEN_WORLD_STREAM_ROCK_COLLIDERS','OPEN_WORLD_STREAM_BANK_COLLIDERS','OPEN_WORLD_DISCOVERY_LANDMARK_COLLIDERS','OPEN_WORLD_SCENERY_COLLIDERS']){
  assert.doesNotMatch(main,new RegExp('\\b(?:let|var)\\s+'+name+'\\s*='));
  assert.match(main,new RegExp("getOpenWorldCollisionRegistries\\(\\)\\."+name));
 }
 assert.match(main,/setWorldEnvironmentState\('collisionRegistries',createWorldCollisionRegistries\(\)\)/);
});


test('Mods menu opens its dedicated view before entering the 3D garage',()=>{
  const start=main.indexOf('function showMenuTab(tab){');
  assert.notEqual(start,-1,'menu tab controller must exist');
  const body=main.slice(start,main.indexOf('\n}',start));
  assert.ok(!body.includes("if(tab==='mods')"),'Mods must use the same menu-view activation path as other tabs');
  assert.ok(body.includes("$('menu').classList.remove('hidden')"),'Mods selection must keep the menu visible');
  assert.ok(body.includes('view.dataset.menuView===tab'),'Mods selection must activate the Mods menu view');
  assert.ok(body.includes('button.dataset.menuTab===tab'),'Mods selection must activate the Mods menu tab');
  const openStart=main.indexOf('function openGarageStudio(){');
  const open=main.slice(openStart,main.indexOf('\n}',openStart));
  assert.ok(open.includes("$('menu').classList.add('hidden')"),'ENTER 3D GARAGE must hide the menu');
  assert.ok(open.includes("$('garageStudio').classList.remove('hidden')"),'ENTER 3D GARAGE must reveal the studio');
  const closeStart=main.indexOf('function closeGarageStudio(){');
  const close=main.slice(closeStart,main.indexOf('\n}',closeStart));
  assert.ok(close.includes("showMenuTab('mods')"),'Back to menu must return to the Mods view that launched the studio');
});
test('both entrypoints invalidate cached main.js for the garage display-rig synchronization fix',async()=>{
  const [index,classic]=await Promise.all([
    readFileSync(new URL('../index.html',import.meta.url),'utf8'),
    readFileSync(new URL('../classic-race.html',import.meta.url),'utf8')
  ]);
  for(const [name,html] of [['open-world',index],['classic-race',classic]]){
    const script=html.match(/<script type="module" src="\.\/src\/main\.js\?v=[^"]+"><\/script>/)?.[0]||'';
    assert.ok(script.includes('build-257-garage-effective-visibility-1'),name+' must request the fixed main.js module');
  }
});
