/** Mutable map-build data whose lifetime follows one destination environment. */
export function createWorldBuildState({createVector3,createLoopGateDetector}={}){
 if(typeof createVector3!=='function')throw new TypeError('World build state requires a Vector3 factory');
 if(typeof createLoopGateDetector!=='function')throw new TypeError('World build state requires a loop-gate detector factory');
 const startPosition=createVector3(),loopGateDetector=createLoopGateDetector();
 if(!startPosition||typeof startPosition!=='object')throw new TypeError('World build state Vector3 factory must return an object');
 if(!loopGateDetector||typeof loopGateDetector.reset!=='function'||typeof loopGateDetector.update!=='function')throw new TypeError('World build state loop-gate factory must return a detector');
 return {
  START_POS:startPosition,
  routeCheckpoints:[],
  TRACK_COLLIDERS:{segments:[],circles:[]},
  startYaw:-Math.PI/2,
  sceneryPlacement:false,
  sceneryRoute:[],
  sceneryLaneWidth:0,
  stuntRamp:null,
  stuntRamps:[],
  destinationLoopGateDetector:loopGateDetector,
  lastDestinationLoopGateEvent:null
 };
}
