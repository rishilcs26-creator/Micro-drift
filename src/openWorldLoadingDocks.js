// Deterministic loading platforms for workshop and mechanic buildings.
const finite=Number.isFinite;
export function createOpenWorldLoadingDockPlan(buildings,{maxDocks=32,depth=4.4,frontInset=1.2,platformHeight=.72,bumperInset=1.1}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxDocks)||maxDocks<0||maxDocks>128||
  !finite(depth)||depth<2.5||depth>8||!finite(frontInset)||frontInset<.2||frontInset>3||
  !finite(platformHeight)||platformHeight<.4||platformHeight>1.2||
  !finite(bumperInset)||bumperInset<.5||bumperInset>2.5)
  throw new RangeError('Loading dock settings are invalid');
 const docks=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&docks.length<maxDocks;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||!['workshop','mechanic'].includes(b.kind)||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<14||b.depth<14||b.height<6)continue;
  const width=Math.min(b.width*.72,13);
  docks.push(Object.freeze({
   buildingIndex,kind:b.kind,x:b.x,z:b.z,yaw:b.yaw,width,depth,
   frontOffset:b.depth*.5+frontInset,platformHeight,
   bumperOffset:Math.min(width*.4,bumperInset+width*.12),
   rampPitch:-Math.atan2(platformHeight,1.6),
   kindTag:'loading-dock'
  }));
 }
 return Object.freeze({docks:Object.freeze(docks),dockCount:docks.length,
  truncated:docks.length===maxDocks&&buildings.filter(b=>b&&['workshop','mechanic'].includes(b.kind)).length>docks.length});
}
