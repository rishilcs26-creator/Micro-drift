// Full-scale destination architecture for free-roam worlds.
 // Buildings are measured in metres and remain scenery-only.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const roadClearance=(x,z,roads)=>{
 let best=Infinity;
 for(const road of roads){
  const dx=Math.sin(road.yaw)*road.length/2,dz=Math.cos(road.yaw)*road.length/2;
  const ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz,rx=bx-ax,rz=bz-az,l2=rx*rx+rz*rz;
  const t=l2?clamp(((x-ax)*rx+(z-az)*rz)/l2,0,1):0;
  best=Math.min(best,Math.hypot(x-ax-rx*t,z-az-rz*t)-road.width/2);
 }
 return best;
};
const hash=n=>{let x=Math.imul(n^0x9e3779b9,0x85ebca6b);x^=x>>>13;return x>>>0;};
const footprintRadius=(width,depth)=>Math.hypot(width,depth)*.5;
export function createOpenWorldArchitecturePlan({roads=[],districts=[],seed=1}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Architecture roads and districts must be arrays');
 if(!Number.isInteger(seed))throw new TypeError('Architecture seed must be an integer');
 for(const road of roads)if(!road||![road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite)||road.length<0||road.width<0)throw new TypeError('Architecture road descriptors must be finite');
 const buildings=[];
 const specs={
  garage:{count:3,width:18,depth:22,height:10,style:'industrial'},
  tower:{count:2,width:16,depth:18,height:34,style:'civic'},
  garden:{count:3,width:13,depth:16,height:7,style:'pavilion'},
  stunt:{count:2,width:18,depth:20,height:9,style:'industrial'}
 };
 districts.forEach((district,index)=>{
  if(!Number.isFinite(district.x)||!Number.isFinite(district.z))return;
  const spec=specs[district.kind]||specs.garage,candidates=[];
  for(let slot=0;slot<24;slot++){
   const angle=(slot/24)*Math.PI*2+(hash(seed+index*97)*.0000003);
   const radius=25+(slot%3)*5,x=district.x+Math.cos(angle)*radius,z=district.z+Math.sin(angle)*radius;
   const yaw=angle+Math.PI/2,clearance=roadClearance(x,z,roads);
   // Reserve clearance for the largest facade variant before choosing a site.
   const maxFootprint=footprintRadius(spec.width*1.2+2,spec.depth+3.5);
   if(clearance>=maxFootprint+7)candidates.push({x,z,yaw,clearance,angle});
  }
  candidates.sort((a,b)=>b.clearance-a.clearance);
  const chosen=[];
  for(const candidate of candidates){
   const candidateRadius=footprintRadius(spec.width*1.2+2,spec.depth+3.5);
   const localClear=chosen.every(other=>Math.hypot(other.x-candidate.x,other.z-candidate.z)>=candidateRadius+other.radius+5);
   const globalClear=buildings.every(other=>Math.hypot(other.x-candidate.x,other.z-candidate.z)>=candidateRadius+footprintRadius(other.width+2,other.depth+3.5)+5);
   if(localClear&&globalClear)chosen.push({...candidate,radius:candidateRadius});
   if(chosen.length===spec.count)break;
  }
  chosen.forEach((site,buildingIndex)=>{
   const width=spec.width*(buildingIndex===0?1.2:1),height=spec.height*(buildingIndex===0?1.18:1);
   buildings.push(Object.freeze({
    districtId:district.id,kind:district.kind,style:spec.style,x:site.x,z:site.z,yaw:site.yaw,
    width,depth:spec.depth,height,clearance:site.clearance
   }));
  });
 });
 return Object.freeze({buildings:Object.freeze(buildings)});
}
export function buildOpenWorldArchitecture({plan,addBox,mat}){
 if(!plan||!Array.isArray(plan.buildings))throw new TypeError('A valid architecture plan is required');
 const wall=mat(0x777b79,.82,.04),stone=mat(0x343a3d,.88,.08),glass=mat(0x78949a,.22,.58),
  roof=mat(0x3a4144,.48,.42),warm=mat(0xb18a58,.5,.36),dark=mat(0x1c2428,.9,.04);
 for(const b of plan.buildings){
  const {x,z,yaw,width:w,depth:d,height:h}=b;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const point=(along,side)=>[x+along*s+side*c,z+along*c-side*s];
  addBox(w+1.8,.7,d+1.8,stone,x,.35,z,0,yaw,0);
  addBox(w,h,d,wall,x,.7+h/2,z,0,yaw,0);
  addBox(w+2,.48,d+2,roof,x,.7+h+.24,z,0,yaw,0);
  {const [fx,fz]=point(0,d/2+.1);addBox(w*.72,h*.48,.18,glass,fx,.7+h*.52,fz,0,yaw,0);}
  // Deep vertical piers and a continuous canopy create a readable full-size facade.
  for(const side of [-1,1]){
   const [px,pz]=point(side*(w*.43),d/2+.2);
   addBox(.62,h*.9,.48,stone,px,.7+h*.5,pz,0,yaw,0);
  }
  const [canopyX,canopyZ]=point(0,d/2+1.2);
  addBox(w*.82,.32,2.6,warm,canopyX,3.2,canopyZ,0,yaw,0);
  // A restrained roof plant room and service stack break the skyline.
  {const [rx,rz]=point(-w*.22,0);addBox(w*.34,1.8,d*.3,dark,rx,.7+h+1.14,rz,0,yaw,0);}
  if(b.kind==='tower'){
   {const [tx,tz]=point(w*.28,0);addBox(2.2,5,2.2,warm,tx,.7+h+3.1,tz,0,yaw,0);}
  }
 }
 return plan.buildings.length;
}
