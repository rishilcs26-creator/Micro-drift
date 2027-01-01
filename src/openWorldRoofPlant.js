// Deterministic rooftop mechanical plant for industrial service buildings.
const finite=Number.isFinite;
export function createOpenWorldRoofPlantPlan(buildings,{maxBuildings=32,unitWidth=2.4,unitDepth=2.8,unitHeight=1.15,roofClearance=1.25}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxBuildings)||maxBuildings<0||maxBuildings>128||
  ![unitWidth,unitDepth,unitHeight,roofClearance].every(finite)||
  unitWidth<1||unitWidth>4||unitDepth<1||unitDepth>5||unitHeight<.5||unitHeight>2.5||roofClearance<.8||roofClearance>2)
  throw new RangeError('Roof plant settings are invalid');
 const plants=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&plants.length<maxBuildings;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||!['workshop','mechanic','garage'].includes(b.kind)||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<14||b.depth<14||b.height<6)continue;
  plants.push(Object.freeze({
   buildingIndex,kind:b.kind,x:b.x,z:b.z,yaw:b.yaw,width:b.width,depth:b.depth,
   roofY:.7+b.height+roofClearance,
   units:Object.freeze([-1,1].map(side=>Object.freeze({
    along:side*b.width*.2,side:-b.depth*.16,width:unitWidth,depth:unitDepth,height:unitHeight
   }))),
   exhaust:Object.freeze({along:0,side:b.depth*.2,width:.72,depth:.72,height:2.1})
  }));
 }
 return Object.freeze({plants:Object.freeze(plants),buildingCount:plants.length,
  truncated:plants.length===maxBuildings&&buildings.filter(b=>b&&['workshop','mechanic','garage'].includes(b.kind)).length>plants.length});
}
