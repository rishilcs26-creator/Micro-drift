// Visual-only roadside bridge portals and their safe placement plan.
// All supports remain beyond the road shoulder; no collision geometry is emitted.
export function buildBridgePlan(roads,{maxStructures=2,minLength=24,minSpacing=34,shoulder=1.35,clearance=5.2}={}){
 if(!Array.isArray(roads))throw new TypeError('Road segments are required');
 const candidates=roads.filter(road=>[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>=minLength&&road.width>0).slice().sort((a,b)=>b.length-a.length);
 const chosen=[];
 for(const road of candidates){
  const item={x:road.x,z:road.z,yaw:road.yaw,width:road.width,span:road.width+2*(shoulder+1.1),supportOffset:road.width*.5+shoulder,clearance,deckDepth:Math.min(3.2,Math.max(1.8,road.length*.12))};
  if(chosen.every(other=>Math.hypot(other.x-item.x,other.z-item.z)>=minSpacing))chosen.push(item);
  if(chosen.length>=maxStructures)break;
 }
 return chosen;
}
