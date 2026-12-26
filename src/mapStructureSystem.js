// Build 2.26: large, destination-themed off-road architecture.
// All coordinates are world metres. Structures are scenery-only and placed
// well clear of every authored racing lane; they never enter collision data.
const THEMES={
 desk:[0x594b3d,0x98764e,0xc3a16b],pencil:[0x344b51,0xd2a64c,0x9b453b],
 domino:[0x4b332c,0xb94f38,0xe0cda9],watch:[0x273c34,0xb08a48,0xd7b76d],
 painter:[0x514a43,0x8b628d,0xe0ad4d],vinyl:[0x28252b,0x78517c,0xd49a55],
 carpenter:[0x523a28,0x9b7045,0xc59a55],scholar:[0x443023,0x65734c,0xc5a36b],
 mechanic:[0x343a3c,0x68777c,0xd5b64c],breakfast:[0x78664d,0xb54c3e,0xe1cda8],
 attic:[0x61472f,0x9a754a,0xd6a33d]
};
const distanceToSegment=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz,t=l2?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2)):0;return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
function nearestSegment(x,z,route){let best={distance:Infinity,yaw:0};for(let i=0;i<route.length;i++){const a=route[i],b=route[(i+1)%route.length],distance=distanceToSegment(x,z,a,b);if(distance<best.distance)best={distance,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};}return best;}
export function createStructurePlan(route,laneWidth=7){
 if(!Array.isArray(route)||route.length<3)throw new TypeError('A structure plan needs a closed route with at least three points');
 // Derive the dressing footprint from the actual destination route. The old
 // fixed +/-480m survey grid pushed some structures beyond smaller map bounds.
 const xs=route.map(point=>point[0]),zs=route.map(point=>point[1]);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
 const margin=Math.max(52,laneWidth*7),step=Math.max(12,Math.min(24,laneWidth*3));
 const candidates=[];
 for(let x=minX-margin;x<=maxX+margin;x+=step)for(let z=minZ-margin;z<=maxZ+margin;z+=step){const nearest=nearestSegment(x,z,route);if(nearest.distance>=Math.max(30,laneWidth/2+24))candidates.push({x,z,yaw:nearest.yaw,clearance:nearest.distance});}
 candidates.sort((a,b)=>b.clearance-a.clearance);
 const sites=[];
 for(const candidate of candidates){if(sites.every(site=>Math.hypot(site.x-candidate.x,site.z-candidate.z)>=Math.max(72,laneWidth*10)))sites.push(candidate);if(sites.length===3)break;}
 if(sites.length!==3)throw new Error('Could not find three road-clear architecture sites inside the destination footprint');
 return Object.freeze(sites.map((site,index)=>Object.freeze({...site,type:['bridge','tunnel','gantry'][index]})));
}

export function createRouteMarkerPlan(route,laneWidth=7,interval=250){
 if(!Array.isArray(route)||route.length<3)throw new TypeError('A route marker plan needs at least three route points');
 if(!Number.isFinite(laneWidth)||laneWidth<=0)throw new RangeError('Lane width must be positive');
 if(!Number.isFinite(interval)||interval<50)throw new RangeError('Marker interval must be at least 50 metres');
 const segments=route.map((a,index)=>{const b=route[(index+1)%route.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);return {a,b,dx,dz,length};}).filter(segment=>segment.length>.001);
 const total=segments.reduce((sum,segment)=>sum+segment.length,0),markers=[];
 let segmentIndex=0,segmentStart=0;
 for(let distance=interval;distance<total;distance+=interval){
  while(segmentIndex<segments.length-1&&distance>segmentStart+segments[segmentIndex].length){segmentStart+=segments[segmentIndex].length;segmentIndex++;}
  const segment=segments[segmentIndex],t=(distance-segmentStart)/segment.length,side=(markers.length%2===0?1:-1),offset=laneWidth/2+10;
  const nx=segment.dz/segment.length,nz=-segment.dx/segment.length;
  markers.push(Object.freeze({distanceMetres:distance,side,x:segment.a[0]+segment.dx*t+nx*offset*side,z:segment.a[1]+segment.dz*t+nz*offset*side,yaw:Math.atan2(segment.dx,segment.dz),roadClearance:offset-laneWidth/2-.8}));
 }
 return Object.freeze(markers);
}

