// Horizontal collision footprints for the tall roadside lamp standards.
const finite=Number.isFinite;
export function createOpenWorldRoadsideLampColliders(lamps,{radius=.24,maxLights=28}={}){
 if(!Array.isArray(lamps))throw new TypeError('Roadside lamp plan must be an array');
 if(!finite(radius)||radius<=0||!Number.isInteger(maxLights)||maxLights<0||maxLights>64)throw new RangeError('Roadside lamp collision settings are invalid');
 const circles=[];
 for(const lamp of lamps){
  if(circles.length>=maxLights)break;
  if(!lamp||![lamp.x,lamp.z].every(finite))continue;
  circles.push(Object.freeze({x:lamp.x,z:lamp.z,radius,kind:'roadside-lamp-pole'}));
 }
 return Object.freeze({segments:Object.freeze([]),circles:Object.freeze(circles)});
}
