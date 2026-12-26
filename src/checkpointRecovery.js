// Build 2.32: player-requested race recovery anchored to the last legitimately cleared sector.
// The returned pose is deliberately set back from the gate so recovery cannot complete it.
export function checkpointRecoveryPose(route,gates,progress,startPose,setback=8){
 if(!Array.isArray(route)||route.length<3||!Array.isArray(gates)||!Number.isInteger(progress)||progress<0||progress>gates.length)return null;
 if(!startPose||!Number.isFinite(startPose.x)||!Number.isFinite(startPose.z)||!Number.isFinite(startPose.yaw)||!Number.isFinite(setback)||setback<0)return null;
 const anchor=progress>0?gates[progress-1]:{x:startPose.x,z:startPose.z,yaw:startPose.yaw};
 if(!anchor||![anchor.x,anchor.z,anchor.yaw].every(Number.isFinite))return null;
 const distance=Math.max(0,setback),sin=Math.sin(anchor.yaw),cos=Math.cos(anchor.yaw);
 return Object.freeze({x:anchor.x-sin*distance,z:anchor.z-cos*distance,yaw:anchor.yaw,anchorSector:progress,routeProgressIndex:progress});
}
