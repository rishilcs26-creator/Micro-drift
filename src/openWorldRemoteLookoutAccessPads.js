// Terrain-conforming segmented aprons bridge remote lookout trails to raised decks.
const finite=Number.isFinite;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createOpenWorldRemoteLookoutAccessPads({stops=[],width=7.2,overlap=1.2,maxPads=8,terrainHeightAt=null,segmentLength=8}={}){
 if(!Array.isArray(stops))throw new TypeError('Remote lookout stops must be an array');
 if(![width,overlap,segmentLength].every(finite)||width<5||width>10||overlap<0||overlap>3||segmentLength<3||segmentLength>12||!Number.isInteger(maxPads)||maxPads<0||maxPads>8)throw new RangeError('Remote lookout access pad settings are invalid');
 if(terrainHeightAt!==null&&typeof terrainHeightAt!=='function')throw new TypeError('Remote lookout terrain sampler must be a function');
 const pads=[],invalidTerrainSamples={count:0};
 const sample=(x,z,fallback)=>{if(!terrainHeightAt)return 0;const y=terrainHeightAt(x,z);if(!finite(y)){invalidTerrainSamples.count++;return fallback;}return y;};
 for(const stop of stops){
  if(pads.length>=maxPads)break;
  if(!stop||stop.kind!=='remote-lookout')continue;
  if(![stop.x,stop.z,stop.yaw,stop.side,stop.trailX,stop.trailZ,stop.trailWidth,stop.accessGap].every(finite)||stop.trailWidth<=0||stop.accessGap<0||stop.accessGap>30)throw new RangeError('Remote lookout access geometry is invalid');
  const distance=stop.trailWidth*.5+stop.accessGap*.5;
  const x=stop.trailX+Math.cos(stop.yaw)*stop.side*distance;
  const z=stop.trailZ-Math.sin(stop.yaw)*stop.side*distance;
  const yaw=stop.yaw+Math.PI*.5,length=stop.accessGap+overlap,count=Math.max(1,Math.ceil(length/segmentLength)),step=length/count,cos=Math.cos(yaw),sin=Math.sin(yaw),segments=[];
  for(let i=0;i<count;i++){
   const along=(i+.5)*step-length*.5,cx=x+sin*along,cz=z+cos*along;
   const half=step*.5,halfW=width*.5;
   const points=[[-half,-halfW],[half,-halfW],[-half,halfW],[half,halfW]].map(([u,v])=>({x:cx+sin*u+cos*v,z:cz+cos*u-sin*v}));
   const center=sample(cx,cz,0),heights=points.map(p=>sample(p.x,p.z,center));
   const near=(heights[0]+heights[1])*.5,far=(heights[2]+heights[3])*.5,left=(heights[0]+heights[2])*.5,right=(heights[1]+heights[3])*.5;
   const y=heights.reduce((sum,h)=>sum+h,0)*.25;
   // Three.js XYZ Euler rotation tilts local +Z downward for positive X rotation.
   const pitch=Math.atan2(near-far,step),roll=Math.atan2(right-left,width);
   segments.push(Object.freeze({x:cx,z:cz,y,pitch,roll,yaw,length:step+.16,width,segmentIndex:i}));
  }
  pads.push(Object.freeze({x,z,yaw,length,width,segments:Object.freeze(segments),remoteTrailIndex:stop.remoteTrailIndex,remoteTrailName:stop.remoteTrailName}));
 }
 return Object.freeze({pads:Object.freeze(pads),count:pads.length,segmentCount:pads.reduce((n,p)=>n+p.segments.length,0),invalidTerrainSamples:invalidTerrainSamples.count});
}
