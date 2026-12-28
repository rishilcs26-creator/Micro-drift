// SI-unit aerodynamic load model for the full-scale vehicle simulation path.
// Positive downforce is defined as additional downward tyre load.
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const nonNegative=(value,fallback=0)=>Number.isFinite(value)?Math.max(0,value):fallback;
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

export function evaluateVehicleAerodynamics({
  speedMps=0,
  headwindMps=0,
  crosswindMps=0,
  airDensityKgM3=1.225,
  dragAreaM2=.72,
  downforceAreaM2=1.1,
  frontDownforceFraction=.42,
  sideAreaM2=1.8,
  sideForceCoefficient=0,
  centreOfPressureFromCgM=0,
  rideHeightM=.12,
  referenceRideHeightM=.12,
  groundEffectStrength=0,
  maxGroundEffectMultiplier=1.6
}={}) {
  const density=nonNegative(airDensityKgM3,1.225);
  const dragArea=nonNegative(dragAreaM2,.72);
  const downforceArea=nonNegative(downforceAreaM2,1.1);
  const sideArea=nonNegative(sideAreaM2,1.8);
  const frontFraction=clamp(finite(frontDownforceFraction,.42),0,1);
  const longitudinalAirSpeed=finite(speedMps,0)+finite(headwindMps,0);
  const lateralAirSpeed=finite(crosswindMps,0);
  const airSpeedSquared=longitudinalAirSpeed**2+lateralAirSpeed**2;
  const dynamicPressure=.5*density*airSpeedSquared;
  const airSpeed=Math.sqrt(airSpeedSquared);
  const dragMagnitude=dynamicPressure*dragArea;
  // Avoid IEEE-754 negative zero when a disabled/invalid area produces no drag.
  const dragForceN=dragMagnitude<=0?0:-Math.sign(longitudinalAirSpeed)*dragMagnitude;
  const rawRideHeight=nonNegative(rideHeightM,.12);
  const referenceHeight=Number.isFinite(referenceRideHeightM)&&referenceRideHeightM>0?referenceRideHeightM:.12;
  const strength=clamp(finite(groundEffectStrength,0),0,1);
  const maxMultiplier=Math.max(1,finite(maxGroundEffectMultiplier,1.6));
  const rideHeightRatio=clamp(rawRideHeight/referenceHeight,0,2);
  const groundEffectMultiplier=1+strength*clamp(1-rideHeightRatio,0,1)*(maxMultiplier-1);
  const totalDownforceN=dynamicPressure*downforceArea*groundEffectMultiplier;
  const frontDownforceN=totalDownforceN*frontFraction;
  const rearDownforceN=totalDownforceN-frontDownforceN;
  const sideForceN=dynamicPressure*sideArea*finite(sideForceCoefficient,0)*
    (airSpeed===0?0:lateralAirSpeed/airSpeed);
  const yawMomentNm=sideForceN*finite(centreOfPressureFromCgM,0);
  return Object.freeze({
    airSpeedMps:airSpeed,
    dynamicPressurePa:dynamicPressure,
    dragForceN,
    totalDownforceN,
    frontDownforceN,
    rearDownforceN,
    groundEffectMultiplier,
    sideForceN,
    yawMomentNm
  });
}
