// Full-scale overhead direction gantries for long open-world roads.
// Visual-only roadside structures; support legs stay outside the paved shoulder.
const validRoad = road => road && [road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite) && road.length >= 0 && road.width >= 6;
export function createRoadDirectionGantryPlan(roads,{maxGantries=3,minLength=90,minSpacing=180,shoulderExtra=6.4,supportClearance=1.6,beamHeight=6.4,seed=1}={}){
 if(!Array.isArray(roads))throw new TypeError('Roads must be an array');
 if(![minLength,minSpacing,shoulderExtra,supportClearance,beamHeight].every(Number.isFinite)||minLength<0||minSpacing<0||shoulderExtra<0||supportClearance<0||beamHeight<5||!Number.isInteger(maxGantries)||maxGantries<0||!Number.isInteger(seed))throw new RangeError('Direction gantry settings are invalid');
 const candidates=roads.filter(validRoad).filter(road=>road.length>=minLength).slice().sort((a,b)=>b.length-a.length);
 const chosen=[];
 for(const road of candidates){
  const item=Object.freeze({x:road.x,z:road.z,yaw:road.yaw,width:road.width+shoulderExtra,span:road.width+shoulderExtra+2.4,supportOffset:road.width*.5+shoulderExtra*.5+supportClearance,beamHeight,boardWidth:Math.min(5.2,Math.max(3.2,road.width*.48)),boardHeight:1.35,roadLength:road.length,seed});
  if(chosen.every(other=>Math.hypot(other.x-item.x,other.z-item.z)>=minSpacing))chosen.push(item);
  if(chosen.length>=maxGantries)break;
 }
 return Object.freeze(chosen);
}
