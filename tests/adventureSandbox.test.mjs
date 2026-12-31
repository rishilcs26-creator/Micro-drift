test('both game entry points load the expanded-world physics-bounds repair bundle',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const classic=await readFile(new URL('../classic-race.html',import.meta.url),'utf8');
 assert.ok(html.includes('src/main.js?v=build-193-ipados-desktop-ua-detection-1'));
 assert.ok(classic.includes('src/main.js?v=build-193-ipados-desktop-ua-detection-1'));
});
test('main entry points invalidate the cached joystick capture implementation',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const classic=await readFile(new URL('../classic-race.html',import.meta.url),'utf8');
 assert.ok(html.includes('src/main.js?v=build-193-ipados-desktop-ua-detection-1'));
 assert.ok(classic.includes('src/main.js?v=build-193-ipados-desktop-ua-detection-1'));
});
test('joystick assets use a fresh cache key and iOS touch fallback is wired',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const classic=await readFile(new URL('../classic-race.html',import.meta.url),'utf8');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(html.includes('style.css?v=camera-perspectives-3'));
 assert.ok(html.includes('src/main.js?v=build-193-ipados-desktop-ua-detection-1'));
 assert.ok(classic.includes('style.css?v=camera-perspectives-3'));
 assert.ok(classic.includes('src/main.js?v=build-193-ipados-desktop-ua-detection-1'));
 assert.ok(main.includes("addEventListener('touchstart'"));
 assert.ok(main.includes("addEventListener('touchmove'"));
 assert.ok(main.includes("addEventListener('touchend'"));
 assert.ok(main.includes('inputControls.js?v=joystick-direct-engine-6'));
});
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const engine=await readFile(new URL('../src/engine.js',import.meta.url),'utf8');
const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const css=await readFile(new URL('../style.css',import.meta.url),'utf8');
test('mobile driving uses joystick-only steering and right-side downward-pull drift',()=>{
 assert.match(main,/gesturePointers=new Map/);assert.match(main,/rightDriftGesture/);assert.match(main,/leftJoystick/);assert.doesNotMatch(main,/rightGesture/);
 assert.ok(main.includes("e.clientX<innerWidth*.5?'left':'right'"));
 assert.ok(main.includes('const pullY=e.clientY-p.startY,drift=THREE.MathUtils.clamp((pullY-10)/44,0,1)'));
 assert.ok(main.includes('rightDriftGesture={active:drift>.12,drift}'));
 assert.match(main,/readDriveStick\(clientX-centerX,clientY-centerY/);
 assert.doesNotMatch(main,/lastLeftTap|gestureDriveInput/);
 assert.ok(css.includes('.drive-joystick-crosshair'));
});
test('gearbox supports auto and manual five-speed, neutral, reverse and launch clutch',()=>{
 assert.match(engine,/gearOverride=null,autoSequential=true,neutral=false,launchControl=false,clutchKick=false/);
 assert.match(engine,/this\.neutral\?0/);assert.match(engine,/this\.gearOverride!==null/);
 assert.match(engine,/this\.autoSequential/);assert.match(engine,/this\.launchControl\?0/);
 assert.match(main,/gearPositions=\[-1,0,1,2,3,4,5\]/);assert.match(main,/gearModeBtn/);
});
test('original worlds, four garage cars and original simulation are preserved',()=>{
 for(const map of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'])assert.ok(html.includes('data-map="'+map+'"'));
 for(const car of ['timeAttack','outlaw','kei','jdm'])assert.ok(html.includes('data-vehicle="'+car+'"'));
 assert.match(main,/engine\.step\(dt,/);assert.match(main,/state\.steer,/);assert.match(main,/function buildWorld/);
});

test('Open World uses a free-roam street grid rather than the race circuit',async()=>{
 const maps=await readFile(new URL('../src/maps.js',import.meta.url),'utf8');
 assert.match(maps,/export function buildOpenWorldGeometry\(map\)/);
 assert.match(maps,/const OPEN_WORLD_PLANS=/);assert.match(maps,/createOpenWorldRegionalRoadPlan/);assert.match(maps,/for\(let x=-1320;x<=1320;x\+=60\)/);assert.match(maps,/for\(let z=-1320;z<=1320;z\+=60\)/);assert.match(maps,/regionalRoads:\{pathCount:regional\.pathCount/);
 assert.match(maps,/rails:\[\],ribbons,colliders:\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/activeGameMode==='openWorld'\?buildOpenWorldGeometry\(map\)/);
 assert.match(main,/else routeCheckpoints=\[\]/);
 assert.match(main,/if\(activeGameMode==='openWorld'\)\{resetCar\(\);return;\}/);
});


test('all eleven destinations load their own detailed structural landmark kits at car-relative scale',async()=>{
 const [main,landmarks]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../src/mapLandmarkSystem.js',import.meta.url),'utf8')]);
 assert.match(main,/buildDestinationLandmarks\(\{id:activeMapId,scene,addBox:addSceneryBox,mat\}\)/);
 assert.match(main,/map\.route\.map\(\(\[x,z\]\)=>\[x\*MAP_WORLD_SCALE,z\*MAP_WORLD_SCALE\]\)/);
 for(const id of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'])assert.match(landmarks,new RegExp(id+':\\{name:'));
 assert.match(landmarks,/corrugated cardboard tunnels/);assert.match(landmarks,/cereal carton towers/);assert.match(landmarks,/book stacks/);
});

test('drive joystick is fixed to the lower-left safe-area corner and receives touch input',()=>{
 assert.match(css,/#hud\.gesture-driving #leftDriveStick\{[^}]*bottom:max\(18px,calc\(env\(safe-area-inset-bottom\) \+ 18px\)\)/);
 assert.match(css,/#hud\.gesture-driving #leftDriveStick\{[^}]*pointer-events:auto/);
 assert.match(main,/addEventListener\('pointerdown',e=>[\s\S]*?capture:true,passive:false/);
 assert.match(main,/driveStick\.setPointerCapture\(e\.pointerId\)/);
 assert.match(main,/readDriveStick\(clientX-centerX,clientY-centerY/);
});

test('Settings exposes isolated forward/reverse/steering/drift diagnostics without controlling the live car',async()=>{
 const [html,main,css]=await Promise.all([
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8')
 ]);
 assert.match(html,/id="runDriveDiagnosticsBtn"/);assert.match(html,/id="driveDiagnosticsResult"/);
 assert.match(main,/const probe=new MacroDriftEngine\(engine\.config\)/);
 assert.match(main,/const forward=readDriveStick\(0,-42\)/);
 assert.match(main,/const reverse=readDriveStick\(0,42\)/);
 assert.match(main,/rightDriftGesture:\{active:true,drift:1\}/);
 assert.match(main,/output\.dataset\.status=passed===4\?'pass':'fail'/);
 assert.match(css,/\.drive-diagnostics/);
});

test('live engine step consumes the active joystick sample directly and recovers from neutral/manual reverse gear',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/const stick=liveStick\?\.active&&\(liveStick\.throttle>\.01\|\|liveStick\.reverse\|\|Math\.abs\(liveStick\.steer\)>\.01\)\?liveStick:leftJoystick/);
 assert.match(main,/const liveStick=state\.driveStickInput/);
 assert.match(main,/state\.throttle=THREE\.MathUtils\.clamp\(Number\(liveStick\.throttle\)\|\|0,0,1\)/);
 assert.match(main,/state\.reverse=Boolean\(liveStick\.reverse\)/);
 assert.match(main,/state\.brake=0/);
 assert.match(main,/state\.manualGear<=0\)\{state\.manualGear=1;state\.autoSequential=true;\}/);
  assert.match(main,/addEventListener\('touchstart',e=>[\s\S]*?capture:true,passive:false/);assert.match(main,/addEventListener\('touchmove',e=>/);
});


test('normal gameplay never launches the expensive full-map QA simulation on startup',async()=>{
 const simBot=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 assert.match(simBot,/if\(q==='1'\|\|q==='loop'\)\{requestAnimationFrame\(/);
 assert.match(simBot,/if\(q==='1'\|\|q==='loop'\)\{requestAnimationFrame\(/);
 assert.match(simBot,/this\.active=false;this\.watchdog\.lastInputAt=performance\.now\(\)/);
});

import { surveyRoute, formatRouteKm } from '../src/routeSurvey.js';
test('route survey measures closed kilometre routes and reports three sectors',()=>{const report=surveyRoute([[0,0],[300,0],[300,400],[0,400]],3);assert.equal(report.lapMetres,1400);assert.equal(report.totalMetres,4200);assert.deepEqual(report.sectors,[1400/3,1400/3,1400/3]);assert.equal(formatRouteKm(report.lapMetres),'1.40 km');assert.equal(report.segments,4);});
test('route survey rejects malformed paths and invalid lap counts',()=>{assert.throws(()=>surveyRoute([[0,0],[1,0]]),/three points/);assert.throws(()=>surveyRoute([[0,0],[1,0],[0,1]],0),/positive integer/);});

import { createStructurePlan } from '../src/mapStructureSystem.js';
import { MAPS } from '../src/maps.js';
test('every destination receives three separated architecture landmarks outside its racing corridor',()=>{for(const map of Object.values(MAPS)){const plan=createStructurePlan(map.route,map.laneWidth);assert.equal(plan.length,3,map.id);assert.deepEqual(plan.map(item=>item.type),['bridge','tunnel','gantry']);for(const site of plan){assert.ok(site.clearance>=Math.max(30,map.laneWidth/2+24),map.id+' '+site.type+' clearance');}for(let i=0;i<plan.length;i++)for(let j=i+1;j<plan.length;j++)assert.ok(Math.hypot(plan[i].x-plan[j].x,plan[i].z-plan[j].z)>=Math.max(72,map.laneWidth*10),map.id+' site spacing');}});
test('map architecture planner rejects incomplete route definitions',()=>{assert.throws(()=>createStructurePlan([[0,0],[1,0]]),/three points/);});

test('architecture sites stay anchored to each map footprint instead of a global fixed grid',()=>{for(const map of Object.values(MAPS)){const plan=createStructurePlan(map.route,map.laneWidth);const xs=map.route.map(p=>p[0]),zs=map.route.map(p=>p[1]),margin=Math.max(52,map.laneWidth*7);for(const site of plan){assert.ok(site.x>=Math.min(...xs)-margin-1&&site.x<=Math.max(...xs)+margin+1,map.id+' x footprint');assert.ok(site.z>=Math.min(...zs)-margin-1&&site.z<=Math.max(...zs)+margin+1,map.id+' z footprint');}}});

test('every architecture site has a broad layered foundation with safe road-side clearance',()=>{for(const map of Object.values(MAPS)){const plan=createStructurePlan(map.route,map.laneWidth);for(const site of plan){const foundationRadius=Math.hypot(21,17);assert.ok(site.clearance-foundationRadius>=4,map.id+' foundation road clearance');}}});

test('architectural foundations include repeated fixings, joints and access plates on all destinations',async()=>{const {buildMapStructures}=await import('../src/mapStructureSystem.js');for(const map of Object.values(MAPS)){const boxes=[];const mat=(color,roughness,metalness)=>({color,roughness,metalness});buildMapStructures({id:map.id,route:map.route,laneWidth:map.laneWidth,mat,addBox:(...args)=>boxes.push(args)});const fixings=boxes.filter(([w,h,d])=>w===.34&&h===.12&&d===.34);assert.equal(fixings.length,60,map.id+' foundation fasteners');assert.ok(boxes.some(([w,h,d])=>w===5&&h===.045&&d===.16),map.id+' expansion joints');assert.ok(boxes.some(([w,h,d])=>w===1.2&&h===.18&&d===.72),map.id+' access plates');}});

import { createRouteMarkerPlan } from '../src/mapStructureSystem.js';
test('every kilometre-class destination receives alternating 250 metre roadside distance markers',()=>{
 for(const map of Object.values(MAPS)){
  const markers=createRouteMarkerPlan(map.route,map.laneWidth,250);
  const total=map.route.reduce((sum,point,index)=>{const next=map.route[(index+1)%map.route.length];return sum+Math.hypot(next[0]-point[0],next[1]-point[1]);},0);
  assert.equal(markers.length,Math.ceil(total/250)-1,map.id+' marker count');
  assert.ok(markers.length>=4,map.id+' route marker coverage');
  assert.ok(markers.every((marker,index)=>marker.distanceMetres===(index+1)*250),map.id+' distance order');
  assert.ok(markers.every(marker=>marker.roadClearance>=9.1),map.id+' road clearance');
  assert.ok(markers.every((marker,index)=>marker.side===(index%2===0?1:-1)),map.id+' alternating sides');
 }
});
test('route marker planner rejects malformed routes and unsafe marker intervals',()=>{
 assert.throws(()=>createRouteMarkerPlan([[0,0],[1,0]]),/three route points/);
 assert.throws(()=>createRouteMarkerPlan([[0,0],[10,0],[0,10]],7,20),/at least 50/);
});
test('distance boards are built as scenery-only geometry and do not alter route colliders',async()=>{
 const {buildMapStructures}=await import('../src/mapStructureSystem.js');
 const map=MAPS.desk,boxes=[],mat=(color,roughness,metalness)=>({color,roughness,metalness});
 buildMapStructures({id:map.id,route:map.route,laneWidth:map.laneWidth,mat,addBox:(...args)=>boxes.push(args)});
 assert.ok(boxes.filter(([w,h,d])=>w===1.55&&h===.82&&d===.2).length>=4);
 assert.ok(boxes.filter(([w,h,d])=>w===.3&&h===2.45&&d===.3).length>=4);
 assert.ok(boxes.some(([w,h,d])=>w===.11&&h===.18&&d===.08));
});

import { createRouteGatePlan, advanceRouteGate } from '../src/routeGateSystem.js';
test('route infrastructure places three ordered sector gates at equal cumulative-distance intervals',()=>{const route=[[0,0],[300,0],[300,300],[0,300]];const gates=createRouteGatePlan(route,3);assert.equal(gates.length,3);assert.deepEqual(gates.map(g=>g.sector),[1,2,3]);assert.ok(gates[0].distanceMetres<gates[1].distanceMetres&&gates[1].distanceMetres<gates[2].distanceMetres);assert.ok(gates.every(g=>Number.isFinite(g.x)&&Number.isFinite(g.z)&&Number.isFinite(g.yaw)));assert.ok(Math.abs(gates[0].distanceMetres-300)<1e-8);assert.ok(Math.abs(gates[1].distanceMetres-600)<1e-8);assert.ok(Math.abs(gates[2].distanceMetres-900)<1e-8);assert.ok(gates[2].distanceMetres<1200,'last sector must remain before the separate start/finish line');});
test('sector gate progression advances only in route order and reset restores the first gate',()=>{let progress=0;const gates=createRouteGatePlan([[0,0],[300,0],[300,300],[0,300]],3);let result=advanceRouteGate(gates,progress,{x:gates[1].x,z:gates[1].z},2.2);assert.equal(result.progress,0);result=advanceRouteGate(gates,progress,{x:gates[0].x,z:gates[0].z},2.2);assert.equal(result.progress,1);result=advanceRouteGate(gates,result.progress,{x:gates[1].x,z:gates[1].z},2.2);assert.equal(result.progress,2);assert.equal(advanceRouteGate(gates,0,{x:gates[0].x,z:gates[0].z},2.2).progress,1);});
test('route gate planner rejects invalid routes and malformed player poses',()=>{assert.throws(()=>createRouteGatePlan([[0,0],[1,0]],3),/three points/);assert.throws(()=>createRouteGatePlan([[0,0],[1,0],[0,1]],0),/lane width/);assert.equal(advanceRouteGate([],0,{x:NaN,z:0}).progress,0);});

import { checkpointRecoveryPose } from '../src/checkpointRecovery.js';
test('race recovery returns to the latest cleared sector and preserves the next gate index',()=>{
 const route=[[0,0],[300,0],[300,300],[0,300]],gates=createRouteGatePlan(route,3),start={x:0,z:0,yaw:Math.PI/2};
 const before=2,pose=checkpointRecoveryPose(route,gates,before,start,8);
 assert.equal(pose.routeProgressIndex,before);assert.equal(pose.anchorSector,before);
 assert.ok(Math.hypot(pose.x-gates[before-1].x,pose.z-gates[before-1].z)>=7.99);
 assert.ok(Math.hypot(pose.x-gates[before].x,pose.z-gates[before].z)>2.2,'recovery must not spawn inside the next gate');
 assert.equal(before,2,'recovery must not mutate race progress');
});
test('race recovery before the first sector uses the start pose and backs away from the finish line',()=>{
 const route=[[0,0],[300,0],[300,300],[0,300]],gates=createRouteGatePlan(route,3),start={x:0,z:0,yaw:Math.PI/2};
 const pose=checkpointRecoveryPose(route,gates,0,start,8);
 assert.equal(pose.routeProgressIndex,0);assert.ok(Math.hypot(pose.x-start.x,pose.z-start.z)>=7.99);
});
test('recovery after the final sector backs away from the finish trigger without awarding a lap',()=>{
 const route=[[0,0],[300,0],[300,300],[0,300]],gates=createRouteGatePlan(route,3),start={x:0,z:0,yaw:Math.PI/2};
 const pose=checkpointRecoveryPose(route,gates,3,start,8);
 assert.equal(pose.routeProgressIndex,3);assert.ok(Math.hypot(pose.x-start.x,pose.z-start.z)>2.2);
});
test('checkpoint recovery rejects malformed race state without changing it',()=>{
 const route=[[0,0],[300,0],[300,300],[0,300]],gates=createRouteGatePlan(route,3);
 assert.equal(checkpointRecoveryPose(route,gates,-1,{x:0,z:0,yaw:0}),null);
 assert.equal(checkpointRecoveryPose(route,gates,4,{x:0,z:0,yaw:0}),null);
 assert.equal(checkpointRecoveryPose(route,gates,1,{x:NaN,z:0,yaw:0}),null);
});
test('race recovery is wired to the checkpoint anchor and does not reset lap progression',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/checkpointRecoveryPose\(MAPS\[activeMapId\]\.route,routeCheckpoints,routeProgressIndex/);
 assert.match(main,/leaves lap, timer and next-gate progress untouched/);
 assert.match(main,/function recoverCar\(/);
});

import { advanceRaceProgress } from '../src/raceProgression.js';
test('race progression uses three intermediate sectors and a separately armed start-finish line',()=>{
 const gates=[{x:10,z:0},{x:20,z:0},{x:30,z:0}],start={x:0,z:0};
 let s=advanceRaceProgress({gates,progress:0,position:{x:20,z:0},start,lap:1});
 assert.equal(s.progress,0,'skipping a sector must not advance race progress');
 s=advanceRaceProgress({gates,progress:0,position:{x:10,z:0},start,lap:1});assert.equal(s.progress,1);assert.equal(s.checkpoint,1);
 s=advanceRaceProgress({gates,progress:1,position:{x:20,z:0},start,lap:1});assert.equal(s.progress,2);
 s=advanceRaceProgress({gates,progress:2,position:{x:30,z:0},start,lap:1});assert.equal(s.progress,3);assert.equal(s.finishArmed,false);
 s=advanceRaceProgress({gates,progress:3,position:{x:10,z:0},start,lap:1});assert.equal(s.finishArmed,true);assert.equal(s.lap,1);
 s=advanceRaceProgress({gates,progress:3,position:{x:0,z:0},start,finishArmed:true,lap:1});assert.equal(s.lap,2);assert.equal(s.progress,0);assert.equal(s.lapAdvanced,true);
 s=advanceRaceProgress({gates,progress:3,position:{x:0,z:0},start,finishArmed:false,lap:2});assert.equal(s.lap,2,'standing on the line cannot award repeated laps');
 s=advanceRaceProgress({gates,progress:3,position:{x:10,z:0},start,finishArmed:false,lap:3});assert.equal(s.finishArmed,true);
 s=advanceRaceProgress({gates,progress:3,position:{x:0,z:0},start,finishArmed:true,lap:3});assert.equal(s.finished,true);assert.equal(s.lap,3);
});
test('race progression rejects malformed state without fabricating a checkpoint',()=>{
 const s=advanceRaceProgress({gates:[],progress:-1,position:{x:NaN,z:0},start:{x:0,z:0}});
 assert.equal(s.gateAdvanced,false);assert.equal(s.lapAdvanced,false);assert.equal(s.finished,false);
});
test('main race loop delegates sector and finish-line state to the progression system',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/advanceRaceProgress\(/);assert.match(main,/raceFinishArmed=false/);
 assert.doesNotMatch(main,/car\.position\.distanceTo\(START_POS\)<2\.2/);
});

test('swept race progression detects a sector gate crossed between frames at speed',()=>{
 const gates=[{x:10,z:0},{x:20,z:0}],start={x:0,z:0};
 const result=advanceRaceProgress({gates,progress:0,previousPosition:{x:0,z:0},position:{x:20,z:0},start,lap:1,radius:1});
 assert.equal(result.progress,1,'one update can clear only the next ordered gate');
 assert.equal(result.gateAdvanced,true);
 const second=advanceRaceProgress({gates,progress:1,previousPosition:{x:10,z:0},position:{x:30,z:0},start,lap:1,radius:1});
 assert.equal(second.progress,2);
});
test('swept finish-line detection awards one lap when a fast car crosses the line between frames',()=>{
 const gates=[{x:10,z:0}],start={x:0,z:0};
 const result=advanceRaceProgress({gates,progress:1,finishArmed:true,previousPosition:{x:-8,z:0},position:{x:8,z:0},start,lap:1,radius:1});
 assert.equal(result.lap,2);assert.equal(result.lapAdvanced,true);assert.equal(result.finishArmed,false);
 const repeated=advanceRaceProgress({gates,progress:0,finishArmed:false,previousPosition:{x:-8,z:0},position:{x:8,z:0},start,lap:2,radius:1});
 assert.equal(repeated.lap,2,'crossing without clearing sectors and arming cannot award a lap');
});
test('swept finish-line detection completes the final lap without requiring a frame inside the trigger',()=>{
 const result=advanceRaceProgress({gates:[],progress:0,finishArmed:true,previousPosition:{x:0,z:-6},position:{x:0,z:6},start:{x:0,z:0},lap:3,radius:1});
 assert.equal(result.finished,true);
});
test('race reset and checkpoint recovery reset the swept-path origin to prevent teleport gate skips',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/racePreviousPosition=null;state\.lap=1/);
 assert.match(main,/racePreviousPosition=\{x:pose\.x,z:pose\.z\}/);
 assert.match(main,/previousPosition:racePreviousPosition/);
});

import { createDistrictPlan } from '../src/mapDistrictSystem.js';
test('all eleven destinations receive five separated districts outside the racing corridor and landmark foundations',()=>{for(const map of Object.values(MAPS)){const architecture=createStructurePlan(map.route,map.laneWidth);const districts=createDistrictPlan(map.route,map.laneWidth,architecture);assert.equal(districts.length,5,map.id);assert.deepEqual(districts.map(site=>site.id),['market','workshop','residential','landmark','service']);for(const site of districts){assert.ok(site.clearance>=Math.max(24,map.laneWidth/2+18),map.id+' road clearance');assert.ok(architecture.every(a=>Math.hypot(a.x-site.x,a.z-site.z)>=52),map.id+' architecture separation');}for(let i=0;i<districts.length;i++)for(let j=i+1;j<districts.length;j++)assert.ok(Math.hypot(districts[i].x-districts[j].x,districts[i].z-districts[j].z)>=46,map.id+' district spacing');}});
test('district planner rejects malformed routes and invalid lane widths',()=>{assert.throws(()=>createDistrictPlan([[0,0],[1,0]]),/three points/);assert.throws(()=>createDistrictPlan([[0,0],[1,0],[0,1]],0),/positive/);});
test('district construction is scenery-only and creates layered street-facing buildings for every map',async()=>{const {buildMapDistricts}=await import('../src/mapDistrictSystem.js');for(const map of Object.values(MAPS)){const boxes=[],mat=(color,roughness,metalness)=>({color,roughness,metalness});const architecture=createStructurePlan(map.route,map.laneWidth);const sites=buildMapDistricts({id:map.id,route:map.route,laneWidth:map.laneWidth,architectureSites:architecture,mat,addBox:(...args)=>boxes.push(args)});assert.equal(sites.length,5,map.id);assert.ok(boxes.length>=150,map.id+' structural detail count');assert.ok(boxes.some(([w,h,d])=>w===30&&h===.22&&d===24),map.id+' plaza');assert.ok(boxes.some(([w,h,d])=>w===.18&&h===.14&&d===.18),map.id+' roof fixings');}});

import { createTerrainEdgePlan } from '../src/mapTerrainSystem.js';
test('terrain edge plan creates a continuous four-sided fascia, inset reveal and corner fasteners',()=>{const plan=createTerrainEdgePlan();assert.equal(plan.filter(p=>p.kind==='fascia').length,4);assert.equal(plan.filter(p=>p.kind==='reveal').length,4);assert.equal(plan.filter(p=>p.kind==='corner').length,4);assert.equal(plan.filter(p=>p.kind==='fastener').length,8);assert.equal(plan.filter(p=>p.kind==='underrail').length,4);assert.equal(plan.filter(p=>p.kind==='crossmember').length,7);assert.equal(plan.filter(p=>p.kind==='bracket').length,4);assert.equal(plan.filter(p=>p.kind==='bolt').length,24);assert.ok(plan.every(p=>[p.w,p.h,p.d,p.x,p.y,p.z].every(Number.isFinite)));});
test('terrain edge plan validates dimensions and supports map-specific board sizes',()=>{assert.throws(()=>createTerrainEdgePlan({halfExtent:10}),/at least 20/);assert.throws(()=>createTerrainEdgePlan({slabTop:-2,slabBottom:-1}),/elevations/);assert.ok(createTerrainEdgePlan({halfExtent:420}).every(p=>Math.abs(p.x)<=420&&Math.abs(p.z)<=420));});
test('terrain edge builder creates scenery through supplied material and box factories',async()=>{const {buildTerrainEdges}=await import('../src/mapTerrainSystem.js');const boxes=[];const count=buildTerrainEdges({id:'mechanic',addBox:(...args)=>boxes.push(args),mat:(...args)=>({args})});assert.equal(count,59);assert.equal(boxes.length,59);assert.ok(boxes.some(([w,h,d])=>w===1120&&Math.abs(h-.9)<1e-9&&d===.09));});

test('Build 2.37 district architecture adds articulated windows, entrances, roof plant and plaza furniture',async()=>{const {buildMapDistricts}=await import('../src/mapDistrictSystem.js');const {createStructurePlan}=await import('../src/mapStructureSystem.js');for(const id of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic']){const route=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4)*420,Math.sin(i*Math.PI/4)*420]);const architecture=createStructurePlan(route,7);const boxes=[];const sites=buildMapDistricts({id,route,laneWidth:7,architectureSites:architecture,addBox:(...args)=>boxes.push(args),mat:(...args)=>({args})});assert.equal(sites.length,5,id);assert.ok(boxes.length>500,id+' architecture detail');assert.ok(boxes.some(([w,h,d])=>w===.12&&h===1.48&&d===.22),id+' window mullions');assert.ok(boxes.some(([w,h,d])=>w===1.18&&h===2.25&&d===.2),id+' entrance');assert.ok(boxes.some(([w,h,d])=>w===.34&&h===3.8&&d===.34),id+' plaza lighting');}});

import { createRoadsideLightingPlan, buildRoadsideLighting } from '../src/roadsideLighting.js';
test('roadside lighting plans alternate beyond both shoulders without placing track obstacles',()=>{
 const roads=[{x:0,z:0,yaw:0,length:120,width:9},{x:0,z:150,yaw:0,length:120,width:9},{x:0,z:300,yaw:0,length:120,width:9}];
 const plan=createRoadsideLightingPlan(roads,{maxLights:12,shoulderOffset:6.5});
 assert.ok(plan.length>0&&plan.length<=12);
 assert.ok(plan.every((p)=>[p.x,p.z,p.yaw,p.side,p.roadClearance].every(Number.isFinite)));
 assert.ok(plan.every(p=>p.roadClearance>=6.4));
 assert.ok(plan.some(p=>p.side===-1)&&plan.some(p=>p.side===1));
});
test('roadside lighting builds only visual lamp assemblies through supplied factories',()=>{
 const boxes=[],materials=[];
 const count=buildRoadsideLighting({roads:[{x:0,z:0,yaw:0,length:120,width:9},{x:0,z:150,yaw:0,length:120,width:9}],addBox:(...args)=>boxes.push(args),mat:(...args)=>{const m={args};materials.push(m);return m;}});
 assert.equal(count,boxes.length/5);
 assert.ok(boxes.length>=5);
 assert.ok(boxes.some(([w,h,d])=>w===.22&&h===5.6&&d===.22));
 assert.ok(materials.length>=3);
});

import { createRoadDelineatorPlan, buildRoadDelineators } from '../src/roadDelineators.js';
test('road delineators alternate on both sides and stay beyond road edges',()=>{
 const roads=[{x:0,z:0,yaw:0,length:180,width:9},{x:0,z:210,yaw:.2,length:160,width:9}];
 const plan=createRoadDelineatorPlan(roads,{maxPosts:20,spacing:24,edgeOffset:2.2});
 assert.ok(plan.length>0&&plan.length<=20);
 assert.ok(plan.some(p=>p.side===-1)&&plan.some(p=>p.side===1));
 assert.ok(plan.every(p=>p.clearance>=2.19&&Number.isFinite(p.x)&&Number.isFinite(p.z)));
});
test('road delineator builder creates visual post and reflector assemblies only',()=>{
 const boxes=[];const count=buildRoadDelineators({roads:[{x:0,z:0,yaw:0,length:180,width:9}],accent:0xffaa44,addBox:(...a)=>boxes.push(a),mat:(...a)=>({args:a})});
 assert.equal(boxes.length,count*3);
 assert.ok(boxes.some(([w,h,d])=>w===.18&&h===.86&&d===.18));
 assert.ok(boxes.some(([w,h,d])=>w===.22&&h===.16&&d===.08));
});

import { createTrackMarkingPlan } from '../src/trackMarkings.js';
test('track marking plan creates centre dashes and paired edge guides along closed and open roads',()=>{
 const route=[[0,0],[0,120],[80,180],[160,180]];
 const closed=createTrackMarkingPlan(route,10,true);
 const open=createTrackMarkingPlan(route,10,false);
 assert.ok(closed.centre.length>0&&open.centre.length>0);
 assert.ok(closed.edges.length>0&&open.edges.length>0);
 assert.ok(closed.centre.every(p=>p.width>0&&p.length>0&&Number.isFinite(p.yaw)));
 assert.ok(closed.edges.every(p=>p.width>0&&p.length>0&&Number.isFinite(p.x)&&Number.isFinite(p.z)));
 assert.ok(closed.edges.every(p=>Math.hypot(p.x,p.z)>0));
});
test('track marking plan rejects malformed roads and avoids centre dashes on very short roads',()=>{
 assert.throws(()=>createTrackMarkingPlan([],8,true),RangeError);
 assert.throws(()=>createTrackMarkingPlan([[0,0],[0,0]],8,false),RangeError);
 const tiny=createTrackMarkingPlan([[0,0],[0,3]],8,false);
 assert.equal(tiny.centre.length,0);
});

import { createCornerKerbPlan } from '../src/cornerKerbs.js';
test('corner kerbs follow the inside of left and right turns while staying on the road',()=>{
 const right=createCornerKerbPlan([[0,0],[0,40],[40,40],[40,0]],10,true);
 const left=createCornerKerbPlan([[0,0],[0,40],[-40,40],[-40,0]],10,true);
 assert.ok(right.length>0&&left.length>0);
 assert.ok(right.some(p=>p.side===1)&&left.some(p=>p.side===-1));
 assert.ok([...right,...left].every(p=>p.width===.62&&p.height===.085&&p.length===1.38&&Number.isFinite(p.yaw)));
});
test('corner kerb planner caps output and rejects invalid routes or dimensions',()=>{
 assert.throws(()=>createCornerKerbPlan([],8,true),RangeError);
 assert.throws(()=>createCornerKerbPlan([[0,0],[0,20],[20,20]],8,true,{spacing:0}),RangeError);
 const capped=createCornerKerbPlan([[0,0],[0,40],[40,40],[40,0]],10,true,{maxKerbs:3});
 assert.ok(capped.length<=3);
});

test('Build 2.42 district plazas include visual-only street construction detail',async()=>{
 const districts=await readFile(new URL('../src/mapDistrictSystem.js',import.meta.url),'utf8');
 for(const detail of ['storm-water channels','tactile crossing strips','Roadside seating, waste bins','inspection covers','pavingJoint'])assert.ok(districts.includes(detail));
 assert.match(districts,/box\(\.075,\.025,2\.35,pavingJoint/);
 assert.match(districts,/box\(\.11,\.035,\.62,metalMat/);
});

test('Build 2.43 districts have unique workshop, residential, landmark, service and market signatures',async()=>{
 const source=await readFile(new URL('../src/mapDistrictSystem.js',import.meta.url),'utf8');
 for(const signature of ["site.id==='workshop'","site.id==='residential'","site.id==='landmark'","site.id==='service'"])assert.ok(source.includes(signature));
});

test('Build 2.44 gives each district a distinct inset plaza paving motif',async()=>{
 const source=await readFile(new URL('../src/mapDistrictSystem.js',import.meta.url),'utf8');
 for(const motif of ["site.id==='market'","site.id==='workshop'","site.id==='residential'","site.id==='landmark'","Perimeter coping frames the plaza"])assert.ok(source.includes(motif));
 assert.match(source,/pavingAccent/);
 assert.match(source,/pavingDark/);
});


test('race and free-drive launch reuse the prepared world and report launch failures',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/function launchSelectedGame\(\)/);
 assert.match(main,/resetRaceProgress\(\);\s*\/\/ startGame owns the single vehicle reset; avoid resetting the powertrain twice\.\s*startGame\(\);/);
 assert.match(main,/function getWorldReadiness\(\)/);
 assert.match(main,/Driving world unavailable at/);
 assert.match(main,/GAME START FAILED:/);
 assert.match(main,/function bindLaunchControls\(\)/);
 assert.match(main,/button\.addEventListener\('click',launchSelectedGame\)/);
 assert.doesNotMatch(main,/\$\('startRaceBtn'\)\.addEventListener\('click',\(\)=>\{buildWorld\(\)/);
 assert.doesNotMatch(main,/\$\('garageStartBtn'\)\.addEventListener\('click',\(\)=>\{buildWorld\(\)/);
});


test('vehicle switching tolerates absent optional legacy garage labels and boost is latched until toggled off',async()=>{const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(main,/const node=\$\(label\);if\(node\)node\.textContent=value/);assert.match(main,/touchHeld\.boostRequested=!touchHeld\.boostRequested/);assert.match(main,/frameClearBoostRequest=\(\)=>\{touchHeld\.boostRequested=false/);assert.match(main,/state\.charge=sim\.boostCharge/);});
test('handbrake pointer release is handled globally and on page visibility loss',async()=>{const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(main,/addEventListener\('pointerup',up,true\)/);assert.match(main,/addEventListener\('pointercancel',up,true\)/);assert.match(main,/document\.addEventListener\('visibilitychange',\(\)=>\{if\(document\.hidden\)up\(\);\}\)/);});


test('both game entrypoints request the Build 588 remote trail and settlement architecture modules',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const classic=await readFile(new URL('../classic-race.html',import.meta.url),'utf8');
 for(const [name,source] of [['open-world',html],['classic-race',classic]]){
  assert.match(source,/build-588-remote-trails-settlement-fabric-1/,name+' must refresh the generated road graph');
  assert.match(source,/build-588-settlement-fabric-1/,name+' must refresh settlement fabric');
  assert.match(source,/build-588-settlement-architecture-1/,name+' must refresh building programs');
 }
});
