// Eleven large-scale miniature rally worlds. Coordinates are metres.
const route=p=>Object.freeze(p.map(point=>Object.freeze(point)));
export const MAPS=Object.freeze({
 desk:{id:'desk',name:'Desk Circuit',tag:'EXPEDITION · BALANCED',description:'A full tabletop grand prix with long straights, broad sweepers and a central technical sector.',surface:0x756b60,fog:0x756b60,paper:0xcbb99a,road:0x38332d,rail:0x25211c,accent:0xd8c29b,laneWidth:4.8,railOffset:2.62,offroad:'paper',route:route([[0,44],[-24,38],[-42,20],[-38,-12],[-20,-38],[12,-44],[40,-28],[46,4],[30,34],[6,42],[0,20],[-18,12],[-22,-12],[2,-26],[24,-12],[18,10]])},
 pencil:{id:'pencil',name:'Pencil Run',tag:'HIGH SPEED · LONG STRAIGHTS',description:'A sprawling stationery sprint with two long acceleration zones and a tight inner cut.',surface:0x687777,fog:0x687777,paper:0xc5c6b8,road:0x303c40,rail:0x1d292c,accent:0xd9a45e,laneWidth:4.8,railOffset:2.62,offroad:'wood',route:route([[0,52],[-46,52],[-54,42],[-54,30],[-8,30],[0,20],[0,-24],[-8,-34],[-48,-34],[-54,-44],[-44,-52],[44,-52],[54,-42],[54,-30],[18,-30],[10,-18],[10,22],[20,34],[48,34],[54,44],[42,52]])},
 domino:{id:'domino',name:'Domino Switchback',tag:'TECHNICAL · ELEVATED SECTORS',description:'A huge zig-zag rally through domino fields, hairpins and a wide outer return.',surface:0x77665c,fog:0x77665c,paper:0xcdbba7,road:0x34302e,rail:0x29201d,accent:0xc65a3e,laneWidth:4.5,railOffset:2.48,offroad:'paper',route:route([[0,50],[-18,50],[-18,34],[-48,34],[-54,24],[-54,8],[-34,0],[-10,0],[-10,-16],[-38,-16],[-48,-26],[-42,-44],[-26,-50],[18,-50],[34,-38],[34,-20],[12,-10],[12,8],[42,8],[54,18],[54,38],[42,50]])},
 watch:{id:'watch',name:"The Watchmaker's Bench",tag:'NIGHT LAMP · CLOCKWORK',description:'A vast midnight workshop circuit across green cutting mat, brass plates and rotating clockwork landmarks.',surface:0x182c25,fog:0x182c25,paper:0x263b31,road:0x28332d,rail:0x9b7840,accent:0xd9b66e,laneWidth:5,railOffset:2.72,offroad:'metal',route:route([[0,54],[-30,48],[-48,30],[-42,12],[-22,4],[-22,-18],[-44,-28],[-38,-46],[-18,-54],[18,-48],[46,-30],[50,-8],[32,8],[14,0],[10,-18],[26,-28],[32,-40],[8,-44],[-2,-30],[4,-12],[22,4],[26,28],[14,48]])},
 painter:{id:'painter',name:"The Painter's Studio",tag:'WET PAINT · CHALK CLOUDS',description:'A bright studio-sized course weaving through glossy paint rivers, canvas lanes and rolling pencil hazards.',surface:0x9ba8aa,fog:0x9ba8aa,paper:0xd8d1bd,road:0x4b4942,rail:0x35312d,accent:0xe3a34f,laneWidth:5,railOffset:2.72,offroad:'wood',route:route([[0,48],[-18,54],[-42,42],[-50,20],[-34,6],[-48,-10],[-42,-34],[-20,-48],[4,-42],[18,-24],[38,-34],[52,-18],[40,2],[22,12],[38,28],[24,48],[8,38],[0,20],[-16,18],[-24,32]])},
 vinyl:{id:'vinyl',name:'Vinyl & Cassette Shelf',tag:'SUNSET · SPINNING VINYL',description:'A warm hi-fi grand prix around a giant record arena, cassette straights and sweeping tape ribbons.',surface:0x4d3830,fog:0x4d3830,paper:0x88664b,road:0x242426,rail:0x6b5948,accent:0xd18b4b,laneWidth:5,railOffset:2.72,offroad:'metal',route:route([[0,54],[-34,48],[-50,24],[-46,-4],[-30,-28],[-8,-40],[18,-40],[42,-26],[52,-4],[42,18],[24,30],[8,20],[12,0],[30,-4],[34,8],[20,18],[0,14],[-16,0],[-18,-18],[-4,-28],[16,-24],[28,-10],[20,6],[2,4],[-4,-8],[8,-16]])},
 carpenter:{id:'carpenter',name:"The Carpenter's Workbench",tag:'SAWDUST · STEEL WALL-RIDES',description:'A sunlit woodworking rally through deep sawdust drifts, tool steel and oversized clamps.',surface:0x967047,fog:0x967047,paper:0xb88a53,road:0x60452e,rail:0x353b3e,accent:0xe3b54e,laneWidth:5.2,railOffset:2.82,offroad:'wood',route:route([[0,52],[-42,52],[-54,36],[-46,18],[-28,18],[-28,-8],[-48,-8],[-54,-24],[-40,-48],[-12,-52],[8,-38],[8,-18],[30,-18],[30,-42],[44,-48],[54,-30],[48,-4],[30,8],[48,24],[42,44],[22,52],[8,36]])},
 scholar:{id:'scholar',name:"The Scholar's Study",tag:'WALNUT · DOMINO CHAINS',description:'A sunlit walnut grand prix with lined-paper lanes, domino runs, marble hazards and a towering eraser jump.',surface:0x70452b,fog:0x70452b,paper:0xe7dfc9,road:0x503522,rail:0x9a7445,accent:0xc8a66d,laneWidth:5.2,railOffset:2.82,offroad:'varnished',route:route([[0,56],[-22,56],[-22,38],[-48,38],[-56,24],[-46,8],[-24,8],[-12,-8],[-30,-22],[-48,-22],[-54,-38],[-38,-54],[-10,-54],[8,-38],[28,-48],[50,-34],[54,-12],[36,2],[18,-8],[8,8],[26,22],[46,22],[50,40],[32,56],[12,44]]),specialZones:[{x:-40,z:52,radius:12,surface:'notebook'},{x:20,z:-20,radius:10,surface:'eraser'}]},
 mechanic:{id:'mechanic',name:"The Mechanic's Workbench",tag:'SANDPAPER · BLUEPRINT CHICANES',description:'A technical garage circuit that snaps between abrasive sandpaper, slick cyanotype and greasy oak.',surface:0x4b514e,fog:0x4b514e,paper:0x77766d,road:0x292d2b,rail:0x8d7450,accent:0x4c91a7,laneWidth:5.1,railOffset:2.78,offroad:'oak',route:route([[0,54],[-42,54],[-54,38],[-38,24],[-18,30],[-10,12],[-30,-2],[-50,-2],[-54,-22],[-36,-48],[-8,-52],[8,-34],[28,-42],[50,-26],[46,-6],[26,2],[18,20],[38,30],[32,50],[12,54]]),specialZones:[{x:-42,z:50,radius:11,surface:'sandpaper'},{x:24,z:-20,radius:10,surface:'blueprint'},{x:34,z:50,radius:9,surface:'file'}]},
 breakfast:{id:'breakfast',name:'The Morning Rush',tag:'GINGHAM · HONEY HAZARDS',description:'A bright breakfast-table dash across soft woven cloth, sticky honey traps and scattered cereal rings.',surface:0xb5a17e,fog:0xb5a17e,paper:0xd9d2c1,road:0x46515a,rail:0x9b9b91,accent:0xe5b54b,laneWidth:5.2,railOffset:2.82,offroad:'cloth',route:route([[0,54],[-28,48],[-50,30],[-44,8],[-24,0],[-40,-18],[-30,-42],[-8,-50],[14,-38],[30,-50],[50,-30],[44,-8],[24,2],[42,20],[30,44],[8,50],[-4,32],[-20,38]]),specialZones:[{x:-42,z:50,radius:11,surface:'cloth'},{x:24,z:-20,radius:9,surface:'honey'},{x:36,z:50,radius:8,surface:'honey'}]},
 attic:{id:'attic',name:'The Attic Circuit',tag:'CARDBOARD · TRAIN VIADUCT',description:'A nostalgic attic stunt park with corrugated hairpins, plastic-brick jumps and an elevated wooden rail route.',surface:0x8b6746,fog:0x8b6746,paper:0xb38a5f,road:0x755536,rail:0x4b3326,accent:0xe2ae3b,laneWidth:5.3,railOffset:2.9,offroad:'floorboard',route:route([[0,56],[-40,48],[-56,28],[-42,12],[-22,18],[-10,0],[-30,-16],[-50,-32],[-34,-52],[-8,-44],[8,-24],[28,-42],[50,-34],[56,-10],[36,4],[18,-8],[8,12],[30,28],[44,46],[20,56],[4,38]]),specialZones:[{x:-42,z:52,radius:12,surface:'cardboard'},{x:24,z:-22,radius:10,surface:'plastic'},{x:36,z:52,radius:10,surface:'trainwood'}]}
});

