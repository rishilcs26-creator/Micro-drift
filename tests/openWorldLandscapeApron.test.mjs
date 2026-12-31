import test from 'node:test';
import assert from 'node:assert/strict';
import { createLandscapeApronPlan, sampleLandscapeApronFade, sampleLandscapeApronBlend } from '../src/openWorldLandscapeApron.js';
import { MAPS, buildOpenWorldGeometry } from '../src/maps.js';
import { getOpenWorldBiomeProfile } from '../src/openWorldBiomeProfiles.js';
import { getOpenWorldDestinationProfile } from '../src/openWorldDestinationProfiles.js';
import { distanceToRoadEnvelope } from '../src/openWorldRoadSafety.js';
import { auditOpenWorldRoadGrades } from '../src/openWorldRoadGradeAudit.js';
import { auditOpenWorldRoadCorridors } from '../src/openWorldRoadCorridorAudit.js';
import { auditOpenWorldRoadSurfaceClearance } from '../src/openWorldRoadSurfaceClearanceAudit.js';
import { getRoadSurfaceElevationProfile } from '../src/roadSurfaceElevation.js';

const roads=[{x:0,z:0,yaw:0,length:420,width:36},{x:260,z:180,yaw:Math.PI/2,length:300,width:34}];
test('apron creates bounded kilometre-scale indexed terrain',()=>{
 const plan=createLandscapeApronPlan({roads,extent:900,segments:48});
 assert.equal(plan.vertexCount,49*49);assert.ok(plan.triangleCount>0&&plan.triangleCount<48*48*2,'road-safe clipping removes affected terrain cells');
 assert.equal(plan.positions.length,plan.vertexCount*3);assert.equal(plan.indices.length,plan.triangleCount*3);
 assert.ok(Math.max(...plan.positions.filter((_,i)=>i%3===1))<=72);
});
test('high-resolution terrain sampling accepts configurations above the legacy 512-segment ceiling',()=>{
 const plan=createLandscapeApronPlan({roads:[],extent:900,segments:513,maxRelief:0,detailExtent:0});
 assert.equal(plan.segments,513);
 assert.equal(plan.vertexCount,514*514);
 assert.equal(plan.positions.length,plan.vertexCount*3);
});

test('terrain remains flat across road corridors',()=>{
 const plan=createLandscapeApronPlan({roads,extent:900,segments:90,roadClearance:34});
 const stride=91,at=(ix,iz)=>plan.positions[(iz*stride+ix)*3+1];
 // yaw 0 runs along +Z; yaw PI/2 runs along +X (Three.js box orientation).
 assert.equal(at(45,45),-.13);
 assert.equal(at(58,54),-.13);
});
test('plan is deterministic for a fixed seed and changes with another seed',()=>{
 const a=createLandscapeApronPlan({roads,extent:900,segments:32,seed:8});
 const b=createLandscapeApronPlan({roads,extent:900,segments:32,seed:8});
 const c=createLandscapeApronPlan({roads,extent:900,segments:32,seed:9});
 assert.deepEqual(a.positions,b.positions);assert.notDeepEqual(a.positions,c.positions);
});
test('rejects malformed bounds and ignores malformed roads',()=>{
 assert.throws(()=>createLandscapeApronPlan({extent:400}),RangeError);
 assert.throws(()=>createLandscapeApronPlan({segments:12}),RangeError);
 const plan=createLandscapeApronPlan({roads:[null,{x:NaN,z:0,yaw:0,length:20,width:8}],extent:900,segments:24});
 assert.equal(plan.vertexCount,625);
});

test('shared terrain sampler matches the rendered apron vertices and stays flat on roads',()=>{
 const plan=createLandscapeApronPlan({roads,extent:900,segments:48});
 const side=49,vertex=(ix,iz)=>plan.positions[(iz*side+ix)*3+1]+.13;
 assert.ok(Math.abs(plan.heightAt(-900,-900)-vertex(0,0))<1e-6);
 assert.ok(Math.abs(plan.heightAt(0,0))<1e-6,'road corridor keeps the shared ground datum');
 assert.ok(Math.abs(plan.heightAt(70,0))<1e-6,'clipped road-edge cells stay flat in physics too');
 assert.equal(plan.heightAt(901,0),0);
 assert.equal(plan.heightAt(NaN,0),0);
});

