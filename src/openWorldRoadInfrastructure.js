// Full-size roadside safety infrastructure for free-roam streets.
// Barriers are visual-only and deliberately remain outside the drivable corridor.
const finiteRoad=r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>0&&r.width>0;
export function createRoadBarrierPlan(roads,{maxSegments=180,segmentLength=12,offset=1.65,minRoadLength=34}={}){
 if(!Array.isArray(roads))throw new TypeError('Road segments are required');
 if(!Number.isInteger(maxSegments)||maxSegments<0||maxSegments>600||!Number.isFinite(segmentLength)||segmentLength<4||!Number.isFinite(offset)||offset<.5||!Number.isFinite(minRoadLength)||minRoadLength<0)throw new RangeError('Road barrier dimensions are invalid');
 const candidates=[];
 roads.forEach((road,source)=>{
  if(!finiteRoad(road)||road.length<minRoadLength)return;
  const count=Math.max(1,Math.ceil(road.length/segmentLength)),length=road.length/count;
  for(let i=0;i<count;i++){
   const along=-road.length/2+(i+.5)*length;
   for(const side of [-1,1]){
    const distance=road.width/2+offset;
    candidates.push(Object.freeze({
     x:road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*distance*side,
     z:road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*distance*side,
     yaw:road.yaw,length,side,source,roadClearance:offset
    }));
   }
  }
 });
 // Prefer longer road segments first, then cap total static geometry deterministically.
 candidates.sort((a,b)=>b.length-a.length||a.source-b.source||a.side-b.side);
 return Object.freeze(candidates.slice(0,maxSegments));
}
export function buildRoadBarriers({roads,plan=null,accent=0xd2d5d4,addBox,mat,maxSegments=180,segmentLength=12,offset=1.65}){
 if(typeof addBox!=='function'||typeof mat!=='function')throw new TypeError('Road barriers require box and material factories');
 const barrierPlan=plan??createRoadBarrierPlan(roads,{maxSegments,segmentLength,offset});
 if(!Array.isArray(barrierPlan))throw new TypeError('Road barrier render plan must be an array');
 const steel=mat(0x596268,.42,.72),cap=mat(accent,.32,.48),base=mat(0x242a2e,.78,.28);
 for(const item of barrierPlan){
  const {x,z,yaw,length}=item;
  addBox(.34,.16,length,base,x,.08,z,0,yaw,0);
  addBox(.2,.48,length,steel,x,.68,z,0,yaw,0);
  addBox(.24,.09,length,cap,x,.965,z,0,yaw,0);
  const posts=Math.max(2,Math.floor(length/4));
  for(let i=0;i<=posts;i++){
   const along=-length/2+i*length/posts,px=x+Math.sin(yaw)*along,pz=z+Math.cos(yaw)*along;
   addBox(.18,.82,.2,steel,px,.5,pz,0,yaw,0);
  }
 }
 return barrierPlan.length;
}
