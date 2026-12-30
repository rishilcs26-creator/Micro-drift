// Compact horizontal collision circles for the full-scale roadside night marker posts.
const finite=Number.isFinite;
export function createOpenWorldNightMarkerColliders(markers,{radius=.14,maxMarkers=900}={}){
 if(!Array.isArray(markers))throw new TypeError('Night road marker plan must be an array');
 if(!finite(radius)||radius<=0||!Number.isInteger(maxMarkers)||maxMarkers<0||maxMarkers>1200)throw new RangeError('Night road marker collision settings are invalid');
 const circles=[];
 for(const marker of markers){
  if(circles.length>=maxMarkers)break;
  if(!marker||![marker.x,marker.z].every(finite))continue;
  circles.push(Object.freeze({x:marker.x,z:marker.z,radius,kind:'night-road-marker'}));
 }
 return Object.freeze({segments:Object.freeze([]),circles:Object.freeze(circles)});
}
