// Full-scale brake thermal state and temperature-dependent brake effectiveness.
// SI units internally; temperatures are degrees Celsius.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
const positive=(v,fallback)=>Number.isFinite(v)&&v>0?v:fallback;

export function evaluateBrakeEffectiveness(temperatureC,{
 fadeStartC=450,fadeEndC=750,minimumEffectiveness=.55
}={}){
 const temperature=finite(temperatureC,20);
 const start=finite(fadeStartC,450);
 const end=Math.max(start+1,finite(fadeEndC,750));
 const minimum=clamp(finite(minimumEffectiveness,.55),0,1);
 const t=clamp((temperature-start)/(end-start),0,1);
 const smooth=t*t*(3-2*t);
 return 1-(1-minimum)*smooth;
}

/**
 * Advances one brake assembly by one fixed simulation step.
 * brakeTorqueNm is the magnitude of torque actually applied at the wheel;
 * wheel angular speed is signed, while dissipated power is always non-negative.
 * Constant heat input and linear cooling are integrated analytically, avoiding
 * explicit-Euler overshoot when cooling rates or timesteps become large.
 */
export function stepBrakeThermalState({
 temperatureC=20,
 brakeTorqueNm=0,
 wheelOmegaRadS=0,
 vehicleSpeedMps=0,
 dtSeconds=1/120,
 ambientTemperatureC=20,
 thermalCapacityJPerC=12000,
 heatTransferFraction=.9,
 coolingCoefficientWPerC=8,
 airflowCoolingWPerCPerMps=1.2,
 fadeStartC=450,
 fadeEndC=750,
 minimumEffectiveness=.55
}={}){
 const dt=finite(dtSeconds,0);
 if(!(dt>0&&dt<=.05))throw new RangeError('dtSeconds must be greater than zero and no more than 0.05 seconds.');
 const capacity=positive(thermalCapacityJPerC,0);
 if(!capacity)throw new TypeError('thermalCapacityJPerC must be positive.');
 const initial=finite(temperatureC,20);
 const ambient=finite(ambientTemperatureC,20);
 const torque=Math.max(0,finite(brakeTorqueNm,0));
 const omega=finite(wheelOmegaRadS,0);
 const speed=Math.abs(finite(vehicleSpeedMps,0));
 const frictionPowerW=torque*Math.abs(omega);
 const heatInputW=frictionPowerW*clamp(finite(heatTransferFraction,.9),0,1);
 const coolingRate=Math.max(0,finite(coolingCoefficientWPerC,8))+
   Math.max(0,finite(airflowCoolingWPerCPerMps,1.2))*speed;
 const coolingPowerW=coolingRate*(initial-ambient);
 let nextTemperatureC;
 if(coolingRate>0){
  const decay=Math.exp(-coolingRate*dt/capacity);
  const equilibriumTemperatureC=ambient+heatInputW/coolingRate;
  nextTemperatureC=equilibriumTemperatureC+(initial-equilibriumTemperatureC)*decay;
 }else{
  nextTemperatureC=initial+heatInputW*dt/capacity;
 }
 // Round-off protection: with no heat input, passive cooling cannot cross ambient.
 if(heatInputW===0&&initial>=ambient)nextTemperatureC=Math.max(ambient,nextTemperatureC);
 const netHeatJ=(nextTemperatureC-initial)*capacity;
 return Object.freeze({
  temperatureC:nextTemperatureC,
  heatInputW,
  coolingPowerW,
  netHeatJ,
  brakeEffectiveness:evaluateBrakeEffectiveness(nextTemperatureC,{fadeStartC,fadeEndC,minimumEffectiveness}),
  frictionPowerW
 });
}
