// Deterministic barn-door, loft-vent and lantern facade kit for farmsteads.
const finite=Number.isFinite;
export function createOpenWorldFarmBarnFacadePlan(buildings,{maxFarmsteads=8,doorWidthScale=.62,maxDoorWidth=8,doorHeightScale=.55,frontInset=.22,planksPerLeaf=6,louverCount=9}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxFarmsteads)||maxFarmsteads<0||maxFarmsteads>32||
  ![doorWidthScale,maxDoorWidth,doorHeightScale,frontInset].every(finite)||
  !Number.isInteger(planksPerLeaf)||!Number.isInteger(louverCount)||
  doorWidthScale<.45||doorWidthScale>.8||maxDoorWidth<5||maxDoorWidth>10||
  doorHeightScale<.4||doorHeightScale>.72||frontInset<.05||frontInset>.8||
  planksPerLeaf<4||planksPerLeaf>10||louverCount<5||louverCount>15)
  throw new RangeError('Barn facade settings are invalid');
 const facades=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&facades.length<maxFarmsteads;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||b.kind!=='farmstead'||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<14||b.depth<16||b.height<6)continue;
  const doorWidth=Math.min(b.width*doorWidthScale,maxDoorWidth),doorHeight=Math.min(b.height*doorHeightScale,4.2);
  facades.push(Object.freeze({
   buildingIndex,x:b.x,z:b.z,yaw:b.yaw,frontOffset:b.depth*.5+frontInset,
   doorWidth,doorHeight,planksPerLeaf,louverCount,
   ventWidth:Math.min(doorWidth*.44,3.4),ventHeight:.62,ventY:b.height*.78,
   lanternHeight:Math.min(b.height*.55,4.4),kindTag:'farm-barn-facade'
  }));
 }
 return Object.freeze({facades:Object.freeze(facades),facadeCount:facades.length,
  truncated:facades.length===maxFarmsteads&&buildings.filter(b=>b&&b.kind==='farmstead').length>facades.length});
}
