const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

/**
 * Grounded terrain contact heights are absolute world-space surface heights.
 * The engine's ballistic height is relative to its ground plane, so apply the
 * sampled terrain offset only while grounded at the zero-height baseline.
 * Ramp elevation is already represented by the ballistic height and must not
 * be added a second time.
 */
export function sampleVehicleVisualGroundOffset(simulation,groundHeight=0){
 if(!simulation||simulation.grounded===false||!Number.isFinite(simulation.height)||simulation.height>.02)return 0;
 const suspension=Array.isArray(simulation.suspension)?simulation.suspension:[];
 const heights=suspension.map(wheel=>wheel?.contactHeight).filter(Number.isFinite);
 if(heights.length<3)return 0;
 const base=Number.isFinite(groundHeight)?groundHeight:0;
 const average=heights.reduce((sum,value)=>sum+value,0)/heights.length-base;
 return clamp(average,-.35,.35);
}
