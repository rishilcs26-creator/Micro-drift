// Full-scale destination architecture for free-roam worlds.
// Buildings are measured in metres and remain scenery-only.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const PALETTES=Object.freeze({
 desk:Object.freeze({wall:0x777b79,stone:0x343a3d,glass:0x78949a,roof:0x3a4144,warm:0xb18a58,dark:0x1c2428,roofStyle:'gable',detailStyle:'porch',windowStyle:'ribbon'}),
 pencil:Object.freeze({wall:0xb8b0a0,stone:0x777b70,glass:0x6f9ca8,roof:0x344a58,warm:0xd1a46b,dark:0x28363a,roofStyle:'flat',detailStyle:'balcony',windowStyle:'panoramic'}),
 domino:Object.freeze({wall:0xb8794d,stone:0x75452f,glass:0x78949a,roof:0x713e2e,warm:0xd49a57,dark:0x392b24,roofStyle:'parapet',detailStyle:'chimney',windowStyle:'punched'}),
 watch:Object.freeze({wall:0x4d5a4c,stone:0x303b35,glass:0x6e8980,roof:0x26332d,warm:0x92734d,dark:0x1c2924,roofStyle:'cabin',detailStyle:'timber',windowStyle:'vertical'}),
 painter:Object.freeze({wall:0x9dada7,stone:0x667b7b,glass:0x79a5b0,roof:0x465c68,warm:0xb8a16f,dark:0x263b43,roofStyle:'pavilion',detailStyle:'balcony',windowStyle:'clerestory'}),
 vinyl:Object.freeze({wall:0xc6a879,stone:0x96764e,glass:0x76a6ae,roof:0x6d5540,warm:0xd39a61,dark:0x493a2d,roofStyle:'mediterranean',detailStyle:'porch',windowStyle:'bay'}),
 carpenter:Object.freeze({wall:0x795b42,stone:0x51463a,glass:0x78999a,roof:0x303c35,warm:0xa77a4b,dark:0x252a24,roofStyle:'timber',detailStyle:'porch',windowStyle:'corner'}),
 scholar:Object.freeze({wall:0x925b49,stone:0x66564c,glass:0x75969a,roof:0x41484c,warm:0xc19a67,dark:0x302c2a,roofStyle:'heritage',detailStyle:'cornice',windowStyle:'arched'}),
 mechanic:Object.freeze({wall:0x737c80,stone:0x444e52,glass:0x7899a6,roof:0x303a40,warm:0x9b8b6e,dark:0x20292e,roofStyle:'industrial',detailStyle:'loading',windowStyle:'industrial'}),
 breakfast:Object.freeze({wall:0xb6a17b,stone:0x85765d,glass:0x8ba5a0,roof:0x66604d,warm:0xc89c60,dark:0x3b3930,roofStyle:'barn',detailStyle:'loft',windowStyle:'farm'}),
 attic:Object.freeze({wall:0x777d82,stone:0x454c52,glass:0x7898a5,roof:0x303a45,warm:0xb18a61,dark:0x222c34,roofStyle:'frontier',detailStyle:'chimney',windowStyle:'slit'})
});
const WINDOW_LAYOUTS=Object.freeze({
 ribbon:Object.freeze({offsets:Object.freeze([-.28,.28]),width:.22,height:.26,centerY:.66,projection:0}),
 panoramic:Object.freeze({offsets:Object.freeze([-.25,.25]),width:.29,height:.42,centerY:.59,projection:.04}),
 punched:Object.freeze({offsets:Object.freeze([-.32,.32]),width:.15,height:.3,centerY:.59,projection:0}),
 vertical:Object.freeze({offsets:Object.freeze([-.25,.25]),width:.13,height:.54,centerY:.6,projection:0}),
 clerestory:Object.freeze({offsets:Object.freeze([-.32,.32]),width:.19,height:.2,centerY:.79,projection:0}),
 bay:Object.freeze({offsets:Object.freeze([-.27,.27]),width:.2,height:.4,centerY:.6,projection:.38}),
 corner:Object.freeze({offsets:Object.freeze([-.32,.32]),width:.2,height:.34,centerY:.61,projection:.08}),
 arched:Object.freeze({offsets:Object.freeze([-.28,.28]),width:.18,height:.36,centerY:.61,projection:0}),
 industrial:Object.freeze({offsets:Object.freeze([-.35,.35]),width:.14,height:.26,centerY:.68,projection:0}),
 farm:Object.freeze({offsets:Object.freeze([-.3,.3]),width:.2,height:.3,centerY:.61,projection:0}),
 slit:Object.freeze({offsets:Object.freeze([-.28,.28]),width:.25,height:.12,centerY:.73,projection:0})
});
export function getOpenWorldArchitectureWindowLayout(destinationId='desk',width=20,height=10){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw new RangeError('Architecture window dimensions must be positive finite numbers');
 const palette=PALETTES[destinationId]||DEFAULT_PALETTE,layout=WINDOW_LAYOUTS[palette.windowStyle]||WINDOW_LAYOUTS.ribbon;
 return Object.freeze(layout.offsets.map(offset=>Object.freeze({
  along:offset*width,width:layout.width*width,height:layout.height*height,centerY:.7+layout.centerY*height,
  projection:layout.projection,style:palette.windowStyle
 })));
}
const DEFAULT_PALETTE=PALETTES.desk;
export function getOpenWorldArchitecturePalette(destinationId='desk'){
 const id=Object.hasOwn(PALETTES,destinationId)?destinationId:'desk';
 return Object.freeze({destinationId:id,...PALETTES[id]});
}
const clampRoad=(v,a,b)=>Math.max(a,Math.min(b,v));
const roadClearance=(x,z,roads)=>{
 let best=Infinity;
 for(const road of roads){
  const dx=Math.sin(road.yaw)*road.length/2,dz=Math.cos(road.yaw)*road.length/2;
  const ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz,rx=bx-ax,rz=bz-az,l2=rx*rx+rz*rz;
  const t=l2?clampRoad(((x-ax)*rx+(z-az)*rz)/l2,0,1):0;
  best=Math.min(best,Math.hypot(x-ax-rx*t,z-az-rz*t)-road.width/2);
 }
 return best;
};
const hash=(n)=>{let x=Math.imul(n^0x9e3779b9,0x85ebca6b);x^=x>>>13;return x>>>0;};
export function createOpenWorldArchitecturePlan({roads=[],districts=[],seed=1,destinationId='desk'}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Architecture roads and districts must be arrays');
 if(!Number.isInteger(seed))throw new TypeError('Architecture seed must be an integer');
 const palette=getOpenWorldArchitecturePalette(destinationId),buildings=[];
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
   if(clearance>=Math.hypot(spec.width,spec.depth)*.5+7)candidates.push({x,z,yaw,clearance,angle});
  }
  candidates.sort((a,b)=>b.clearance-a.clearance);
  const chosen=[];
  for(const candidate of candidates){
   if(chosen.every(other=>Math.hypot(other.x-candidate.x,other.z-candidate.z)>=Math.max(spec.width,spec.depth)+5))chosen.push(candidate);
   if(chosen.length===spec.count)break;
  }
  chosen.forEach((site,buildingIndex)=>buildings.push(Object.freeze({
   districtId:district.id,kind:district.kind,style:spec.style,x:site.x,z:site.z,yaw:site.yaw,
   width:spec.width*(buildingIndex===0?1.2:1),depth:spec.depth,height:spec.height*(buildingIndex===0?1.18:1),
   clearance:site.clearance
  })));
 });
 return Object.freeze({destinationId:palette.destinationId,palette,buildings:Object.freeze(buildings)});
}
export function buildOpenWorldArchitecture({plan,addBox,mat}){
 if(!plan||!Array.isArray(plan.buildings))throw new TypeError('A valid architecture plan is required');
 const palette=plan.palette||DEFAULT_PALETTE;
 const wall=mat(palette.wall,.82,.04),stone=mat(palette.stone,.88,.08),glass=mat(palette.glass,.22,.58),
  roof=mat(palette.roof,.48,.42),warm=mat(palette.warm,.5,.36),dark=mat(palette.dark,.9,.04);
 for(const b of plan.buildings){
  const {x,z,yaw,width:w,depth:d,height:h}=b,c=Math.cos(yaw),s=Math.sin(yaw);
  const point=(along,side)=>[x+along*s+side*c,z+along*c-side*s];
  addBox(w+1.8,.7,d+1.8,stone,x,.35,z,0,yaw,0);
  addBox(w,h,d,wall,x,.7+h/2,z,0,yaw,0);
  addBox(w+2,.48,d+2,roof,x,.7+h+.24,z,0,yaw,0);
  if(['gable','cabin','pavilion','mediterranean','timber','barn','frontier'].includes(palette.roofStyle)){
   for(const side of [-1,1]){
    const [rx,rz]=point(side*(w+2)*.25,0);
    addBox((w+2)*.56,.34,d+2,roof,rx,.7+h+.48,rz,0,yaw,side*.24);
   }
   addBox(.42,.42,d+2.2,warm,x,.7+h+.78,z,0,yaw,0);
  }else if(palette.roofStyle==='parapet'||palette.roofStyle==='heritage'){
   for(const side of [-1,1]){
    const [px,pz]=point(side*(w*.5),0);addBox(.42,1.15,d+1.2,stone,px,.7+h+.68,pz,0,yaw,0);
   }
   for(const side of [-1,1]){
    const [px,pz]=point(0,side*(d*.5));addBox(w+1.2,.8,.42,stone,px,.7+h+.5,pz,0,yaw,0);
   }
  }else{
   for(const side of [-1,1]){
    const [px,pz]=point(side*(w*.5),0);addBox(.32,.72,d+1,stone,px,.7+h+.56,pz,0,yaw,0);
   }
  }
  const windows=getOpenWorldArchitectureWindowLayout(plan.destinationId||'desk',w,h);
  for(const window of windows){
   const [fx,fz]=point(window.along,d/2+.12+window.projection),wy=window.centerY,ww=window.width,wh=window.height,frame=.22;
   addBox(ww,wh,.16,glass,fx,wy,fz,0,yaw,0);
   for(const side of [-1,1]){
    const [jx,jz]=point(window.along+side*(ww*.5+frame*.5),d/2+.22+window.projection);
    addBox(frame,wh+frame*2,.24,warm,jx,wy,jz,0,yaw,0);
   }
   for(const edge of [-1,1]){
    const [tx,tz]=point(window.along,d/2+.22+window.projection);
    addBox(ww+frame*2,frame,.24,stone,tx,wy+edge*(wh*.5+frame*.5),tz,0,yaw,0);
   }
   if(window.style==='industrial'||window.style==='farm'){
    const [mx,mz]=point(window.along,d/2+.25+window.projection);
    addBox(.12,wh,.26,warm,mx,wy,mz,0,yaw,0);
    addBox(ww,.12,.26,warm,mx,wy,mz,0,yaw,0);
   }
   if(window.style==='arched'){
    const [hx,hz]=point(window.along,d/2+.24);
    addBox(ww+frame*2,.18,.24,warm,hx,wy+wh*.5+frame,hz,0,yaw,0);
   }
  }
  const doorSide=palette.windowStyle==='industrial'?.34:palette.windowStyle==='farm'?.34:-.34;
  const [doorX,doorZ]=point(doorSide*w,d/2+.23);
  addBox(w*.18,h*.44,.2,dark,doorX,.7+h*.22,doorZ,0,yaw,0);
  const [lintelX,lintelZ]=point(doorSide*w,d/2+.24);
  addBox(w*.2,.28,.24,warm,lintelX,.7+h*.45,lintelZ,0,yaw,0);
  for(const side of [-1,1]){
   const [px,pz]=point(side*(w*.43),d/2+.2);
   addBox(.62,h*.9,.48,stone,px,.7+h*.5,pz,0,yaw,0);
  }
  const [canopyX,canopyZ]=point(0,d/2+1.2);
  addBox(w*.82,.32,2.6,warm,canopyX,3.2,canopyZ,0,yaw,0);
  {const [rx,rz]=point(-w*.22,0);addBox(w*.34,1.8,d*.3,dark,rx,.7+h+1.14,rz,0,yaw,0);}
  if(palette.detailStyle==='timber'){
   for(let rib=-1;rib<=1;rib++){const [rx,rz]=point(rib*w*.28,d/2+.24);addBox(.24,h*.86,.22,warm,rx,.7+h*.5,rz,0,yaw,0);}
  }
  if(palette.detailStyle==='porch'||palette.detailStyle==='loading'){
   const [porchX,porchZ]=point(0,d/2+2.1);addBox(w*.92,.24,2.2,stone,porchX,3.65,porchZ,0,yaw,0);
   for(const side of [-1,1]){const [px,pz]=point(side*w*.4,d/2+2.1);addBox(.28,3.1,.28,stone,px,2.05,pz,0,yaw,0);}
  }
  if(palette.detailStyle==='balcony'){
   const [bx,bz]=point(0,d/2+.72);addBox(w*.66,.22,1.3,stone,bx,.7+h*.42,bz,0,yaw,0);
   for(let rail=0;rail<5;rail++){const [rx,rz]=point((rail/4-.5)*w*.66,d/2+1.2);addBox(.08,.78,.08,warm,rx,.7+h*.42+.42,rz,0,yaw,0);}
  }
  if(palette.detailStyle==='cornice'){
   const [cx,cz]=point(0,d/2+.34);addBox(w+1.1,.36,.38,warm,cx,.7+h-.45,cz,0,yaw,0);
  }
  if(palette.detailStyle==='loft'){
   const [lx,lz]=point(0,d/2+.22);addBox(w*.48,.34,.22,dark,lx,.7+h*.72,lz,0,yaw,0);
  }
  if(palette.detailStyle==='chimney'){
   const [cx,cz]=point(w*.3,-d*.2);addBox(1.5,4,1.5,stone,cx,.7+h+1.7,cz,0,yaw,0);
  }
  if(palette.detailStyle==='loading'){
   const [dx,dz]=point(0,d/2+.18);addBox(w*.58,h*.58,.2,dark,dx,.7+h*.34,dz,0,yaw,0);
  }
  if(b.kind==='tower'){
   {const [tx,tz]=point(w*.28,0);addBox(2.2,5,2.2,warm,tx,.7+h+3.1,tz,0,yaw,0);}
  }
 }
 return plan.buildings.length;
}
