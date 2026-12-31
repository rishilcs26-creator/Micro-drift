// Uniform-grid broadphase for static world collision geometry.
// Each collider is indexed into every cell touched by its horizontal bounds.
const finite=Number.isFinite;
export function createCollisionSpatialGrid({segments=[],circles=[]}={},{
 cellSize=64,maxCellsPerCollider=256
}={}){
 if(!Array.isArray(segments)||!Array.isArray(circles))throw new TypeError('Collision segments and circles must be arrays');
 if(!finite(cellSize)||cellSize<8||cellSize>512||!Number.isInteger(maxCellsPerCollider)||maxCellsPerCollider<1||maxCellsPerCollider>4096)throw new RangeError('Collision grid settings are invalid');
 const grid={cellSize,maxCellsPerCollider,cells:new Map(),globalSegments:[],globalCircles:[],segmentCount:0,circleCount:0,invalidSegmentCount:0,invalidCircleCount:0,overflowSegmentCount:0,overflowCircleCount:0,queryEpoch:0,lastSeen:new WeakMap()};
 const insert=(item,kind,minX,maxX,minZ,maxZ)=>{
  const minCellX=Math.floor(minX/cellSize),maxCellX=Math.floor(maxX/cellSize);
  const minCellZ=Math.floor(minZ/cellSize),maxCellZ=Math.floor(maxZ/cellSize);
  const count=(maxCellX-minCellX+1)*(maxCellZ-minCellZ+1);
  if(count>maxCellsPerCollider){(kind==='segment'?grid.globalSegments:grid.globalCircles).push(item);if(kind==='segment')grid.overflowSegmentCount++;else grid.overflowCircleCount++;return;}
  for(let x=minCellX;x<=maxCellX;x++)for(let z=minCellZ;z<=maxCellZ;z++){
   const key=x+':'+z;
   let cell=grid.cells.get(key);
   if(!cell){cell={segments:[],circles:[]};grid.cells.set(key,cell);}
   cell[kind==='segment'?'segments':'circles'].push(item);
  }
 };
 for(const item of segments){
  if(!item||![item.x1,item.z1,item.x2,item.z2].every(finite)){grid.invalidSegmentCount++;continue;}
  const radius=finite(item.radius)?Math.max(0,item.radius):0;
  insert(item,'segment',Math.min(item.x1,item.x2)-radius,Math.max(item.x1,item.x2)+radius,Math.min(item.z1,item.z2)-radius,Math.max(item.z1,item.z2)+radius);
  grid.segmentCount++;
 }
 for(const item of circles){
  if(!item||![item.x,item.z].every(finite)){grid.invalidCircleCount++;continue;}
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


// Read-only diagnostics for broadphase size, occupancy, skipped records and overflow.
// This is computed only when a diagnostic snapshot is requested, never in the frame loop.
export function getCollisionSpatialGridStats(grid){
 if(grid===null||grid===undefined)return null;
 if(!(grid.cells instanceof Map)||!Array.isArray(grid.globalSegments)||!Array.isArray(grid.globalCircles))throw new TypeError('A collision spatial grid is required');
 let segmentReferences=0,circleReferences=0,maxSegmentsPerCell=0,maxCirclesPerCell=0,maxTotalPerCell=0;
 for(const cell of grid.cells.values()){
  const segments=Array.isArray(cell?.segments)?cell.segments.length:0,circles=Array.isArray(cell?.circles)?cell.circles.length:0;
  segmentReferences+=segments;circleReferences+=circles;
  maxSegmentsPerCell=Math.max(maxSegmentsPerCell,segments);maxCirclesPerCell=Math.max(maxCirclesPerCell,circles);maxTotalPerCell=Math.max(maxTotalPerCell,segments+circles);
 }
 const cellCount=grid.cells.size;
 return Object.freeze({cellSize:grid.cellSize,cellCount,segmentCount:grid.segmentCount,circleCount:grid.circleCount,globalSegments:grid.globalSegments.length,globalCircles:grid.globalCircles.length,overflowSegments:grid.overflowSegmentCount??grid.globalSegments.length,overflowCircles:grid.overflowCircleCount??grid.globalCircles.length,invalidSegments:grid.invalidSegmentCount??0,invalidCircles:grid.invalidCircleCount??0,segmentReferences,circleReferences,totalCellReferences:segmentReferences+circleReferences,averageSegmentsPerCell:cellCount?Number((segmentReferences/cellCount).toFixed(2)):0,averageCirclesPerCell:cellCount?Number((circleReferences/cellCount).toFixed(2)):0,maxSegmentsPerCell,maxCirclesPerCell,maxTotalPerCell,maxCellsPerCollider:grid.maxCellsPerCollider??null,queryCount:grid.queryEpoch??0});
}


// Independent query cursor over shared immutable broadphase cells. This lets
// autonomous QA and the player share collider records without sharing epochs.
export function createCollisionSpatialGridQueryView(grid){
 if(!grid||!(grid.cells instanceof Map)||!Array.isArray(grid.globalSegments)||!Array.isArray(grid.globalCircles)||!(grid.lastSeen instanceof WeakMap))throw new TypeError('A collision spatial grid is required');
 return {cellSize:grid.cellSize,cells:grid.cells,globalSegments:grid.globalSegments,globalCircles:grid.globalCircles,segmentCount:grid.segmentCount,circleCount:grid.circleCount,queryEpoch:0,lastSeen:new WeakMap()};
}
