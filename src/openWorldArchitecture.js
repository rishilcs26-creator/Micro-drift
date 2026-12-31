// Destination-specific full-scale architecture kits for the eleven free-roam regions.
// Distinct roof silhouettes, facade grammar and material palettes use the shared
// static-box instancer so visual identity does not require per-building draw calls.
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
const PROFILES=Object.freeze({
 desk:Object.freeze({style:'alpine-lodge',wall:0x77786d,stone:0x414943,glass:0x78969a,roof:0x343d3b,warm:0x806247,dark:0x202a27,roofType:'gable',pitch:.48,chimney:true,porch:true,ribs:true}),
 pencil:Object.freeze({style:'coastal-modern',wall:0xd2cdbf,stone:0x7b8986,glass:0x668e98,roof:0xe5e2d8,warm:0x65898b,dark:0x33454a,roofType:'flat',balcony:true,roofPlant:true}),
 domino:Object.freeze({style:'canyon-adobe',wall:0xb17b52,stone:0x76513a,glass:0x566b6b,roof:0x956342,warm:0x80603f,dark:0x49372b,roofType:'parapet',porch:true,parapet:true}),
 watch:Object.freeze({style:'old-growth-cabin',wall:0x554d40,stone:0x3b4640,glass:0x718781,roof:0x29342f,warm:0x775438,dark:0x1c2823,roofType:'gable',pitch:.58,chimney:true,porch:true,ribs:true}),
 painter:Object.freeze({style:'lakeside-chalet',wall:0x92958a,stone:0x59635d,glass:0x77969a,roof:0x414b50,warm:0x806349,dark:0x293432,roofType:'gable',pitch:.48,chimney:true,balcony:true}),
 vinyl:Object.freeze({style:'sunset-mediterranean',wall:0xd2bd9b,stone:0x82715d,glass:0x6f9897,roof:0xa35e3d,warm:0xd1a36d,dark:0x473a30,roofType:'parapet',parapet:true,balcony:true}),
 carpenter:Object.freeze({style:'redwood-timber',wall:0x76533d,stone:0x4c4d43,glass:0x6f8986,roof:0x343b36,warm:0x9b7049,dark:0x292923,roofType:'gable',pitch:.62,chimney:true,porch:true,ribs:true}),
 scholar:Object.freeze({style:'heritage-brick',wall:0x8d5141,stone:0x5b5149,glass:0x6b858a,roof:0x383b40,warm:0xb08c65,dark:0x302e2b,roofType:'gable',pitch:.42,chimney:true,ribs:true}),
 mechanic:Object.freeze({style:'industrial-port',wall:0x667174,stone:0x394346,glass:0x8ba1a1,roof:0x414b4e,warm:0xb18b43,dark:0x20292c,roofType:'flat',ribs:true,loadingBays:true,roofPlant:true}),
 breakfast:Object.freeze({style:'golden-plains-farmstead',wall:0xa58d69,stone:0x71614c,glass:0x809596,roof:0x744c38,warm:0x967b50,dark:0x44372b,roofType:'gable',pitch:.52,porch:true,chimney:true}),
 attic:Object.freeze({style:'frontier-stone-lodge',wall:0x766d5c,stone:0x45473f,glass:0x6b8181,roof:0x383d3a,warm:0x92704b,dark:0x262a27,roofType:'gable',pitch:.6,chimney:true,porch:true,ribs:true})
});
export const OPEN_WORLD_ARCHITECTURE_IDS=Object.freeze(Object.keys(PROFILES));
export function getOpenWorldArchitectureProfile(destinationId='desk'){
 const id=PROFILES[destinationId]?destinationId:'desk';
 return Object.freeze({destinationId:id,...PROFILES[id]});
}
export function createOpenWorldArchitecturePlan({roads=[],districts=[],seed=1,destinationId='desk'}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Architecture roads and districts must be arrays');
 if(!Number.isInteger(seed))throw new TypeError('Architecture seed must be an integer');
 const architecture=getOpenWorldArchitectureProfile(destinationId),buildings=[];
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
   const angle=slot/24*Math.PI*2+hash(seed+index*97)*.0000003;
   const radius=25+(slot%3)*5,x=district.x+Math.cos(angle)*radius,z=district.z+Math.sin(angle)*radius;
   const yaw=angle+Math.PI/2,clearance=roadClearance(x,z,roads);
   if(clearance>=Math.hypot(spec.width,spec.depth)*.5+7)candidates.push({x,z,yaw,clearance});
  }
  candidates.sort((a,b)=>b.clearance-a.clearance);
  const chosen=[];
  for(const candidate of candidates){
   if(chosen.every(other=>Math.hypot(other.x-candidate.x,other.z-candidate.z)>=Math.max(spec.width,spec.depth)+5))chosen.push(candidate);
   if(chosen.length===spec.count)break;
  }
  chosen.forEach((site,index)=>buildings.push(Object.freeze({
   districtId:district.id,kind:district.kind,districtStyle:spec.style,style:architecture.style,
   x:site.x,z:site.z,yaw:site.yaw,width:spec.width*(index===0?1.2:1),
   depth:spec.depth,height:spec.height*(index===0?1.18:1),clearance:site.clearance
  })));
 });
 return Object.freeze({destinationId:architecture.destinationId,style:architecture.style,buildings:Object.freeze(buildings)});
}
export function buildOpenWorldArchitecture({plan,addBox,mat}){
 if(!plan||!Array.isArray(plan.buildings))throw new TypeError('A valid architecture plan is required');
 const p=PROFILES[plan.destinationId]||PROFILES.desk;
 const wall=mat(p.wall,.84,.035),stone=mat(p.stone,.9,.06),glass=mat(p.glass,.2,.52),
  roof=mat(p.roof,.5,.28),warm=mat(p.warm,.56,.22),dark=mat(p.dark,.88,.04);
 for(const b of plan.buildings){
  const {x,z,yaw,width:w,depth:d,height:h}=b;
  // Local depth is the along axis; local width is the side axis.
  const point=(along,side)=>[x+along*Math.sin(yaw)+side*Math.cos(yaw),z+along*Math.cos(yaw)-side*Math.sin(yaw)];
  addBox(w+1.8,.7,d+1.8,stone,x,.35,z,0,yaw,0);
  addBox(w,h,d,wall,x,.7+h/2,z,0,yaw,0);
  const roofBase=.7+h+.12;
  if(p.roofType==='gable'){
   const rise=w*.24*Math.sin(p.pitch||.48),roofY=roofBase+rise*.48;
   const [leftX,leftZ]=point(0,-w*.22),[rightX,rightZ]=point(0,w*.22);
   addBox(w*.58,.42,d+2.4,roof,leftX,roofY,leftZ,0,yaw,p.pitch||.48);
   addBox(w*.58,.42,d+2.4,roof,rightX,roofY,rightZ,0,yaw,-(p.pitch||.48));
   addBox(.48,.3,d+2.5,roof,x,roofBase+rise,z,0,yaw,0);
  }else{
   addBox(w+2,.48,d+2,roof,x,roofBase+.24,z,0,yaw,0);
   if(p.parapet){
    const [frontX,frontZ]=point(d*.5,0),[backX,backZ]=point(-d*.5,0);
    const [leftX,leftZ]=point(0,-w*.5),[rightX,rightZ]=point(0,w*.5);
    addBox(w+2.2,.85,.42,stone,frontX,roofBase+.82,frontZ,0,yaw,0);
    addBox(w+2.2,.85,.42,stone,backX,roofBase+.82,backZ,0,yaw,0);
    addBox(.42,.85,d+1.8,stone,leftX,roofBase+.82,leftZ,0,yaw,0);
    addBox(.42,.85,d+1.8,stone,rightX,roofBase+.82,rightZ,0,yaw,0);
   }
  }
  const [fx,fz]=point(0,w*.5+.12);
  addBox(w*.72,h*.48,.18,glass,fx,.7+h*.52,fz,0,yaw,0);
  for(const along of [-1,1]){
   const [px,pz]=point(along*d*.43,w*.5+.2);
   addBox(.62,h*.9,.48,stone,px,.7+h*.5,pz,0,yaw,0);
  }
  const [canopyX,canopyZ]=point(0,w*.5+1.2);
  addBox(w*.82,.32,2.6,warm,canopyX,3.2,canopyZ,0,yaw,0);
  if(p.porch){
   for(const along of [-1,1]){
    const [px,pz]=point(along*d*.36,w*.5+1.18);
    addBox(.28,3.2,.28,stone,px,1.62,pz,0,yaw,0);
   }
   addBox(w*.9,.22,2.9,roof,canopyX,4.86,canopyZ,0,yaw,0);
  }
  if(p.balcony){
   const [balX,balZ]=point(0,w*.5+.75);
   addBox(w*.88,.22,1.35,warm,balX,.7+h*.58,balZ,0,yaw,0);
   addBox(w*.88,.12,.12,stone,balX,.7+h*.58+.62,balZ,0,yaw,0);
  }
  if(p.ribs){
   const count=Math.max(3,Math.floor(d/3.8));
   for(let i=0;i<count;i++){
    const along=-d*.4+i*(d*.8/Math.max(1,count-1)),[rx,rz]=point(along,w*.5+.24);
    addBox(.16,h*.88,.2,stone,rx,.7+h*.5,rz,0,yaw,0);
   }
  }
  if(p.loadingBays){
   for(const along of [-1,1]){
    const [bx,bz]=point(along*d*.24,w*.5+.24);
    addBox(w*.28,h*.48,.16,dark,bx,.7+h*.31,bz,0,yaw,0);
    addBox(w*.3,.18,.28,warm,bx,.7+h*.57,bz,0,yaw,0);
   }
  }
  if(p.roofPlant){
   const [rx,rz]=point(-d*.22,0);
   addBox(w*.34,1.8,d*.3,dark,rx,.7+h+1.14,rz,0,yaw,0);
   const [sx,sz]=point(-d*.22,w*.18);
   addBox(w*.16,2.8,w*.16,stone,sx,.7+h+1.55,sz,0,yaw,0);
  }
  if(p.chimney){
   const [cx,cz]=point(-d*.22,-w*.28);
   addBox(1.25,3.2,1.35,stone,cx,roofBase+1.45,cz,0,yaw,0);
   addBox(1.65,.24,1.72,dark,cx,roofBase+3.08,cz,0,yaw,0);
  }
  if(b.kind==='tower'){
   const [tx,tz]=point(d*.28,0);
   addBox(2.2,5,2.2,warm,tx,.7+h+3.1,tz,0,yaw,0);
   addBox(w*.78,.28,d*.72,stone,x,.7+h+5.65,z,0,yaw,0);
  }
 }
 return plan.buildings.length;
}
