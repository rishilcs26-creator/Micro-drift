// Deterministic endpoint-topology audit for regional road segment plans.
// Road segments are treated as graph edges; nearby endpoints are clustered with
// a spatial hash so long regional networks do not require all-pairs comparisons.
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
 const parent=valid.map((_,i)=>i),rank=valid.map(()=>0),degree=new Map(),buckets=new Map(),tol2=endpointTolerance*endpointTolerance;
 const find=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x];}return x;};
 const unite=(a,b)=>{a=find(a);b=find(b);if(a===b)return;if(rank[a]<rank[b])[a,b]=[b,a];parent[b]=a;if(rank[a]===rank[b])rank[a]++;};
 const key=(x,z)=>Math.floor(x/endpointTolerance)+','+Math.floor(z/endpointTolerance);
 const clusters=[],clusterBuckets=new Map();
 for(let i=0;i<valid.length;i++)for(const side of ['a','b']){
  const point=valid[i][side],cx=Math.floor(point.x/endpointTolerance),cz=Math.floor(point.z/endpointTolerance);
  let match=-1;
  for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++)for(const candidate of buckets.get(x+','+z)||[]){
   const dx=point.x-candidate.x,dz=point.z-candidate.z;
   if(dx*dx+dz*dz<=tol2){match=candidate.edge;break;}
  }
  if(match>=0)unite(i,match);
  const endpointBucket=key(point.x,point.z);let endpointList=buckets.get(endpointBucket);if(!endpointList){endpointList=[];buckets.set(endpointBucket,endpointList);}endpointList.push({x:point.x,z:point.z,edge:i});
  let cluster=null;
  for(let x=cx-1;x<=cx+1&&!cluster;x++)for(let z=cz-1;z<=cz+1&&!cluster;z++)for(const candidate of clusterBuckets.get(x+','+z)||[]){const dx=point.x-candidate.x,dz=point.z-candidate.z;if(dx*dx+dz*dz<=tol2){cluster=candidate;break;}}
  if(!cluster){cluster={x:point.x,z:point.z,edges:new Set()};clusters.push(cluster);const bucketKey=key(point.x,point.z);let bucket=clusterBuckets.get(bucketKey);if(!bucket){bucket=[];clusterBuckets.set(bucketKey,bucket);}bucket.push(cluster);}
  cluster.edges.add(i);
 }
 const sizes=new Map();for(let i=0;i<valid.length;i++){const root=find(i);sizes.set(root,(sizes.get(root)||0)+1);}
 const componentSizes=[...sizes.values()].sort((a,b)=>b-a);
 const junctions=clusters.filter(cluster=>cluster.edges.size>=3).length;
 const terminals=clusters.filter(cluster=>cluster.edges.size===1).length;
 return Object.freeze({
  roadCount:valid.length,invalidRoadCount:roads.length-valid.length,endpointCount:clusters.length,
  componentCount:componentSizes.length,largestComponentRoads:componentSizes[0]||0,
  isolatedRoadCount:componentSizes.filter(size=>size===1).length,
  junctionCount:junctions,terminalCount:terminals,
  connected:componentSizes.length<=1
 });
}
