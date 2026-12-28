// Shallow roadside runoff swales following full-scale open-world road shoulders.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createRoadRunoffPlan(roads,{maxRoads=6,minLength=58,innerOffset=2.5,outerOffset=6.5,segmentsPerRoad=16,depth=.42,seed=1}={}){
 if(!Array.isArray(roads)||!Number.isInteger(maxRoads)||maxRoads<0||!Number.isFinite(minLength)||minLength<0||![innerOffset,outerOffset,depth].every(Number.isFinite)||innerOffset<0||outerOffset<=innerOffset||depth<0||!Number.isInteger(segmentsPerRoad)||segmentsPerRoad<2||segmentsPerRoad>64)throw new RangeError('Road runoff settings are invalid');
 const candidates=roads.filter(r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>=minLength&&r.width>0).slice().sort((a,b)=>b.length-a.length).slice(0,maxRoads);
 const positions=[],indices=[],channels=[];
 for(let ri=0;ri<candidates.length;ri++){
  const road=candidates[ri],side=(ri+seed)%2?1:-1,base= -.105,start=positions.length/3;
  for(let i=0;i<=segmentsPerRoad;i++){
   const t=i/segmentsPerRoad,along=(t-.5)*road.length,fade=Math.min(1,t*7,(1-t)*7),d=depth*clamp(fade,0,1);
   for(const [off,y] of [[innerOffset,0],[(innerOffset+outerOffset)/2,-d],[outerOffset,0]]){
    const lateral=side*(road.width*.5+off);
    positions.push(road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*lateral,base+y,road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*lateral);
   }
  }
  for(let i=0;i<segmentsPerRoad;i++){const a=start+i*3,b=a+3;indices.push(a,b,a+1,a+1,b,b+1,a+1,b+1,a+2,a+2,b+1,b+2);}
  channels.push(Object.freeze({roadIndex:ri,side,vertexStart:start,vertexCount:(segmentsPerRoad+1)*3}));
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),channels:Object.freeze(channels),roadCount:candidates.length,vertexCount:positions.length/3,triangleCount:indices.length/3});
}
