// Paired shallow roadside runoff swales follow both sides of selected open-world roads.
// Their cross-sections conform to the shared terrain datum and fall gently into the ground at each end.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createRoadRunoffPlan(roads,{
 maxRoads=6,minLength=58,innerOffset=2.5,outerOffset=6.5,segmentsPerRoad=16,depth=.42,seed=1,terrainHeightAt=null
}={}){
 if(!Array.isArray(roads)||!Number.isInteger(maxRoads)||maxRoads<0||!Number.isFinite(minLength)||minLength<0||
  ![innerOffset,outerOffset,depth].every(Number.isFinite)||innerOffset<0||outerOffset<=innerOffset||depth<0||
  !Number.isInteger(segmentsPerRoad)||segmentsPerRoad<2||segmentsPerRoad>64||!Number.isInteger(seed)||
  (terrainHeightAt!==null&&typeof terrainHeightAt!=='function'))throw new RangeError('Road runoff settings are invalid');
 const candidates=roads.filter(r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>=minLength&&r.width>0)
  .slice().sort((a,b)=>b.length-a.length).slice(0,maxRoads);
 const positions=[],indices=[],channels=[];
 for(let ri=0;ri<candidates.length;ri++){
  const road=candidates[ri];
  for(const side of [-1,1]){
   const start=positions.length/3;
   for(let i=0;i<=segmentsPerRoad;i++){
    const t=i/segmentsPerRoad,along=(t-.5)*road.length;
    const fade=clamp(Math.min(1,t*7,(1-t)*7),0,1),d=depth*fade;
    for(const [off,lowering] of [[innerOffset,0],[(innerOffset+outerOffset)/2,d],[outerOffset,0]]){
     const lateral=side*(road.width*.5+off);
     const x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*lateral;
     const z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*lateral;
     const sampled=terrainHeightAt?terrainHeightAt(x,z):-.105;
     const ground=Number.isFinite(sampled)?sampled:-.105;
     positions.push(x,ground-lowering,z);
    }
   }
   for(let i=0;i<segmentsPerRoad;i++){
    const a=start+i*3,b=a+3;
    indices.push(a,b,a+1,a+1,b,b+1,a+1,b+1,a+2,a+2,b+1,b+2);
   }
   channels.push(Object.freeze({roadIndex:ri,side,vertexStart:start,vertexCount:(segmentsPerRoad+1)*3}));
  }
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),channels:Object.freeze(channels),
  roadCount:candidates.length,channelCount:channels.length,vertexCount:positions.length/3,triangleCount:indices.length/3});
}
