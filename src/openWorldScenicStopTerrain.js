// Segment scenic lookout decks to the local ground profile and support their raised edges.
const finite=Number.isFinite;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createOpenWorldScenicStopTerrainPlan({stops=[],terrainHeightAt=null,segmentLength=4.5,deckClearance=.42,supportInset=.7,maxSegments=12}={}){
 if(!Array.isArray(stops)||typeof terrainHeightAt!=='function')throw new TypeError('Scenic stop terrain requires stops and a terrain sampler');
 if(![segmentLength,deckClearance,supportInset].every(finite)||segmentLength<2||segmentLength>8||deckClearance<.25||deckClearance>1.2||supportInset<.2||supportInset>2||!Number.isInteger(maxSegments)||maxSegments<3||maxSegments>16)throw new RangeError('Scenic stop terrain settings are invalid');
 const invalidSamples={count:0};
 const sample=(x,z,fallback)=>{const y=terrainHeightAt(x,z);if(!finite(y)){invalidSamples.count++;return fallback;}return y;};
 const plans=stops.map((stop,stopIndex)=>{
  if(!stop||![stop.x,stop.z,stop.yaw,stop.length,stop.width].every(finite)||stop.length<8||stop.width<5)throw new RangeError('Scenic stop geometry is invalid');
  const count=clamp(Math.ceil(stop.length/segmentLength),3,maxSegments),length=stop.length/count,cos=Math.cos(stop.yaw),sin=Math.sin(stop.yaw),segments=[],supports=[];
  for(let i=0;i<count;i++){
   const along=(i+.5)*length-stop.length*.5,x=stop.x+cos*along,z=stop.z-sin*along;
   const halfX=Math.max(.1,length*.5-.08),halfZ=Math.max(.1,stop.width*.5-supportInset);
   const corners=[[-halfX,-halfZ],[halfX,-halfZ],[-halfX,halfZ],[halfX,halfZ]].map(([u,v])=>({x:x+cos*u+sin*v,z:z-sin*u+cos*v}));
   const centerY=sample(x,z,0),cornerHeights=corners.map(p=>sample(p.x,p.z,centerY));
   const groundY=Math.max(centerY,...cornerHeights),deckY=groundY+deckClearance;
   segments.push(Object.freeze({x,z,yaw:stop.yaw,length:length+.08,width:stop.width,groundY,deckY,stopIndex,segmentIndex:i}));
   corners.forEach((corner,j)=>{
    const supportGround=cornerHeights[j],height=deckY-supportGround-.12;
    if(height>.16)supports.push(Object.freeze({x:corner.x,z:corner.z,y:supportGround+height*.5,height,width:.2,stopIndex,segmentIndex:i}));
   });
  }
  const deckY=segments.reduce((sum,segment)=>sum+segment.deckY,0)/segments.length;
  return Object.freeze({stopIndex,deckY,segments:Object.freeze(segments),supports:Object.freeze(supports),segmentCount:segments.length});
 });
 return Object.freeze({stops:Object.freeze(plans),segmentCount:plans.reduce((n,p)=>n+p.segmentCount,0),supportCount:plans.reduce((n,p)=>n+p.supports.length,0),invalidTerrainSamples:invalidSamples.count});
}
