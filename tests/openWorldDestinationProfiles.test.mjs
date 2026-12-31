import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS} from '../src/maps.js';
import {OPEN_WORLD_DESTINATION_IDS,getOpenWorldDestinationProfile,createDestinationRoadTopology} from '../src/openWorldDestinationProfiles.js';
import {createOpenWorldRegionalRoadPlan} from '../src/openWorldRegionalRoads.js';

test('all eleven destinations have explicit, immutable and distinct landform identities',()=>{
 assert.deepEqual(OPEN_WORLD_DESTINATION_IDS,Object.keys(MAPS));
 const profiles=OPEN_WORLD_DESTINATION_IDS.map(id=>getOpenWorldDestinationProfile(id));
 assert.equal(new Set(profiles.map(p=>p.topology)).size,11);
 assert.equal(new Set(profiles.map(p=>p.landform)).size,11);
 assert.ok(profiles.every(p=>p.relief>0&&p.detail>0&&p.roughness>0));
 assert.ok(profiles.every(Object.isFrozen));
});

test('non-alpine destination road grammars produce different deterministic route networks',()=>{
 const plans=OPEN_WORLD_DESTINATION_IDS.filter(id=>id!=='desk').map(id=>{
  const profile=getOpenWorldDestinationProfile(id);
  const a=createDestinationRoadTopology({topology:profile.topology,seed:77});
  const b=createDestinationRoadTopology({topology:profile.topology,seed:77});
  assert.deepEqual(a,b,id+' deterministic plan');
  assert.ok(a.pathCount>=4,id+' has a useful road network');
  assert.ok(a.totalLength>1000,id+' has meaningful route length');
  assert.ok(a.paths.every(p=>p.points.length>=2&&p.width>=8&&p.width<=14),id+' valid ribbon paths');
  assert.ok([a.bounds.minX,a.bounds.maxX,a.bounds.minZ,a.bounds.maxZ].every(Number.isFinite));
  return a;
 });
 for(let i=0;i<plans.length;i++)for(let j=i+1;j<plans.length;j++)assert.notDeepEqual(plans[i].paths,plans[j].paths);
});

test('regional road builder selects each destination-specific topology while retaining Alpine legacy network',()=>{
 const alpine=createOpenWorldRegionalRoadPlan({mapId:'desk',seed:41});
 assert.equal(alpine.topology,undefined);
 for(const id of OPEN_WORLD_DESTINATION_IDS.filter(id=>id!=='desk')){
  const plan=createOpenWorldRegionalRoadPlan({mapId:id,seed:41});
  assert.equal(plan.topology,getOpenWorldDestinationProfile(id).topology);
  assert.ok(plan.pathCount>=4);
  assert.ok(plan.paths.every(path=>path.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z))));
 }
});

test('terrain runtime increases near-field LOD and samples destination landforms more densely',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/segments:1024/);
 assert.match(main,/segments:\[256,128,64,32\]/);
 assert.match(main,/destinationProfile\.relief/);
 assert.match(main,/getOpenWorldDestinationProfile\(map\.id\)/);
});
