// Eight road-clear outer settlement pockets placed around the regional road ring.
// District centres sit beyond the mountain belt and feed existing ecology/architecture systems.
const finite=Number.isFinite;
function distanceToRoadEnvelope(x,z,road){
 const dx=Math.sin(road.yaw)*road.length*.5,dz=Math.cos(road.yaw)*road.length*.5;
 const ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz,rx=bx-ax,rz=bz-az,l2=rx*rx+rz*rz;
 const t=l2?Math.max(0,Math.min(1,((x-ax)*rx+(z-az)*rz)/l2)):0;
 return Math.hypot(x-ax-rx*t,z-az-rz*t)-road.width*.5;
}
export function createOpenWorldOuterSettlementPlan({
 outerNodes=[],roads=[],outerRadius=540,worldScale=8,seed=1,districtTypes=[],
 radialInsets=[360,400,440],angularOffsets=[.045,.055,.065],
 minimumRoadClearance=120,minimumSeparation=450
}={}){
 if(!Array.isArray(outerNodes)||!Array.isArray(roads)||!Array.isArray(districtTypes)||!districtTypes.length)throw new TypeError('Outer settlement nodes, roads and district types are required');
 if(!Number.isInteger(seed)||![outerRadius,worldScale,minimumRoadClearance,minimumSeparation].every(finite)||outerRadius<=0||worldScale<=0||minimumRoadClearance<0||minimumSeparation<0)throw new RangeError('Outer settlement settings are invalid');
 if(!Array.isArray(radialInsets)||!radialInsets.length||radialInsets.some(v=>!finite(v)||v<0||v>=outerRadius*worldScale))throw new RangeError('Outer settlement radial insets are invalid');
 if(!Array.isArray(angularOffsets)||!angularOffsets.length||angularOffsets.some(v=>!finite(v)||v<=0||v>.25))throw new RangeError('Outer settlement angular offsets are invalid');
 if(!roads.length||roads.some(r=>!r||![r.x,r.z,r.yaw,r.length,r.width].every(finite)||r.length<=0||r.width<=0))throw new TypeError('Outer settlement roads must be finite road segments');
 if(outerNodes.some(p=>!p||!finite(p.x)||!finite(p.z)))throw new TypeError('Outer settlement nodes must have finite coordinates');
 if(districtTypes.some(d=>!d||typeof d.kind!=='string'||typeof d.id!=='string'||typeof d.name!=='string'))throw new TypeError('Outer settlement district types are invalid');
 const settlements=[];
 for(let i=0;i<outerNodes.length;i++){
  const node=outerNodes[i],angle=Math.atan2(node.z,node.x),seedPhase=(((seed*17+i*7)%11)-5)*.0015,side=(seed+i)%2===0?1:-1,candidates=[];
  for(const inset of radialInsets)for(let j=0;j<angularOffsets.length;j++)for(const sign of [side,-side]){
   const offset=angularOffsets[j]*sign,radius=outerRadius*worldScale-inset,a=angle+offset;
   const x=Math.cos(a+seedPhase)*radius,z=Math.sin(a+seedPhase)*radius;
   const clearance=roads.reduce((best,road)=>Math.min(best,distanceToRoadEnvelope(x,z,road)),Infinity);
   const separation=settlements.length?Math.min(...settlements.map(other=>Math.hypot(other.x-x,other.z-z))):Infinity;
   if(clearance>=minimumRoadClearance&&separation>=minimumSeparation)candidates.push({x,z,clearance,separation,inset,offset:Math.abs(offset)});
  }
  candidates.sort((a,b)=>b.clearance-a.clearance||Math.abs(a.inset-400)-Math.abs(b.inset-400)||a.offset-b.offset);
  const chosen=candidates[0];
  if(!chosen)throw new Error('Could not place a road-clear outer settlement at regional node '+i);
  const type=districtTypes[i%districtTypes.length];
  settlements.push(Object.freeze({
   id:'outer-settlement-'+String(i+1).padStart(2,'0'),name:type.name+' OUTER SETTLEMENT '+(i+1),
   kind:type.kind,x:chosen.x,z:chosen.z,clearance:chosen.clearance,
   ringIndex:i,radialInset:chosen.inset
  }));
 }
 return Object.freeze(settlements);
}
