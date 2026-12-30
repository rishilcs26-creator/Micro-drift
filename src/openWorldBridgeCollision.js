// Convert visible bridge support piers into compact static vehicle collision circles.
const finite=Number.isFinite;
export function createOpenWorldBridgeColliders(plan,{radius=.34,maxStructures=2}={}){
 if(!Array.isArray(plan))throw new TypeError('A bridge plan array is required');
 if(!finite(radius)||radius<=0||!Number.isInteger(maxStructures)||maxStructures<0||maxStructures>20)throw new RangeError('Bridge collision settings are invalid');
 const circles=[];
 for(const bridge of plan.slice(0,maxStructures)){
  if(!bridge||![bridge.x,bridge.z,bridge.yaw,bridge.supportOffset].every(finite)||bridge.supportOffset<=0)continue;
  const lateralX=Math.cos(bridge.yaw)*bridge.supportOffset,lateralZ=-Math.sin(bridge.yaw)*bridge.supportOffset;
  for(const side of [-1,1])circles.push(Object.freeze({x:bridge.x+lateralX*side,z:bridge.z+lateralZ*side,radius,kind:'bridge-pier'}));
 }
 return Object.freeze({segments:Object.freeze([]),circles:Object.freeze(circles)});
}