test('height sampling matches the exact indexed mesh triangles on both sides of each cell diagonal',()=>{
 const plan=createLandscapeApronPlan({roads:[],extent:900,segments:48});
 const side=49,step=1800/48,vertex=(ix,iz)=>plan.positions[(iz*side+ix)*3+1]+.13;
 for(const [tx,tz] of [[.7,.2],[.7,.6]]){
  const ix=17,iz=19,a=vertex(ix,iz),b=vertex(ix+1,iz),c=vertex(ix,iz+1),d=vertex(ix+1,iz+1);
  const expected=tx+tz<=1?a*(1-tx-tz)+b*tx+c*tz:b*(1-tz)+c*(1-tx)+d*(tx+tz-1);
  const x=-900+(ix+tx)*step,z=-900+(iz+tz)*step;
  assert.ok(Math.abs(plan.coarseHeightAt(x,z)-expected)<1e-4);
 }
});

test('central relief is merged into the apron sampler instead of requiring an overlapping mesh',()=>{
 const plan=createLandscapeApronPlan({roads:[],extent:900,segments:48,maxRelief:0,detailExtent:520,detailSeed:4,detailMaxRelief:13});
 assert.ok(plan.heightAt(100,100)>0);
 assert.ok(plan.heightAt(700,700)>0&&plan.heightAt(700,700)<=1.15,'only bounded sub-grid microrelief remains beyond the detail apron');
 assert.equal(plan.detailExtent,520);
});

test('road spatial index preserves safe terrain clipping while reducing candidate distance checks',()=>{
 const manyRoads=Array.from({length:40},(_,i)=>({x:-800+(i%8)*220,z:-800+Math.floor(i/8)*350,yaw:i%2?0:Math.PI/2,length:180,width:10}));
 const plan=createLandscapeApronPlan({roads:manyRoads,extent:900,segments:48,roadClearance:30,detailRoadClearance:24});
 const bruteForceChecks=(49*49+48*48)*manyRoads.length;
 assert.ok(plan.roadCandidateChecks<bruteForceChecks*.35,plan.roadCandidateChecks+' indexed checks vs '+bruteForceChecks+' brute-force checks');
});

test('regional apron spans the complete ten-kilometre open-world envelope with distant relief',()=>{
 const plan=createLandscapeApronPlan({roads,extent:5000,segments:512,seed:219,roadClearance:34,maxRelief:110,edgeFade:620,detailExtent:520,detailSeed:81,detailRoadClearance:34,detailMaxRelief:13});
 assert.equal(plan.extent,5000);
 assert.equal(plan.vertexCount,513*513);
 let maximumHeight=-Infinity;for(let i=1;i<plan.positions.length;i+=3)maximumHeight=Math.max(maximumHeight,plan.positions[i]);
 assert.ok(maximumHeight<=124.2,'regional height includes the 13 m macro-detail allowance and 1.15 m sub-grid relief cap');
 assert.equal(plan.heightAt(-5000,0),0);
 assert.equal(plan.heightAt(5000,0),0);
 let distantRelief=0;
 for(let x=-4200;x<=4200;x+=350)for(let z=-4200;z<=4200;z+=350){
  if(Math.max(Math.abs(x),Math.abs(z))>1800&&plan.heightAt(x,z)>1)distantRelief++;
 }
 assert.ok(distantRelief>20,'regional terrain must continue beyond the old 1.6 km apron');
});

