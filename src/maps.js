// Data-driven, player-selectable desk rally circuits.
export const MAPS=Object.freeze({
  desk:{
    id:'desk',name:'Desk Circuit',tag:'BALANCED · WIDE CORNERS',description:'The original desk loop with room to learn the car.',surface:0x9b8a75,fog:0x9b8a75,paper:0xd7c6a4,road:0x38332d,rail:0x25211c,accent:0xd8c29b,
    laneWidth:2.8,railOffset:1.58,route:Object.freeze([[0,5.2],[-4.6,5.2],[-4.6,0],[-4.6,-5.2],[0,-5.2],[4.6,-5.2],[4.6,0],[4.6,5.2]].map(p=>Object.freeze(p)))
  },
  pencil:{
    id:'pencil',name:'Pencil Run',tag:'FAST · LONG STRAIGHTS',description:'A longer sprint around stationery with a tight inner cut.',surface:0x7f8987,fog:0x7f8987,paper:0xc8c8b9,road:0x303c40,rail:0x1d292c,accent:0xd9a45e,
    laneWidth:3,railOffset:1.68,route:Object.freeze([[0,7],[-7,7],[-7,1],[-2,1],[-2,-7],[6,-7],[6,-2],[10,-2],[10,7]].map(p=>Object.freeze(p)))
  },
  domino:{
    id:'domino',name:'Domino Switchback',tag:'TECHNICAL · TIGHT TURNS',description:'A demanding zig-zag through a field of toppled dominoes.',surface:0x8d8176,fog:0x8d8176,paper:0xd2c2ad,road:0x34302e,rail:0x29201d,accent:0xc65a3e,
    laneWidth:2.65,railOffset:1.5,route:Object.freeze([[0,8],[-8,8],[-8,3],[-1,3],[-1,-3],[-7,-3],[-7,-8],[7,-8],[7,-2],[2,-2],[2,4],[8,4],[8,8]].map(p=>Object.freeze(p)))
  }
});
export function buildTrackGeometry(map){
  const roads=[],rails=[],segments=[];
  for(let i=0;i<map.route.length;i++){
    const a=map.route[i],b=map.route[(i+1)%map.route.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(length<.001)continue;
    const nx=dz/length,nz=-dx/length,yaw=Math.atan2(dx,dz),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
    roads.push({x:mx,z:mz,length,width:map.laneWidth,yaw});
    for(const side of [-1,1]){
      const ox=nx*map.railOffset*side,oz=nz*map.railOffset*side;
      rails.push({x:mx+ox,z:mz+oz,length,width:.12,yaw});
      segments.push({x1:a[0]+ox,z1:a[1]+oz,x2:b[0]+ox,z2:b[1]+oz,radius:.07});
    }
  }
  return {roads,rails,colliders:{segments,circles:[]}};
}
export function isOnTrack(x,z,map){
  const half=map.laneWidth/2;
  for(let i=0;i<map.route.length;i++){
    const a=map.route[i],b=map.route[(i+1)%map.route.length],dx=b[0]-a[0],dz=b[1]-a[1],length2=dx*dx+dz*dz;
    if(!length2)continue;
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length2));
    if(Math.hypot(x-(a[0]+t*dx),z-(a[1]+t*dz))<=half)return true;
  }
  return false;
}
