// Four independent tyre contact patches. Wheel order matches engine suspension:
// rear-left, front-left, rear-right, front-right.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function solveFourWheelContacts(state,{ramps=[],wheelbase=1.35,trackWidth=.96,wheelRadius=.28,terrainHeightAt=null}={}){
 const fx=Math.sin(state.yaw),fz=Math.cos(state.yaw),rx=-Math.cos(state.yaw),rz=Math.sin(state.yaw);
 const corners=[[-wheelbase*.5,-trackWidth*.5],[wheelbase*.5,-trackWidth*.5],[-wheelbase*.5,trackWidth*.5],[wheelbase*.5,trackWidth*.5]];
 return corners.map(([longitudinal,lateral])=>{
  const x=state.x+fx*longitudinal+rx*lateral,z=state.z+fz*longitudinal+rz*lateral;
  let height=typeof terrainHeightAt==='function'?terrainHeightAt(x,z):0,normalY=1;\n  const terrainSample=(px,pz)=>typeof terrainHeightAt==='function'?terrainHeightAt(px,pz):0;\n  const dxTerrain=(terrainSample(x+.08,z)-terrainSample(x-.08,z))/.16;\n  const dzTerrain=(terrainSample(x,z+.08)-terrainSample(x,z-.08))/.16;\n  normalY=1/Math.sqrt(1+dxTerrain*dxTerrain+dzTerrain*dzTerrain);
  for(const ramp of ramps){
   if(!ramp||![ramp.x,ramp.z,ramp.yaw,ramp.width,ramp.length,ramp.height].every(Number.isFinite))continue;
   const dx=x-ramp.x,dz=z-ramp.z;
   const along=dx*Math.sin(ramp.yaw)+dz*Math.cos(ramp.yaw)+ramp.length*.5;
   const across=dx*Math.cos(ramp.yaw)-dz*Math.sin(ramp.yaw);
   if(Math.abs(across)<=ramp.width*.5&&along>=0&&along<=ramp.length){
    const progress=along/ramp.length;height=Math.max(height,ramp.height*progress);
    normalY=1/Math.sqrt(1+(ramp.height/ramp.length)**2);
   }
  }
  const compression=clamp((height+wheelRadius-(state.height||0))*.72,.02,.145);
  const load=clamp(1+(compression-.075)*5,.15,1.65);
  return Object.freeze({x,z,height,normalY,compression,load});
 });
}
