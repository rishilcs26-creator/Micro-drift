export function createOpenWorldVisibilityBatch(mesh,cell,{cellSize=500,enterDistance=1800,exitDistance=enterDistance*1.12}={}) {
  if(!mesh||typeof mesh!=='object')throw new TypeError('A vegetation mesh is required');
  if(!cell||!Number.isInteger(cell.x)||!Number.isInteger(cell.z))throw new TypeError('A spatial cell with integer x/z coordinates is required');
  if(!Number.isFinite(cellSize)||cellSize<32||cellSize>4000)throw new RangeError('Cell size must be between 32 and 4000 metres');
  if(!Number.isFinite(enterDistance)||enterDistance<0)throw new RangeError('Enter distance must be a non-negative finite number');
  if(!Number.isFinite(exitDistance)||exitDistance<enterDistance)throw new RangeError('Exit distance must be finite and at least the enter distance');
  return {mesh,minX:cell.x*cellSize,maxX:(cell.x+1)*cellSize,minZ:cell.z*cellSize,maxZ:(cell.z+1)*cellSize,enterDistanceSq:enterDistance*enterDistance,exitDistanceSq:exitDistance*exitDistance,visible:mesh.visible!==false};
}

export function updateOpenWorldVisibilityBatches(batches,x,z) {
  if(!Array.isArray(batches))throw new TypeError('Visibility batches must be an array');
  if(!Number.isFinite(x)||!Number.isFinite(z))throw new TypeError('Player coordinates must be finite');
  let changed=0;
  for(const batch of batches){
    if(!batch||!batch.mesh)continue;
    const dx=x<batch.minX?batch.minX-x:x>batch.maxX?x-batch.maxX:0;\n    const dz=z<batch.minZ?batch.minZ-z:z>batch.maxZ?z-batch.maxZ:0;\n    const distanceSq=dx*dx+dz*dz;
    const nextVisible=batch.visible?distanceSq<=batch.exitDistanceSq:distanceSq<=batch.enterDistanceSq;
    if(nextVisible!==batch.visible){batch.visible=nextVisible;batch.mesh.visible=nextVisible;changed++;}
  }
  return changed;
}
