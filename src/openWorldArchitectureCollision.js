// Oriented horizontal collision footprints for full-scale destination buildings.
const finite=Number.isFinite;
export function createOpenWorldArchitectureColliders(plan,{foundationMargin=.9,radius=.22,maxBuildings=40}={}){
 if(!plan||!Array.isArray(plan.buildings))throw new TypeError('Architecture plan must contain a buildings array');
 if(!finite(foundationMargin)||foundationMargin<0||!finite(radius)||radius<=0||!Number.isInteger(maxBuildings)||maxBuildings<0||maxBuildings>80)throw new RangeError('Architecture collision settings are invalid');
 const segments=[];
 for(const building of plan.buildings.slice(0,maxBuildings)){
  if(!building||![building.x,building.z,building.yaw,building.width,building.depth].every(finite)||building.width<=0||building.depth<=0)continue;
  const fx=Math.sin(building.yaw),fz=Math.cos(building.yaw),rx=Math.cos(building.yaw),rz=-Math.sin(building.yaw);
  const halfLength=building.depth*.5+foundationMargin,halfWidth=building.width*.5+foundationMargin,corners=[];
  for(const along of [-halfLength,halfLength])for(const side of [-halfWidth,halfWidth])corners.push({x:building.x+fx*along+rx*side,z:building.z+fz*along+rz*side});
  const order=[0,1,3,2];
  for(let i=0;i<4;i++){
   const a=corners[order[i]],b=corners[order[(i+1)%4]];
   segments.push(Object.freeze({x1:a.x,z1:a.z,x2:b.x,z2:b.z,radius,kind:'destination-building-foundation'}));
  }
 }
 return Object.freeze({segments:Object.freeze(segments),circles:Object.freeze([])});
}
