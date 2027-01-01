/** Owns one world's static broadphase and dynamic collision layer. */
export function createWorldCollisionBundle({mapId,segments=[],circles=[],dynamicSegments=[],dynamicCircles=[],createSpatialGrid,createQueryView}={}) {
 if(typeof mapId!=='string'||!mapId)throw new TypeError('World collision bundle requires a map id');
 if(!Array.isArray(segments)||!Array.isArray(circles)||!Array.isArray(dynamicSegments)||!Array.isArray(dynamicCircles))throw new TypeError('World collision bundle requires collider arrays');
 if(typeof createSpatialGrid!=='function'||typeof createQueryView!=='function')throw new TypeError('World collision bundle requires broadphase factories');
 let staticSegments=[...segments],staticCircles=[...circles];
 let spatialGrid=createSpatialGrid({segments:staticSegments,circles:staticCircles});
 if(!spatialGrid)throw new Error('World collision broadphase creation failed');
 let queryView=createQueryView(spatialGrid),disposed=false;
 const queryDynamicSegments=[...dynamicSegments],queryDynamicCircles=[...dynamicCircles];
 const query=Object.freeze({get spatialGrid(){return disposed?null:spatialGrid;},get dynamicSegments(){return queryDynamicSegments;},get dynamicCircles(){return queryDynamicCircles;}});
 function setDynamic(next={}){if(disposed)return false;if(!Array.isArray(next.segments)||!Array.isArray(next.circles))throw new TypeError('Dynamic collision layer requires segments and circles');queryDynamicSegments.splice(0,queryDynamicSegments.length,...next.segments);queryDynamicCircles.splice(0,queryDynamicCircles.length,...next.circles);return true;}
 function dispose(){if(disposed)return false;disposed=true;queryDynamicSegments.length=0;queryDynamicCircles.length=0;spatialGrid=null;queryView=null;staticSegments.length=0;staticCircles.length=0;return true;}
 return Object.freeze({mapId,query,setDynamic,queryReady:()=>!disposed&&!!spatialGrid&&!!queryView,dispose,get disposed(){return disposed;},get staticCounts(){return Object.freeze({segments:staticSegments.length,circles:staticCircles.length});}});
}
