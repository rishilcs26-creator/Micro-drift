// Bounded roadside timber utility poles and sagged overhead distribution wires.
// Visual-only infrastructure: it deliberately adds no vehicle colliders or gameplay forces.
const finite=Number.isFinite;
export function createOpenWorldUtilityLinePlan(roads,{maxPoles=144,spacing=42,minRoadLength=72,roadsideOffset=3.1,endClearance=10,seed=1}={}){
 if(!Array.isArray(roads)||!Number.isInteger(maxPoles)||maxPoles<0||maxPoles>512||![spacing,minRoadLength,roadsideOffset,endClearance,seed].every(finite)||spacing<24||spacing>80||minRoadLength<30||minRoadLength>300||roadsideOffset<1.5||roadsideOffset>9||endClearance<4||endClearance>30)throw new RangeError('Roadside utility-line settings are invalid');
 const poles=[],spans=[];
 for(let roadIndex=0;roadIndex<roads.length&&poles.length<maxPoles;roadIndex++){
  const road=roads[roadIndex];
  if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(finite)||road.length<minRoadLength||road.width<3||road.width>30)continue;
  const usable=road.length-2*endClearance;if(usable<spacing*.7)continue;
  const intervalCount=Math.max(1,Math.ceil(usable/spacing)),step=usable/intervalCount,side=((roadIndex+Math.trunc(seed))&1)?1:-1,offset=road.width*.5+roadsideOffset,indices=[];
  for(let i=0;i<=intervalCount&&poles.length<maxPoles;i++){
   const along=-road.length*.5+endClearance+i*step,x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*side*offset,z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*side*offset;
   indices.push(poles.length);poles.push(Object.freeze({x,z,yaw:road.yaw,roadIndex,side,along,localIndex:i}));
  }
  for(let i=0;i<indices.length-1;i++)spans.push(Object.freeze({from:indices[i],to:indices[i+1],roadIndex,spacing:step}));
 }
 return Object.freeze({poles:Object.freeze(poles),spans:Object.freeze(spans),poleCount:poles.length,spanCount:spans.length});
}
