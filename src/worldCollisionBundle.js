/** Owns one world's static broadphase and dynamic collision layer. */
export function createWorldCollisionBundle({mapId,segments=[],circles=[],dynamicSegments=[],dynamicCircles=[],createSpatialGrid,createQueryView}={}) {
 if(typeof mapId!=='string'||!mapId)throw new TypeError('World collision bundle requires a map id');
 if(!Array.isArray(segments)||!Array.isArray(circles)||!Array.isArray(dynamicSegments)||!Array.isArray(dynamicCircles))throw new TypeError('World collision bundle requires collider arrays');
 if(typeof createSpatialGrid!=='function'||typeof createQueryView!=='function')throw new TypeError('World collision bundle requires broadphase factories');
 const staticSegments=[...segments],staticCircles=[...circles];
 const spatialGrid=createSpatialGrid({segments:staticSegments,circles:staticCircles});
 if(!spatialGrid)throw new Error('World collision broadphase creation failed');
 const query=Object.freeze({spatialGrid,dynamicSegments:[...dynamicSegments],dynamicCircles:[...dynamicCircles]});
 const queryView=createQueryView(spatialGrid);let disposed=false;
 function setDynamic(next={}){if(disposed)return false;if(!Array.isArray(next.segments)||!Array.isArray(next.circles))throw new TypeError('Dynamic collision layer requires segments and circles');query.dynamicSegments.splice(0,query.dynamicSegments.length,...next.segments);query.dynamicCircles.splice(0,query.dynamicCircles.length,...next.circles);return true;}
 function dispose(){if(disposed)return false;disposed=true;query.dynamicSegments.length=0;query.dynamicCircles.length=0;return true;}
 return Object.freeze({mapId,query,queryView,setDynamic,queryReady:()=>!disposed&&!!query.spatialGrid&&!!queryView,dispose,get disposed(){return disposed;},get staticCounts(){return Object.freeze({segments:staticSegments.length,circles:staticCircles.length});}});
}
