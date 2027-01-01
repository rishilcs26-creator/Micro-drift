/**
 * Applies the existing physics snapshot to visual wheel and brake components.
 * This module does not calculate forces or modify the vehicle physics engine.
 */
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

export function updateVehicleWheelPresentation({ wheels, sim, state, dt, suspensionTravel, steerVisual = state?.steer, tailLampMaterial = null }) {
  if (!Array.isArray(wheels) || !sim || !state || !Number.isFinite(dt) || dt < 0 || !Number.isFinite(suspensionTravel)) {
    throw new TypeError('Wheel presentation requires wheels, simulation state, controls, delta and suspension travel');
  }
  if (!Array.isArray(sim.suspension) || sim.suspension.length < wheels.length) {
    throw new RangeError('Simulation snapshot is missing wheel suspension values');
  }
  if (tailLampMaterial) tailLampMaterial.emissiveIntensity = state.brake ? 2.1 : state.handbrake ? 1.45 : .28;
  const steer=clamp(Number(steerVisual)||0,-1,1);
  for(let index=0;index<wheels.length;index+=1){
    const entry=wheels[index];
    if(!entry?.mesh||!entry.brakeGlow?.material)continue;
    const wheelAngularVelocity=Number.isFinite(sim.wheelAngularVelocity?.[index])?sim.wheelAngularVelocity[index]:sim.speed/.28;
    entry.mesh.rotation.x+=wheelAngularVelocity*dt;
    entry.mesh.rotation.y=entry.front?steer*.48:0;
    const suspension=sim.suspension[index];
    entry.mesh.position.y=(entry.mesh.userData.referenceBaseY??.31)+(suspensionTravel*.42-suspension.travel);
    const braking=Boolean(state.brake||(state.handbrake&&!entry.front));
    const brakeLoad=braking?clamp(Math.abs(sim.speed)/24,0,1):0;
    entry.brakeHeat=clamp(entry.brakeHeat+(brakeLoad*.72-(braking?0:.16))*dt,0,1);
    entry.brakeGlow.visible=entry.brakeHeat>.08;
    entry.brakeGlow.material.emissiveIntensity=entry.brakeHeat*2.6;
    entry.brakeGlow.material.opacity=.35+entry.brakeHeat*.57;
  }
  return wheels;
}
