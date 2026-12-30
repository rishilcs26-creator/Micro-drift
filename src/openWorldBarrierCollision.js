// Convert visible road safety barrier segments into static vehicle collision capsules.
const finite=Number.isFinite;
export function createOpenWorldBarrierColliders(plan,{radius=.18}={}){
 if(!Array.isArray(plan))throw new TypeError('A road barrier plan array is required');
 if(!finite(radius)||radius<=0)throw new RangeError('Barrier collision radius must be positive and finite');
 const segments=[];
 for(const barrier of plan){
  if(!barrier||![barrier.x,barrier.z,barrier.yaw,barrier.length].every(finite)||barrier.length<=0)continue;
  const dx=Math.sin(barrier.yaw)*barrier.length*.5,dz=Math.cos(barrier.yaw)*barrier.length*.5;
  segments.push(Object.freeze({x1:barrier.x-dx,z1:barrier.z-dz,x2:barrier.x+dx,z2:barrier.z+dz,radius,kind:'road-safety-barrier'}));
 }
 return Object.freeze({segments:Object.freeze(segments),circles:Object.freeze([])});
}
