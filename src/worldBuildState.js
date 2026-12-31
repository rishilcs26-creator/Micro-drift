/** Mutable map-build data whose lifetime follows one destination environment. */
export function createWorldBuildState({createVector3}={}){
 if(typeof createVector3!=='function')throw new TypeError('World build state requires a Vector3 factory');
 const startPosition=createVector3();
 if(!startPosition||typeof startPosition!=='object')throw new TypeError('World build state Vector3 factory must return an object');
 return {
  START_POS:startPosition,
  routeCheckpoints:[],
  TRACK_COLLIDERS:{segments:[],circles:[]},
  startYaw:-Math.PI/2,
  sceneryPlacement:false,
  sceneryRoute:[],
  sceneryLaneWidth:0
 };
}
