// Low-profile civic identity monuments for destination landmark forecourts.
const finite=Number.isFinite;
const TYPES=new Set(['lookout','heritage-arch','observatory']);
export function createOpenWorldLandmarkMonumentPlan(forecourts,{maxMonuments=24,offset=0}={}){
 if(!Array.isArray(forecourts)||!finite(offset)||offset<0||offset>12||!Number.isInteger(maxMonuments)||maxMonuments<0||maxMonuments>80)throw new RangeError('Landmark monument settings are invalid');
 const monuments=[];
 for(const f of forecourts){
  if(monuments.length>=maxMonuments)break;
  if(!f||!TYPES.has(f.landmarkType)||![f.x,f.z,f.yaw,f.width,f.depth].every(finite))continue;
  const forwardX=Math.sin(f.yaw),forwardZ=Math.cos(f.yaw),distance=f.depth*.18+offset;
  const x=f.x-forwardX*distance,z=f.z-forwardZ*distance;
  monuments.push(Object.freeze({x,z,yaw:f.yaw,landmarkType:f.landmarkType,
   baseWidth:2.4,baseDepth:1.8,baseHeight:.34,
   slabWidth:1.35,slabDepth:.34,slabHeight:2.35,
   capWidth:1.65,capDepth:.5,capHeight:.22
  }));
 }
 return Object.freeze({monuments:Object.freeze(monuments),monumentCount:monuments.length,
  truncated:monuments.length===maxMonuments&&forecourts.length>monuments.length});
}
