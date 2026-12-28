// Isolated wheel rotational dynamics for the full-scale vehicle migration.
// Positive angular velocity/torque means forward wheel rotation.
// The tyre longitudinal force is the force applied to the chassis; its reaction
// torque therefore opposes wheel rotation. SI units throughout.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
const positive=(v,fallback)=>Number.isFinite(v)&&v>0?v:fallback;
const sign=(v)=>v<0?-1:v>0?1:0;

export function calculateWheelSlipRatio(wheelOmegaRadS,roadSpeedMps,wheelRadiusM,{minimumReferenceSpeedMps=2}={}){
 const omega=finite(wheelOmegaRadS,0);
 const road=finite(roadSpeedMps,0);
 const radius=positive(wheelRadiusM,0);
 if(!radius)throw new TypeError('wheelRadiusM must be a positive finite number.');
 const reference=Math.max(Math.abs(road),positive(minimumReferenceSpeedMps,2));
 return (omega*radius-road)/reference;
}

/**
 * Advances one wheel's angular state by one fixed step.
 * driveTorqueNm and tyreLongitudinalForceN are signed in the forward direction.
 * brakeTorqueNm is an unsigned brake capacity, clamped to avoid numerical
 * reversal through zero during a single step.
 */
export function stepWheelRotation({
 angularVelocityRadS=0,driveTorqueNm=0,brakeTorqueNm=0,
 tyreLongitudinalForceN=0,wheelRadiusM=.32,wheelInertiaKgM2=1.2,
 dtSeconds=1/120
}={}){
 const radius=positive(wheelRadiusM,0);
 const inertia=positive(wheelInertiaKgM2,0);
 const dt=finite(dtSeconds,0);
 if(!radius||!inertia)throw new TypeError('Wheel radius and rotational inertia must be positive.');
 if(!(dt>0&&dt<=.05))throw new RangeError('dtSeconds must be greater than zero and no more than 0.05 seconds.');
 const omega=finite(angularVelocityRadS,0);
 const drive=finite(driveTorqueNm,0);
 const brakeCapacity=Math.max(0,finite(brakeTorqueNm,0));
 const tyreReaction=finite(tyreLongitudinalForceN,0)*radius;
 const unbraked=drive-tyreReaction;
 // Brake torque opposes motion; at standstill it opposes the pending net torque.
 const brakeDirection=sign(omega)||sign(unbraked);
 const availableAtStandstill=Math.abs(unbraked);
 const brakeMagnitude=omega!==0?brakeCapacity:Math.min(brakeCapacity,availableAtStandstill);
 const appliedBrake=brakeDirection*brakeMagnitude;
 const netTorqueNm=unbraked-appliedBrake;
 const angularAccelerationRadS2=netTorqueNm/inertia;
 let nextOmega=omega+angularAccelerationRadS2*dt;
 // A brake must not numerically spin a wheel backwards while clamping it.
 if(brakeCapacity>0&&omega!==0&&sign(nextOmega)!==sign(omega))nextOmega=0;
 if(Math.abs(nextOmega)<1e-10)nextOmega=0;
 return Object.freeze({
  angularVelocityRadS:nextOmega,
  angularAccelerationRadS2,
  netTorqueNm,
  appliedBrakeTorqueNm:appliedBrake,
  wheelSurfaceSpeedMps:nextOmega*radius
 });
}
