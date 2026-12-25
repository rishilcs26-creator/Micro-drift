// Macro Drift vehicle powertrain + chassis model.
// Units: metres, seconds, kilograms, newtons, radians, m/s, RPM.
// Pure JavaScript: deterministic, renderer-independent, and safe to test in Node.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const finite=(v,fallback=0)=>Number.isFinite(v)?v:fallback;
const expDamp=(value,rate,dt)=>value*Math.exp(-rate*dt);

export const ENGINE_CONFIG=Object.freeze({
  mass:1.15, wheelRadius:.28, wheelbase:1.35, maxSteerAngle:.48,
  finalDrive:3.7, drivetrainEfficiency:.82,
  gearRatios:Object.freeze([3.1,2.05,1.48,1.12,.88]),
  idleRpm:1050, redlineRpm:6800, upshiftRpm:6250, downshiftRpm:2050,
  peakTorque:.42, rollingResistance:.42, aeroDrag:.018,
  brakeForce:27, maxLateralGrip:1.28, driftGrip:.62,
  boostTorqueMultiplier:1.65, boostDurationDrain:28,
  boostChargeRate:19, maxSpeed:18.5
});

export class MacroDriftEngine {
  constructor(config={}) {
    this.config={...ENGINE_CONFIG,...config};
    this.reset();
  }

  reset({x=0,z=3.5,yaw=0}={}) {
    this.x=finite(x); this.z=finite(z); this.yaw=finite(yaw);
    this.vx=0; this.vz=0; this.speed=0; this.rpm=this.config.idleRpm;
    this.gear=1; this.throttle=0; this.brake=0; this.steer=0;
    this.lateralSpeed=0; this.slipAngle=0; this.drifting=false;
    this.boostCharge=0; this.boostActive=false; this.engineLoad=0;
    this.wheelRpm=0; this.clutchSlip=1; this.shiftTimer=0; this.lastShift=0;
    this.engineTemperature=0; this.distance=0;
    return this.snapshot();
  }

  torqueAt(rpm) {
    const c=this.config;
    const t=clamp((rpm-c.idleRpm)/(c.redlineRpm-c.idleRpm),0,1);
    // Broad naturally aspirated torque curve: rise, plateau, then taper.
    const rise=.62+.48*Math.min(1,t*2.4);
    const taper=1-.28*Math.max(0,(t-.72)/.28);
    return c.peakTorque*rise*taper;
  }

  setInputs({throttle=0,brake=0,steer=0,handbrake=false,boost=false}={}) {
    this.throttle=clamp(finite(throttle),0,1);
    this.brake=clamp(finite(brake),0,1);
    this.steer=clamp(finite(steer),-1,1);
    this.handbrake=Boolean(handbrake);
    this.boostRequested=Boolean(boost);
  }

  step(delta,input={},bounds=null) {
    const frame=clamp(finite(delta),0,.1);
    this.setInputs(input);
    if(frame===0)return this.snapshot();
    // Fixed small substeps prevent frame-rate-dependent handling and tunnelling.
    const count=Math.max(1,Math.ceil(frame/(1/120)));
    const dt=frame/count;
    for(let i=0;i<count;i++)this.#integrate(dt,bounds);
    return this.snapshot();
  }

  #integrate(dt,bounds) {
    const c=this.config;
    const forwardX=Math.sin(this.yaw), forwardZ=Math.cos(this.yaw);
    const rightX=Math.cos(this.yaw), rightZ=-Math.sin(this.yaw);
    let longitudinal=this.vx*forwardX+this.vz*forwardZ;
    let lateral=this.vx*rightX+this.vz*rightZ;
    if(!Number.isFinite(longitudinal)||!Number.isFinite(lateral)){
      longitudinal=0;lateral=0;this.vx=0;this.vz=0;
    }

    this.shiftTimer=Math.max(0,this.shiftTimer-dt);
    const wheelRpm=Math.abs(longitudinal)/c.wheelRadius*60/(2*Math.PI);
    const ratio=c.gearRatios[this.gear-1]||c.gearRatios[0];
    const coupledRpm=wheelRpm*ratio*c.finalDrive;
    if(this.shiftTimer===0){
      if(coupledRpm>c.upshiftRpm&&this.gear<c.gearRatios.length){
        this.gear++;this.shiftTimer=.18;this.lastShift=1;
      }else if(coupledRpm<c.downshiftRpm&&this.gear>1&&longitudinal>1.4){
        this.gear--;this.shiftTimer=.2;this.lastShift=-1;
      }else this.lastShift=0;
    }
    const activeRatio=c.gearRatios[this.gear-1];
    this.clutchSlip=clamp(1-Math.abs(longitudinal)/5,0,1);
    const freeRevRpm=c.idleRpm+this.throttle*2600*this.clutchSlip;
    const targetRpm=clamp(Math.max(c.idleRpm,coupledRpm,freeRevRpm),c.idleRpm,c.redlineRpm);
    const rpmResponse=this.shiftTimer>0?5:10;
    this.rpm+= (targetRpm-this.rpm)*(1-Math.exp(-rpmResponse*dt));
    this.rpm=clamp(this.rpm,c.idleRpm,c.redlineRpm);
    const torque=this.torqueAt(this.rpm);
    const boostAllowed=this.boostRequested&&this.boostCharge>0;
    this.boostActive=boostAllowed&&this.brake<.1;
    const boostFactor=this.boostActive?c.boostTorqueMultiplier:1;
    const wheelForce=torque*activeRatio*c.finalDrive*c.drivetrainEfficiency*boostFactor/c.wheelRadius;
    const driveForce=wheelForce*this.throttle;
    // Keep the miniature drivetrain responsive from a standstill; a tiny toy
    // motor should overcome rolling resistance immediately when the pedal is held.
    const launchAssist=this.throttle>0&&longitudinal<2.2?2.2*this.throttle:0;
    const drag=c.aeroDrag*longitudinal*Math.abs(longitudinal);
    const rolling=longitudinal===0?0:Math.sign(longitudinal)*c.rollingResistance;
    const braking=Math.min(Math.abs(longitudinal)/Math.max(dt,.0001),c.brakeForce*this.brake);
    let acceleration=(driveForce+launchAssist-drag-rolling)/c.mass;
    if(this.brake>0)acceleration-=Math.sign(longitudinal)*braking/c.mass;
    longitudinal+=acceleration*dt;
    if(longitudinal<0)longitudinal=0;
    longitudinal=Math.min(longitudinal,c.maxSpeed);

