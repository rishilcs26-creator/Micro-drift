// Deterministic spatial batching for large static vegetation fields.
// Cell-local InstancedMeshes get tight bounds so Three.js can frustum-cull
// distant groups instead of keeping an entire region in one enormous batch.
export function partitionOpenWorldInstances(items,{cellSize=500,getX=item=>item?.x,getZ=item=>item?.z}={}){
 if(!Array.isArray(items))throw new TypeError('Instance items must be an array');
 if(!Number.isFinite(cellSize)||cellSize<32||cellSize>4000)throw new RangeError('Instance cell size must be between 32 and 4000 metres');
 if(typeof getX!=='function'||typeof getZ!=='function')throw new TypeError('Instance coordinate accessors must be functions');
 const cells=new Map();
 for(const item of items){
  const x=getX(item),z=getZ(item);
  if(!Number.isFinite(x)||!Number.isFinite(z))throw new TypeError('Instance positions must be finite');
  const cx=Math.floor(x/cellSize),cz=Math.floor(z/cellSize);
  if(!Number.isSafeInteger(cx)||!Number.isSafeInteger(cz))throw new RangeError('Instance positions exceed the safe spatial cell index range');
  const key=cz+':'+cx;
  let cell=cells.get(key);
  if(!cell){cell={key,x:cx,z:cz,items:[]};cells.set(key,cell);}
  cell.items.push(item);
 }
 return [...cells.values()].sort((a,b)=>a.z-b.z||a.x-b.x);
}
