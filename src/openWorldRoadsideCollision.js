// Static vehicle collision proxies for roadside poles and direction gantry supports.
const finite=Number.isFinite;
export function createOpenWorldRoadsideColliders({luminaires=[],gantries=[],lampRadius=.22,supportRadius=.48}={}){
 if(!Array.isArray(luminaires)||!Array.isArray(gantries))throw new TypeError('Roadside luminaires and gantries must be arrays');
 if(![lampRadius,supportRadius].every(finite)||lampRadius<=0||supportRadius<=0)throw new RangeError('Roadside collision radii must be positive and finite');
 const circles=[];
 for(const lamp of luminaires){
  if(!lamp||![lamp.x,lamp.z].every(finite))continue;
  circles.push(Object.freeze({x:lamp.x,z:lamp.z,radius:lampRadius,kind:'roadside-lamp-post'}));
 }
 for(const gantry of gantries){
  if(!gantry||![gantry.x,gantry.z,gantry.yaw,gantry.supportOffset].every(finite)||gantry.supportOffset<=0)continue;
  const lateralX=Math.cos(gantry.yaw)*gantry.supportOffset;
  const lateralZ=-Math.sin(gantry.yaw)*gantry.supportOffset;
  for(const side of [-1,1])circles.push(Object.freeze({x:gantry.x+lateralX*side,z:gantry.z+lateralZ*side,radius:supportRadius,kind:'direction-gantry-support'}));
 }
 return Object.freeze({segments:Object.freeze([]),circles:Object.freeze(circles)});
}
