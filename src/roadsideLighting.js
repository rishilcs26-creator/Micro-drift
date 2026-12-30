// Build 2.38: route-relative miniature lamp posts and shielded luminaires.
// All output is scenery only and remains outside the racing surface and collision data.
export function createRoadsideLightingPlan(roads,{maxLights=28,spacing=72,shoulderOffset=6.5,minSpacing=30}={}){
 if(!Array.isArray(roads))throw new TypeError('Road segments are required for roadside lighting');
 if(!Number.isFinite(maxLights)||maxLights<0||!Number.isFinite(spacing)||spacing<12||!Number.isFinite(shoulderOffset)||shoulderOffset<=0)throw new RangeError('Roadside lighting dimensions are invalid');
 const candidates=[];
 for(let index=0;index<roads.length;index++){
  const road=roads[index];
  if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<18||road.width<=0)continue;
  const samples=Math.max(1,Math.floor(road.length/spacing));
  for(let sample=0;sample<samples;sample++){
   const along=-road.length*.5+(sample+.5)*(road.length/samples);
   const side=((index+sample)%2===0)?1:-1,offset=road.width*.5+shoulderOffset;
   const x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*offset*side;
   const z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*offset*side;
   candidates.push({x,z,yaw:road.yaw,side,roadClearance:shoulderOffset,source:index});
  }
 }
 candidates.sort((a,b)=>a.source-b.source);
 const chosen=[];
 for(const item of candidates){
  if(chosen.every(other=>Math.hypot(other.x-item.x,other.z-item.z)>=minSpacing))chosen.push(Object.freeze(item));
  if(chosen.length>=maxLights)break;
 }
 return Object.freeze(chosen);
}
export function buildRoadsideLighting({roads,plan:providedPlan,addBox,mat,maxLights=28,spacing=72,shoulderOffset=6.5}){
 if(typeof addBox!=='function'||typeof mat!=='function')throw new TypeError('Roadside lighting requires box and material factories');
 const plan=Array.isArray(providedPlan)?providedPlan:createRoadsideLightingPlan(roads,{maxLights,spacing,shoulderOffset});
 const dark=mat(0x252a2d,.56,.62),metal=mat(0x68777c,.38,.72),housing=mat(0x30373a,.42,.58),lens=mat(0xf2dba1,.22,.12);
 for(const lamp of plan){
  const {x,z,yaw,side}=lamp,c=Math.cos(yaw),s=Math.sin(yaw);
  const box=(w,h,d,m,px,py,pz,ry=0)=>addBox(w,h,d,m,px,py,pz,0,ry,0);
  box(.72,.18,.72,dark,x,.09,z);
  box(.22,5.6,.22,metal,x,2.9,z);
  const armX=x+c*side*.72,armZ=z-s*side*.72;
  box(1.55,.16,.18,metal,armX,5.48,armZ,yaw);
  const headX=x+c*side*1.38,headZ=z-s*side*1.38;
  box(.92,.3,.62,housing,headX,5.28,headZ,yaw);
  box(.64,.045,.4,lens,headX,5.105,headZ,yaw);
 }
 return plan.length;
}
