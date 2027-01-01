// Accessibility details for existing settlement zebra crossings.
const finite=Number.isFinite;
export function createOpenWorldCrosswalkAccessibilityPlan(crosswalks,{sidewalkWidth=1.7,rampWidth=1.8,rampDepth=1.25,rampInset=.12,maxCrossings=160}={}){
 if(!Array.isArray(crosswalks)||![sidewalkWidth,rampWidth,rampDepth,rampInset].every(finite)||sidewalkWidth<1||sidewalkWidth>3||rampWidth<1.2||rampWidth>2.4||rampDepth<.8||rampDepth>1.8||rampInset<0||rampInset>.4||!Number.isInteger(maxCrossings)||maxCrossings<0||maxCrossings>400)throw new RangeError('Crosswalk accessibility settings are invalid');
 const groups=[];
 for(const stripe of crosswalks){
  if(!stripe||![stripe.x,stripe.z,stripe.yaw,stripe.width].every(finite)||stripe.width<4||!stripe.settlementId)continue;
  let group=groups.find(g=>g.settlementId===stripe.settlementId&&Math.abs(g.yaw-stripe.yaw)<1e-5&&Math.hypot(g.x-stripe.x,g.z-stripe.z)<3);
  if(!group){group={x:stripe.x,z:stripe.z,yaw:stripe.yaw,width:stripe.width,settlementId:stripe.settlementId,count:0};groups.push(group);}
  group.x+=(stripe.x-group.x)/(group.count+1);group.z+=(stripe.z-group.z)/(group.count+1);group.count++;
 }
 const crossings=groups.slice(0,maxCrossings),ramps=[],tactileStrips=[];
 for(const crossing of crossings){
  const c=Math.cos(crossing.yaw),s=Math.sin(crossing.yaw),roadHalf=crossing.width/.78*.5;
  for(const side of [-1,1]){
   const offset=roadHalf+sidewalkWidth*.5-rampInset;
   const x=crossing.x+c*offset*side,z=crossing.z-s*offset*side;
   ramps.push(Object.freeze({x,z,yaw:crossing.yaw,width:rampWidth,depth:rampDepth,height:.075,side,settlementId:crossing.settlementId}));
   tactileStrips.push(Object.freeze({x:x-c*side*.48,z:z+s*side*.48,yaw:crossing.yaw,width:rampWidth*.9,depth:.34,height:.035,side,settlementId:crossing.settlementId}));
  }
 }
 return Object.freeze({crossings:Object.freeze(crossings),ramps:Object.freeze(ramps),tactileStrips:Object.freeze(tactileStrips),crossingCount:crossings.length,rampCount:ramps.length,tactileStripCount:tactileStrips.length,truncated:groups.length>crossings.length});
}
