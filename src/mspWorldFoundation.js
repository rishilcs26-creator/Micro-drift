import {MAPS,IMPORTED_MAPS} from './maps.js?v=build-590-remote-lookout-discoveries-1&build-595-lookout-route-integration-1';

export const MSP_WORLD_UNITS='metres';
export const MSP_WORLD_AXES=Object.freeze({east:'x+',north:'z-',up:'y+'});
export const MSP_CHUNK_SIZE_EXPERIMENTS=Object.freeze([64,128,256,500]);
export const MSP_DEFAULT_CHUNK_SIZE=128;

const finitePositive=(value,name)=>{if(!Number.isFinite(value)||value<=0)throw new RangeError(name+' must be a positive finite number');return value;};
const uint32=value=>Number.isSafeInteger(value)&&value>=0&&value<=0xffffffff;

export const MSP_MAP_CATALOGUE=Object.freeze(Object.entries(MAPS).map(([key,map])=>Object.freeze({id:map.id,key,name:map.name,offroadSurface:map.offroad})));

export function createMspWorldConfig({mapId,seed=1,halfExtent=5000,chunkSize=MSP_DEFAULT_CHUNK_SIZE,terrainTileSize=500}={}){
 const map=MAPS[mapId]||IMPORTED_MAPS[mapId];
 if(!map)throw new RangeError('Unknown MSP map: '+mapId);
 if(!uint32(seed))throw new RangeError('MSP seed must be an unsigned 32-bit integer');
 finitePositive(halfExtent,'MSP halfExtent');finitePositive(chunkSize,'MSP chunkSize');finitePositive(terrainTileSize,'MSP terrainTileSize');
 return Object.freeze({
  schemaVersion:1,mapId,mapName:map.name,seed,units:MSP_WORLD_UNITS,axes:MSP_WORLD_AXES,
  origin:Object.freeze({x:0,y:0,z:0}),halfExtent,chunkSize,terrainTileSize,
  bounds:Object.freeze({minX:-halfExtent,maxX:halfExtent,minZ:-halfExtent,maxZ:halfExtent}),
  chunkSizeIsExperimental:true,chunkSizeStatus:'experimental'
 });
}

export function worldToMspChunk(x,z,chunkSize=MSP_DEFAULT_CHUNK_SIZE){
 if(!Number.isFinite(x)||!Number.isFinite(z))throw new TypeError('MSP world coordinates must be finite');
 finitePositive(chunkSize,'MSP chunkSize');
 return Object.freeze({x:Math.floor(x/chunkSize),z:Math.floor(z/chunkSize)});
}

export function mspChunkKey(mapId,chunkX,chunkZ){
 if(typeof mapId!=='string'||!mapId||!Number.isSafeInteger(chunkX)||!Number.isSafeInteger(chunkZ))throw new TypeError('MSP chunk identity requires a map ID and integer chunk coordinates');
 return mapId+':'+chunkX+':'+chunkZ;
}

export function mspChunkNeighbors(mapId,chunkX,chunkZ){
 if(typeof mapId!=='string'||!mapId||!Number.isSafeInteger(chunkX)||!Number.isSafeInteger(chunkZ))throw new TypeError('MSP chunk neighbors require a map ID and integer chunk coordinates');
 const neighbors=[];
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(dx||dz)neighbors.push(mspChunkKey(mapId,chunkX+dx,chunkZ+dz));
 return Object.freeze(neighbors);
}

export function hashMspSeed(...parts){
 let hash=2166136261;
 const value=parts.map(part=>String(part)).join('|');
 for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}
 return hash>>>0;
}

export function createMspChunkDescriptor(config,chunkX,chunkZ,layer='world'){
 if(!config||config.schemaVersion!==1||typeof config.mapId!=='string')throw new TypeError('A valid MSP world config is required');
 if(!Number.isSafeInteger(chunkX)||!Number.isSafeInteger(chunkZ)||typeof layer!=='string'||!layer)throw new TypeError('MSP chunk coordinates and layer are required');
 const size=config.chunkSize,minX=chunkX*size,minZ=chunkZ*size;
 return Object.freeze({
  id:mspChunkKey(config.mapId,chunkX,chunkZ),mapId:config.mapId,chunkX,chunkZ,layer,
  origin:Object.freeze({x:minX,z:minZ}),bounds:Object.freeze({minX,minZ,maxX:minX+size,maxZ:minZ+size}),
  neighbors:mspChunkNeighbors(config.mapId,chunkX,chunkZ),seed:hashMspSeed(config.seed,config.mapId,chunkX,chunkZ,layer)
 });
}
