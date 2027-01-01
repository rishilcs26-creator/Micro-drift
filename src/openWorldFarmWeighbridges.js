// Static grain weighbridges paired with eligible farm machinery yards.
const finite=Number.isFinite;
export function createOpenWorldFarmWeighbridgePlan(yards,{maxScales=4,width=3.4,deckLength=7.2,rampLength=1.7,sideOffset=3.2,deckHeight=.28,railHeight=.72}={}){
 if(!Array.isArray(yards)||!Number.isInteger(maxScales)||maxScales<0||maxScales>16||
  ![width,deckLength,rampLength,sideOffset,deckHeight,railHeight].every(finite)||
  width<2.8||width>4.4||deckLength<6||deckLength>12||rampLength<1.2||rampLength>3.5||
  sideOffset<2.5||sideOffset>7||deckHeight<.16||deckHeight>.5||railHeight<.45||railHeight>1.1)
  throw new RangeError('Farm weighbridge settings are invalid');
 const scales=[];
 for(let yardIndex=0;yardIndex<yards.length&&scales.length<maxScales;yardIndex++){
  const yard=yards[yardIndex];
  if(!yard||![yard.x,yard.z,yard.yaw,yard.width,yard.depth].every(finite)||
   yard.width<width+sideOffset+1||yard.depth<deckLength+2*rampLength)continue;
  const across=yard.width*.5+sideOffset,c=Math.cos(yard.yaw),s=Math.sin(yard.yaw);
  const x=yard.x+across*c,z=yard.z-across*s;
  scales.push(Object.freeze({yardIndex,x,z,yaw:yard.yaw,width,deckLength,rampLength,deckHeight,railHeight,
   totalLength:deckLength+2*rampLength,kioskAcross:width*.5+.85,kindTag:'farmstead-grain-weighbridge'}));
 }
 return Object.freeze({scales:Object.freeze(scales),scaleCount:scales.length,
  truncated:scales.length===maxScales&&yards.length>scales.length});
}