test('all eleven destinations keep their complete road networks on the shared regional terrain datum',()=>{
 const ids=Object.keys(MAPS);
 assert.equal(ids.length,11);
 for(const id of ids){
  const layout=buildOpenWorldGeometry(MAPS[id]);
  const terrain=createLandscapeApronPlan({roads:layout.roads,extent:5000,segments:512,seed:ids.indexOf(id)+211,roadClearance:34,maxRelief:getOpenWorldBiomeProfile(id).relief,edgeFade:620,detailExtent:520,detailSeed:ids.indexOf(id)+73,detailRoadClearance:34,detailMaxRelief:13,landform:getOpenWorldDestinationProfile(id).landform});
  assert.equal(terrain.extent,5000,id+' terrain extent');
  const grades=auditOpenWorldRoadGrades(layout.roads,terrain.heightAt,{sampleSpacing:20,roadElevation:0,maxLongitudinalGrade:.12,maxCrossfall:.16});
  assert.equal(grades.violationCount,0,id+' roads must remain flat and level against the authoritative wheel-contact terrain sampler');
  assert.equal(grades.maximumTerrainOffset,0,id+' road wheel paths must share the flat datum');
  const clearance=auditOpenWorldRoadSurfaceClearance(layout.roads,terrain.heightAt,getRoadSurfaceElevationProfile(true),{sampleSpacing:20,minClearance:.001});
  assert.equal(clearance.violationCount,0,id+' asphalt, shoulder and earthwork must clear the terrain surface');
  assert.ok(clearance.minimumClearance>=.001,id+' road layers must remain above the terrain mesh');
  const corridors=auditOpenWorldRoadCorridors(layout.roads,terrain.heightAt,{sampleSpacing:40,roadElevation:0,lateralOffsets:[0,4,8,16,24,32,48,64,80],maxLateralGrade:.35});
  assert.equal(corridors.roadCount,layout.roads.length,id+' every valid road corridor must be sampled');
  assert.ok(corridors.maxLateralGrade<=.35,id+' roadside terrain must tie into the road without an excessive lateral grade');

  assert.equal(terrain.maxRelief,getOpenWorldBiomeProfile(id).relief,id+' regional relief');
  assert.ok(layout.roads.length>30,id+' road graph must be represented');
  assert.ok(layout.regionalRoads.outerRadius>=4300,id+' regional loop should reach the outer region');
  const bounds=layout.roads.reduce((b,road)=>({minX:Math.min(b.minX,road.x),maxX:Math.max(b.maxX,road.x),minZ:Math.min(b.minZ,road.z),maxZ:Math.max(b.maxZ,road.z)}),{minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity});
  assert.ok(bounds.minX<=-3800&&bounds.maxX>=3800,id+' roads should span most of the world width');
  assert.ok(bounds.minZ<=-3800&&bounds.maxZ>=3800,id+' roads should span most of the world depth');
  assert.ok(bounds.minX>=-5000&&bounds.maxX<=5000&&bounds.minZ>=-5000&&bounds.maxZ<=5000,id+' roads must remain inside the terrain envelope');
  for(let i=0;i<layout.roads.length;i+=Math.max(1,Math.floor(layout.roads.length/24))){
   const road=layout.roads[i];
   assert.ok(Math.abs(terrain.heightAt(road.x,road.z))<1e-5,id+' road centre must share the flat road datum at '+road.x+','+road.z);
  }
 }
});

test('quintic terrain fades have flat endpoints and smooth monotonic transitions',()=>{
 assert.equal(sampleLandscapeApronFade(-1,0,10),0);
 assert.equal(sampleLandscapeApronFade(0,0,10),0);
 assert.equal(sampleLandscapeApronFade(10,0,10),1);
 assert.equal(sampleLandscapeApronFade(11,0,10),1);
 let previous=0;
 for(let i=1;i<=100;i++){const value=sampleLandscapeApronFade(i/10,0,10);assert.ok(value>=previous&&value<=1);previous=value;}
 const epsilon=1e-4;
 const startSlope=(sampleLandscapeApronFade(epsilon,0,10)-sampleLandscapeApronFade(0,0,10))/epsilon;
 const endSlope=(sampleLandscapeApronFade(10,0,10)-sampleLandscapeApronFade(10-epsilon,0,10))/epsilon;
 assert.ok(startSlope<1e-5);assert.ok(endSlope<1e-5);
 assert.throws(()=>sampleLandscapeApronFade(1,2,2),RangeError);
});


test('roadside terrain rise is grade-limited from the flat road-clearance datum',()=>{
 const gradeLimit=.18;
 const plan=createLandscapeApronPlan({roads:[{x:0,z:0,yaw:0,length:600,width:24}],extent:900,segments:180,roadClearance:24,maxRoadsideGrade:gradeLimit,maxRelief:90,detailExtent:0});
 assert.ok(plan.gradeRelaxationUpdateCount>0,'road-band relaxation must constrain neighbouring terrain vertices');
 let previous=0;
 for(let x=0;x<=220;x+=2){
  const height=plan.heightAt(x,0);
  assert.ok(height>=-1e-6&&height<=gradeLimit*Math.max(0,x-36)+.08,'grade envelope at lateral offset '+x+'m');
  if(x>0){const grade=Math.abs(height-previous)/2;assert.ok(grade<=gradeLimit+1e-3,'exact road-envelope grade '+grade+' at '+x+'m');}
  previous=height;
 }
 assert.equal(plan.maxRoadsideGrade,gradeLimit);
 assert.throws(()=>createLandscapeApronPlan({maxRoadsideGrade:0}),RangeError);
 assert.throws(()=>createLandscapeApronPlan({maxRoadsideGrade:1.1}),RangeError);
});

