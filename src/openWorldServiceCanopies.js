// Deterministic steel canopies over workshop and mechanic loading bays.
const finite=Number.isFinite;
export function createOpenWorldServiceCanopyPlan(buildings,{maxCanopies=32,widthScale=.72,maxWidth=13,depth=7.2,roofHeight=5.2,frontInset=1.2,ribCount=7}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxCanopies)||maxCanopies<0||maxCanopies>128||
  ![widthScale,maxWidth,depth,roofHeight,frontInset].every(finite)||!Number.isInteger(ribCount)||
  widthScale<.5||widthScale>1||maxWidth<8||maxWidth>18||depth<5||depth>10||
  roofHeight<4||roofHeight>7||frontInset<.2||frontInset>3||ribCount<3||ribCount>12)
  throw new RangeError('Service canopy settings are invalid');
 const canopies=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&canopies.length<maxCanopies;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||!['workshop','mechanic'].includes(b.kind)||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<14||b.depth<14||b.height<6)continue;
  const width=Math.min(b.width*widthScale,maxWidth);
  canopies.push(Object.freeze({buildingIndex,kind:b.kind,x:b.x,z:b.z,yaw:b.yaw,width,depth,roofHeight,frontInset,
   frontOffset:b.depth*.5+frontInset,ribCount,kindTag:'service-bay-canopy'}));
 }
 return Object.freeze({canopies:Object.freeze(canopies),canopyCount:canopies.length,
  truncated:canopies.length===maxCanopies&&buildings.filter(b=>b&&['workshop','mechanic'].includes(b.kind)).length>canopies.length});
}
