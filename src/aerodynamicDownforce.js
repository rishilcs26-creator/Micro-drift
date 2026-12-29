const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

// Returns normalized per-wheel normal loads after speed-dependent aerodynamic
// downforce. Front balance is the share of aero load carried by the front axle.
export function applyAerodynamicDownforce(normalizedLoads,speed,{
  mass=1.15,coefficient=.00055,frontBalance=.44,maxLoadFraction=.35
}={}){
  const loads=Array.isArray(normalizedLoads)&&normalizedLoads.length===4
    ?normalizedLoads.map(value=>Math.max(0,finite(value,0))):[.25,.25,.25,.25];
  const total=loads.reduce((sum,value)=>sum+value,0);
  const base=total>1e-9?loads.map(value=>value/total):[.25,.25,.25,.25];
  const safeMass=clamp(finite(mass,1.15),.1,10000);
  const aeroCoefficient=clamp(finite(coefficient,.00055),0,.02);
  const balance=clamp(finite(frontBalance,.44),.2,.8);
  const limit=clamp(finite(maxLoadFraction,.35),0,.8);
  const velocity=Math.abs(finite(speed,0));
  const loadFraction=clamp(aeroCoefficient*velocity*velocity/(safeMass*9.81),0,limit);
  const aeroShares=[(1-balance)*.5,balance*.5,(1-balance)*.5,balance*.5];
  const combined=base.map((load,index)=>(load+loadFraction*aeroShares[index])/(1+loadFraction));
  const sum=combined.reduce((acc,value)=>acc+value,0);
  return Object.freeze({
    loads:Object.freeze(combined.map(value=>value/sum)),
    loadFraction
  });
}
