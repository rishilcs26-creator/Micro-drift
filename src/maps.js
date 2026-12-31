import {createOpenWorldRegionalRoadPlan} from './openWorldRegionalRoads.js?v=regional-road-graph-1';
import { createDestinationLoopGatePlan } from './destinationLoopGates.js?v=destination-loop-gates-1';
import {createOpenWorldOuterSettlementPlan} from './openWorldOuterSettlements.js?v=outer-ring-settlements-1';
import {createOpenWorldOuterSettlementRoadPlan} from './openWorldOuterSettlementRoads.js?v=outer-settlement-discovery-sites-1';
import {createOpenWorldRemoteTrailPlan} from './openWorldRemoteTrailNetwork.js?v=build-582-remote-trails-1';
import {createOpenWorldSettlementFabric} from './openWorldSettlementFabric.js?v=build-582-settlement-fabric-1';
import {createOpenWorldLandmarkNetwork} from './openWorldLandmarkNetwork.js?v=build-589-remote-landmarks-1';
import {createScenicStopPlan} from './openWorldScenicStops.js?v=build-595-lookout-route-integration-1';
import {createOpenWorldOuterSettlementDiscoveryStops} from './openWorldOuterSettlementDiscoveryStops.js?v=build-595-lookout-route-integration-1';
import {createOpenWorldRemoteTrailDiscoveryStops} from './openWorldRemoteTrailDiscoveryStops.js?v=build-595-lookout-route-integration-1';
import {createOpenWorldRemoteLookoutAccessRoutes} from './openWorldRemoteLookoutAccessRoutes.js?v=build-595-lookout-route-integration-1';
// Eleven full-scale driving destinations. Route coordinates are authored in metres.
export const MAP_WORLD_SCALE=8; // 1 world unit = 1 metre; layouts are expanded to kilometre-class routes.
const route=p=>Object.freeze(p.map(point=>Object.freeze(point.map(value=>value*MAP_WORLD_SCALE))));
export const MAPS=Object.freeze({
 desk:{id:'desk',name:'Alpine Valley',tag:'ALPINE · OPEN ROADS',description:'A broad mountain valley with winding roads, open terrain and distant alpine horizons.',surface:0x756b60,fog:0x756b60,paper:0xcbb99a,road:0x38332d,rail:0x25211c,accent:0xd8c29b,laneWidth:7,railOffset:4.2,offroad:'grass',route:route([[0,44],[-24,38],[-42,20],[-38,-12],[-20,-38],[12,-44],[40,-28],[46,4],[30,34],[6,42],[0,20],[-18,12],[-22,-12],[2,-26],[24,-12],[18,10]])},
 pencil:{id:'pencil',name:'Coastal Expressway',tag:'COASTAL · HIGH SPEED',description:'A long coastal drive with sweeping bends, fast straights and wide sea-facing approaches.',surface:0x687777,fog:0x687777,paper:0xc5c6b8,road:0x303c40,rail:0x1d292c,accent:0xd9a45e,laneWidth:7,railOffset:4.2,offroad:'sand',route:route([[0,52],[-46,52],[-54,42],[-54,30],[-8,30],[0,20],[0,-24],[-8,-34],[-48,-34],[-54,-44],[-44,-52],[44,-52],[54,-42],[54,-30],[18,-30],[10,-18],[10,22],[20,34],[48,34],[54,44],[42,52]])},
 domino:{id:'domino',name:'Canyon Switchbacks',tag:'CANYON · TECHNICAL',description:'A rugged canyon route with linked switchbacks, rock cuttings and broad valley returns.',surface:0x77665c,fog:0x77665c,paper:0xcdbba7,road:0x34302e,rail:0x29201d,accent:0xc65a3e,laneWidth:7,railOffset:4.2,offroad:'gravel',route:route([[0,50],[-18,50],[-18,34],[-48,34],[-54,24],[-54,8],[-34,0],[-10,0],[-10,-16],[-38,-16],[-48,-26],[-42,-44],[-26,-50],[18,-50],[34,-38],[34,-20],[12,-10],[12,8],[42,8],[54,18],[54,38],[42,50]])},
 watch:{id:'watch',name:'Midnight Forest',tag:'FOREST · NIGHT DRIVE',description:'A quiet forest road through deep green terrain, shadowed bends and warm distant lights.',surface:0x182c25,fog:0x182c25,paper:0x263b31,road:0x28332d,rail:0x9b7840,accent:0xd9b66e,laneWidth:7,railOffset:4.2,offroad:'dirt',route:route([[0,54],[-30,48],[-48,30],[-42,12],[-22,4],[-22,-18],[-44,-28],[-38,-46],[-18,-54],[18,-48],[46,-30],[50,-8],[32,8],[14,0],[10,-18],[26,-28],[32,-40],[8,-44],[-2,-30],[4,-12],[22,4],[26,28],[14,48]])},
 painter:{id:'painter',name:'Lakeside Highlands',tag:'HIGHLANDS · LAKESIDE',description:'A highland route with open waterside stretches, rolling slopes and changing elevations.',surface:0x9ba8aa,fog:0x9ba8aa,paper:0xd8d1bd,road:0x4b4942,rail:0x35312d,accent:0xe3a34f,laneWidth:7,railOffset:4.2,offroad:'grass',route:route([[0,48],[-18,54],[-42,42],[-50,20],[-34,6],[-48,-10],[-42,-34],[-20,-48],[4,-42],[18,-24],[38,-34],[52,-18],[40,2],[22,12],[38,28],[24,48],[8,38],[0,20],[-16,18],[-24,32]])},
 vinyl:{id:'vinyl',name:'Sunset Coast',tag:'COAST · GOLDEN HOUR',description:'A warm coastal route with long sunset views, flowing corners and a broad open horizon.',surface:0x4d3830,fog:0x4d3830,paper:0x88664b,road:0x242426,rail:0x6b5948,accent:0xd18b4b,laneWidth:7,railOffset:4.2,offroad:'sand',route:route([[0,54],[-34,48],[-50,24],[-46,-4],[-30,-28],[-8,-40],[18,-40],[42,-26],[52,-4],[42,18],[24,30],[8,20],[12,0],[30,-4],[34,8],[20,18],[0,14],[-16,0],[-18,-18],[-4,-28],[16,-24],[28,-10],[20,6],[2,4],[-4,-8],[8,-16]])},
 carpenter:{id:'carpenter',name:'Redwood Pass',tag:'REDWOOD · MOUNTAIN PASS',description:'A forest pass framed by tall trees, rocky verges and flowing mountain roads.',surface:0x967047,fog:0x967047,paper:0xb88a53,road:0x60452e,rail:0x353b3e,accent:0xe3b54e,laneWidth:7,railOffset:4.2,offroad:'dirt',route:route([[0,52],[-42,52],[-54,36],[-46,18],[-28,18],[-28,-8],[-48,-8],[-54,-24],[-40,-48],[-12,-52],[8,-38],[8,-18],[30,-18],[30,-42],[44,-48],[54,-30],[48,-4],[30,8],[48,24],[42,44],[22,52],[8,36]])},
 scholar:{id:'scholar',name:'Old Town District',tag:'URBAN · HERITAGE',description:'A characterful town route through broad streets, old stone architecture and compact plazas.',surface:0x70452b,fog:0x70452b,paper:0xe7dfc9,road:0x503522,rail:0x9a7445,accent:0xc8a66d,laneWidth:7,railOffset:4.2,offroad:'rock',route:route([[0,56],[-22,56],[-22,38],[-48,38],[-56,24],[-46,8],[-24,8],[-12,-8],[-30,-22],[-48,-22],[-54,-38],[-38,-54],[-10,-54],[8,-38],[28,-48],[50,-34],[54,-12],[36,2],[18,-8],[8,8],[26,22],[46,22],[50,40],[32,56],[12,44]]),specialZones:[{x:-40,z:52,radius:12,surface:'concrete'},{x:20,z:-20,radius:10,surface:'gravel'}]},
 mechanic:{id:'mechanic',name:'Industrial Port',tag:'INDUSTRIAL · PERFORMANCE',description:'A technical route through industrial blocks, service roads and wide freight-yard approaches.',surface:0x4b514e,fog:0x4b514e,paper:0x77766d,road:0x292d2b,rail:0x8d7450,accent:0x4c91a7,laneWidth:7,railOffset:4.2,offroad:'asphalt',route:route([[0,54],[-42,54],[-54,38],[-38,24],[-18,30],[-10,12],[-30,-2],[-50,-2],[-54,-22],[-36,-48],[-8,-52],[8,-34],[28,-42],[50,-26],[46,-6],[26,2],[18,20],[38,30],[32,50],[12,54]]),specialZones:[{x:-42,z:50,radius:11,surface:'gravel'},{x:24,z:-20,radius:10,surface:'asphalt'},{x:34,z:50,radius:9,surface:'concrete'}]},
 breakfast:{id:'breakfast',name:'Golden Plains',tag:'COUNTRYSIDE · SUNRISE',description:'A bright countryside drive across open plains, gentle rolling terrain and long sunrise roads.',surface:0xb5a17e,fog:0xb5a17e,paper:0xd9d2c1,road:0x46515a,rail:0x9b9b91,accent:0xe5b54b,laneWidth:7,railOffset:4.2,offroad:'grass',route:route([[0,54],[-28,48],[-50,30],[-44,8],[-24,0],[-40,-18],[-30,-42],[-8,-50],[14,-38],[30,-50],[50,-30],[44,-8],[24,2],[42,20],[30,44],[8,50],[-4,32],[-20,38]]),specialZones:[{x:-42,z:50,radius:11,surface:'grass'},{x:24,z:-20,radius:9,surface:'mud'},{x:36,z:50,radius:8,surface:'mud'}]},
 attic:{id:'attic',name:'Mountain Frontier',tag:'MOUNTAIN · EXPLORATION',description:'A frontier mountain landscape with rugged terrain, elevated roads and wide natural viewpoints.',surface:0x8b6746,fog:0x8b6746,paper:0xb38a5f,road:0x755536,rail:0x4b3326,accent:0xe2ae3b,laneWidth:7,railOffset:4.2,offroad:'gravel',route:route([[0,56],[-40,48],[-56,28],[-42,12],[-22,18],[-10,0],[-30,-16],[-50,-32],[-34,-52],[-8,-44],[8,-24],[28,-42],[50,-34],[56,-10],[36,4],[18,-8],[8,12],[30,28],[44,46],[20,56],[4,38]]),specialZones:[{x:-42,z:52,radius:12,surface:'rock'},{x:24,z:-22,radius:10,surface:'gravel'},{x:36,z:52,radius:10,surface:'dirt'}]}
});

