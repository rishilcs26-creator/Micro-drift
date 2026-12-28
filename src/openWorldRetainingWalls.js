// Full-scale roadside retaining/noise walls for long open-world road corridors.
export function createRoadRetainingWallPlan(roads,{maxRoads=2,minLength=110,offset=7.2,segmentLength=14,maxSegments=48,minHeight=3.2,maxHeight=5.4,seed=1}={}){
 if(!Array.isArray(roads))throw new TypeError('Roads must be an array');
 if(![minLength,offset,segmentLength,minHeight,maxHeight].every(Number.isFinite)||minLength<0||offset<0||segmentLength<4||minHeight<1||maxHeight<minHeight||!Number.isInteger(maxRoads)||maxRoads<0||!Number.isInteger(maxSegments)||maxSegments<0||!Number.isInteger(seed))throw new RangeError('Retaining wall settings are invalid');
 const candidates=roads.filter(r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>=minLength&&r.width>=6).slice().sort((a,b)=>b.length-a.length).slice(0,maxRoads);
 const walls=[];
 for(let roadIndex=0;roadIndex<candidates.length;roadIndex++){
  const road=candidates[roadIndex],count=Math.min(maxSegments,Math.max(1,Math.floor(road.length/segmentLength)));
  for(const side of [-1,1])for(let i=0;i<count;i++){
   const along=-road.length/2+(i+.5)*road.length/count;
   const wave=Math.sin((roadIndex+1)*1.73+i*1.19+seed*.37);
   const height=minHeight+(maxHeight-minHeight)*(.5+.5*wave);
   const lateral=side*(road.width/2+offset),x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*lateral,z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*lateral;
   walls.push(Object.freeze({x,z,yaw:road.yaw,height,width:road.length/count,side,roadIndex,along,offset:lateral}));
  }
 }
 return Object.freeze({walls:Object.freeze(walls),roadCount:candidates.length,segmentCount:walls.length});
}
