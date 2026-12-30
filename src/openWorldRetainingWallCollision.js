// Static horizontal collision capsules for the generated full-scale retaining-wall panels.
const finite=Number.isFinite;
export function createOpenWorldRetainingWallColliders(walls,{radius=.3,maxWalls=192}={}){
 if(!Array.isArray(walls))throw new TypeError('Retaining wall plan must be an array');
 if(!finite(radius)||radius<=0||!Number.isInteger(maxWalls)||maxWalls<0||maxWalls>512)throw new RangeError('Retaining wall collision settings are invalid');
 const segments=[];
 for(const wall of walls){
  if(segments.length>=maxWalls)break;
  if(!wall||![wall.x,wall.z,wall.yaw,wall.width].every(finite)||wall.width<=0)continue;
  const dx=Math.sin(wall.yaw)*wall.width*.5,dz=Math.cos(wall.yaw)*wall.width*.5;
  segments.push(Object.freeze({x1:wall.x-dx,z1:wall.z-dz,x2:wall.x+dx,z2:wall.z+dz,radius,kind:'retaining-wall-panel'}));
 }
 return Object.freeze({segments:Object.freeze(segments),circles:Object.freeze([])});
}
