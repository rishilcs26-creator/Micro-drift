// Deterministic accessible boarding pads paired with settlement bus shelters.
const finite=Number.isFinite;
export function createOpenWorldBusBoardingPadPlan(shelters,{maxPads=96,widthExtra=1.1,depthExtra=1.1,tactileDepth=.34,ribCount=13,edgeInset=.18}={}){
 if(!Array.isArray(shelters)||![widthExtra,depthExtra,tactileDepth,edgeInset].every(finite)||
  !Number.isInteger(maxPads)||maxPads<0||maxPads>192||widthExtra<.4||widthExtra>2||
  depthExtra<.4||depthExtra>2||tactileDepth<.2||tactileDepth>.6||
  !Number.isInteger(ribCount)||ribCount<7||ribCount>25||edgeInset<.05||edgeInset>.5)
  throw new RangeError('Bus boarding pad settings are invalid');
 const pads=[];
 for(let i=0;i<shelters.length&&pads.length<maxPads;i++){
  const shelter=shelters[i];
  if(!shelter||![shelter.x,shelter.z,shelter.yaw,shelter.roofWidth,shelter.roofDepth,shelter.poleHeight].every(finite)||
   shelter.roofWidth<3||shelter.roofWidth>6||shelter.roofDepth<1.4||shelter.roofDepth>3.2||shelter.poleHeight<2.3||shelter.poleHeight>4)continue;
  const width=shelter.roofWidth+widthExtra,depth=shelter.roofDepth+depthExtra;
  pads.push(Object.freeze({shelterIndex:i,x:shelter.x,z:shelter.z,yaw:shelter.yaw,width,depth,
   tactileDepth,tactileAcross:-(shelter.side||1)*(width*.5-tactileDepth*.5-edgeInset),ribCount,
   settlementId:shelter.settlementId||null,kindTag:'bus-boarding-pad'}));
 }
 return Object.freeze({pads:Object.freeze(pads),padCount:pads.length,truncated:pads.length===maxPads&&shelters.length>pads.length});
}