export const IMPORTED_MAPS=Object.freeze({
 bigsur:{id:'bigsur',geometryAsset:'./assets/imported-worlds/bigsur.glb',name:'Big Sur Coastline',tag:'CALIFORNIA · PACIFIC COAST',description:'The Big Sur coastal terrain model, with steep Pacific-facing relief, coastal roads and rugged natural ground.',surface:0x64777a,fog:0x64777a,paper:0xc8b8a0,road:0x343b3d,rail:0x252b2d,accent:0xd8a66d,laneWidth:7,railOffset:4.2,offroad:'rock',terrainHeightfield:'bigsur',openWorldTemplate:'pencil',route:route([[0,54],[-32,48],[-50,24],[-44,-4],[-24,-34],[4,-48],[34,-38],[50,-12],[40,18],[14,46],[-12,38]])},
 waikiki01:{id:'waikiki01',geometryAsset:'./assets/imported-worlds/waikiki01.glb',name:'Waikiki Terrain 01',tag:'HAWAII · ISLAND WORLD',description:'Imported Waikiki terrain model 01, retaining its own elevation profile and independent destination identity.',surface:0x7d9b9b,fog:0x7d9b9b,paper:0xd8c6a4,road:0x414b4d,rail:0x2b3435,accent:0xe0b56e,laneWidth:7,railOffset:4.2,offroad:'sand',terrainHeightfield:'waikiki01',openWorldTemplate:'vinyl',route:route([[0,54],[-30,42],[-50,12],[-40,-24],[-12,-46],[24,-46],[50,-20],[44,16],[16,42],[-16,26]])},
 waikiki02:{id:'waikiki02',geometryAsset:'./assets/imported-worlds/waikiki02.glb',name:'Waikiki Terrain 02',tag:'HAWAII · ISLAND WORLD',description:'Imported Waikiki terrain model 02, kept separate from the other Waikiki terrain variants.',surface:0x718e8e,fog:0x718e8e,paper:0xd7c4a2,road:0x343d3f,rail:0x283234,accent:0xe4ad63,laneWidth:7,railOffset:4.2,offroad:'grass',terrainHeightfield:'waikiki02',openWorldTemplate:'scholar',route:route([[0,56],[-24,56],[-44,36],[-44,8],[-20,-12],[-48,-34],[-24,-54],[12,-54],[40,-34],[52,-4],[28,18],[48,42],[18,52]])},
 waikiki03:{id:'waikiki03',geometryAsset:'./assets/imported-worlds/waikiki03.glb',name:'Waikiki Terrain 03',tag:'HAWAII · ISLAND WORLD',description:'Imported Waikiki terrain model 03, with its own distinct high-relief island surface.',surface:0x62837c,fog:0x62837c,paper:0xcdbb9c,road:0x38413f,rail:0x29332f,accent:0xdca76c,laneWidth:7,railOffset:4.2,offroad:'dirt',terrainHeightfield:'waikiki03',openWorldTemplate:'painter',route:route([[0,52],[-34,46],[-52,18],[-34,-8],[-50,-36],[-18,-52],[14,-34],[44,-46],[54,-12],[30,12],[48,38],[14,50]])},
 waikiki04:{id:'waikiki04',geometryAsset:'./assets/imported-worlds/waikiki04.glb',name:'Waikiki Terrain 04',tag:'HAWAII · ISLAND WORLD',description:'Imported Waikiki terrain model 04, including a separate island elevation profile and surface footprint.',surface:0x7b9991,fog:0x7b9991,paper:0xd4c3a5,road:0x3b4443,rail:0x2a3433,accent:0xe5b46d,laneWidth:7,railOffset:4.2,offroad:'rock',terrainHeightfield:'waikiki04',openWorldTemplate:'mechanic',route:route([[0,54],[-40,54],[-52,30],[-30,12],[-48,-12],[-28,-48],[4,-48],[20,-20],[48,-40],[54,-8],[30,14],[48,42],[12,52]])},
 waikiki05:{id:'waikiki05',geometryAsset:'./assets/imported-worlds/waikiki05.glb',name:'Waikiki Terrain 05',tag:'HAWAII · ISLAND WORLD',description:'Imported Waikiki terrain model 05, preserved as an independent low-relief island destination.',surface:0x8a9c83,fog:0x8a9c83,paper:0xd9caa8,road:0x414a45,rail:0x303a34,accent:0xe7bb72,laneWidth:7,railOffset:4.2,offroad:'grass',terrainHeightfield:'waikiki05',openWorldTemplate:'breakfast',route:route([[0,54],[-32,44],[-50,18],[-34,-8],[-52,-34],[-18,-50],[12,-36],[38,-50],[54,-18],[34,8],[52,34],[20,50],[-8,34]])},
 waikiki06:{id:'waikiki06',geometryAsset:'./assets/imported-worlds/waikiki06.glb',name:'Waikiki Terrain 06',tag:'HAWAII · ISLAND WORLD',description:'Imported Waikiki terrain model 06, preserved separately with its own terrain elevation data.',surface:0x829b91,fog:0x829b91,paper:0xd6c6a7,road:0x404a47,rail:0x2c3733,accent:0xe0b16d,laneWidth:7,railOffset:4.2,offroad:'grass',terrainHeightfield:'waikiki06',openWorldTemplate:'carpenter',route:route([[0,52],[-42,52],[-52,30],[-30,10],[-52,-12],[-34,-48],[-4,-48],[14,-22],[42,-48],[54,-18],[30,8],[52,34],[24,52]])},
 agumbe:{id:'agumbe',geometryAsset:'./assets/imported-worlds/agumbe.glb',name:'Agumbe Rainforest',tag:'WESTERN GHATS · RAINFOREST',description:'Imported Agumbe terrain with steep forest relief, streams, hillside roads and dense green cover.',surface:0x526b52,fog:0x526b52,paper:0xb8ad91,road:0x343d37,rail:0x26312a,accent:0x9bb878,laneWidth:7,railOffset:4.2,offroad:'dirt',terrainHeightfield:'agumbe',openWorldTemplate:'carpenter',route:route([[0,52],[-42,52],[-52,30],[-30,10],[-52,-12],[-34,-48],[-4,-48],[14,-22],[42,-48],[54,-18],[30,8],[52,34],[24,52],[0,30]])},
 waikiki07:{id:'waikiki07',geometryAsset:'./assets/imported-worlds/waikiki07.glb',name:'Waikiki Terrain 07',tag:'HAWAII · ISLAND WORLD',description:'The seventh separately supplied Waikiki model, with its own rugged relief and terrain layers.',surface:0x788b91,fog:0x788b91,paper:0xc9c7b7,road:0x3c4549,rail:0x293438,accent:0xd5c18c,laneWidth:7,railOffset:4.2,offroad:'gravel',terrainHeightfield:'waikiki07',openWorldTemplate:'attic',route:route([[0,56],[-40,48],[-56,28],[-42,12],[-22,18],[-10,0],[-30,-16],[-50,-32],[-34,-52],[-8,-44],[8,-24],[28,-42],[50,-34],[56,-10],[36,4],[18,-8],[8,12],[30,28],[44,46],[20,56],[4,38]])}

});