test('rendered roadside terrain vertices and shared sampler obey the exact road-envelope grade cap',()=>{
 const road={x:0,z:0,yaw:0,length:600,width:24},grade=.18;
 const plan=createLandscapeApronPlan({roads:[road],extent:900,segments:180,roadClearance:24,detailRoadClearance:32,maxRoadsideGrade:grade,maxRelief:90,detailExtent:0});
 const side=181,step=10,clearance=Math.max(24,32)+2*step*Math.SQRT1_2;
 for(let ix=0;ix<side;ix++){
  const x=-900+ix*step,index=(90*side+ix)*3+1,meshHeight=plan.positions[index]+.13;
  const distance=Math.max(0,Math.abs(x)-road.width/2);
  assert.ok(meshHeight<=Math.max(0,distance-clearance)*grade+1e-5,'mesh grade envelope at '+x+'m');
 }
 let previous=plan.heightAt(0,0);
 for(let x=2;x<=220;x+=2){const height=plan.heightAt(x,0),slope=Math.abs(height-previous)/2;assert.ok(slope<=grade+1e-3,'sampler grade '+slope+' at '+x+'m');previous=height;}
});

test('analytic sub-grid microrelief adds bounded detail while preserving exact apron grid vertices',()=>{
 const plan=createLandscapeApronPlan({roads:[],extent:900,segments:48,seed:17,maxRelief:20,detailExtent:0});
 const step=1800/48,ix=17,iz=19,tx=.37,tz=.42,x=-900+(ix+tx)*step,z=-900+(iz+tz)*step;
 const detailed=plan.heightAt(x,z),coarse=plan.coarseHeightAt(x,z);
 assert.ok(Math.abs(detailed-coarse)>0.015,'sub-grid residual should add visible terrain variation');
 assert.ok(Math.abs(detailed-coarse)<=1.16,'microrelief remains tightly bounded');
 for(const [gx,gz] of [[0,0],[17,19],[48,48],[31,12]]){
  const wx=-900+gx*step,wz=-900+gz*step;
  assert.ok(Math.abs(plan.heightAt(wx,wz)-plan.coarseHeightAt(wx,wz))<1e-6,'grid vertices remain continuous');
 }
});
test('sub-grid relief is deterministic, road-faded and has bounded local grade',()=>{
 const options={roads,extent:900,segments:48,seed:23,roadClearance:34,detailRoadClearance:28,maxRoadsideGrade:.18};
 const a=createLandscapeApronPlan(options),b=createLandscapeApronPlan(options);
 const x=120,z=340;
 assert.equal(a.heightAt(x,z),b.heightAt(x,z));
 assert.equal(a.heightAt(0,0),0,'road centre remains flat');
 let maxStep=0;
 for(let px=-700;px<700;px+=4)maxStep=Math.max(maxStep,Math.abs(a.heightAt(px+1,260)-a.heightAt(px,260)));
 assert.ok(maxStep<.45,'microrelief must not introduce a sharp roadside grade');
});


test('destination landforms produce distinct deterministic terrain signatures',()=>{
 const ids=Object.keys(MAPS),samples=[[-620,-310],[-240,410],[180,-560],[520,230],[840,-120]];
 const signatures=ids.map(id=>{
  const destination=getOpenWorldDestinationProfile(id);
  const plan=createLandscapeApronPlan({roads:[],extent:900,segments:48,seed:ids.indexOf(id)+31,maxRelief:100,edgeFade:620,detailExtent:0,landform:destination.landform});
  assert.equal(plan.landform,destination.landform);
  return samples.map(([x,z])=>plan.heightAt(x,z).toFixed(3)).join('|');
 });
 assert.equal(new Set(signatures).size,11,'each destination should generate a distinct terrain profile');
});


test('main passes the destination-authored landform into the shared sampler',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/landform:destinationProfile\.landform/);
 assert.match(source,/openWorldLandscapeApron\.js\?v=build-269-district-pads-1/);
});


