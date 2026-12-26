// Build 2.35: coherent destination districts, planned from each route footprint.
// Districts are scenery-only: they are deliberately excluded from road colliders.
const PALETTES={
 desk:[0x5a4636,0x9a7652,0xd2b98f,0x303943],pencil:[0x354c57,0xd5ad4f,0xe5d9bd,0x9b453b],
 domino:[0x49352d,0xb34b39,0xe3d4b8,0x302a27],watch:[0x283d35,0xb18b4c,0xd8bd7d,0x26302f],
 painter:[0x51473f,0x8d668d,0xe2b34e,0x3e5665],vinyl:[0x28252c,0x78517c,0xd2a05e,0x3c4149],
 carpenter:[0x543a28,0x9b7045,0xc9a16a,0x39413c],scholar:[0x463225,0x68764e,0xd0b77f,0x39404a],
 mechanic:[0x343a3d,0x687980,0xd7b64e,0x252a2d],breakfast:[0x77664f,0xb64d3e,0xe7d8bd,0x48515a],
 attic:[0x60472f,0x9a754a,0xd6a33d,0x42362d]
};
const segmentDistance=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l)):0;return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
function routeClearance(x,z,route){let best={distance:Infinity,yaw:0};for(let i=0;i<route.length;i++){const a=route[i],b=route[(i+1)%route.length],d=segmentDistance(x,z,a,b);if(d<best.distance)best={distance:d,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};}return best;}
export function createDistrictPlan(route,laneWidth=7,architectureSites=[]){
 if(!Array.isArray(route)||route.length<3)throw new TypeError('District planning needs a closed route with at least three points');
 if(!Number.isFinite(laneWidth)||laneWidth<=0)throw new RangeError('Lane width must be positive');
 const xs=route.map(p=>p[0]),zs=route.map(p=>p[1]),margin=Math.max(58,laneWidth*8),step=14;
 const minX=Math.min(...xs)-margin,maxX=Math.max(...xs)+margin,minZ=Math.min(...zs)-margin,maxZ=Math.max(...zs)+margin;
 const candidates=[];
 for(let x=minX;x<=maxX;x+=step)for(let z=minZ;z<=maxZ;z+=step){
  const near=routeClearance(x,z,route);
  if(near.distance<Math.max(24,laneWidth/2+18))continue;
  if(architectureSites.some(site=>Math.hypot(site.x-x,site.z-z)<52))continue;
  candidates.push({x,z,yaw:near.yaw,clearance:near.distance});
 }
 candidates.sort((a,b)=>b.clearance-a.clearance);
 const sites=[];
 for(const c of candidates){
  if(sites.every(s=>Math.hypot(s.x-c.x,s.z-c.z)>=46))sites.push(c);
  if(sites.length===5)break;
 }
 if(sites.length!==5)throw new Error('Could not fit five distinct road-clear districts inside this map footprint');
 return Object.freeze(sites.map((s,index)=>Object.freeze({...s,id:['market','workshop','residential','landmark','service'][index],footprint:30})));
}
export function buildMapDistricts({id,route,laneWidth=7,architectureSites=[],addBox,mat}){
 const [wall,roof,trim,shadow]=PALETTES[id]||PALETTES.desk,sites=createDistrictPlan(route,laneWidth,architectureSites);
 const wallMat=mat(wall,.82,.04),roofMat=mat(roof,.7,.12),trimMat=mat(trim,.42,.48),metalMat=mat(0x62696c,.38,.72),darkMat=mat(shadow,.94,.02),glassMat=mat(0x91aeb1,.24,.52);
 const box=(w,h,d,m,x,y,z,rx=0,ry=0,rz=0)=>addBox(w,h,d,m,x,y,z,rx,ry,rz);
 for(let index=0;index<sites.length;index++){
  const site=sites[index],{x,z,yaw}=site,c=Math.cos(yaw),s=Math.sin(yaw);
  const point=(a,b)=>[x+a*s+b*c,z+a*c-b*s];
  // A bounded plaza ties each cluster together instead of scattering isolated props.
  box(30,.22,24,darkMat,x,.02,z,0,yaw,0);
  box(27,.08,21,trimMat,x,.17,z,0,yaw,0);
  for(const side of [-1,1])for(const along of [-10,0,10]){
   const [px,pz]=point(along,side*10);box(2.4,.12,.22,roofMat,px,.29,pz,0,yaw,0);
  }
  const buildings=[
   {a:-8,b:-5,w:9,d:8,h:4.4},{a:7,b:-5,w:8,d:8,h:6.2},{a:0,b:6,w:11,d:7,h:3.5}
  ];
  for(let n=0;n<buildings.length;n++){
   const building=buildings[n],[bx,bz]=point(building.a,building.b),h=building.h;
   // Layered wall, plinth, cornice and roof create readable building silhouettes.
   box(building.w+.8,.42,building.d+.8,trimMat,bx,.42,bz,0,yaw,0);
   box(building.w,h,building.d,wallMat,bx,.63+h/2,bz,0,yaw,0);
   box(building.w+1,.28,building.d+1,trimMat,bx,.63+h,bz,0,yaw,0);
   box(building.w+1.3,.42,building.d+1.3,roofMat,bx,.92+h,bz,0,yaw,0);
   // Recessed dark glazing with a raised sill and header on the street-facing facade.
   const [fx,fz]=point(building.a,building.b+building.d/2+.045);
   box(building.w*.58,h*.38,.12,darkMat,fx,.9+h*.48,fz,0,yaw,0);
   box(building.w*.64,.18,.22,trimMat,fx,.9+h*.28,fz,0,yaw,0);
   box(building.w*.64,.18,.22,trimMat,fx,.9+h*.68,fz,0,yaw,0);
   box(.16,h*.42,.2,trimMat,fx,.9+h*.48,fz,0,yaw,0);
   // Vertical corner pilasters and rooftop service details break up primitive masses.
   for(const side of [-1,1]){
    const [px,pz]=point(building.a+side*(building.w/2-.22),building.b);
    box(.22,h,.24,trimMat,px,.63+h/2,pz,0,yaw,0);
   }
   const [rx,rz]=point(building.a,building.b);
   box(building.w*.34,.28,building.d*.34,wallMat,rx,.92+h+.22,rz,0,yaw,0);
   for(let bolt=-1;bolt<=1;bolt++){
    const [px,pz]=point(building.a+bolt*building.w*.28,building.b+building.d/2);
    box(.18,.14,.18,darkMat,px,.9+h*.76,pz,0,yaw,0);
   }
   // Build 2.37: articulated miniature facades with recessed glazing and real depth.
   const floors=Math.max(1,Math.floor(h/2.15)),bays=Math.max(2,Math.floor(building.w/2.8));
   for(let floor=0;floor<floors;floor++)for(let bay=0;bay<bays;bay++){
    const along=building.a-building.w*.34+bay*(building.w*.68/Math.max(1,bays-1));
    const [wx,wz]=point(along,building.b+building.d/2+.16),wy=1.05+floor*1.72;
    box(1.18,1.28,.16,darkMat,wx,wy,wz,0,yaw,0);
    box(.12,1.48,.22,trimMat,wx-.67,wy,wz,0,yaw,0);box(.12,1.48,.22,trimMat,wx+.67,wy,wz,0,yaw,0);
    box(1.42,.13,.26,trimMat,wx,wy-.72,wz,0,yaw,0);box(1.42,.13,.26,trimMat,wx,wy+.72,wz,0,yaw,0);
    box(.09,1.22,.28,roofMat,wx,wy,wz,0,yaw,0);
   }
   const [doorX,doorZ]=point(building.a,building.b+building.d/2+.2);
   box(1.18,2.25,.2,darkMat,doorX,1.76,doorZ,0,yaw,0);
   box(1.42,.18,.32,trimMat,doorX,1.92,doorZ,0,yaw,0);
   box(1.5,.2,1.15,roofMat,doorX,2.35,doorZ+.28,0,yaw,0);
   const [plantX,plantZ]=point(building.a+building.w*.27,building.b);
   box(1.65,.95,1.45,darkMat,plantX,.92+h+.86,plantZ,0,yaw,0);
   box(1.95,.14,1.72,metalMat,plantX,.92+h+1.4,plantZ,0,yaw,0);
   for(const side of [-1,1]){
    const [parX,parZ]=point(building.a,building.b+side*(building.d/2-.12));
    box(building.w,.38,.22,trimMat,parX,.92+h+.48,parZ,0,yaw,0);
   }
   if(index<2){
    const [signX,signZ]=point(building.a,building.b+building.d/2+.42);
    box(building.w*.72,.48,.22,roofMat,signX,.92+h*.72,signZ,0,yaw,0);
    for(let awning=0;awning<3;awning++){
     const along=building.a-building.w*.3+awning*building.w*.3,[ax,az]=point(along,building.b+building.d/2+.68);
     box(building.w*.24,.16,1.05,trimMat,ax,1.25,az,0,yaw,0);box(.12,.42,1.08,roofMat,ax,.98,az,0,yaw,0);
    }
   }else{
    const [balX,balZ]=point(building.a,building.b+building.d/2+.52);
    box(building.w*.72,.16,1.05,metalMat,balX,2.2,balZ,0,yaw,0);
    box(building.w*.72,.12,.12,trimMat,balX,3.05,balZ+.42,0,yaw,0);
    for(let rail=0;rail<5;rail++){
     const [rx,rz]=point(building.a-building.w*.32+rail*building.w*.16,building.b+building.d/2+.88);
     box(.1,.82,.1,metalMat,rx,2.62,rz,0,yaw,0);
    }
   }
  }
  // Plaza furniture provides miniature pedestrian scale and coherent streetscape.
  for(const side of [-1,1])for(const along of [-11,11]){
   const [lx,lz]=point(along,side*9.8);
   box(.34,3.8,.34,darkMat,lx,2,lz);box(1.05,.22,1.05,trimMat,lx,3.95,lz);
   box(.7,.16,.7,glassMat,lx,3.78,lz);
   box(1.4,.48,.72,roofMat,lx,.48,lz+1.35,0,yaw,0);
   box(1.4,.12,.72,trimMat,lx,.78,lz+1.35,0,yaw,0);
  }
  // Build 2.42: street-level construction detail makes each district read as a lived-in place.
  // These pieces are deliberately visual-only and remain inside the off-road plaza footprint.
  const pavingJoint=mat(0x262b2d,.94,.02),drainMat=mat(0x202629,.62,.38),furnitureMat=mat(0x454c4e,.58,.42);
  for(const side of [-1,1]){
   for(let along=-12;along<=12;along+=3){
    const [tx,tz]=point(along,side*11.35);
    box(.075,.025,2.35,pavingJoint,tx,.235,tz,0,yaw,0);
   }
   // Recessed storm-water channels with individual grate bars.
   const [gx,gz]=point(0,side*11.75);
   box(7.8,.055,.72,drainMat,gx,.245,gz,0,yaw,0);
   for(let grate=-3;grate<=3;grate++){
    const [bx,bz]=point(grate*1.05,side*11.75);
    box(.11,.035,.62,metalMat,bx,.282,bz,0,yaw,0);
   }
  }
  // Two tactile crossing strips and paired low bollards define pedestrian edges.
  for(const along of [-7,7]){
   const [cx,cz]=point(along,0);
   for(let stripe=0;stripe<5;stripe++){
    const [sx,sz]=point(along-1.15+stripe*.58,0);
    box(.24,.035,7.8,glassMat,sx,.245,sz,0,yaw,0);
   }
   for(const side of [-1,1]){
    const [bx,bz]=point(along,side*10.65);
    box(.32,.95,.32,furnitureMat,bx,.72,bz);
    box(.42,.12,.42,metalMat,bx,1.24,bz);
   }
  }
  // Roadside seating, waste bins and inspection covers add human-scale cues.
  for(const side of [-1,1]){
   const [benchX,benchZ]=point(-11,side*7.8);
   box(2.4,.16,.62,roofMat,benchX,.72,benchZ,0,yaw,0);
   for(const leg of [-.82,.82]){
    const [legX,legZ]=point(-11+leg,side*7.8);
    box(.14,.68,.14,furnitureMat,legX,.37,legZ,0,yaw,0);
   }
   const [binX,binZ]=point(11,side*7.8);
   box(.72,1.05,.72,furnitureMat,binX,.65,binZ);
   box(.82,.12,.82,metalMat,binX,1.22,binZ);
   const [coverX,coverZ]=point(0,side*5.4);
   box(1.25,.045,1.25,drainMat,coverX,.245,coverZ,0,yaw,0);
   for(let groove=-2;groove<=2;groove++){
    const [lineX,lineZ]=point(groove*.2,side*5.4);
    box(.045,.018,1.05,metalMat,lineX,.278,lineZ,0,yaw,0);
   }
  }
  // Build 2.43: destination-specific rooftop and service details give each district a unique silhouette.
  if(site.id==='workshop'){
   for(const duct of [-1,1]){const [dx,dz]=point(7+duct*1.4,-5);box(.72,2.1,.72,metalMat,dx,2.15,dz,0,yaw,0);box(1.05,.16,1.05,darkMat,dx,3.12,dz,0,yaw,0);}
   const [vx,vz]=point(-8,-5);box(2.4,.42,2.4,metalMat,vx,5.03,vz,0,yaw,0);
  }else if(site.id==='residential'){
   const [tx,tz]=point(0,-5);box(1.8,1.65,1.8,glassMat,tx,8.36,tz);box(2,.14,2,metalMat,tx,9.25,tz);
   for(const side of [-1,1]){const [px,pz]=point(side*3.4,-5);box(.16,2.6,.16,metalMat,px,7.52,pz);}
  }else if(site.id==='landmark'){
   for(let fin=0;fin<5;fin++){const [fx,fz]=point(-4+fin*2,-9.18);box(.16,4.8,.32,trimMat,fx,3.05,fz,0,yaw,0);}
   const [cx,cz]=point(0,-5);box(6,.24,5,metalMat,cx,5.9,cz,0,yaw,0);
  }else if(site.id==='service'){
   const [ux,uz]=point(0,-5);box(2.2,1.15,1.5,metalMat,ux,4.99,uz);box(2.5,.12,1.8,darkMat,ux,5.65,uz);
   for(const side of [-1,1]){const [dx,dz]=point(side*4.2,-.76);box(1.8,2.5,.28,darkMat,dx,1.88,dz,0,yaw,0);box(2,.16,.38,trimMat,dx,3.18,dz,0,yaw,0);}
  }else{
   const [lx,lz]=point(0,-5);box(3.2,.34,.7,glassMat,lx,5.7,lz,0,yaw,0);
   const [bx,bz]=point(0,-9.4);box(.16,1.25,.16,metalMat,bx,2.7,bz,0,yaw,0);
  }
  // Build 2.44: bespoke plaza paving patterns, set into the surface as visual-only inlays.
  const pavingAccent=mat([0xb58a4c,0x778f91,0xa36b55,0x8c9a9c,0xc19a55][index],.48,.34);
  const pavingDark=mat(0x35393b,.88,.08);
  // Perimeter coping frames the plaza and makes its boundary legible at driving height.
  for(const side of [-1,1]){
   const [edgeX,edgeZ]=point(0,side*11.35);
   box(29.2,.12,.34,pavingDark,edgeX,.27,edgeZ,0,yaw,0);
   for(let tile=0;tile<9;tile++){
    const [tileX,tileZ]=point(-13+tile*3.25,side*10.65);
    box(2.45,.055,1.05,pavingAccent,tileX,.285,tileZ,0,yaw,0);
   }
  }
  // A different inlaid motif for each district: market rings, workshop stripes,
  // residential garden pads, landmark compass and service-bay lane markings.
  if(site.id==='market'){
   for(const radius of [1.5,2.15,2.8]){
    const [ringX,ringZ]=point(0,0);
    box(radius*2,.045,.12,pavingAccent,ringX,.285,ringZ-radius,0,yaw,0);
    box(radius*2,.045,.12,pavingAccent,ringX,.285,ringZ+radius,0,yaw,0);
    box(.12,.045,radius*2,pavingAccent,ringX-radius,.285,ringZ,0,yaw,0);
    box(.12,.045,radius*2,pavingAccent,ringX+radius,.285,ringZ,0,yaw,0);
   }
  }else if(site.id==='workshop'){
   for(let stripe=0;stripe<7;stripe++){
    const [sx,sz]=point(-8+stripe*2.65,0);
    box(.42,.06,7.2,pavingAccent,sx,.29,sz,0,yaw,0);
   }
  }else if(site.id==='residential'){
   for(const side of [-1,1]){
    const [gardenX,gardenZ]=point(side*9,0);
    box(3.8,.12,5.8,pavingDark,gardenX,.27,gardenZ,0,yaw,0);
    for(let plant=0;plant<3;plant++){
     const [padX,padZ]=point(side*9-1+plant,0);
     box(.48,.18,.48,pavingAccent,padX,.42,padZ,0,yaw,0);
    }
   }
  }else if(site.id==='landmark'){
   const [compassX,compassZ]=point(0,0);
   box(.24,.06,9.5,pavingAccent,compassX,.29,compassZ,0,yaw,0);
   box(9.5,.06,.24,pavingAccent,compassX,.29,compassZ,0,yaw,0);
   box(3.2,.07,3.2,pavingDark,compassX,.31,compassZ,0,yaw,0);
  }else{
   for(let lane=0;lane<4;lane++){
    const [laneX,laneZ]=point(-5.4+lane*3.6,0);
    box(.18,.06,11.5,pavingAccent,laneX,.29,laneZ,0,yaw,0);
   }
   for(let dash=0;dash<5;dash++){
    const [dashX,dashZ]=point(0,-5+dash*2.5);
    box(5.2,.06,.16,pavingAccent,dashX,.29,dashZ,0,yaw,0);
   }
  }
  // A distinct destination-colour wayfinding pylon identifies the five districts.
  const [sx,sz]=point(11,7);
  box(1.25,4.8,1.25,trimMat,sx,2.4,sz);
  box(2.2,1.1,.28,roofMat,sx,4.15,sz,0,yaw,0);
  box(1.35,.48,.12,glassMat,sx,4.15,sz,0,yaw,0);
 }
 return sites;
}
