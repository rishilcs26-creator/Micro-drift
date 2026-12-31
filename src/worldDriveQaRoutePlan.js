// Deterministic route plans for autonomous QA agents on generated open-world road ribbons.
// Open ribbons are traversed forward and backward; closed ribbons loop continuously.
const finitePoint=p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1]);
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
export function createWorldDriveQaRoutePlans(ribbons=[]){
 if(!Array.isArray(ribbons)||ribbons.length===0)throw new TypeError('Open-world QA requires at least one road ribbon');
 const routes=[];
 for(let sourceIndex=0;sourceIndex<ribbons.length;sourceIndex++){
  const ribbon=ribbons[sourceIndex];
  if(!ribbon||!Array.isArray(ribbon.points)||ribbon.points.length<2||!Number.isFinite(ribbon.width)||ribbon.width<=0||ribbon.points.some(point=>!finitePoint(point))||typeof ribbon.closed!=='boolean')throw new TypeError('Open-world QA road ribbons require finite points, positive width and an explicit closed flag');
  const points=ribbon.points.map(point=>Object.freeze([point[0],point[1]])),forward=[];
  let physicalLength=0;
  const edgeCount=ribbon.closed?points.length:points.length-1;
  for(let i=0;i<edgeCount;i++){
   const a=points[i],b=points[(i+1)%points.length],length=distance(a,b);
   if(length<.01)continue;
   forward.push({a,b,start:physicalLength,length});physicalLength+=length;
  }
  if(!forward.length||!(physicalLength>0))throw new RangeError('Open-world QA road ribbon has no traversable length');
  const totalLength=ribbon.closed?physicalLength:physicalLength*2;
  const segments=ribbon.closed?[...forward]:[...forward,...[...forward].reverse().map(segment=>({a:segment.b,b:segment.a,start:physicalLength+(physicalLength-(segment.start+segment.length)),length:segment.length}))];
  const pointAt=distanceAlong=>{
   if(!Number.isFinite(distanceAlong))throw new TypeError('QA route distance must be finite');
   const d=((distanceAlong%totalLength)+totalLength)%totalLength;
   let segment=segments[segments.length-1];
   for(const candidate of segments)if(d<=candidate.start+candidate.length+1e-9){segment=candidate;break;}
   const t=Math.max(0,Math.min(1,(d-segment.start)/Math.max(.001,segment.length)));
   return [segment.a[0]+(segment.b[0]-segment.a[0])*t,segment.a[1]+(segment.b[1]-segment.a[1])*t];
  };
  routes.push(Object.freeze({sourceIndex,kind:typeof ribbon.kind==='string'?ribbon.kind:'road',width:ribbon.width,closed:ribbon.closed,points:Object.freeze(points),recoveryRoute:Object.freeze(ribbon.closed?[...points,points[0]]:points),segments:Object.freeze(segments.map(segment=>Object.freeze(segment))),physicalLength,totalLength,pointAt}));
 }
 return Object.freeze(routes);
}
export function getWorldDriveQaRouteForAgent(routes,agentIndex){
 if(!Array.isArray(routes)||routes.length===0||!Number.isSafeInteger(agentIndex)||agentIndex<0)throw new RangeError('QA route assignment requires routes and a non-negative safe agent index');
 return routes[agentIndex%routes.length];
}
