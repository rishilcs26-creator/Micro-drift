const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;

// Positive travel is suspension compression. The bar resists left/right
// compression difference while conserving equal-and-opposite axle response.
export function sampleAntiRollBar(leftTravel=0,rightTravel=0,strength=8){
 const delta=clamp(finite(leftTravel)-finite(rightTravel),-.3,.3);
 const stiffness=clamp(finite(strength,8),0,24);
 const rawCorrection=clamp(-delta*stiffness,-8,8);
 const correction=rawCorrection===0?0:rawCorrection;
 const opposite=correction===0?0:-correction;
 return Object.freeze({leftAcceleration:correction,rightAcceleration:opposite});
}
