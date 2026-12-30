const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

/**
 * Wheel contact heights are absolute world-space elevations, while the engine's
 * ballistic height is relative to the ground below the chassis. Subtract that
 * local ground elevation before applying the small visual suspension correction.
 * Ramp elevation is already represented by ballistic height and is not added twice.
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
