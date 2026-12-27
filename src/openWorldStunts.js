// Four free-roam stunt pads are placed in the route-clear destination pockets.
// Each remains scenery-only: no hidden walls or steering automation are introduced.
const PROFILES=Object.freeze([
 {id:'kicker',width:7.2,length:6.4,height:.82,radius:5.2,clearance:1.65,minSpeed:3.5},
 {id:'tabletop',width:6.2,length:5.2,height:.58,radius:4.6,clearance:1.25,minSpeed:3.2},
 {id:'launch',width:8.2,length:7.2,height:1.05,radius:5.8,clearance:2.05,minSpeed:4.2},
 {id:'mini',width:5.6,length:4.8,height:.48,radius:4.2,clearance:1.05,minSpeed:3.0}
]);
export function createOpenWorldStuntPlan(districts){
 if(!Array.isArray(districts)||districts.length<4)throw new TypeError('Four open-world stunt pockets are required');
 const sites=districts.slice(0,4);
 if(sites.some(site=>!site||!Number.isFinite(site.x)||!Number.isFinite(site.z)))throw new TypeError('Stunt pockets require finite coordinates');
 for(let i=0;i<sites.length;i++)for(let j=i+1;j<sites.length;j++){
  if(Math.hypot(sites[i].x-sites[j].x,sites[i].z-sites[j].z)<1)throw new TypeError('Stunt pockets must use distinct pockets');
 }
 return Object.freeze(sites.map((site,index)=>{
  const yaw=Math.atan2(-site.x,-site.z);
  return Object.freeze({...PROFILES[index],x:site.x,z:site.z,yaw,approachX:site.x-Math.sin(yaw)*14,approachZ:site.z-Math.cos(yaw)*14});
 }));
}
