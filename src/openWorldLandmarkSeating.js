// Deterministic public seating for destination landmark plazas.
const finite=Number.isFinite;
export function createOpenWorldLandmarkSeatingPlan(forecourts,{maxBenches=48,edgeInset=2.4}={}){
 if(!Array.isArray(forecourts)||!finite(edgeInset)||edgeInset<1||edgeInset>5||!Number.isInteger(maxBenches)||maxBenches<0||maxBenches>160)throw new RangeError('Landmark seating settings are invalid');
 const benches=[];
 for(let index=0;index<forecourts.length&&benches.length<maxBenches;index++){
  const f=forecourts[index];
  if(!f||![f.x,f.z,f.yaw,f.width,f.depth].every(finite)||f.width<8||f.depth<8)continue;
  const sideX=Math.cos(f.yaw),sideZ=-Math.sin(f.yaw),frontX=Math.sin(f.yaw),frontZ=Math.cos(f.yaw);
  const length=Math.min(4.2,Math.max(2.6,f.width*.2));
  for(const side of [-1,1]){
   if(benches.length>=maxBenches)break;
   const lateral=side*(f.width*.5-edgeInset-length*.5),forward=-f.depth*.18;
   benches.push(Object.freeze({
    forecourtIndex:index,x:f.x+sideX*lateral+frontX*forward,z:f.z+sideZ*lateral+frontZ*forward,
    yaw:f.yaw+side*Math.PI*.5,length,depth:.52,seatHeight:.48,backHeight:.72,kind:'public-bench'
   }));
  }
 }
 return Object.freeze({benches:Object.freeze(benches),benchCount:benches.length,
  truncated:benches.length===maxBenches&&forecourts.length*2>benches.length});
}
