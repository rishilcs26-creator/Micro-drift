// Horizontal collision circles for the sparse full-scale roadside light poles.
const finite=Number.isFinite;
export function createOpenWorldRoadLuminaireColliders(luminaires,{radius=.24,maxLights=20}={}){
 if(!Array.isArray(luminaires))throw new TypeError('Roadside luminaire plan must be an array');
 if(!finite(radius)||radius<=0||!Number.isInteger(maxLights)||maxLights<0||maxLights>64)throw new RangeError('Roadside luminaire collision settings are invalid');
 const circles=[];
 for(const light of luminaires){
  if(circles.length>=maxLights)break;
  if(!light||![light.x,light.z].every(finite))continue;
  circles.push(Object.freeze({x:light.x,z:light.z,radius,kind:'road-luminaire-pole'}));
 }
 return Object.freeze({segments:Object.freeze([]),circles:Object.freeze(circles)});
}
