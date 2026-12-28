// Low-speed geometric steering model for the full-scale vehicle path.
// Angles are radians. Positive steer turns left; wheel order is FL then FR.
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const positive=(value,fallback)=>Number.isFinite(value)&&value>0?value:fallback;
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

export function calculateAckermannSteering({
  steerAngleRad=0,
  wheelbaseM=2.68,
  trackWidthM=1.64,
  ackermannPercent=1,
  maxSteerAngleRad=.65,
  frontLeftToeRad=0,
  frontRightToeRad=0
}={}) {
  const wheelbase=positive(wheelbaseM,2.68);
  const track=positive(trackWidthM,1.64);
  const maxAngle=positive(maxSteerAngleRad,.65);
  const centreAngle=clamp(finite(steerAngleRad,0),-maxAngle,maxAngle);
  const ackermann=clamp(finite(ackermannPercent,1),0,1);
  const halfTrack=track*.5;
  if(Math.abs(centreAngle)<1e-9){
    return Object.freeze({
      steerAngleRad:0,frontLeftSteerRad:finite(frontLeftToeRad,0),
      frontRightSteerRad:finite(frontRightToeRad,0),
      turnRadiusM:Infinity,curvaturePerM:0,ackermannPercent:ackermann
    });
  }
  const radius=Math.abs(wheelbase/Math.tan(centreAngle));
  const inner=Math.atan(wheelbase/Math.max(.05,radius-halfTrack));
  const outer=Math.atan(wheelbase/(radius+halfTrack));
  const sign=Math.sign(centreAngle);
  // Blend ideal Ackermann toward parallel steering for adjustable geometry.
  const parallel=Math.abs(centreAngle);
  const innerBlended=parallel+(inner-parallel)*ackermann;
  const outerBlended=parallel+(outer-parallel)*ackermann;
  const leftIsInner=sign>0;
  const leftAngle=sign*(leftIsInner?innerBlended:outerBlended)+finite(frontLeftToeRad,0);
  const rightAngle=sign*(leftIsInner?outerBlended:innerBlended)+finite(frontRightToeRad,0);
  return Object.freeze({
    steerAngleRad:centreAngle,
    frontLeftSteerRad:leftAngle,
    frontRightSteerRad:rightAngle,
    turnRadiusM:radius,
    curvaturePerM:Math.tan(centreAngle)/wheelbase,
    ackermannPercent:ackermann
  });
}