test('road-band relaxation bounds nearby grid edges without flattening distant terrain',()=>{
 const road={x:0,z:0,yaw:0,length:600,width:24},extent=900,segments=48,step=extent*2/segments,grade=.18;
 const plan=createLandscapeApronPlan({roads:[road],extent,segments,roadClearance:24,detailRoadClearance:32,maxRoadsideGrade:grade,maxRelief:90,detailExtent:0});
 const side=segments+1,clearance=Math.max(24,32)+2*step*Math.SQRT1_2,bandStart=clearance+220,limit=grade*.48*step/Math.SQRT2+1e-4;
 assert.ok(plan.gradeRelaxationUpdateCount>0);
 for(let iz=0;iz<side;iz++)for(let ix=0;ix<side;ix++){
  const x=-extent+ix*step,z=-extent+iz*step,d=distanceToRoadEnvelope(x,z,road),index=(iz*side+ix)*3+1,y=plan.positions[index];
  if(d>=bandStart)continue;
  if(ix+1<side){const nx=x+step,nd=distanceToRoadEnvelope(nx,z,road),ny=plan.positions[index+3];if(nd<bandStart)assert.ok(Math.abs(ny-y)<=limit,'near-road horizontal edge grade');}
  if(iz+1<side){const nz=z+step,nd=distanceToRoadEnvelope(x,nz,road),ny=plan.positions[index+side*3];if(nd<bandStart)assert.ok(Math.abs(ny-y)<=limit,'near-road vertical edge grade');}
 }
 assert.ok(plan.heightAt(800,800)>.5,'distant landforms retain authored relief outside the roadside relaxation band');
});

test('district pads level a local disc, blend back to natural terrain and preserve road corridors',()=>{
 const base=createLandscapeApronPlan({roads:[],extent:1600,segments:160,seed:9,maxRelief:60});
 const pad={x:300,z:-200,radius:40,fade:60};
 const padded=createLandscapeApronPlan({roads:[],pads:[pad],extent:1600,segments:160,seed:9,maxRelief:60});
 const centre=padded.heightAt(pad.x,pad.z);
 for(const [dx,dz] of [[10,0],[-15,12],[0,-25],[20,20]])assert.ok(Math.abs(padded.heightAt(pad.x+dx,pad.z+dz)-centre)<1.5,'inside pad remains level');
 assert.ok(Math.abs(padded.heightAt(-900,700)-base.heightAt(-900,700))<1e-6,'far terrain remains unchanged');
 const road={x:0,z:0,length:900,width:9.2,yaw:0};
 const flat=createLandscapeApronPlan({roads:[road],extent:1600,segments:160,seed:4,maxRelief:60});
 const roadPad=createLandscapeApronPlan({roads:[road],pads:[{x:5,z:0,radius:40,fade:60}],extent:1600,segments:160,seed:4,maxRelief:60});
 for(let z=-200;z<=200;z+=25)assert.ok(Math.abs(roadPad.heightAt(0,z)-flat.heightAt(0,z))<1e-6,'road remains untouched');
});
test('district pad inputs are bounded and malformed pads are ignored safely',()=>{
 assert.throws(()=>createLandscapeApronPlan({pads:null}),RangeError);
 const base=createLandscapeApronPlan({roads:[],extent:900,segments:48,seed:4});
 const padded=createLandscapeApronPlan({roads:[],pads:[null,{x:NaN,z:0,radius:40,fade:60},{x:0,z:0,radius:-1,fade:60}],extent:900,segments:48,seed:4});
 assert.deepEqual(padded.positions,base.positions);
});

test('main integrates district pads, shared LOD datum, worn road paint and natural-ground verges',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/pads:openWorldLayout\.districts\.map/);
 assert.match(source,/mesh\.position\.y=-\.13/);
 assert.match(source,/batch\.setColorAt\(index,wearTint\)/);
 assert.match(source,/texturedMaterial\(0x526544,'grass',\.98,0,\{bumpScale:\.045\}\)/);
});


test('shared terrain blend curve has zero first and second derivatives at both ends',()=>{
 const h=1e-4;
 const atStart=sampleLandscapeApronBlend(0),nearStart=sampleLandscapeApronBlend(h),nearStart2=sampleLandscapeApronBlend(2*h);
 const atEnd=sampleLandscapeApronBlend(1),nearEnd=sampleLandscapeApronBlend(1-h),nearEnd2=sampleLandscapeApronBlend(1-2*h);
 assert.equal(atStart,0);assert.equal(atEnd,1);
 const startSlope=(nearStart-atStart)/h,endSlope=(atEnd-nearEnd)/h;
 const startCurvature=(nearStart2-2*nearStart+atStart)/(h*h);
 const endCurvature=(atEnd-2*nearEnd+nearEnd2)/(h*h);
 assert.ok(startSlope<1e-4&&endSlope<1e-4,'endpoint slope must approach zero');
 assert.ok(Math.abs(startCurvature)<.02&&Math.abs(endCurvature)<.02,'endpoint curvature must approach zero');
 for(let i=0;i<=100;i++){
  const t=i/100,v=sampleLandscapeApronBlend(t);
  assert.ok(v>=0&&v<=1);
  if(i>0)assert.ok(v>=sampleLandscapeApronBlend((i-1)/100),'blend remains monotonic');
 }
});
