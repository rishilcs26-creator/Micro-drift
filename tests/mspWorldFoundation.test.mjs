import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS} from '../src/maps.js';
import {MSP_CHUNK_SIZE_EXPERIMENTS,MSP_DEFAULT_CHUNK_SIZE,MSP_MAP_CATALOGUE,createMspWorldConfig,worldToMspChunk,mspChunkKey,mspChunkNeighbors,hashMspSeed,createMspChunkDescriptor} from '../src/mspWorldFoundation.js';

test('MSP catalogue maps all eleven existing destination identities without replacing them',()=>{
 assert.equal(MSP_MAP_CATALOGUE.length,11);
 assert.deepEqual(MSP_MAP_CATALOGUE.map(map=>map.id),Object.keys(MAPS));
 assert.deepEqual(MSP_MAP_CATALOGUE.map(map=>map.name),Object.values(MAPS).map(map=>map.name));
});

test('MSP accepts each imported destination without changing the legacy catalogue',()=>{
 for(const mapId of ['bigsur','agumbe','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','waikiki07']){
  const config=createMspWorldConfig({mapId,seed:19});
  assert.equal(config.mapId,mapId);
  assert.ok(config.mapName.length>0);
  assert.equal(config.units,'metres');
 }
});

test('world config declares one metre-based x/z ground plane and configurable experimental chunks',()=>{
 const config=createMspWorldConfig({mapId:'desk',seed:7});
 assert.equal(config.units,'metres');
 assert.deepEqual(config.axes,{east:'x+',north:'z-',up:'y+'});
 assert.deepEqual(config.origin,{x:0,y:0,z:0});
 assert.deepEqual(config.bounds,{minX:-5000,maxX:5000,minZ:-5000,maxZ:5000});
 assert.equal(config.chunkSize,128);
 assert.equal(config.chunkSizeIsExperimental,true);
 assert.deepEqual(MSP_CHUNK_SIZE_EXPERIMENTS,[64,128,256,500]);
 assert.equal(MSP_DEFAULT_CHUNK_SIZE,128);
 assert.equal(createMspWorldConfig({mapId:'desk',seed:7,chunkSize:256}).chunkSizeIsExperimental,true);
 assert.equal(createMspWorldConfig({mapId:'desk',seed:7,chunkSize:256}).chunkSizeStatus,'experimental');
});

test('chunk coordinate ownership is stable at positive, negative and exact boundaries',()=>{
 assert.deepEqual(worldToMspChunk(0,0,128),{x:0,z:0});
 assert.deepEqual(worldToMspChunk(127.999,-0.001,128),{x:0,z:-1});
 assert.deepEqual(worldToMspChunk(128,-128,128),{x:1,z:-1});
 assert.deepEqual(worldToMspChunk(-128,-128,128),{x:-1,z:-1});
 assert.equal(mspChunkKey('desk',-1,2),'desk:-1:2');
});

test('chunk neighbors are eight unique stable identities',()=>{
 const neighbors=mspChunkNeighbors('desk',0,0);
 assert.equal(neighbors.length,8);
 assert.equal(new Set(neighbors).size,8);
 assert.ok(neighbors.includes('desk:-1:-1'));
 assert.ok(neighbors.includes('desk:1:1'));
 assert.ok(!neighbors.includes('desk:0:0'));
});

test('chunk descriptors preserve deterministic ownership, bounds and layer seeds',()=>{
 const config=createMspWorldConfig({mapId:'attic',seed:429});
 const a=createMspChunkDescriptor(config,-2,3,'terrain');
 const b=createMspChunkDescriptor(config,-2,3,'terrain');
 const c=createMspChunkDescriptor(config,-2,3,'roads');
 assert.deepEqual(a,b);
 assert.equal(a.id,'attic:-2:3');
 assert.deepEqual(a.bounds,{minX:-256,minZ:384,maxX:-128,maxZ:512});
 assert.equal(a.seed,hashMspSeed(429,'attic',-2,3,'terrain'));
 assert.notEqual(a.seed,c.seed);
 assert.ok(Object.isFrozen(a)&&Object.isFrozen(a.bounds)&&Object.isFrozen(a.neighbors));
});

test('MSP rejects invalid map identities, seeds, dimensions and coordinates',()=>{
 assert.throws(()=>createMspWorldConfig({mapId:'missing'}),/Unknown MSP map/);
 assert.throws(()=>createMspWorldConfig({mapId:'desk',seed:-1}),/unsigned 32-bit/);
 assert.throws(()=>createMspWorldConfig({mapId:'desk',chunkSize:0}),/positive finite/);
 assert.throws(()=>worldToMspChunk(NaN,0),/finite/);
 assert.throws(()=>mspChunkKey('desk',0,1.5),/integer/);
 assert.throws(()=>createMspChunkDescriptor(null,0,0),/world config/);
});
