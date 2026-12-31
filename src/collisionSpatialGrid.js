// Uniform-grid broadphase for static world collision geometry.
// Each collider is indexed into every cell touched by its horizontal bounds.
const finite=Number.isFinite;
export function createCollisionSpatialGrid({segments=[],circles=[]}={},{
 cellSize=64,maxCellsPerCollider=256
}={}){
 if(!Array.isArray(segments)||!Array.isArray(circles))throw new TypeError('Collision segments and circles must be arrays');
 if(!finite(cellSize)||cellSize<8||cellSize>512||!Number.isInteger(maxCellsPerCollider)||maxCellsPerCollider<1||maxCellsPerCollider>4096)throw new RangeError('Collision grid settings are invalid');
 const grid={cellSize,cells:new Map(),globalSegments:[],globalCircles:[],segmentCount:0,circleCount:0,queryEpoch:0,lastSeen:new WeakMap()};
 const insert=(item,kind,minX,maxX,minZ,maxZ)=>{
  const minCellX=Math.floor(minX/cellSize),maxCellX=Math.floor(maxX/cellSize);
  const minCellZ=Math.floor(minZ/cellSize),maxCellZ=Math.floor(maxZ/cellSize);
  const count=(maxCellX-minCellX+1)*(maxCellZ-minCellZ+1);
  if(count>maxCellsPerCollider){(kind==='segment'?grid.globalSegments:grid.globalCircles).push(item);return;}
  for(let x=minCellX;x<=maxCellX;x++)for(let z=minCellZ;z<=maxCellZ;z++){
   const key=x+':'+z;
   let cell=grid.cells.get(key);
   if(!cell){cell={segments:[],circles:[]};grid.cells.set(key,cell);}
   cell[kind==='segment'?'segments':'circles'].push(item);
  }
 };
 for(const item of segments){
  if(!item||![item.x1,item.z1,item.x2,item.z2].every(finite))continue;
  const radius=finite(item.radius)?Math.max(0,item.radius):0;
  insert(item,'segment',Math.min(item.x1,item.x2)-radius,Math.max(item.x1,item.x2)+radius,Math.min(item.z1,item.z2)-radius,Math.max(item.z1,item.z2)+radius);
  grid.segmentCount++;
 }
 for(const item of circles){
  if(!item||![item.x,item.z].every(finite))continue;
  const radius=finite(item.radius)?Math.max(0,item.radius):0;
  insert(item,'circle',item.x-radius,item.x+radius,item.z-radius,item.z+radius);
  grid.circleCount++;
 }
 return grid;
}

export function forEachNearbyCollision(grid,x,z,visit,{cellRadius=1}={}){
 if(!grid||!(grid.cells instanceof Map)||!(grid.lastSeen instanceof WeakMap))throw new TypeError('A collision spatial grid is required');
 if(!finite(x)||!finite(z))throw new TypeError('Collision query coordinates must be finite');
 if(typeof visit!=='function')throw new TypeError('A collision visitor callback is required');
 if(!Number.isInteger(cellRadius)||cellRadius<0||cellRadius>8)throw new RangeError('Collision query cell radius is invalid');
 grid.queryEpoch=grid.queryEpoch>=Number.MAX_SAFE_INTEGER?1:grid.queryEpoch+1;
 const epoch=grid.queryEpoch;
 const emit=(item,kind)=>{
  if(!item||typeof item!=='object'||grid.lastSeen.get(item)===epoch)return;
  grid.lastSeen.set(item,epoch);visit(item,kind);
 };
 for(const item of grid.globalSegments)emit(item,'segment');
 for(const item of grid.globalCircles)emit(item,'circle');
 const cx=Math.floor(x/grid.cellSize),cz=Math.floor(z/grid.cellSize);
 for(let dx=-cellRadius;dx<=cellRadius;dx++)for(let dz=-cellRadius;dz<=cellRadius;dz++){
  const cell=grid.cells.get((cx+dx)+':'+(cz+dz));
  if(!cell)continue;
  for(const item of cell.segments)emit(item,'segment');
  for(const item of cell.circles)emit(item,'circle');
 }
}


// Create an independent query cursor over an immutable shared static index.
// The player and QA fleet can safely query the same collider cells without sharing
// the mutable epoch/WeakMap used only for per-query deduplication.
export function createCollisionSpatialGridQueryView(grid){
 if(!grid||!(grid.cells instanceof Map)||!Array.isArray(grid.globalSegments)||!Array.isArray(grid.globalCircles)||!(grid.lastSeen instanceof WeakMap))throw new TypeError('A collision spatial grid is required');
 return {cellSize:grid.cellSize,cells:grid.cells,globalSegments:grid.globalSegments,globalCircles:grid.globalCircles,segmentCount:grid.segmentCount,circleCount:grid.circleCount,queryEpoch:0,lastSeen:new WeakMap()};
}
