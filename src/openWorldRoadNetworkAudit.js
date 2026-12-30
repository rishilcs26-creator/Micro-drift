// Deterministic endpoint-topology audit for regional road segment plans.
// Endpoint clustering and road-component analysis both use spatial hashing,
// keeping the work close to linear for large regional road networks.
export function auditOpenWorldRoadNetwork(roads,{endpointTolerance=1.5}={}){
 if(!Array.isArray(roads))throw new TypeError('Road segments must be an array');
 if(!Number.isFinite(endpointTolerance)||endpointTolerance<=0||endpointTolerance>20)throw new RangeError('Endpoint tolerance must be between 0 and 20 metres');
 const valid=[];
 for(let index=0;index<roads.length;index++){
  const road=roads[index];
  if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)continue;
  const dx=Math.sin(road.yaw)*road.length*.5,dz=Math.cos(road.yaw)*road.length*.5;
  valid.push({index,a:{x:road.x-dx,z:road.z-dz},b:{x:road.x+dx,z:road.z+dz}});
 }
 const endpointParent=[],endpointRank=[],endpoints=[],buckets=new Map(),tol2=endpointTolerance*endpointTolerance;
 const endpointFind=x=>{while(endpointParent[x]!==x){endpointParent[x]=endpointParent[endpointParent[x]];x=endpointParent[x];}return x;};
 const endpointUnion=(a,b)=>{a=endpointFind(a);b=endpointFind(b);if(a===b)return;if(endpointRank[a]<endpointRank[b])[a,b]=[b,a];endpointParent[b]=a;if(endpointRank[a]===endpointRank[b])endpointRank[a]++;};
 const cellKey=(x,z)=>Math.floor(x/endpointTolerance)+','+Math.floor(z/endpointTolerance);
 for(let edge=0;edge<valid.length;edge++)for(const side of ['a','b']){
  const point=valid[edge][side],id=endpoints.length,cx=Math.floor(point.x/endpointTolerance),cz=Math.floor(point.z/endpointTolerance);
  endpoints.push({x:point.x,z:point.z,edge});endpointParent.push(id);endpointRank.push(0);
  for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++)for(const other of buckets.get(x+','+z)||[]){
   const dx=point.x-other.x,dz=point.z-other.z;
   if(dx*dx+dz*dz<=tol2)endpointUnion(id,other.id);
  }
  const key=cellKey(point.x,point.z);let bucket=buckets.get(key);if(!bucket){bucket=[];buckets.set(key,bucket);}bucket.push({id,x:point.x,z:point.z});
 }
 const junctionEdges=new Map();
 for(let id=0;id<endpoints.length;id++){
  const root=endpointFind(id);let edges=junctionEdges.get(root);
  if(!edges){edges=new Set();junctionEdges.set(root,edges);}
  edges.add(endpoints[id].edge);
 }
 const roadParent=valid.map((_,i)=>i),roadRank=valid.map(()=>0);
 const roadFind=x=>{while(roadParent[x]!==x){roadParent[x]=roadParent[roadParent[x]];x=roadParent[x];}return x;};
 const roadUnion=(a,b)=>{a=roadFind(a);b=roadFind(b);if(a===b)return;if(roadRank[a]<roadRank[b])[a,b]=[b,a];roadParent[b]=a;if(roadRank[a]===roadRank[b])roadRank[a]++;};
 for(const edges of junctionEdges.values()){const list=[...edges];for(let i=1;i<list.length;i++)roadUnion(list[0],list[i]);}
 const componentSizes=new Map();
 for(let i=0;i<valid.length;i++){const root=roadFind(i);componentSizes.set(root,(componentSizes.get(root)||0)+1);}
 const sizes=[...componentSizes.values()].sort((a,b)=>b-a);
 const junctionCount=[...junctionEdges.values()].filter(edges=>edges.size>=3).length;
 const terminalCount=[...junctionEdges.values()].filter(edges=>edges.size===1).length;
 return Object.freeze({
  roadCount:valid.length,invalidRoadCount:roads.length-valid.length,endpointCount:junctionEdges.size,
  componentCount:sizes.length,largestComponentRoads:sizes[0]||0,
  isolatedRoadCount:sizes.filter(size=>size===1).length,
  junctionCount,terminalCount,connected:sizes.length<=1
 });
}
