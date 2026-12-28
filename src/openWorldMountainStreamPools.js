// Widen selected low points into shallow, terrain-following mountain pools.
const hash=n=>{const x=Math.sin(n*157.31+91.7)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
export function createMountainStreamPoolPlan({paths=[],seed=1,maxPools=4,minRadius=11,maxRadius=24,shoreWidth=3.5,segments=20}={}){
 if(!Array.isArray(paths)||!Number.isFinite(seed)||!Number.isInteger(maxPools)||maxPools<0||maxPools>6||![minRadius,maxRadius,shoreWidth].every(Number.isFinite)||minRadius<5||maxRadius<minRadius||maxRadius>35||shoreWidth<1||shoreWidth>8||!Number.isInteger(segments)||segments<12||segments>32)throw new RangeError('Mountain pool settings are invalid');
 const pools=[];
 for(let i=0;i<Math.min(paths.length,maxPools);i++){
  const path=paths[i];if(!path||!Array.isArray(path.points)||path.points.length<5||!Number.isFinite(path.width)||path.width<=0)continue;
  const points=path.points;let at=1;for(let j=2;j<points.length-1;j++)if(Number.isFinite(points[j]?.y)&&points[j].y<points[at].y)at=j;
  const p=points[at],before=points[at-1],after=points[at+1];if(!p||![p.x,p.y,p.z,before?.x,before?.z,after?.x,after?.z].every(Number.isFinite))continue;
  const dx=after.x-before.x,dz=after.z-before.z,len=Math.hypot(dx,dz)||1,angle=Math.atan2(dz,dx),rx=minRadius+unit(seed*31+i*13)*(maxRadius-minRadius),rz=rx*(.62+unit(seed*37+i*17)*.22);
  pools.push(Object.freeze({x:p.x,y:p.y,z:p.z,angle,rx,rz,shoreWidth,segments}));
 }
 const waterPositions=[],waterIndices=[],shorePositions=[],shoreIndices=[];
 for(const pool of pools){
  const base=waterPositions.length/3,shoreBase=shorePositions.length/3;
  waterPositions.push(pool.x,pool.y+.08,pool.z);
  for(let j=0;j<=pool.segments;j++){const a=j/pool.segments*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=c*pool.rx,z=s*pool.rz,ca=Math.cos(pool.angle),sa=Math.sin(pool.angle),wx=pool.x+x*ca-z*sa,wz=pool.z+x*sa+z*ca;waterPositions.push(wx,pool.y+.08+.06*(1-c*c-s*s),wz);if(j>0)waterIndices.push(base,base+j,base+j+1);}
  for(let j=0;j<=pool.segments;j++){const a=j/pool.segments*Math.PI*2,c=Math.cos(a),s=Math.sin(a),ca=Math.cos(pool.angle),sa=Math.sin(pool.angle);for(const radius of [1,1+pool.shoreWidth/Math.max(pool.rx,pool.rz)]){const x=c*pool.rx*radius,z=s*pool.rz*radius;shorePositions.push(pool.x+x*ca-z*sa,pool.y-.12,pool.z+x*sa+z*ca);}}
  for(let j=0;j<pool.segments;j++){const q=shoreBase+j*2;shoreIndices.push(q,q+1,q+2,q+1,q+3,q+2);}
 }
 return Object.freeze({pools:Object.freeze(pools),waterPositions:Object.freeze(waterPositions),waterIndices:Object.freeze(waterIndices),shorePositions:Object.freeze(shorePositions),shoreIndices:Object.freeze(shoreIndices),poolCount:pools.length});
}
