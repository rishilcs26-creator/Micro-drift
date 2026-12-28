// Optional roadside scenic bays for full-scale free drive.
// Pads sit beside the road, avoid destination districts and add no physics colliders.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(n,seed)=>{let x=Math.imul((n|0)^seed,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createScenicStopPlan({roads=[],districts=[],seed=1,count=3,length=28,width=12}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Scenic stop roads and districts must be arrays');
 if(!Number.isInteger(count)||count<0||count>8||!Number.isFinite(length)||length<18||length>42||!Number.isFinite(width)||width<8||width>18)throw new RangeError('Scenic stop dimensions or count are invalid');
 if(!Number.isFinite(seed))throw new TypeError('Scenic stop seed must be finite');
 const candidates=[];
 roads.forEach((road,index)=>{
  if(!road||![road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite)||road.length<24||road.width<4)return;
  for(const t of [.28,.5,.72])for(const side of [-1,1]){
   const yaw=road.yaw,offset=road.width*.5+width*.5+4;
   const x=road.x+Math.sin(yaw)*road.length*(t-.5)+Math.cos(yaw)*side*offset;
   const z=road.z+Math.cos(yaw)*road.length*(t-.5)-Math.sin(yaw)*side*offset;
   const point={x,z};
   if(Math.hypot(x,z)<95)continue;
   if(districts.some(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&distance(point,d)<Math.max(48,Number(d.radius)||0)+18))continue;
   candidates.push({x,z,yaw,side,length,width,roadIndex:index,rank:hash(index*7+Math.round(t*100)+side*31,seed)});
  }
 });
 candidates.sort((a,b)=>a.rank-b.rank);
 const stops=[];
 for(const candidate of candidates){
  if(stops.every(stop=>distance(stop,candidate)>=145))stops.push(Object.freeze({...candidate}));
  if(stops.length===count)break;
 }
 if(stops.length<count)throw new Error('Road network does not provide enough clear scenic stop locations');
 return Object.freeze({stops:Object.freeze(stops),count:stops.length});
}