// Free-drive road networks are authored per destination. Each plan is a connected
// spine with optional cross streets; unlike Racing, these streets have no rails,
// checkpoints or collision walls. Coordinates are metres in the full-scale world.
const OPEN_WORLD_PLANS={
 desk:{paths:[[[0,54],[-28,42],[-46,16],[-34,-18],[-4,-48],[34,-42],[50,-12],[30,22],[0,34],[-18,10]],[[0,34],[8,4],[0,-18],[-4,-48]], [[-34,-18],[-8,-8],[30,22]], [[-28,42],[8,4],[50,-12]]],start:0,stunt:5},
 pencil:{paths:[[[ -54,42],[-18,42],[18,42],[54,42],[54,12],[54,-20],[54,-48]],[[ -18,42],[-18,8],[-18,-24],[-18,-50]],[[18,42],[18,8],[18,-20],[18,-50]], [[-54,12],[-30,0],[0,0],[30,0],[54,12]], [[-18,-24],[0,-38],[18,-20]]],start:0,stunt:7},
 domino:{paths:[[[0,54],[-16,36],[-46,36],[-46,8],[-18,8],[-18,-18],[-48,-18],[-48,-46]], [[-18,8],[12,8],[12,36],[42,36],[50,16],[24,0],[24,-28],[48,-48]], [[-18,-18],[12,-18],[12,-46]], [[12,8],[42,-8],[50,-30]]],start:0,stunt:5},
 watch:{paths:[[[0,54],[-24,48],[-44,28],[-44,-8],[-20,-28],[12,-28],[40,-8],[40,26],[16,46],[-8,34],[-8,4],[16,-4],[28,12]], [[-44,-8],[-20,4],[4,18],[16,46]], [[-20,-28],[-20,-50],[12,-50],[40,-30]], [[4,18],[40,26]]],start:0,stunt:7},
 painter:{paths:[[[0,54],[-34,46],[-52,18],[-34,-8],[-50,-36],[-18,-52],[14,-34],[44,-46],[54,-12],[30,12],[48,38],[14,50],[-12,30],[-34,46]], [[-34,-8],[-4,-4],[30,12]], [[-18,-52],[-4,-4],[14,50]], [[-52,18],[-24,28],[14,30],[48,38]]],start:0,stunt:4},
 vinyl:{paths:[[[0,54],[-30,42],[-50,12],[-40,-24],[-12,-46],[24,-46],[50,-20],[44,16],[16,42],[-16,26],[-24,0],[0,-18],[26,-4],[16,20]], [[-50,12],[-18,4],[16,42]], [[-12,-46],[0,-18],[44,16]], [[-24,0],[0,18],[26,-4]]],start:0,stunt:6},
 carpenter:{paths:[[[0,54],[-42,54],[-52,30],[-30,10],[-52,-12],[-34,-48],[-4,-48],[14,-22],[42,-48],[54,-18],[30,8],[52,34],[24,52],[0,30]], [[-30,10],[0,0],[30,8]], [[-4,-48],[0,0],[24,52]], [[-52,30],[-18,32],[14,-22],[54,-18]]],start:0,stunt:5},
 scholar:{paths:[[[0,56],[-24,56],[-44,36],[-44,8],[-20,-12],[-48,-34],[-24,-54],[12,-54],[40,-34],[52,-4],[28,18],[48,42],[18,52],[-8,30],[-20,-12]], [[-44,8],[-8,4],[28,18]], [[-24,-54],[-8,4],[18,52]], [[-48,-34],[-12,-30],[40,-34]]],start:0,stunt:7},
 mechanic:{paths:[[[0,54],[-40,54],[-52,30],[-30,12],[-48,-12],[-28,-48],[4,-48],[20,-20],[48,-40],[54,-8],[30,14],[48,42],[12,52],[-10,28]], [[-30,12],[2,4],[30,14]], [[-28,-48],[2,4],[12,52]], [[-52,30],[-18,34],[20,-20],[54,-8]]],start:0,stunt:6},
 breakfast:{paths:[[[0,54],[-32,44],[-50,18],[-34,-8],[-52,-34],[-18,-50],[12,-36],[38,-50],[54,-18],[34,8],[52,34],[20,50],[-8,34],[-34,-8]], [[-50,18],[-18,12],[34,8]], [[-18,-50],[-18,12],[20,50]], [[12,-36],[34,-18],[54,-18]]],start:0,stunt:5},
 attic:{paths:[[[0,56],[-40,44],[-54,12],[-34,-14],[-50,-42],[-16,-54],[14,-34],[44,-50],[56,-14],[32,10],[50,42],[18,54],[-8,30],[-34,-14]], [[-54,12],[-20,4],[32,10]], [[-16,-54],[-20,4],[18,54]], [[14,-34],[32,-14],[56,-14]]],start:0,stunt:6}
};
const DISTRICT_TYPES=[
 {id:'service-depot',name:'SERVICE DEPOT',kind:'garage'},
 {id:'clocktower-plaza',name:'CLOCKTOWER PLAZA',kind:'tower'},
 {id:'garden-pocket',name:'GARDEN POCKET',kind:'garden'},
 {id:'stunt-yard',name:'STUNT YARD',kind:'stunt'}
];
const pointSegmentDistance=(x,z,a,b)=>{
 const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;
 const t=l2?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2)):0;
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
};
export function buildOpenWorldGeometry(map){
 const generationMapId=map.openWorldTemplate||map.id,mapSeed=Object.keys(MAPS).indexOf(generationMapId),plan=OPEN_WORLD_PLANS[generationMapId]||OPEN_WORLD_PLANS.desk,roads=[],scale=MAP_WORLD_SCALE,streetWidth=9.2;
 const regional=createOpenWorldRegionalRoadPlan({mapId:generationMapId,seed:mapSeed+41,existingPaths:plan.paths});
 const remoteTrails=createOpenWorldRemoteTrailPlan({outerNodes:regional.outerNodes,seed:mapSeed+581});
 const landmarkNetwork=createOpenWorldLandmarkNetwork({remoteTrailNetwork:remoteTrails,worldScale:scale,seed:mapSeed+589});
 const pathSpecs=[
  ...plan.paths.map(points=>({points,width:streetWidth,kind:'destination-street',closed:false})),
  ...regional.paths.map(path=>({points:path.points.map(p=>[p.x,p.z]),width:path.width,kind:path.kind,closed:path.closed})),
  ...remoteTrails.paths,
  ...landmarkNetwork.paths
 ];
 const importedLoopIds=Object.keys(IMPORTED_MAPS);
 const destinationLoopGates=importedLoopIds.includes(map.id)
  ?createDestinationLoopGatePlan({mapId:map.id,mapIds:importedLoopIds,outerNodes:regional.outerNodes,worldScale:scale,gateRadiusRaw:620,connectorWidth:13.2})
  :null;
 if(destinationLoopGates)pathSpecs.push(...destinationLoopGates.paths);
 for(const path of pathSpecs)for(let i=0;i<(path.closed?path.points.length:path.points.length-1);i++){
  const rawA=path.points[i],rawB=path.points[(i+1)%path.points.length],a=[rawA[0]*scale,rawA[1]*scale],b=[rawB[0]*scale,rawB[1]*scale],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<1)continue;
  roads.push({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,length,width:path.width,yaw:Math.atan2(dx,dz),kind:path.kind});
 }
 const first=plan.paths[0],spawnA=[first[0][0]*scale,first[0][1]*scale],spawnB=[first[1][0]*scale,first[1][1]*scale],spawnYaw=Math.atan2(spawnB[0]-spawnA[0],spawnB[1]-spawnA[1]);
 const rawStuntPath=plan.paths.flatMap(path=>path.slice(0,-1).map((a,i)=>({a,b:path[i+1]})))[plan.stunt],stuntPath=rawStuntPath?{a:[rawStuntPath.a[0]*scale,rawStuntPath.a[1]*scale],b:[rawStuntPath.b[0]*scale,rawStuntPath.b[1]*scale]}:{a:spawnA,b:spawnB};
 const stuntYaw=Math.atan2(stuntPath.b[0]-stuntPath.a[0],stuntPath.b[1]-stuntPath.a[1]);
 const stunt={x:(stuntPath.a[0]+stuntPath.b[0])/2,z:(stuntPath.a[1]+stuntPath.b[1])/2,yaw:stuntYaw};
 // Road hierarchy now spans a connected full-region 8.6 km road network. Search the
 // enlarged playable valley for four separated road-clear destination pockets.
 // Precompute road centreline endpoints and bounds once. The former candidate
 // loop allocated a fresh mapped array and recomputed every segment endpoint
 // for each of 2,025 grid sites. Keep the exact nearest-centreline metric while
 // pruning impossible checks using the segment AABB lower bound.
 const roadClearanceSegments=roads.map(road=>{
  const dx=Math.sin(road.yaw)*road.length*.5,dz=Math.cos(road.yaw)*road.length*.5;
  const ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz;
  return {a:[ax,az],b:[bx,bz],minX:Math.min(ax,bx),maxX:Math.max(ax,bx),minZ:Math.min(az,bz),maxZ:Math.max(az,bz)};
 });
 let poiDistanceChecks=0,poiBoundsRejects=0;
 const candidates=[];
 for(let x=-1320;x<=1320;x+=60)for(let z=-1320;z<=1320;z+=60){
  let clearance=Infinity;
  for(const segment of roadClearanceSegments){
   const dx=Math.max(segment.minX-x,0,x-segment.maxX),dz=Math.max(segment.minZ-z,0,z-segment.maxZ);
   if(dx*dx+dz*dz>=clearance*clearance){poiBoundsRejects++;continue;}
   poiDistanceChecks++;
   const distance=pointSegmentDistance(x,z,segment.a,segment.b);
   if(distance<clearance)clearance=distance;
  }
  candidates.push({x,z,clearance});
 }
 candidates.sort((a,b)=>b.clearance-a.clearance);
 const chosen=[];
 for(const candidate of candidates){
  if(candidate.clearance<28)continue;
  if(chosen.every(p=>Math.hypot(p.x-candidate.x,p.z-candidate.z)>260))chosen.push(candidate);
  if(chosen.length===4)break;
 }
 if(chosen.length!==4)throw new Error(map.name+' does not have four road-clear POI pockets');
 const innerDistricts=DISTRICT_TYPES.map((item,i)=>({...item,x:chosen[i].x,z:chosen[i].z}));
 const outerSettlements=createOpenWorldOuterSettlementPlan({outerNodes:regional.outerNodes,roads,outerRadius:regional.outerRadius,worldScale:scale,seed:mapSeed+401,districtTypes:DISTRICT_TYPES});
 const districts=[...innerDistricts,...outerSettlements,...landmarkNetwork.districts];
  const outerSettlementRoads=createOpenWorldOuterSettlementRoadPlan({settlements:outerSettlements,outerNodes:regional.outerNodes,worldScale:scale});
  const settlementFabric=createOpenWorldSettlementFabric({settlements:outerSettlements,outerNodes:regional.outerNodes,worldScale:scale,seed:mapSeed+582});
  roads.push(...settlementFabric.roads);
  roads.push(...outerSettlementRoads.roads);
  const start={x:(spawnA[0]+spawnB[0])/2,z:(spawnA[1]+spawnB[1])/2,yaw:spawnYaw};
  const ribbons=[
   ...pathSpecs.map(path=>({points:path.points.map(point=>[point[0]*scale,point[1]*scale]),width:path.width,kind:path.kind,closed:path.closed})),
   ...outerSettlementRoads.paths,
   ...settlementFabric.paths
  ];
  const allDistricts=[...districts,...settlementFabric.districts];
  let scenicStops=Object.freeze({stops:Object.freeze([]),count:0}),scenicStopError=null,lookoutAccessRoutes=Object.freeze({routes:Object.freeze([]),count:0,width:5.8});
  try{
   const mapSeed=Object.keys(MAPS).indexOf(generationMapId);
   const innerStops=createScenicStopPlan({roads:roads.filter(road=>!road.settlementId&&!road.kind?.startsWith('remote-')),districts:allDistricts,seed:mapSeed+901,count:3});
   const outerStops=createOpenWorldOuterSettlementDiscoveryStops({settlements:outerSettlements,roads,reservedStops:innerStops.stops,seed:mapSeed+2201});
   const remoteStops=createOpenWorldRemoteTrailDiscoveryStops({trails:ribbons.filter(path=>path.kind==='remote-scenic-trail'),districts:allDistricts,reservedStops:[...innerStops.stops,...outerStops.stops],seed:mapSeed+3201});
   scenicStops=Object.freeze({stops:Object.freeze([...innerStops.stops,...outerStops.stops,...remoteStops.stops]),count:innerStops.count+outerStops.count+remoteStops.count});
   lookoutAccessRoutes=createOpenWorldRemoteLookoutAccessRoutes({stops:remoteStops.stops});
   for(const path of lookoutAccessRoutes.routes){
    const [a,b]=path.points,dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    roads.push({x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,length,width:path.width,yaw:Math.atan2(dx,dz),kind:path.kind,remoteTrailIndex:path.remoteTrailIndex,remoteTrailName:path.remoteTrailName});
   }
   ribbons.push(...lookoutAccessRoutes.routes);
  }catch(error){scenicStopError=String(error?.message??error);}
  return {roads,rails:[],ribbons,colliders:{segments:[],circles:[]},start,stunt,districts:allDistricts,landmarkNetwork,destinationLoopGates,innerDistricts,outerSettlements,outerSettlementRoads,settlementFabric,scenicStops,scenicStopError,lookoutAccessRoutes,poiPlacementStats:Object.freeze({candidateCount:candidates.length,roadSegmentCount:roadClearanceSegments.length,distanceChecks:poiDistanceChecks,boundsRejects:poiBoundsRejects,naiveDistanceChecks:candidates.length*roadClearanceSegments.length}),regionalRoads:{pathCount:regional.pathCount,totalLength:regional.totalLength*scale,outerRadius:regional.outerRadius*scale,outerRadiusRaw:regional.outerRadius,outerNodes:regional.outerNodes},remoteTrailNetwork:{pathCount:remoteTrails.paths.length,trailCount:remoteTrails.trailCount,loopCount:remoteTrails.loopCount,lookoutAccessPathCount:lookoutAccessRoutes.count,totalLength:remoteTrails.totalLength*scale,outerRadius:remoteTrails.outerRadius*scale,bounds:Object.fromEntries(Object.entries(remoteTrails.bounds).map(([key,value])=>[key,value*scale]))}};
}