export function buildMapStructures({id,route,laneWidth=7,addBox,mat}){
 const colors=THEMES[id]||THEMES.desk,[base,accent,trim]=colors;
 const stone=mat(base,.9,.04),paint=mat(accent,.72,.16),metal=mat(trim,.38,.72),dark=mat(0x17191a,.98,.02);
 const sites=createStructurePlan(route,laneWidth);
 const foundationStone=mat(0x302c29,.96,.03),foundationEdge=mat(trim,.52,.38),foundationInlay=mat(accent,.7,.14);
 const box=(w,h,d,m,x,y,z,rx=0,ry=0,rz=0)=>addBox(w,h,d,m,x,y,z,rx,ry,rz);
 for(const site of sites){const {x,z,yaw}=site,c=Math.cos(yaw),s=Math.sin(yaw),point=(along,side=0)=>[x+along*s+side*c,z+along*c-side*s];
  // Layered architectural plinth: a broad cut-stone base, inset deck and
  // perimeter retaining beams visually anchor each large structure to its world.
  box(42,.3,34,foundationStone,x,-.15,z,0,yaw,0);
  box(38,.16,30,stone,x,.08,z,0,yaw,0);
  box(34,.08,26,foundationInlay,x,.20,z,0,yaw,0);
  for(const side of [-1,1]){
   const [px,pz]=point(0,side*16.25);box(42,.72,.7,foundationEdge,px,.48,pz,0,yaw,0);
   const [qx,qz]=point(side*20.25,0);box(.7,.72,34,foundationEdge,qx,.48,qz,0,yaw,0);
  }
  for(const along of [-15,15])for(const side of [-1,1]){const [px,pz]=point(along,side*12);box(2.2,.52,2.2,metal,px,.34,pz);}
  // Visible fixings, expansion joints and access plates make the plinth read
  // as a constructed miniature site rather than a set of plain coloured slabs.
  for(const along of [-16,-8,0,8,16])for(const side of [-1,1]){
   const [px,pz]=point(along,side*14.4);box(.34,.12,.34,metal,px,.63,pz);
   const [qx,qz]=point(side*18.4,along*.72);box(.34,.12,.34,metal,qx,.63,qz);
  }
  for(const along of [-10,0,10]){
   const [px,pz]=point(along,-8.5);box(5,.045,.16,foundationEdge,px,.285,pz,0,yaw,0);
   const [qx,qz]=point(along,8.5);box(5,.045,.16,foundationEdge,qx,.285,qz,0,yaw,0);
  }
  for(const side of [-1,1])for(const along of [-12,12]){
   const [px,pz]=point(along,side*13.1);box(1.2,.18,.72,foundationInlay,px,.32,pz,0,yaw,0);
  }
  if(site.type==='bridge'){
   // A full trussed overpass with deep deck, paired piers and diagonal bracing.
   for(const side of [-1,1]){const [px,pz]=point(side*10);box(2.2,8,2.2,stone,px,4,pz);box(3,.45,3,metal,px,7.8,pz);}
   box(25,.9,9,base===0x594b3d?paint:stone,x,8.35,z,0,yaw,0);
   for(const side of [-1,1]){const [rx,rz]=point(0,side*4.2);box(25,1.25,.38,metal,rx,9.35,rz,0,yaw,0);}
   for(const along of [-9,-3,3,9]){const [px,pz]=point(along);box(.42,5,.42,paint,px,5.1,pz);}
   for(const along of [-6,0,6]){const [px,pz]=point(along);box(6,.32,.32,trim,px,10.05,pz,0,yaw,.12);}
  }else if(site.type==='tunnel'){
   // Portal frame and recessed dark throat suggest a deep tunnel through terrain.
   {const [px,pz]=point(-9);box(2.1,9,9,stone,px,4.5,pz);}
   {const [px,pz]=point(9);box(2.1,9,9,stone,px,4.5,pz);}
   box(20,2.1,9,paint,x,8.9,z,0,yaw,0);
   box(16,6.2,.35,dark,x,4.2,z,0,yaw,0);
   for(let i=0;i<7;i++){const [px,pz]=point(-7+i*2.3);box(.22,6.2,.28,metal,px,4.2,pz,0,yaw,0);}
   for(const side of [-1,1]){const [px,pz]=point(side*13,side*3.2);box(9,1.1,2.2,stone,px,.55,pz,0,yaw,side*.08);}
  }else{
   // Industrial gantry: four legs, cross-braced crown and suspended service rails.
   for(const along of [-7,7])for(const side of [-1,1]){const [px,pz]=point(along,side*5);box(1.1,13,1.1,stone,px,6.5,pz);box(1.8,.5,1.8,metal,px,.25,pz);}
   box(17,1.25,11,paint,x,13.15,z,0,yaw,0);
   for(const side of [-1,1]){const [px,pz]=point(0,side*5);box(16,.35,.35,metal,px,11.8,pz,0,yaw,0);}
   for(const along of [-5,0,5]){const [px,pz]=point(along);box(.45,4,.45,trim,px,10.4,pz);}
   for(const along of [-4,4]){const [px,pz]=point(along);box(1.8,.35,8,metal,px,12.1,pz,0,yaw,.08);}
  }
 }
 // Kilometre-class route wayfinding: alternating roadside distance boards are
 // scenery only, positioned beyond the rail and never added to collision data.
 const routeMarkers=createRouteMarkerPlan(route,laneWidth,250);
 const markerFoot=mat(0x38332d,.9,.02),markerPost=mat(0x292d31,.72,.32);
 const markerFace=mat(accent,.45,.3),markerReflector=mat(0xf4e6bd,.32,.1);
 for(const marker of routeMarkers){
  const {x,z,yaw,distanceMetres}=marker;
  box(1.05,.22,1.05,markerFoot,x,.11,z);
  box(.3,2.45,.3,markerPost,x,1.43,z);
  box(1.55,.82,.2,markerFace,x,2.25,z,0,yaw,0);
  for(let band=0;band<3;band++)box(.98,.1,.075,markerReflector,x,1.98+band*.22,z,0,yaw,0);
  // A different number of short edge ticks encodes the 250 m board sequence.
  const ticks=Math.round(distanceMetres/250)%4+1;
  for(let tick=0;tick<ticks;tick++)box(.11,.18,.08,metal,x-.55+tick*.17,2.25,z,0,yaw,0);
 }
 return sites;
}
