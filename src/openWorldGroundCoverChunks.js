// Spatially partition deterministic roadside grass into bounded instanced batches.
// Three.js can frustum-cull each batch independently instead of keeping the entire
// 8.6 km field in one enormous instance bound.
export function partitionOpenWorldGroundCover(grass=[],{extent=4300,chunkSize=2000,maxChunks=25}={}){
 if(!Array.isArray(grass)||!Number.isFinite(extent)||extent<=0||!Number.isFinite(chunkSize)||chunkSize<250||!Number.isInteger(maxChunks)||maxChunks<1)throw new RangeError('Ground-cover chunk settings are invalid');
 const columns=Math.ceil(extent*2/chunkSize),buckets=new Map();
 for(const tuft of grass){
  if(!tuft||!Number.isFinite(tuft.x)||!Number.isFinite(tuft.z)||Math.abs(tuft.x)>extent||Math.abs(tuft.z)>extent)continue;
  const cx=Math.min(columns-1,Math.floor((tuft.x+extent)/chunkSize)),cz=Math.min(columns-1,Math.floor((tuft.z+extent)/chunkSize));
  const id=cz*columns+cx;let bucket=buckets.get(id);
  if(!bucket){bucket={id,cx,cz,grass:[]};buckets.set(id,bucket);}
  bucket.grass.push(tuft);
 }
 if(buckets.size>maxChunks)throw new RangeError('Ground-cover chunk count exceeds the configured draw-batch budget');
 const chunks=[...buckets.values()].sort((a,b)=>a.id-b.id).map(chunk=>Object.freeze({id:chunk.id,cx:chunk.cx,cz:chunk.cz,centerX:-extent+(chunk.cx+.5)*chunkSize,centerZ:-extent+(chunk.cz+.5)*chunkSize,grass:Object.freeze(chunk.grass),count:chunk.grass.length}));
 return Object.freeze({chunks:Object.freeze(chunks),count:chunks.reduce((sum,chunk)=>sum+chunk.count,0),columns,chunkSize,maxChunks});
}
