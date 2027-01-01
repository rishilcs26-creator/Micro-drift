// Deterministic grain silos for rural farmstead architecture.
const finite=Number.isFinite;
export function createOpenWorldFarmSiloPlan(buildings,{maxFarmsteads=8,bodyHeight=8.5,roofHeight=2.2,padSize=7,offset=5.2}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxFarmsteads)||maxFarmsteads<0||maxFarmsteads>32||
  ![bodyHeight,roofHeight,padSize,offset].every(finite)||
  bodyHeight<6||bodyHeight>14||roofHeight<1.2||roofHeight>3.5||padSize<5||padSize>9||offset<3||offset>9)
  throw new RangeError('Farm silo settings are invalid');
 const silos=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&silos.length<maxFarmsteads*2;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||b.kind!=='farmstead'||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<14||b.depth<16||b.height<6)continue;
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw);
  for(const side of [-1,1]){
   const along=side*b.width*.34,back=-b.depth*.5-offset;
   silos.push(Object.freeze({
    buildingIndex,x:b.x+along*s+back*c,z:b.z+along*c-back*s,yaw:b.yaw,
    bodyHeight,roofHeight,padSize,bodyRadius:2.9,roofRadius:3.05
   }));
  }
 }
 return Object.freeze({silos:Object.freeze(silos),siloCount:silos.length,
  farmsteadCount:silos.length/2,
  truncated:silos.length===maxFarmsteads*2&&buildings.filter(b=>b&&b.kind==='farmstead').length>maxFarmsteads});
}
