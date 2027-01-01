// Deterministic elevated water towers for rural farmsteads.
const finite=Number.isFinite;
export function createOpenWorldFarmWaterTowerPlan(buildings,{maxFarmsteads=8,supportHeight=8.4,tankHeight=3.2,roofHeight=1.2,legSpread=2.5,platformSize=5.4,offset=5.5}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxFarmsteads)||maxFarmsteads<0||maxFarmsteads>32||
  ![supportHeight,tankHeight,roofHeight,legSpread,platformSize,offset].every(finite)||
  supportHeight<6||supportHeight>12||tankHeight<2||tankHeight>5||roofHeight<.6||roofHeight>2||
  legSpread<1.8||legSpread>3.5||platformSize<4.5||platformSize>7||offset<3||offset>9)
  throw new RangeError('Farm water tower settings are invalid');
 const towers=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&towers.length<maxFarmsteads;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||b.kind!=='farmstead'||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<14||b.depth<16||b.height<6)continue;
  const along=b.width*.52,side=-b.depth*.25-offset,c=Math.cos(b.yaw),s=Math.sin(b.yaw);
  towers.push(Object.freeze({
   buildingIndex,x:b.x+along*s+side*c,z:b.z+along*c-side*s,yaw:b.yaw,
   supportHeight,tankHeight,roofHeight,legSpread,platformSize,
   tankRadius:1.9,roofRadius:2.05
  }));
 }
 return Object.freeze({towers:Object.freeze(towers),towerCount:towers.length,
  truncated:towers.length===maxFarmsteads&&buildings.filter(b=>b&&b.kind==='farmstead').length>towers.length});
}
