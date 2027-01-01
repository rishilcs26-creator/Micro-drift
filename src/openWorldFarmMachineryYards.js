// Bounded agricultural machinery hardstands beside eligible farmstead buildings.
const finite=Number.isFinite;
export function createOpenWorldFarmMachineryYardPlan(buildings,{maxYards=4,width=15,depth=12,sideClearance=5,alongOffset=16,bayCount=3,bayWidth=3.4,bayLength=8.2,edgeMargin=1.1}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxYards)||maxYards<0||maxYards>16||
  ![width,depth,sideClearance,alongOffset,bayWidth,bayLength,edgeMargin].every(finite)||
  !Number.isInteger(bayCount)||width<12||width>22||depth<9||depth>18||sideClearance<2||sideClearance>12||
  Math.abs(alongOffset)>24||bayCount<2||bayCount>4||bayWidth<2.8||bayWidth>4.2||bayLength<5||bayLength>12||
  edgeMargin<.5||edgeMargin>2||bayCount*bayWidth+(bayCount+1)*edgeMargin>width)
  throw new RangeError('Farm machinery yard settings are invalid');
 const yards=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&yards.length<maxYards;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||b.kind!=='farmstead'||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||
   b.width<14||b.depth<16||b.height<6)continue;
  const across=b.width*.5+width*.5+sideClearance,along=alongOffset;
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw);
  const x=b.x+across*c+along*s,z=b.z-across*s+along*c;
  const bays=[];
  for(let i=0;i<bayCount;i++){
   const bayAcross=-width*.5+edgeMargin+i*(bayWidth+edgeMargin)+bayWidth*.5;
   bays.push(Object.freeze({across:bayAcross,length:bayLength,width:bayWidth,kindTag:'farm-machinery-parking-bay'}));
  }
  yards.push(Object.freeze({buildingIndex,x,z,yaw:b.yaw,width,depth,bays:Object.freeze(bays),
   bayCount:bays.length,kindTag:'farm-machinery-yard'}));
 }
 return Object.freeze({yards:Object.freeze(yards),yardCount:yards.length,bayCount:yards.reduce((n,y)=>n+y.bayCount,0),
  truncated:yards.length===maxYards&&buildings.filter(b=>b&&b.kind==='farmstead').length>yards.length});
}