export function buildTrackGeometry(map){
 const roads=[],rails=[],segments=[],count=map.route.length;
 // Offset rail centre-lines meet at a mitered join. The visual rail meshes keep
 // their segment layout, while collision walls use the continuous joined path;
 // this removes exposed rail endpoints that used to snag the chassis at bends.
 const joined=(index,side)=>{
  const p=map.route[index],prev=map.route[(index-1+count)%count],next=map.route[(index+1)%count];
  const pdx=p[0]-prev[0],pdz=p[1]-prev[1],ndx=next[0]-p[0],ndz=next[1]-p[1];
  const pl=Math.hypot(pdx,pdz),nl=Math.hypot(ndx,ndz);
  if(pl<.001||nl<.001)return [p[0],p[1]];
  const pn=[pdz/pl,-pdx/pl],nn=[ndz/nl,-ndx/nl];
  let mx=pn[0]+nn[0],mz=pn[1]+nn[1],ml=Math.hypot(mx,mz);
  if(ml<.001){mx=nn[0];mz=nn[1];ml=1;}
  mx/=ml;mz/=ml;
  const denom=mx*nn[0]+mz*nn[1],distance=Math.min(map.railOffset*2.2,map.railOffset/Math.max(.35,Math.abs(denom)))*side;
  return [p[0]+mx*distance,p[1]+mz*distance];
 };
 const joinedRails=[-1,1].map(side=>map.route.map((_,i)=>joined(i,side)));
 for(let i=0;i<count;i++){
  const a=map.route[i],b=map.route[(i+1)%count],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<.001)continue;
  const nx=dz/length,nz=-dx/length,yaw=Math.atan2(dx,dz),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  roads.push({x:mx,z:mz,length,width:map.laneWidth,yaw});
  for(let sideIndex=0;sideIndex<2;sideIndex++){
   const from=joinedRails[sideIndex][i],to=joinedRails[sideIndex][(i+1)%count];
   const railDx=to[0]-from[0],railDz=to[1]-from[1],railLength=Math.hypot(railDx,railDz);
   rails.push({x:(from[0]+to[0])/2,z:(from[1]+to[1])/2,length:railLength,width:.18,yaw:Math.atan2(railDx,railDz)});
   segments.push({x1:from[0],z1:from[1],x2:to[0],z2:to[1],radius:.1});
  }
 }
 return {roads,rails,colliders:{segments,circles:[]}};
}
export function isOnTrack(x,z,map){
 const half=map.laneWidth/2;
 for(let i=0;i<map.route.length;i++){const a=map.route[i],b=map.route[(i+1)%map.route.length],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;if(!l2)continue;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2));if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<=half)return true;}
 return false;
}
