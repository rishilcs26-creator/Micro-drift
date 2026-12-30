// Shared, conservative road-envelope geometry for open-world scenery placement.
// Roads are oriented rectangles; endpoint corners are included in the distance.
const validRoad=r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>0&&r.width>0;
export function distanceToRoadEnvelope(x,z,road){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!validRoad(road))return Infinity;
 const dx=x-road.x,dz=z-road.z,c=Math.sin(road.yaw),s=Math.cos(road.yaw);
 const along=dx*c+dz*s,lateral=dx*s-dz*c;
 const outsideAlong=Math.max(0,Math.abs(along)-road.length*.5);
 const outsideLateral=Math.max(0,Math.abs(lateral)-road.width*.5);
 return Math.hypot(outsideAlong,outsideLateral);
}
export function minimumRoadEnvelopeDistance(x,z,roads=[]){
 if(!Array.isArray(roads))return Infinity;
 let nearest=Infinity;
 for(const road of roads)if(validRoad(road))nearest=Math.min(nearest,distanceToRoadEnvelope(x,z,road));
 return nearest;
}
export function isOutsideRoadEnvelopes(x,z,roads=[],clearance=0){
 if(!Number.isFinite(clearance)||clearance<0)throw new RangeError('Road clearance must be a non-negative finite number');
 return minimumRoadEnvelopeDistance(x,z,roads)>=clearance;
}


// Spatially indexed road-clearance queries for map-scale scenery placement.
// Every road AABB is expanded by margin before insertion, so any point whose
// distance is below the requested clearance is guaranteed to find that road.
export function createRoadEnvelopeIndex(roads=[],{cellSize=128,margin=64}={}){
 if(!Array.isArray(roads)||!Number.isFinite(cellSize)||cellSize<16||!Number.isFinite(margin)||margin<0||margin>128)throw new RangeError('Road envelope index settings are invalid');
 const valid=roads.filter(validRoad),buckets=new Map();
 const key=(x,z)=>Math.floor(x/cellSize)+','+Math.floor(z/cellSize);
 for(const road of valid){
  const alongX=Math.abs(Math.sin(road.yaw))*road.length*.5,lateralX=Math.abs(Math.cos(road.yaw))*road.width*.5;
  const alongZ=Math.abs(Math.cos(road.yaw))*road.length*.5,lateralZ=Math.abs(Math.sin(road.yaw))*road.width*.5;
  const minX=Math.floor((road.x-alongX-lateralX-margin)/cellSize),maxX=Math.floor((road.x+alongX+lateralX+margin)/cellSize);
  const minZ=Math.floor((road.z-alongZ-lateralZ-margin)/cellSize),maxZ=Math.floor((road.z+alongZ+lateralZ+margin)/cellSize);
  for(let iz=minZ;iz<=maxZ;iz++)for(let ix=minX;ix<=maxX;ix++){
   const k=ix+','+iz;let bucket=buckets.get(k);if(!bucket){bucket=[];buckets.set(k,bucket);}bucket.push(road);
  }
 }
 const distanceAt=(x,z)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z))return Infinity;
  let nearest=Infinity;for(const road of buckets.get(key(x,z))||[])nearest=Math.min(nearest,distanceToRoadEnvelope(x,z,road));
  return nearest;
 };
 const isClear=(x,z,clearance)=>{
  if(!Number.isFinite(clearance)||clearance<0||clearance>margin)throw new RangeError('Indexed road clearance must be within the configured margin');
  return distanceAt(x,z)>=clearance;
 };
 return Object.freeze({isClear,distanceAt,cellSize,margin,roadCount:valid.length,bucketCount:buckets.size});
}
