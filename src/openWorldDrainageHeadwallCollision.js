// Horizontal collision capsules matching both concrete headwalls at each generated road culvert.
const finite=Number.isFinite;
export function createOpenWorldDrainageHeadwallColliders(culverts,{thickness=.72,maxCulverts=32}={}){
 if(!Array.isArray(culverts))throw new TypeError('Drainage culvert plan must be an array');
 if(!finite(thickness)||thickness<=0||!Number.isInteger(maxCulverts)||maxCulverts<0||maxCulverts>64)throw new RangeError('Drainage headwall collision settings are invalid');
 const segments=[];
 for(const culvert of culverts){
  if(segments.length>=maxCulverts*2)break;
  if(!culvert||![culvert.x,culvert.z,culvert.yaw,culvert.side,culvert.pipeLength,culvert.wallWidth].every(finite)||culvert.pipeLength<=0||culvert.wallWidth<=0||Math.abs(culvert.side)!==1)continue;
  const lateral=culvert.side*culvert.pipeLength*.5;
  for(const end of [-1,1]){
   if(segments.length>=maxCulverts*2)break;
   const cx=culvert.x+Math.cos(culvert.yaw)*lateral*end;
   const cz=culvert.z-Math.sin(culvert.yaw)*lateral*end;
   const dx=Math.sin(culvert.yaw)*culvert.wallWidth*.5;
   const dz=Math.cos(culvert.yaw)*culvert.wallWidth*.5;
   segments.push(Object.freeze({x1:cx-dx,z1:cz-dz,x2:cx+dx,z2:cz+dz,radius:thickness*.5,kind:'drainage-headwall'}));
  }
 }
 return Object.freeze({segments:Object.freeze(segments),circles:Object.freeze([])});
}
