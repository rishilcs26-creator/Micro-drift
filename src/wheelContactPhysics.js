// Four independent tyre contact patches. Wheel order matches engine suspension:
// rear-left, front-left, rear-right, front-right.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const positive=(value,fallback)=>Number.isFinite(value)&&value>0?value:fallback;

export function solveFourWheelContacts(state={},{
 ramps=[],wheelbase=1.35,trackWidth=.96,wheelRadius=.28,terrainHeightAt=null
}={}){
 const x0=finite(state.x,0),z0=finite(state.z,0),yaw=finite(state.yaw,0);
 const sample=(x,z)=>{
  if(typeof terrainHeightAt!=='function')return 0;
  try{return finite(terrainHeightAt(x,z),0);}catch{return 0;}
 };
 const vehicleHeight=finite(state.height,0)+sample(x0,z0);
 const safeWheelbase=positive(wheelbase,1.35),safeTrack=positive(trackWidth,.96),safeRadius=positive(wheelRadius,.28);
 const fx=Math.sin(yaw),fz=Math.cos(yaw),rx=-Math.cos(yaw),rz=Math.sin(yaw);
 const corners=[[-safeWheelbase*.5,-safeTrack*.5],[safeWheelbase*.5,-safeTrack*.5],[-safeWheelbase*.5,safeTrack*.5],[safeWheelbase*.5,safeTrack*.5]];
 const validRamps=Array.isArray(ramps)?ramps:[];
 return corners.map(([longitudinal,lateral])=>{
  const x=x0+fx*longitudinal+rx*lateral,z=z0+fz*longitudinal+rz*lateral;
  let height=sample(x,z);
  const dxTerrain=(sample(x+.08,z)-sample(x-.08,z))/.16;
  const dzTerrain=(sample(x,z+.08)-sample(x,z-.08))/.16;
  let normalY=1/Math.sqrt(1+dxTerrain*dxTerrain+dzTerrain*dzTerrain);
  for(const ramp of validRamps){
   if(!ramp||![ramp.x,ramp.z,ramp.yaw,ramp.width,ramp.length,ramp.height].every(Number.isFinite)||ramp.width<=0||ramp.length<=0||ramp.height<0)continue;
   const dx=x-ramp.x,dz=z-ramp.z;
   const along=dx*Math.sin(ramp.yaw)+dz*Math.cos(ramp.yaw)+ramp.length*.5;
   const across=dx*Math.cos(ramp.yaw)-dz*Math.sin(ramp.yaw);
   if(Math.abs(across)<=ramp.width*.5&&along>=0&&along<=ramp.length){
    const rampHeight=sample(ramp.x,ramp.z)+ramp.height*(along/ramp.length);
    // Keep the normal aligned with whichever surface actually supplies contact.
    if(rampHeight>=height){
     height=rampHeight;
     normalY=1/Math.sqrt(1+(ramp.height/ramp.length)**2);
    }
   }
  }
  const compression=clamp((height+safeRadius-vehicleHeight)*.42,.02,.145);
  const load=clamp(1+(compression-.075)*5,.15,1.65);
  return Object.freeze({x,z,height,normalY,compression,load});
 });
}
