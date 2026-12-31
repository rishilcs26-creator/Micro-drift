// Static horizontal collision capsules follow the exact inner water-edge vertices of rendered stream banks.
const finite=Number.isFinite;
export function createOpenWorldMountainStreamBankColliders(detail,{radius=.32,maxSegments=512}={}){
 if(!detail||!Array.isArray(detail.bankPositions)||!Array.isArray(detail.bankRanges))throw new TypeError('Mountain stream bank detail plan is required');
 if(!finite(radius)||radius<=0||!Number.isInteger(maxSegments)||maxSegments<0||maxSegments>2048)throw new RangeError('Mountain stream bank collision settings are invalid');
 const positions=detail.bankPositions,vertexCount=positions.length/3;
 if(positions.length%3!==0)throw new RangeError('Mountain stream bank positions must contain XYZ triples');
 const segments=[];
 const point=vertex=>{const offset=vertex*3;return {x:positions[offset],z:positions[offset+2]};};
 const add=(a,b,kind)=>{
  if(segments.length>=maxSegments)return false;
  if(![a.x,a.z,b.x,b.z].every(finite)||Math.hypot(b.x-a.x,b.z-a.z)<.05)return true;
  segments.push(Object.freeze({x1:a.x,z1:a.z,x2:b.x,z2:b.z,radius,kind}));return true;
 };
 for(const range of detail.bankRanges){
  if(!range||!Number.isInteger(range.vertexStart)||!Number.isInteger(range.vertexCount)||range.vertexStart<0||range.vertexCount<12||range.vertexCount%4!==0||range.vertexStart+range.vertexCount>vertexCount)continue;
  const stations=range.vertexCount/4,first=range.vertexStart,last=first+(stations-1)*4;
  for(let station=0;station<stations-1;station++){
   const a=first+station*4,b=a+4;
   if(!add(point(a),point(b),'mountain-stream-water-edge')||!add(point(a+2),point(b+2),'mountain-stream-water-edge'))break;
  }
  if(segments.length<maxSegments){add(point(first),point(first+2),'mountain-stream-end-bank');add(point(last),point(last+2),'mountain-stream-end-bank');}
  if(segments.length>=maxSegments)break;
 }
 return Object.freeze({segments:Object.freeze(segments),circles:Object.freeze([])});
}
