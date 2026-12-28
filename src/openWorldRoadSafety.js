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
