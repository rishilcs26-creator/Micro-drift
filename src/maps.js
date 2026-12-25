// Seven large-scale miniature desk rally worlds. Coordinates are metres.
const route=p=>Object.freeze(p.map(point=>Object.freeze(point)));
export const MAPS=Object.freeze({
 desk:{id:'desk',name:'Desk Circuit',tag:'EXPEDITION · BALANCED',description:'A full tabletop grand prix with long straights, broad sweepers and a central technical sector.',surface:0x756b60,fog:0x756b60,paper:0xcbb99a,road:0x38332d,rail:0x25211c,accent:0xd8c29b,laneWidth:4.8,railOffset:2.62,offroad:'paper',route:route([[0,38],[-28,38],[-38,26],[-38,-20],[-26,-38],[20,-38],[38,-24],[38,22],[24,38],[8,38],[8,18],[-8,18],[-8,-16],[16,-16],[16,4],[0,4]])},
 pencil:{id:'pencil',name:'Pencil Run',tag:'HIGH SPEED · LONG STRAIGHTS',description:'A sprawling stationery sprint with two long acceleration zones and a tight inner cut.',surface:0x687777,fog:0x687777,paper:0xc5c6b8,road:0x303c40,rail:0x1d292c,accent:0xd9a45e,laneWidth:4.8,railOffset:2.62,offroad:'wood',route:route([[0,42],[-38,42],[-48,30],[-48,-26],[-34,-42],[30,-42],[46,-28],[46,28],[34,42],[14,42],[14,18],[-18,18],[-18,-16],[22,-16],[22,4],[0,4]])},
 domino:{id:'domino',name:'Domino Switchback',tag:'TECHNICAL · ELEVATED SECTORS',description:'A huge zig-zag rally through domino fields, hairpins and a wide outer return.',surface:0x77665c,fog:0x77665c,paper:0xcdbba7,road:0x34302e,rail:0x29201d,accent:0xc65a3e,laneWidth:4.5,railOffset:2.48,offroad:'paper',route:route([[0,42],[-38,42],[-44,30],[-44,12],[-12,12],[-12,-8],[-38,-8],[-38,-34],[-22,-44],[26,-44],[42,-30],[42,-10],[14,-10],[14,12],[38,12],[38,34],[22,42],[0,42]])},
 watch:{id:'watch',name:"The Watchmaker's Bench",tag:'NIGHT LAMP · CLOCKWORK',description:'A vast midnight workshop circuit across green cutting mat, brass plates and rotating clockwork landmarks.',surface:0x182c25,fog:0x182c25,paper:0x263b31,road:0x28332d,rail:0x9b7840,accent:0xd9b66e,laneWidth:5,railOffset:2.72,offroad:'metal',route:route([[0,48],[-34,48],[-48,34],[-48,-28],[-34,-46],[28,-46],[48,-28],[48,34],[32,48],[12,48],[12,24],[-14,24],[-14,-20],[18,-20],[18,4],[0,4]])},
 painter:{id:'painter',name:"The Painter's Studio",tag:'WET PAINT · CHALK CLOUDS',description:'A bright studio-sized course weaving through glossy paint rivers, canvas lanes and rolling pencil hazards.',surface:0x9ba8aa,fog:0x9ba8aa,paper:0xd8d1bd,road:0x4b4942,rail:0x35312d,accent:0xe3a34f,laneWidth:5,railOffset:2.72,offroad:'wood',route:route([[0,46],[-38,46],[-48,30],[-48,-30],[-30,-46],[30,-46],[48,-28],[48,30],[30,46],[10,46],[10,20],[-18,20],[-18,-18],[20,-18],[20,4],[0,4]])},
 vinyl:{id:'vinyl',name:'Vinyl & Cassette Shelf',tag:'SUNSET · SPINNING VINYL',description:'A warm hi-fi grand prix around a giant record arena, cassette straights and sweeping tape ribbons.',surface:0x4d3830,fog:0x4d3830,paper:0x88664b,road:0x242426,rail:0x6b5948,accent:0xd18b4b,laneWidth:5,railOffset:2.72,offroad:'metal',route:route([[0,46],[-34,46],[-48,32],[-48,-28],[-32,-46],[30,-46],[48,-30],[48,30],[30,46],[8,46],[8,22],[-16,22],[-16,-18],[18,-18],[18,4],[0,4]])},
 carpenter:{id:'carpenter',name:"The Carpenter's Workbench",tag:'SAWDUST · STEEL WALL-RIDES',description:'A sunlit woodworking rally through deep sawdust drifts, tool steel and oversized clamps.',surface:0x967047,fog:0x967047,paper:0xb88a53,road:0x60452e,rail:0x353b3e,accent:0xe3b54e,laneWidth:5.2,railOffset:2.82,offroad:'wood',route:route([[0,48],[-38,48],[-50,32],[-50,-30],[-34,-48],[30,-48],[50,-30],[50,32],[32,48],[12,48],[12,22],[-18,22],[-18,-20],[20,-20],[20,4],[0,4]])}
});
export function buildTrackGeometry(map){
 const roads=[],rails=[],segments=[];
 for(let i=0;i<map.route.length;i++){
  const a=map.route[i],b=map.route[(i+1)%map.route.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<.001)continue;
  const nx=dz/length,nz=-dx/length,yaw=Math.atan2(dx,dz),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  roads.push({x:mx,z:mz,length,width:map.laneWidth,yaw});
  for(const side of [-1,1]){const ox=nx*map.railOffset*side,oz=nz*map.railOffset*side;rails.push({x:mx+ox,z:mz+oz,length,width:.18,yaw});segments.push({x1:a[0]+ox,z1:a[1]+oz,x2:b[0]+ox,z2:b[1]+oz,radius:.1});}
 }
 return {roads,rails,colliders:{segments,circles:[]}};
}
export function isOnTrack(x,z,map){
 const half=map.laneWidth/2;
 for(let i=0;i<map.route.length;i++){const a=map.route[i],b=map.route[(i+1)%map.route.length],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;if(!l2)continue;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2));if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<=half)return true;}
 return false;
}
