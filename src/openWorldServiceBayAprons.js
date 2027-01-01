// Deterministic paved service-bay aprons for workshop and garage buildings.
const finite=Number.isFinite;
export function createOpenWorldServiceBayApronPlan(buildings,{maxAprons=48,depth=5.2,frontInset=1.1,guideInset=1.8,bollardInset=1.05}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxAprons)||maxAprons<0||maxAprons>160||
  !finite(depth)||depth<3||depth>9||!finite(frontInset)||frontInset<.2||frontInset>3||
  !finite(guideInset)||guideInset<.8||guideInset>3||!finite(bollardInset)||bollardInset<.6||bollardInset>2.2)
  throw new RangeError('Service apron settings are invalid');
 const aprons=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&aprons.length<maxAprons;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||!['workshop','garage'].includes(b.kind)||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<12||b.depth<12||b.height<5)continue;
  const bayWidth=Math.min(b.width*.66,12);
  const width=bayWidth+3.2;
  aprons.push(Object.freeze({
   buildingIndex,kind:b.kind,x:b.x,z:b.z,yaw:b.yaw,width,depth,
   frontOffset:b.depth*.5+frontInset,
   guideOffset:Math.min(bayWidth*.42,guideInset+bayWidth*.08),
   bollardOffset:Math.min(width*.43,bayWidth*.5+bollardInset),
   bollardHeight:1.05,kindTag:'service-bay-apron'
  }));
 }
 return Object.freeze({aprons:Object.freeze(aprons),apronCount:aprons.length,
  truncated:aprons.length===maxAprons&&buildings.filter(b=>b&&['workshop','garage'].includes(b.kind)).length>aprons.length});
}
