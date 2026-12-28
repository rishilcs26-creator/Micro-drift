// Applies per-corner thermal effectiveness to requested brake torque exactly once.
// Wheel order: FL, FR, RL, RR. Torque magnitudes are non-negative SI Nm.
const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));

export function applyBrakeThermalFade(requestedBrakeTorquesNm,effectiveness){
 if(!Array.isArray(requestedBrakeTorquesNm)||requestedBrakeTorquesNm.length!==4){
  throw new TypeError('requestedBrakeTorquesNm must contain FL, FR, RL, RR values.');
 }
 if(!Array.isArray(effectiveness)||effectiveness.length!==4){
  throw new TypeError('effectiveness must contain FL, FR, RL, RR values.');
 }
 const requested=requestedBrakeTorquesNm.map((value,index)=>{
  if(!Number.isFinite(value)||value<0)throw new RangeError(`Brake torque at corner ${index} must be a finite non-negative magnitude.`);
  return value;
 });
 const factors=effectiveness.map((value,index)=>{
  if(!Number.isFinite(value))throw new TypeError(`Brake effectiveness at corner ${index} must be finite.`);
  return clamp(value,0,1);
 });
 const applied=requested.map((torque,index)=>torque*factors[index]);
 return Object.freeze({
  requestedBrakeTorquesNm:Object.freeze(requested),
  effectiveness:Object.freeze(factors),
  appliedBrakeTorquesNm:Object.freeze(applied),
  totalRequestedBrakeTorqueNm:requested.reduce((sum,value)=>sum+value,0),
  totalAppliedBrakeTorqueNm:applied.reduce((sum,value)=>sum+value,0)
 });
}
