// Deterministic spatial road graph shared by navigation, minimap and world QA.
const finite=Number.isFinite;
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const nodeId=(mapId,x,z)=>mapId+':road:'+Math.round(x*1000)+':'+Math.round(z*1000);
function buildMinHeap(){const a=[];return {push(v){a.push(v);let i=a.length-1;while(i>0){const p=(i-1)>>1;if(a[p].cost<=v.cost)break;a[i]=a[p];i=p;}a[i]=v;},pop(){if(!a.length)return null;const root=a[0],last=a.pop();if(a.length){let i=0;while(true){let c=i*2+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1].cost<a[c].cost)c++;if(a[c].cost>=last.cost)break;a[i]=a[c];i=c;}a[i]=last;}return root;},get size(){return a.length;}};}
export function createMspRoadGraph({mapId,roads=[],snapTolerance=1.5,intersectionCellSize=128}={}){
 if(typeof mapId!=='string'||!mapId||!Array.isArray(roads)||!finite(snapTolerance)||snapTolerance<.01||snapTolerance>20||!finite(intersectionCellSize)||intersectionCellSize<=0)throw new RangeError('MSP road graph settings are invalid');
 const segments=[];
 for(let index=0;index<roads.length;index++){
  const road=roads[index];if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(finite)||road.length<=0||road.width<=0)continue;
  const dx=Math.sin(road.yaw)*road.length*.5,dz=Math.cos(road.yaw)*road.length*.5,a={x:road.x-dx,z:road.z-dz},b={x:road.x+dx,z:road.z+dz};
  segments.push({index,a,b,length:road.length,width:road.width,kind:typeof road.kind==='string'?road.kind:'road',breaks:[{t:0,x:a.x,z:a.z},{t:1,x:b.x,z:b.z}],minX:Math.min(a.x,b.x),maxX:Math.max(a.x,b.x),minZ:Math.min(a.z,b.z),maxZ:Math.max(a.z,b.z)});
 }
 const ranges=segments.map(s=>({minX:Math.floor((s.minX-snapTolerance)/intersectionCellSize),maxX:Math.floor((s.maxX+snapTolerance)/intersectionCellSize),minZ:Math.floor((s.minZ-snapTolerance)/intersectionCellSize),maxZ:Math.floor((s.maxZ+snapTolerance)/intersectionCellSize)}));
 const buckets=new Map(),longSegments=[],longFlags=new Uint8Array(segments.length);let candidatePairCount=0,intersectionCheckCount=0,intersectionCount=0;
 for(let i=0;i<segments.length;i++){const r=ranges[i],cells=(r.maxX-r.minX+1)*(r.maxZ-r.minZ+1);if(cells>64){longSegments.push(i);longFlags[i]=1;continue;}for(let x=r.minX;x<=r.maxX;x++)for(let z=r.minZ;z<=r.maxZ;z++){const key=x+','+z;let bucket=buckets.get(key);if(!bucket){bucket=[];buckets.set(key,bucket);}bucket.push(i);}}
 for(let i=0;i<segments.length;i++){
  const r=ranges[i],candidates=new Set();
  if(longFlags[i]){for(let j=i+1;j<segments.length;j++)candidates.add(j);}
  else{for(let x=r.minX;x<=r.maxX;x++)for(let z=r.minZ;z<=r.maxZ;z++)for(const j of buckets.get(x+','+z)||[])if(j>i)candidates.add(j);for(const j of longSegments)if(j>i)candidates.add(j);}
  for(const j of [...candidates].sort((a,b)=>a-b)){
   candidatePairCount++;const a=segments[i],b=segments[j];
   if(a.maxX+snapTolerance<b.minX||b.maxX+snapTolerance<a.minX||a.maxZ+snapTolerance<b.minZ||b.maxZ+snapTolerance<a.minZ)continue;
   intersectionCheckCount++;const rx=a.b.x-a.a.x,rz=a.b.z-a.a.z,sx=b.b.x-b.a.x,sz=b.b.z-b.a.z,den=rx*sz-rz*sx;if(Math.abs(den)<1e-10)continue;
   const qx=b.a.x-a.a.x,qz=b.a.z-a.a.z,t=(qx*sz-qz*sx)/den,u=(qx*rz-qz*rx)/den,ea=snapTolerance/a.length,eb=snapTolerance/b.length;
   if(t< -ea||t>1+ea||u< -eb||u>1+eb)continue;
   const interiorA=t>ea&&t<1-ea,interiorB=u>eb&&u<1-eb;if(!interiorA&&!interiorB)continue;
   const ax=a.a.x+rx*t,az=a.a.z+rz*t,bx=b.a.x+sx*u,bz=b.a.z+sz*u,x=(ax+bx)*.5,z=(az+bz)*.5;
   a.breaks.push({t:Math.max(0,Math.min(1,t)),x,z});b.breaks.push({t:Math.max(0,Math.min(1,u)),x,z});intersectionCount++;
  }
 }
 const nodes=[],nodeBuckets=new Map(),toleranceSquared=snapTolerance*snapTolerance;
 const resolveNode=(x,z)=>{
  const cx=Math.floor(x/snapTolerance),cz=Math.floor(z/snapTolerance);let found=null;
  for(let ix=cx-1;ix<=cx+1&&!found;ix++)for(let iz=cz-1;iz<=cz+1&&!found;iz++)for(const candidate of nodeBuckets.get(ix+','+iz)||[])if((candidate.x-x)**2+(candidate.z-z)**2<=toleranceSquared){found=candidate;break;}
  if(found)return found;
  const node={id:nodeId(mapId,x,z),x,z,edgeIds:[]};nodes.push(node);const key=cx+','+cz;let bucket=nodeBuckets.get(key);if(!bucket){bucket=[];nodeBuckets.set(key,bucket);}bucket.push(node);return node;
 };
 const edges=[];
 for(const segment of segments){
  segment.breaks.sort((a,b)=>a.t-b.t||a.x-b.x||a.z-b.z);
  const points=[];for(const p of segment.breaks){const node=resolveNode(p.x,p.z);if(points[points.length-1]?.id!==node.id)points.push(node);}
  for(let i=1;i<points.length;i++){const from=points[i-1],to=points[i],length=distance(from,to);if(length<.01||from.id===to.id)continue;const edge={id:mapId+':edge:'+segment.index+':'+(i-1),from:from.id,to:to.id,length,width:segment.width,kind:segment.kind,roadIndex:segment.index};edges.push(edge);from.edgeIds.push(edge.id);to.edgeIds.push(edge.id);}
 }
 const adjacency=new Map(nodes.map(node=>[node.id,[]]));for(const edge of edges){adjacency.get(edge.from)?.push({edge,to:edge.to});adjacency.get(edge.to)?.push({edge,to:edge.from});}
 const components=[],visited=new Set();
 for(const node of nodes){if(visited.has(node.id))continue;const queue=[node.id],component=[];visited.add(node.id);for(let i=0;i<queue.length;i++){const id=queue[i];component.push(id);for(const item of adjacency.get(id)||[])if(!visited.has(item.to)){visited.add(item.to);queue.push(item.to);}}components.push(component);}
 const nodeMap=new Map(nodes.map(node=>[node.id,node]));
 const frozenNodes=Object.freeze(nodes.map(node=>Object.freeze({id:node.id,x:node.x,z:node.z,degree:node.edgeIds.length,edgeIds:Object.freeze([...node.edgeIds])})));
 const frozenEdges=Object.freeze(edges.map(edge=>Object.freeze({...edge})));
 const frozenAdjacency=new Map([...adjacency].map(([id,list])=>[id,Object.freeze(list.map(item=>Object.freeze({edge:item.edge,to:item.to})))]));
 const nearestCellSize=Math.max(32,intersectionCellSize),nearestBuckets=new Map();
 const nearestBounds=frozenNodes.reduce((bounds,node)=>({minX:Math.min(bounds.minX,Math.floor(node.x/nearestCellSize)),maxX:Math.max(bounds.maxX,Math.floor(node.x/nearestCellSize)),minZ:Math.min(bounds.minZ,Math.floor(node.z/nearestCellSize)),maxZ:Math.max(bounds.maxZ,Math.floor(node.z/nearestCellSize))}),{minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity});
 for(const node of frozenNodes){const key=Math.floor(node.x/nearestCellSize)+','+Math.floor(node.z/nearestCellSize);let bucket=nearestBuckets.get(key);if(!bucket){bucket=[];nearestBuckets.set(key,bucket);}bucket.push(node);}
 function findNearestNode(x,z,maxDistance=Infinity){
  if(!finite(x)||!finite(z)||!(maxDistance===Infinity||(finite(maxDistance)&&maxDistance>=0)))throw new RangeError('MSP nearest-node query is invalid');
  if(!frozenNodes.length)return null;
  let best=null,bestDistance=maxDistance;
  const cx=Math.floor(x/nearestCellSize),cz=Math.floor(z/nearestCellSize);
  const maxRing=Math.max(Math.abs(cx-nearestBounds.minX),Math.abs(cx-nearestBounds.maxX),Math.abs(cz-nearestBounds.minZ),Math.abs(cz-nearestBounds.maxZ))+1;
  const visit=(ix,iz)=>{for(const node of nearestBuckets.get(ix+','+iz)||[]){const d=Math.hypot(node.x-x,node.z-z);if(d<bestDistance){best=node;bestDistance=d;}}};
  for(let ring=0;ring<=maxRing;ring++){
   if(ring===0)visit(cx,cz);
   else{
    for(let ix=cx-ring;ix<=cx+ring;ix++){visit(ix,cz-ring);visit(ix,cz+ring);}
    for(let iz=cz-ring+1;iz<cz+ring;iz++){visit(cx-ring,iz);visit(cx+ring,iz);}
   }
   const boundaryDistance=Math.min(x-(cx-ring)*nearestCellSize,(cx+ring+1)*nearestCellSize-x,z-(cz-ring)*nearestCellSize,(cz+ring+1)*nearestCellSize-z);
   if(boundaryDistance>=bestDistance)break;
  }
  return best?Object.freeze({node:best,distance:bestDistance}):null;
 }
 function findShortestPath(startNodeId,endNodeId,{cost='distance'}={}){if(!nodeMap.has(startNodeId)||!nodeMap.has(endNodeId))return null;if(cost!=='distance'&&cost!=='time')throw new RangeError('MSP road graph cost must be distance or time');const distances=new Map([[startNodeId,0]]),previous=new Map(),heap=buildMinHeap();heap.push({id:startNodeId,cost:0});const settled=new Set();while(heap.size){const current=heap.pop();if(settled.has(current.id))continue;settled.add(current.id);if(current.id===endNodeId)break;for(const item of frozenAdjacency.get(current.id)||[]){if(settled.has(item.to))continue;const edge=item.edge,weight=cost==='time'?edge.length/Math.max(2,Math.min(40,edge.width*1.25)):edge.length,next=current.cost+weight;if(next<(distances.get(item.to)??Infinity)){distances.set(item.to,next);previous.set(item.to,{node:current.id,edge:edge.id});heap.push({id:item.to,cost:next});}}}if(!distances.has(endNodeId))return null;const nodeIds=[endNodeId],edgeIds=[];let cursor=endNodeId;while(cursor!==startNodeId){const step=previous.get(cursor);if(!step)return null;edgeIds.push(step.edge);cursor=step.node;nodeIds.push(cursor);}nodeIds.reverse();edgeIds.reverse();return Object.freeze({nodeIds:Object.freeze(nodeIds),edgeIds:Object.freeze(edgeIds),cost:distances.get(endNodeId),length:edgeIds.reduce((sum,id)=>sum+(frozenEdges.find(edge=>edge.id===id)?.length||0),0)});}
 const kindCounts={};for(const edge of frozenEdges)kindCounts[edge.kind]=(kindCounts[edge.kind]||0)+1;
 const intersectionNodeCount=frozenNodes.filter(node=>node.degree>=3).length;
 const snapshot=Object.freeze({mapId,nodeCount:frozenNodes.length,edgeCount:frozenEdges.length,componentCount:components.length,connected:components.length<=1,isolatedNodeCount:frozenNodes.filter(node=>node.degree===0).length,intersectionCount:intersectionNodeCount,intersectionPairCount:intersectionCount,totalLength:frozenEdges.reduce((sum,edge)=>sum+edge.length,0),candidatePairCount,intersectionCheckCount,longSegmentCount:longSegments.length,kindCounts:Object.freeze(kindCounts),components:Object.freeze(components.map(component=>Object.freeze(component)))});
 return Object.freeze({mapId,nodes:frozenNodes,edges:frozenEdges,snapshot,findNearestNode,findShortestPath});
}
