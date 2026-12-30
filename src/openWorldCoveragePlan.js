// Deterministic full-map coverage routes for the autonomous QA fleet.
// Each agent receives a serpentine off-road sweep over one grid cell.
// This is inspired by Go-Explore reachability coverage and curiosity-driven playtesting.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const freezePath=points=>{
 const segments=[];let total=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
  if(length<1e-6)continue;
  segments.push(Object.freeze({x:a.x,z:a.z,length,start:total,yaw:Math.atan2(dx,dz)}));
  total+=length;
 }
 return {path:Object.freeze(segments),length:total};
};
const hash=(value,seed)=>{let h=(seed>>>0)^0x9e3779b9;for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,0x85ebca6b);h^=h>>>13;}return (h>>>0)/4294967296;};

export function createOpenWorldCoveragePlan({
 halfExtent=5000,agentCount=200,gridColumns=14,gridRows=gridColumns,lanesPerCell=8,seed=1,edgeMargin=22,
 minSpeed=7,maxSpeed=11.5
}={}){
 if(![halfExtent,edgeMargin,minSpeed,maxSpeed].every(Number.isFinite)||halfExtent<=100||edgeMargin<0||minSpeed<=0||maxSpeed<minSpeed)throw new RangeError('Coverage map dimensions or speed range are invalid');
 if(!Number.isInteger(agentCount)||agentCount<1||agentCount>200||!Number.isInteger(gridColumns)||gridColumns<1||gridColumns>20||!Number.isInteger(gridRows)||gridRows<1||gridRows>20||!Number.isInteger(lanesPerCell)||lanesPerCell<2||lanesPerCell>16)throw new RangeError('Coverage fleet settings are invalid');
 const cellSizeX=(2*halfExtent)/gridColumns,cellSizeZ=(2*halfExtent)/gridRows,totalCells=gridColumns*gridRows;
 const agents=[];
 for(let index=0;index<agentCount;index++){
  const cellId=index%totalCells,col=cellId%gridColumns,row=Math.floor(cellId/gridColumns),pass=Math.floor(index/totalCells);
  const x0=-halfExtent+col*cellSizeX+edgeMargin,x1=-halfExtent+(col+1)*cellSizeX-edgeMargin;
  const z0=-halfExtent+row*cellSizeZ+edgeMargin,z1=-halfExtent+(row+1)*cellSizeZ-edgeMargin;
  if(x1<=x0||z1<=z0)throw new RangeError('Coverage grid cell is smaller than its edge margin');
  const points=[];
  const laneOffset=0;
  const laneGap=(z1-z0)/(lanesPerCell-1),turnRadius=laneGap*.5;
  for(let lane=0;lane<lanesPerCell;lane++){
   const z=clamp(z0+laneGap*lane+laneOffset,z0,z1),leftToRight=lane%2===0;
   const startX=leftToRight?x0+turnRadius:x1-turnRadius,endX=leftToRight?x1-turnRadius:x0+turnRadius;
   if(lane===0)points.push({x:startX,z});
   points.push({x:endX,z});
   if(lane<lanesPerCell-1){
    const nextZ=clamp(z0+laneGap*(lane+1)+laneOffset,z0,z1),centerZ=(z+nextZ)*.5,outward=leftToRight?1:-1;
    for(let arc=1;arc<=8;arc++){
     const theta=-Math.PI*.5+Math.PI*arc/8;
     points.push({x:endX+outward*turnRadius*Math.cos(theta),z:centerZ+turnRadius*Math.sin(theta)});
    }
   }
  }
  const built=freezePath(points);
  const key=String(index)+':'+String(seed);
  const random=hash(key,seed);
  const phase=hash(key+':phase',seed)*built.length*2;
  agents.push(Object.freeze({
   id:'coverage-'+index,cellId,cellX:col,cellZ:row,routeIndex:cellId,routeSlot:pass,
   path:built.path,length:built.length,phase,speed:minSpeed+random*(maxSpeed-minSpeed),
   speedLimit:maxSpeed,cornerDemand:0,laneOffset:0,paint:index%5,bodyStyle:index%3,
   signalSide:index%2===0?1:-1,coverage:true,area:Object.freeze({minX:x0,maxX:x1,minZ:z0,maxZ:z1})
  }));
 }
 return Object.freeze(agents);
}
