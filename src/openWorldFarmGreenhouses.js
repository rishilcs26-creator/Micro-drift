// Deterministic greenhouse structures for farmstead lots.
const finite=Number.isFinite;
export function createOpenWorldFarmGreenhousePlan(buildings,{maxFarmsteads=8,width=8.4,depth=12.5,height=4.2,sideClearance=5.2,roofPitch=.42,doorWidth=1.65,doorHeight=2.35,bayCount=5}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxFarmsteads)||maxFarmsteads<0||maxFarmsteads>32||
  ![width,depth,height,sideClearance,roofPitch,doorWidth,doorHeight].every(finite)||!Number.isInteger(bayCount)||
  width<6||width>12||depth<8||depth>18||height<3.2||height>5.2||sideClearance<3||sideClearance>10||
  roofPitch<.2||roofPitch>.65||doorWidth<1.2||doorWidth>2.4||doorHeight<1.8||doorHeight>3||bayCount<3||bayCount>8)
  throw new RangeError('Farm greenhouse settings are invalid');
 const greenhouses=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&greenhouses.length<maxFarmsteads;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||b.kind!=='farmstead'||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<14||b.depth<16||b.height<6)continue;
  const offset=b.width*.5+width*.5+sideClearance;
  const x=b.x+Math.cos(b.yaw)*offset,z=b.z-Math.sin(b.yaw)*offset;
  greenhouses.push(Object.freeze({buildingIndex,x,z,yaw:b.yaw,width,depth,height,sideClearance,roofPitch,
   wallHeight:height*.72,ridgeHeight:height+.48,doorWidth,doorHeight,bayCount,kindTag:'farmstead-greenhouse'}));
 }
 return Object.freeze({greenhouses:Object.freeze(greenhouses),greenhouseCount:greenhouses.length,
  truncated:greenhouses.length===maxFarmsteads&&buildings.filter(b=>b&&b.kind==='farmstead').length>greenhouses.length});
}
