// Static vehicle collision circles matching the instanced rocks beside mountain streams.
const finite=Number.isFinite;
export function createOpenWorldMountainStreamRockColliders(stones,{radiusScale=1.15,maxStones=256}={}){
 if(!Array.isArray(stones))throw new TypeError('Mountain stream stone plan must be an array');
 if(!finite(radiusScale)||radiusScale<=0||!Number.isInteger(maxStones)||maxStones<0||maxStones>512)throw new RangeError('Mountain stream rock collision settings are invalid');
 const circles=[];
 for(const stone of stones){
  if(circles.length>=maxStones)break;
  if(!stone||![stone.x,stone.z,stone.scale].every(finite)||stone.scale<=0)continue;
  circles.push(Object.freeze({x:stone.x,z:stone.z,radius:stone.scale*radiusScale,kind:'mountain-stream-rock'}));
 }
 return Object.freeze({segments:Object.freeze([]),circles:Object.freeze(circles)});
}
