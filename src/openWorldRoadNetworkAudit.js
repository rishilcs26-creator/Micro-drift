// Deterministic topology audit for regional road segments.
// Endpoint clustering finds explicit graph joins; segment intersection detection
// also recognises at-grade X/T junctions where one or both roads cross mid-segment.
export function auditOpenWorldRoadNetwork(roads,{endpointTolerance=1.5}={}){
 if(!Array.isArray(roads))throw new TypeError('Road segments must be an array');
 if(!Number.isFinite(endpointTolerance)||endpointTolerance<=0||endpointTolerance>20)throw new RangeError('Endpoint tolerance must be between 0 and 20 metres');
 const valid=[];
 for(let index=0;index<roads.length;index++){
  const road=roads[index];
  if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)continue;
  const dx=Math.sin(road.yaw)*road.length*.5,dz=Math.cos(road.yaw)*road.length*.5;
  const a={x:road.x-dx,z:road.z-dz},b={x:road.x+dx,z:road.z+dz};
  valid.push({index,a,b,minX:Math.min(a.x,b.x),maxX:Math.max(a.x,b.x),minZ:Math.min(a.z,b.z),maxZ:Math.max(a.z,b.z),length:road.length});
 }
 const roadParent=valid.map((_,i)=>i),roadRank=valid.map(()=>0);
 const roadFind=x=>{while(roadParent[x]!==x){roadParent[x]=roadParent[roadParent[x]];x=roadParent[x];}return x;};
 const roadUnion=(a,b)=>{a=roadFind(a);b=roadFind(b);if(a===b)return; if(roadRank[a]<roadRank[b])[a,b]=[b,a];roadParent[b]=a;if(roadRank[a]===roadRank[b])roadRank[a]++;};

 // Join explicit endpoint nodes using a spatial hash.
 const endpointParent=[],endpointRank=[],endpoints=[],buckets=new Map(),tol2=endpointTolerance*endpointTolerance;
 const endpointFind=x=>{while(endpointParent[x]!==x){endpointParent[x]=endpointParent[endpointParent[x]];x=endpointParent[x];}return x;};
 const endpointUnion=(a,b)=>{a=endpointFind(a);b=endpointFind(b);if(a===b)return; if(endpointRank[a]<endpointRank[b])[a,b]=[b,a];endpointParent[b]=a;if(endpointRank[a]===endpointRank[b])endpointRank[a]++;};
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
 for(const edges of junctionEdges.values()){
  const list=[...edges];for(let i=1;i<list.length;i++)roadUnion(list[0],list[i]);
 }

 // Spatial-hash broad phase: road records are short sampled ribbon segments.
 // Insert expanded AABBs into 128 m cells, then test only unique neighbouring
 // candidates. Very long segments avoid pathological cell fan-out and are
 // compared through a bounded fallback list.
 const intersectionNodes=[],intersectionBuckets=new Map(),intersectionCellSize=128;
 let intersectionChecks=0,intersectingRoadPairCount=0,broadPhaseCandidatePairCount=0,longSegmentCount=0;
 const cellRange=segment=>({
  minX:Math.floor((segment.minX-endpointTolerance)/intersectionCellSize),
  maxX:Math.floor((segment.maxX+endpointTolerance)/intersectionCellSize),
  minZ:Math.floor((segment.minZ-endpointTolerance)/intersectionCellSize),
  maxZ:Math.floor((segment.maxZ+endpointTolerance)/intersectionCellSize)
 });
 const ranges=valid.map(cellRange),longSegments=[],longFlags=new Uint8Array(valid.length);
 for(let i=0;i<valid.length;i++){
  const r=ranges[i],cellCount=(r.maxX-r.minX+1)*(r.maxZ-r.minZ+1);
  if(cellCount>64){longSegments.push(i);longFlags[i]=1;longSegmentCount++;continue;}
  for(let x=r.minX;x<=r.maxX;x++)for(let z=r.minZ;z<=r.maxZ;z++){
   const key=x+','+z;let bucket=intersectionBuckets.get(key);
   if(!bucket){bucket=[];intersectionBuckets.set(key,bucket);}
   bucket.push(i);
  }
 }
 const intersectionKey=(x,z)=>Math.floor(x/intersectionCellSize)+','+Math.floor(z/intersectionCellSize);
 const addIntersection=(x,z,a,b)=>{
  const cx=Math.floor(x/intersectionCellSize),cz=Math.floor(z/intersectionCellSize);let node=null;
  for(let ix=cx-1;ix<=cx+1&&!node;ix++)for(let iz=cz-1;iz<=cz+1&&!node;iz++)for(const candidate of intersectionNodesByCell.get(ix+','+iz)||[]){
   const dx=candidate.x-x,dz=candidate.z-z;if(dx*dx+dz*dz<=tol2){node=candidate;break;}
  }
  if(!node){
   node={x,z,roads:new Set()};intersectionNodes.push(node);
   const key=intersectionKey(x,z);let bucket=intersectionNodesByCell.get(key);
   if(!bucket){bucket=[];intersectionNodesByCell.set(key,bucket);}
   bucket.push(node);
  }
  node.roads.add(a);node.roads.add(b);roadUnion(a,b);
 };
 const intersectionNodesByCell=new Map();
 for(let i=0;i<valid.length;i++){
  const candidates=new Set(),r=ranges[i];
  if(longFlags[i]){for(let j=i+1;j<valid.length;j++)candidates.add(j);}
  else{
   for(let x=r.minX;x<=r.maxX;x++)for(let z=r.minZ;z<=r.maxZ;z++)
    for(const j of intersectionBuckets.get(x+','+z)||[])if(j>i)candidates.add(j);
   for(const j of longSegments)if(j>i)candidates.add(j);
  }
  const ordered=[...candidates].sort((x,y)=>x-y);
  for(const j of ordered){
   broadPhaseCandidatePairCount++;
   const a=valid[i],b=valid[j];
   if(a.maxX+endpointTolerance<b.minX||b.maxX+endpointTolerance<a.minX||
      a.maxZ+endpointTolerance<b.minZ||b.maxZ+endpointTolerance<a.minZ)continue;
   intersectionChecks++;
   const rx=a.b.x-a.a.x,rz=a.b.z-a.a.z,sx=b.b.x-b.a.x,sz=b.b.z-b.a.z;
   const denominator=rx*sz-rz*sx;
   if(Math.abs(denominator)<1e-10)continue;
   const qx=b.a.x-a.a.x,qz=b.a.z-a.a.z,t=(qx*sz-qz*sx)/denominator,u=(qx*rz-qz*rx)/denominator;
   const epsilonA=endpointTolerance/a.length,epsilonB=endpointTolerance/b.length;
   if(t< -epsilonA||t>1+epsilonA||u< -epsilonB||u>1+epsilonB)continue;
   const interiorA=t>epsilonA&&t<1-epsilonA,interiorB=u>epsilonB&&u<1-epsilonB;
   if(!interiorA&&!interiorB)continue;
   const ax=a.a.x+rx*t,az=a.a.z+rz*t,bx=b.a.x+sx*u,bz=b.a.z+sz*u;
   intersectingRoadPairCount++;addIntersection((ax+bx)*.5,(az+bz)*.5,i,j);
  }
 }
 const componentSizes=new Map();
 for(let i=0;i<valid.length;i++){const root=roadFind(i);componentSizes.set(root,(componentSizes.get(root)||0)+1);}
 const sizes=[...componentSizes.values()].sort((a,b)=>b-a);
 const endpointJunctionCount=[...junctionEdges.values()].filter(edges=>edges.size>=3).length;
 const endpointTerminalCount=[...junctionEdges.values()].filter(edges=>edges.size===1).length;
 return Object.freeze({
  roadCount:valid.length,invalidRoadCount:roads.length-valid.length,endpointCount:junctionEdges.size,
  componentCount:sizes.length,largestComponentRoads:sizes[0]||0,
  isolatedRoadCount:sizes.filter(size=>size===1).length,
  junctionCount:endpointJunctionCount+intersectionNodes.length,
  endpointJunctionCount,intersectionCount:intersectionNodes.length,intersectingRoadPairCount,intersectionChecks,broadPhaseCandidatePairCount,longSegmentCount,
  terminalCount:endpointTerminalCount,connected:sizes.length<=1
 });
}
