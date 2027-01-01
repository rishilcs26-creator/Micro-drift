// Bounded canopy structures over industrial loading platforms.
const finite=Number.isFinite;
export function createOpenWorldLoadingCanopyPlan(docks,{maxCanopies=32,overhang=1.1,roofHeight=5.2,postInset=1.1}={}){
 if(!Array.isArray(docks)||!Number.isInteger(maxCanopies)||maxCanopies<0||maxCanopies>128||
  ![overhang,roofHeight,postInset].every(finite)||overhang<.3||overhang>2||roofHeight<3.5||roofHeight>8||postInset<.5||postInset>2)
  throw new RangeError('Loading canopy settings are invalid');
 const canopies=[];
 for(let dockIndex=0;dockIndex<docks.length&&canopies.length<maxCanopies;dockIndex++){
  const d=docks[dockIndex];
  if(!d||![d.x,d.z,d.yaw,d.width,d.depth,d.frontOffset,d.platformHeight].every(finite)||d.width<6||d.depth<2.5)continue;
  const width=d.width+overhang*2,depth=d.depth+overhang*2;
  canopies.push(Object.freeze({
   dockIndex,x:d.x,z:d.z,yaw:d.yaw,width,depth,
   frontOffset:d.frontOffset+d.depth*.5,
   roofY:roofHeight,
   postInset:Math.min(postInset,width*.18,depth*.18),
   beamHeight:.28,postSize:.32,
   roofThickness:.2,
   clearHeight:roofHeight-.5
  }));
 }
 return Object.freeze({canopies:Object.freeze(canopies),canopyCount:canopies.length,
  truncated:canopies.length===maxCanopies&&docks.length>canopies.length});
}