// Free-drive layout: a connected street grid with no circuit rails,
// checkpoint gates or collision walls. Players can leave the road and roam
// across the tabletop; roads guide exploration but never constrain the car.
export function buildOpenWorldGeometry(map){
 const span=104,roads=[];
 for(const x of [-36,0,36])roads.push({x,z:0,length:span,width:x===0?8.2:6.8,yaw:0});
 for(const z of [-36,0,36])roads.push({x:0,z,length:span,width:z===0?8.2:6.8,yaw:Math.PI/2});
 const districts=[
  {id:'service-depot',name:'SERVICE DEPOT',x:-21,z:-21,kind:'garage'},
  {id:'clocktower-plaza',name:'CLOCKTOWER PLAZA',x:21,z:-21,kind:'tower'},
  {id:'garden-pocket',name:'GARDEN POCKET',x:-21,z:21,kind:'garden'},
  {id:'stunt-yard',name:'STUNT YARD',x:21,z:21,kind:'stunt'}
 ];
 return {roads,rails:[],colliders:{segments:[],circles:[]},start:{x:0,z:-43,yaw:0},stunt:{x:0,z:18,yaw:0},districts};
}
export function buildTrackGeometry(map){
 const roads=[],rails=[],segments=[],count=map.route.length;
 // Offset rail centre-lines meet at a mitered join. The visual rail meshes keep
 // their segment layout, while collision walls use the continuous joined path;
 // this removes exposed rail endpoints that used to snag the chassis at bends.
 const joined=(index,side)=>{
  const p=map.route[index],prev=map.route[(index-1+count)%count],next=map.route[(index+1)%count];
  const pdx=p[0]-prev[0],pdz=p[1]-prev[1],ndx=next[0]-p[0],ndz=next[1]-p[1];
  const pl=Math.hypot(pdx,pdz),nl=Math.hypot(ndx,ndz);
  if(pl<.001||nl<.001)return [p[0],p[1]];
  const pn=[pdz/pl,-pdx/pl],nn=[ndz/nl,-ndx/nl];
  let mx=pn[0]+nn[0],mz=pn[1]+nn[1],ml=Math.hypot(mx,mz);
  if(ml<.001){mx=nn[0];mz=nn[1];ml=1;}
  mx/=ml;mz/=ml;
  const denom=mx*nn[0]+mz*nn[1],distance=Math.min(map.railOffset*2.2,map.railOffset/Math.max(.35,Math.abs(denom)))*side;
  return [p[0]+mx*distance,p[1]+mz*distance];
 };
 const joinedRails=[-1,1].map(side=>map.route.map((_,i)=>joined(i,side)));
 for(let i=0;i<count;i++){
  const a=map.route[i],b=map.route[(i+1)%count],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<.001)continue;
  const nx=dz/length,nz=-dx/length,yaw=Math.atan2(dx,dz),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  roads.push({x:mx,z:mz,length,width:map.laneWidth,yaw});
  for(let sideIndex=0;sideIndex<2;sideIndex++){
   const side=sideIndex===0?-1:1,ox=nx*map.railOffset*side,oz=nz*map.railOffset*side;
   rails.push({x:mx+ox,z:mz+oz,length,width:.18,yaw});
   const from=joinedRails[sideIndex][i],to=joinedRails[sideIndex][(i+1)%count];
   segments.push({x1:from[0],z1:from[1],x2:to[0],z2:to[1],radius:.1});
  }
 }
 return {roads,rails,colliders:{segments,circles:[]}};
}
export function isOnTrack(x,z,map){
 const half=map.laneWidth/2;
 for(let i=0;i<map.route.length;i++){const a=map.route[i],b=map.route[(i+1)%map.route.length],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;if(!l2)continue;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2));if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<=half)return true;}
 return false;
}