    const speedBeforeTurn=Math.hypot(longitudinal,lateral);
    this.slipAngle=Math.atan2(lateral,Math.max(.05,Math.abs(longitudinal)));
    const steerAngle=this.steer*c.maxSteerAngle;
    const yawRate=speedBeforeTurn>0.08
      ? longitudinal/c.wheelbase*Math.tan(steerAngle)
      : 0;
    const lateralDemand=Math.abs(yawRate*longitudinal);
    const grip=this.handbrake?c.driftGrip:c.maxLateralGrip;
    const availableGrip=grip*9.81;
    this.drifting=this.handbrake&&speedBeforeTurn>1.2;
    const effectiveGrip=this.drifting?c.driftGrip:c.maxLateralGrip;
    const lateralDamping=this.drifting?1.45:7.5;
    lateral=expDamp(lateral,lateralDamping,dt);
    // Bounded lateral force prevents impossible sideways acceleration.
    const desiredLateral=-yawRate*longitudinal;
    const lateralCorrection=clamp(desiredLateral-lateral,-effectiveGrip*9.81*dt,effectiveGrip*9.81*dt);
    lateral+=lateralCorrection;

    this.yaw+=yawRate*dt;
    const fx=Math.sin(this.yaw),fz=Math.cos(this.yaw);
    const rx=Math.cos(this.yaw),rz=-Math.sin(this.yaw);
    this.vx=fx*longitudinal+rx*lateral;
    this.vz=fz*longitudinal+rz*lateral;
    this.x+=this.vx*dt; this.z+=this.vz*dt;

    if(bounds){
      const minX=finite(bounds.minX,-Infinity),maxX=finite(bounds.maxX,Infinity);
      const minZ=finite(bounds.minZ,-Infinity),maxZ=finite(bounds.maxZ,Infinity);
      if(this.x<minX){this.x=minX;this.vx=Math.abs(this.vx)*.2;}
      if(this.x>maxX){this.x=maxX;this.vx=-Math.abs(this.vx)*.2;}
      if(this.z<minZ){this.z=minZ;this.vz=Math.abs(this.vz)*.2;}
      if(this.z>maxZ){this.z=maxZ;this.vz=-Math.abs(this.vz)*.2;}
    }

    this.speed=Math.hypot(this.vx,this.vz);
    this.lateralSpeed=lateral;
    this.wheelRpm=this.speed/c.wheelRadius*60/(2*Math.PI);
    this.engineLoad=this.throttle*(this.rpm/c.redlineRpm);
    if(this.drifting&&Math.abs(this.steer)>.2&&this.speed>2)
      this.boostCharge=clamp(this.boostCharge+c.boostChargeRate*dt,0,100);
    if(this.boostActive){
      this.boostCharge=clamp(this.boostCharge-c.boostDurationDrain*dt,0,100);
      if(this.boostCharge<=0)this.boostActive=false;
    }
    this.distance+=this.speed*dt;
    this.engineTemperature=clamp(this.engineTemperature+this.engineLoad*.012*dt-this.engineTemperature*.025*dt,0,1);
  }

  snapshot() {
    const values={
      x:this.x,z:this.z,yaw:this.yaw,vx:this.vx,vz:this.vz,
      speed:this.speed,speedKmh:this.speed*3.6,rpm:this.rpm,gear:this.gear,
      throttle:this.throttle,brake:this.brake,steer:this.steer,
      lateralSpeed:this.lateralSpeed,slipAngle:this.slipAngle,
      drifting:this.drifting,boostCharge:this.boostCharge,
      boostActive:this.boostActive,engineLoad:this.engineLoad,
      wheelRpm:this.wheelRpm,clutchSlip:this.clutchSlip,engineTemperature:this.engineTemperature,
      distance:this.distance,lastShift:this.lastShift
    };
    for(const [key,value] of Object.entries(values))
      if(typeof value==="number"&&!Number.isFinite(value))throw new Error("Engine produced non-finite "+key);
    return Object.freeze(values);
  }
}
