export function createOpenWorldVisibilityBatch(mesh,cell,{cellSize=500,centerX=null,centerZ=null,enterDistance=1800,exitDistance=enterDistance*1.12,proxyMesh=null,detailDistance=1200,detailExitDistance=detailDistance*1.15}={}) {
  if(!mesh||typeof mesh!=='object')throw new TypeError('A vegetation mesh is required');
  if(!cell||!Number.isInteger(cell.x)||!Number.isInteger(cell.z))throw new TypeError('A spatial cell with integer x/z coordinates is required');
  if(!Number.isFinite(cellSize)||cellSize<32||cellSize>4000)throw new RangeError('Cell size must be between 32 and 4000 metres');
  if((centerX===null)!==(centerZ===null)||centerX!==null&&(!Number.isFinite(centerX)||!Number.isFinite(centerZ)))throw new TypeError('Explicit visibility cell centres must be supplied as a finite pair');
  if(!Number.isFinite(enterDistance)||enterDistance<0)throw new RangeError('Enter distance must be a non-negative finite number');
  if(!Number.isFinite(exitDistance)||exitDistance<enterDistance)throw new RangeError('Exit distance must be finite and at least the enter distance');
  if(proxyMesh!==null&&(!proxyMesh||typeof proxyMesh!=='object'||proxyMesh===mesh))throw new TypeError('A distinct far-density proxy mesh is required');
  if(!Number.isFinite(detailDistance)||detailDistance<0)throw new RangeError('Detail distance must be a non-negative finite number');
  if(!Number.isFinite(detailExitDistance)||detailExitDistance<detailDistance)throw new RangeError('Detail exit distance must be at least the detail distance');
  const minX=centerX===null?cell.x*cellSize:centerX-cellSize*.5,minZ=centerZ===null?cell.z*cellSize:centerZ-cellSize*.5;
  return {mesh,proxyMesh,detailVisible:true,detailDistanceSq:detailDistance*detailDistance,detailExitDistanceSq:detailExitDistance*detailExitDistance,minX,maxX:minX+cellSize,minZ,maxZ:minZ+cellSize,enterDistanceSq:enterDistance*enterDistance,exitDistanceSq:exitDistance*exitDistance,visible:mesh.visible!==false};
}

export function updateOpenWorldVisibilityBatches(batches,x,z) {
  if(!Array.isArray(batches))throw new TypeError('Visibility batches must be an array');
  if(!Number.isFinite(x)||!Number.isFinite(z))throw new TypeError('Player coordinates must be finite');
  let changed=0;
  for(const batch of batches){
    if(!batch||!batch.mesh)continue;
    const dx=x<batch.minX?batch.minX-x:x>batch.maxX?x-batch.maxX:0;
    const dz=z<batch.minZ?batch.minZ-z:z>batch.maxZ?z-batch.maxZ:0;
    const distanceSq=dx*dx+dz*dz;
    const nextVisible=batch.visible?distanceSq<=batch.exitDistanceSq:distanceSq<=batch.enterDistanceSq;
    const nextDetailVisible=batch.proxyMesh?(batch.detailVisible?distanceSq<=batch.detailExitDistanceSq:distanceSq<=batch.detailDistanceSq):true;
    if(nextVisible!==batch.visible||nextDetailVisible!==batch.detailVisible){
      batch.visible=nextVisible;batch.detailVisible=nextDetailVisible;
      batch.mesh.visible=nextVisible&&nextDetailVisible;
      if(batch.proxyMesh)batch.proxyMesh.visible=nextVisible&&!nextDetailVisible;
      changed++;
    }
  }
  return changed;
}
