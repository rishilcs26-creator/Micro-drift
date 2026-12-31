import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS} from '../src/maps.js';
import {readFile} from 'node:fs/promises';
import {getOpenWorldBiomeProfile,OPEN_WORLD_BIOME_IDS} from '../src/openWorldBiomeProfiles.js';

test('every open-world destination has an explicit ecology density profile',()=>{
 assert.deepEqual(OPEN_WORLD_BIOME_IDS,Object.keys(MAPS));
 for(const id of OPEN_WORLD_BIOME_IDS){
  const p=getOpenWorldBiomeProfile(id);
  assert.ok(p.relief>=10&&p.relief<=140,id+' regional relief');
  assert.ok(p.trees>=0&&p.trees<=10000,id+' tree budget');
  assert.ok(p.grass>=0&&p.grass<=8000,id+' grass budget');
  assert.ok(p.shrubs>=0&&p.shrubs<=1200,id+' shrub budget');
  assert.ok(p.flowers>=0&&p.flowers<=1200,id+' flower budget');
  assert.ok(p.rocks>=0&&p.rocks<=2000,id+' geology budget');
 }
});

test('forest, open-coast, urban and rocky destinations have distinct ecology',()=>{
 const forest=getOpenWorldBiomeProfile('carpenter');
 const coast=getOpenWorldBiomeProfile('pencil');
 const urban=getOpenWorldBiomeProfile('mechanic');
 const canyon=getOpenWorldBiomeProfile('domino');
 const plains=getOpenWorldBiomeProfile('breakfast');
 assert.ok(forest.trees>coast.trees*3);
 assert.ok(forest.trees>urban.trees*5);
 assert.ok(canyon.rocks>forest.rocks*2);
 assert.ok(getOpenWorldBiomeProfile('attic').relief>getOpenWorldBiomeProfile('pencil').relief*3);
 assert.ok(plains.grass>urban.grass*3);
 assert.notDeepEqual(forest,coast);
 assert.notDeepEqual(coast,urban);
});

test('unknown destination ids fall back safely without mutating shared profiles',()=>{
 const a=getOpenWorldBiomeProfile('unknown');
 const b=getOpenWorldBiomeProfile('desk');
 assert.deepEqual(a,b);
 assert.ok(Object.isFrozen(a));
});

test('world builder uses the selected destination profile for every ecology batch',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/const biome=getOpenWorldBiomeProfile\(map\.id\)/);
 const mapIndex=main.indexOf("const map=MAPS[activeMapId]");
  const biomeIndex=main.indexOf("const biome=getOpenWorldBiomeProfile(map.id)");
  const firstOpenWorldBlock=main.indexOf("if(openWorldLayout){",mapIndex);
  assert.ok(biomeIndex>mapIndex&&biomeIndex<firstOpenWorldBlock,'biome profile must be initialized in buildWorld scope before any open-world block');
  assert.equal((main.match(/const biome=getOpenWorldBiomeProfile\(map\.id\)/g)||[]).length,1,'exactly one function-scope biome profile declaration is allowed');
  assert.ok(biomeIndex<main.indexOf('maxRelief:destinationProfile.relief'),'biome profile must be initialized before destination terrain relief is built');
 assert.match(main,/treeCount:biome\.trees,extent:4300/);
 assert.match(main,/maxCount:biome\.grass,extent:4300/);
 assert.match(main,/maxCount:biome\.shrubs,minSpacing:9\.5/);
 assert.match(main,/maxCount:biome\.flowers/);
 assert.match(main,/maxCount:biome\.rocks,extent:4300/);
});
