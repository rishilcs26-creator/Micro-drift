const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// First-order tyre lateral-force lag using the rolling-distance relaxation
// length: tau = L / |Vx|. A bounded transport-speed floor avoids the
// low-speed singularity of the classical model.
export function stepLateralTireForceRelaxation(previousForce=0,targetForce=0,localLongitudinalSpeed=0,dt=1/120,{
 relaxationLength=.35,minimumTransportSpeed=3,maxForce=Infinity
}={}){
 const step=clamp(finite(dt,0),0,.1);
 const length=clamp(finite(relaxationLength,.35),.02,2);
 const minimumSpeed=clamp(finite(minimumTransportSpeed,3),.25,20);
 const limit=Number.isFinite(maxForce)?clamp(Math.abs(maxForce),0,1e6):1e6;
 const previous=clamp(finite(previousForce,0),-limit,limit);
 const target=clamp(finite(targetForce,0),-limit,limit);
 if(step===0)return Object.freeze({force:previous,response:0,timeConstant:length/minimumSpeed,relaxationLength:length});
 const transportSpeed=Math.max(Math.abs(finite(localLongitudinalSpeed,0)),minimumSpeed);
 const timeConstant=length/transportSpeed;
 const response=1-Math.exp(-step/timeConstant);
 const force=clamp(previous+(target-previous)*response,-limit,limit);
 return Object.freeze({force,response,timeConstant,relaxationLength:length});
}
