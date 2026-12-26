// Build 2.41: route-relative inside-corner kerbs for clearer racing lines.
// Kerbs are low visual scenery only; they add no collision or physics response.
export function createCornerKerbPlan(route,width,closed=true,{cornerThreshold=.2,kerbRun=7.2,spacing=1.55,offset=null,maxKerbs=420}={}){
 if(!Array.isArray(route)||route.length<(closed?3:2)||!Number.isFinite(width)||width<=0)throw new RangeError('A valid route and road width are required');
 if(![cornerThreshold,kerbRun,spacing].every(Number.isFinite)||cornerThreshold<=0||cornerThreshold>=Math.PI||kerbRun<=0||spacing<.5||!Number.isFinite(maxKerbs)||maxKerbs<0)throw new RangeError('Corner kerb settings are invalid');
 const pts=route.map(p=>{if(!Array.isArray(p)||p.length<2||!Number.isFinite(p[0])||!Number.isFinite(p[1]))throw new RangeError('Route contains invalid coordinates');return p;});
 const count=closed?pts.length:pts.length-2,kerbs=[],used=[];
 const edgeOffset=offset===null?width/2-.36:offset;
 if(!Number.isFinite(edgeOffset)||edgeOffset<=0||edgeOffset>=width/2)throw new RangeError('Kerb offset must sit inside the road edge');
 for(let i=0;i<count;i++){
  const index=closed?i:i+1,prev=pts[(index-1+pts.length)%pts.length],corner=pts[index],next=pts[(index+1)%pts.length];
  const inX=corner[0]-prev[0],inZ=corner[1]-prev[1],outX=next[0]-corner[0],outZ=next[1]-corner[1];
  const inLen=Math.hypot(inX,inZ),outLen=Math.hypot(outX,outZ);if(inLen<1||outLen<1)continue;
  const ax=inX/inLen,az=inZ/inLen,bx=outX/outLen,bz=outZ/outLen;
  const cross=ax*bz-az*bx,dot=Math.max(-1,Math.min(1,ax*bx+az*bz)),turn=Math.atan2(cross,dot),magnitude=Math.abs(turn);
  if(magnitude<cornerThreshold||magnitude>2.75)continue;
  const side=cross<0?1:-1,limit=Math.min(kerbRun,inLen-1.5,outLen-1.5);
  const inYaw=Math.atan2(inX,inZ),outYaw=Math.atan2(outX,outZ);
  for(let d=2.1,block=0;d<=limit;d+=spacing,block++){
   for(const leg of [{x:corner[0]-ax*d,z:corner[1]-az*d,yaw:inYaw},{x:corner[0]+bx*d,z:corner[1]+bz*d,yaw:outYaw}]){
    const x=leg.x+Math.cos(leg.yaw)*edgeOffset*side,z=leg.z-Math.sin(leg.yaw)*edgeOffset*side;
    if(used.some(p=>Math.hypot(p.x-x,p.z-z)<1.15))continue;
    const item=Object.freeze({x,z,yaw:leg.yaw,width:.62,length:1.38,height:.085,side,corner:index,accent:block%2===0});
    kerbs.push(item);used.push(item);if(kerbs.length>=maxKerbs)return Object.freeze(kerbs);
   }
  }
 }
 return Object.freeze(kerbs);
}
