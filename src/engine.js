import { forEachNearbyCollision } from './collisionSpatialGrid.js?v=static-collision-grid-1';
import { sampleDriftRecoveryDamping } from './driftRecovery.js?v=adaptive-drift-recovery-1';
import { distributeDynamicWheelLoads, calculateLoadSensitiveGrip } from './tireDynamics.js?v=weight-transfer-1';
import {stepSuspensionLoadTransfer} from './suspensionLoadTransfer.js?v=build-318-transient-load-transfer-1';
import {estimateSuspensionNormalLoads} from './suspensionNormalLoadObserver.js?v=build-323-suspension-force-load-observer-1';
import {stepChassisAttitude} from './chassisAttitudeDynamics.js?v=build-321-attitude-dynamics-1';
import { stepBrakeTemperature, brakeFadeFactor, BRAKE_AMBIENT_TEMPERATURE } from './brakeThermals.js?v=brake-thermal-1';
import { distributeBrakeForces } from './brakeDistribution.js?v=brake-balance-2';
import { stepAbsPressureScales } from './absController.js?v=adaptive-abs-1';
import { sampleFourWheelBrakeCooling } from './brakeCooling.js?v=adaptive-brake-cooling-1';
import { stepEngineThermalState } from './engineCooling.js?v=adaptive-engine-thermal-1';
import { stepTransmissionThermalState } from './transmissionCooling.js?v=adaptive-transmission-thermal-1';
import { transmissionTorqueProtection } from './transmissionProtection.js?v=transmission-overheat-protection-1';
import { adaptiveTransmissionShiftThresholds } from './transmissionShiftStrategy.js?v=thermal-adaptive-shift-1';
import { transmissionShiftTorqueFactor } from './transmissionShiftTorque.js?v=progressive-shift-torque-1';
import { stepClutchThermalState } from './clutchThermals.js?v=clutch-thermal-wear-1';
import { distributeDriveTorque } from './driveTorqueDistribution.js?v=rear-axle-torque-vectoring-1';
import { stepTireWear, stepTireTemperature, tireTemperatureGripFactor, tirePressureGripFactor, tireCompoundSpec, TIRE_AMBIENT_TEMPERATURE } from './tireWear.js?v=tire-thermal-1';
import {StuntScoringController} from './stuntScoring.js?v=stunt-score-1';
import {stepVehicleVerticalPhysics} from './vehicle3dPhysics.js?v=vehicle-3d-collision-1';
import {solveFourWheelContacts} from './wheelContactPhysics.js?v=wheel-contact-2';
import {sampleTireContactPatch} from './tireContactPatch.js?v=adaptive-tire-contact-patch-1';
import {sampleTireTreadResponse} from './tireTreadDynamics.js?v=adaptive-offroad-tread-1';
import {sampleSuspensionAlignment} from './suspensionAlignment.js?v=per-wheel-alignment-1';
import {sampleSuspensionGeometry} from './suspensionGeometry.js?v=adaptive-suspension-geometry-1';
import {createSoftGroundRutState,sampleSoftGroundRutHeight,stepSoftGroundRuts} from './softGroundRuts.js?v=soft-ground-tire-ruts-1';
import {sampleTerrainHeight} from './terrainContact.js?v=terrain-contact-1';
import {sampleTerrainSlopeAcceleration} from './terrainSlopeForces.js?v=terrain-slope-gravity-1';
import {sampleAdaptiveSuspensionDamping} from './suspensionDamping.js?v=adaptive-suspension-damping-1';
import {sampleProgressiveSuspensionStops} from './suspensionStops.js?v=progressive-suspension-stops-1';
import {stepTireThermalGrip} from './tireThermalGrip.js?v=progressive-tire-thermal-grip-1';
import {samplePerWheelTireStress} from './tireWheelStress.js?v=per-wheel-tire-stress-1';
import {stepWheelAngularDynamics} from './wheelAngularDynamics.js?v=wheel-angular-slip-1';
import {tirePressureAtTemperature} from './tirePressureThermal.js?v=tyre-pressure-thermal-1';
import {sampleAntiRollBar} from './antiRollBar.js?v=progressive-anti-roll-1';
import {applyAerodynamicDownforce} from './aerodynamicDownforce.js?v=speed-sensitive-aero-downforce-1';
import {sampleAdaptiveSteering} from './steeringDynamics.js?v=adaptive-high-speed-steering-1';
import {calculateFourWheelLateralForces} from './fourWheelLateralForces.js?v=build-320-transient-tyre-relaxation-1';
import {stepYawDynamics} from './yawDynamics.js?v=tyre-moment-yaw-dynamics-1';
import {calculateCombinedSlipCapacity} from './combinedSlip.js?v=combined-slip-friction-circle-1';
import {V8_POWERTRAIN,sampleV8TorqueCurve} from './v8Powertrain.js?v=v8-powertrain-wheel-torque-1';
// Macro Drift vehicle powertrain + chassis model.
// Units: metres, seconds, kilograms, newtons, radians, m/s, RPM.
// Pure JavaScript: deterministic, renderer-independent, and safe to test in Node.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const finite=(v,fallback=0)=>typeof v==='boolean'?(v?1:0):(Number.isFinite(v)?v:fallback);
const expDamp=(value,rate,dt)=>value*Math.exp(-rate*dt);

export const ENGINE_CONFIG=Object.freeze({
  ...V8_POWERTRAIN,
  mass:1.15, wheelRadius:.28, wheelbase:1.35, maxSteerAngle:.52,
  collisionRadius:.68, wallRestitution:.22, collisionFriction:.82,
  suspensionTravel:.16, suspensionSpringRate:42, suspensionDamping:5.2,
  suspensionCompressionDamping:6.1, suspensionReboundDamping:4.7, suspensionFrontAntiRollStrength:8, suspensionRearAntiRollStrength:6,
  chassisPitchNaturalFrequency:7, chassisRollNaturalFrequency:7, chassisPitchLimit:.22, chassisRollLimit:.22, chassisAttitudeRateLimit:2.5,
  tireCorneringStiffness:6, tireLoadSensitivity:.11,
  tireTreadPattern:'allTerrain',
  suspensionAlignment:Object.freeze({frontCamber:-1.2,rearCamber:-.8,frontToe:.04,rearToe:.02,camberGain:1.1}),
  suspensionRideHeight:Object.freeze({front:0,rear:0,highSpeedLowering:.012,offRoadLift:.022}),
  surfaces:Object.freeze({rubber:1.08, asphalt:1, wetAsphalt:.82, concrete:.95, grass:.72, dirt:.78, gravel:.68, rock:.83, sand:.55, mud:.48, snow:.4, ice:.22, paper:.72, wood:.84, metal:.58, varnished:.66, notebook:.76, eraser:1.18, sandpaper:1.22, blueprint:.58, file:1.08, oak:.78, cloth:.82, honey:.34, floorboard:.86, cardboard:.78, plastic:.72, trainwood:1.02}),
  finalDrive:5.4, drivetrainEfficiency:.88,
  gearRatios:Object.freeze([3.05,2.12,1.52,1.12,.68]),
  idleRpm:900, redlineRpm:7200, upshiftRpm:6600, downshiftRpm:2350,
  peakTorque:.76, rollingResistance:.32, aeroDrag:.0007, engineBrakeForce:2.8,
  brakeForce:32, brakeBias:.62, brakeCooling:1, maxLateralGrip:1.42, driftGrip:.7,
  boostTorqueMultiplier:2.35, boostDurationDrain:28, launchControlRpm:4200, launchTorqueRampDuration:.42, launchTorqueInitialFactor:.58,
  tractionControlSlipThreshold:.52, tractionControlStrength:.92, surfaceGripResponseRate:18, steeringResponseRate:24, brakePressureResponseRate:28, absEnabled:true,
  boostChargeRate:19, radiatorEfficiency:1, coolingFanThreshold:.68, maxSpeed:58
});

export class MacroDriftEngine {
  constructor(config={}) {
    this.config={...ENGINE_CONFIG,...config};
    this.reset();
  }

  reset({x=0,z=5.2,yaw=-Math.PI/2}={}) {
    const retainedTireCondition=Array.isArray(this.tireCondition)?this.tireCondition.map(v=>clamp(Number.isFinite(v)?v:1,0,1)):[1,1,1,1];
    const initialTireAmbient=Number.isFinite(this.config.ambientTemperature)?clamp(this.config.ambientTemperature,-10,55):TIRE_AMBIENT_TEMPERATURE;
    const retainedTireTemperature=Array.isArray(this.tireTemperature)?this.tireTemperature.map(v=>clamp(Number.isFinite(v)?v:initialTireAmbient,15,180)):[initialTireAmbient,initialTireAmbient,initialTireAmbient,initialTireAmbient];
    const retainedTirePressure=Array.isArray(this.tirePressure)?this.tirePressure.map(v=>clamp(Number.isFinite(v)?v:26,12,45)):(Array.isArray(this.config.tirePressures)?this.config.tirePressures.map(v=>clamp(Number.isFinite(v)?v:26,12,45)):[26,26,26,26]);
    const retainedBrakeTemperature=Array.isArray(this.brakeTemperature)?this.brakeTemperature.map(v=>clamp(Number.isFinite(v)?v:BRAKE_AMBIENT_TEMPERATURE,BRAKE_AMBIENT_TEMPERATURE,900)):[BRAKE_AMBIENT_TEMPERATURE,BRAKE_AMBIENT_TEMPERATURE,BRAKE_AMBIENT_TEMPERATURE,BRAKE_AMBIENT_TEMPERATURE];
    this.x=finite(x); this.z=finite(z); this.yaw=finite(yaw); this.yawRate=0; this.yawMoment=0; this.yawAcceleration=0; this.countersteerYawAssistMoment=0;
    this.vx=0; this.vz=0; this.speed=0; this.rpm=this.config.idleRpm;
    this.gear=1; this.throttle=0; this.brake=0; this.brakeTarget=0; this.steer=0; this.steerTarget=0; this.reverse=false; this.neutral=false; this.gearOverride=null; this.autoSequential=true; this.launchControl=false; this._launchControlWasActive=false; this.launchControlReleaseTimer=0; this.launchControlTorqueFactor=1; this.clutchKick=false; this._clutchKickWasHeld=false; this.clutchKickPulse=0;
    this.lateralSpeed=0; this.slipAngle=0; this.drifting=false; this.driftGripBlend=1; this.airborne=false;
    this.height=0;this.verticalVelocity=0;this.grounded=true;this.rampCooldown=0;this.landingImpact=0;this.rampLaunches=0;this.stuntScoring=new StuntScoringController();
    this.boostCharge=0; this.boostActive=false; this.engineLoad=0; this.tractionControlCut=0; this.tractionControl=true;
    this.wheelRpm=0; this.wheelSlipRatio=0; this.driveWheelForce=[0,0,0,0]; this.driveWheelForceDemand=[0,0,0,0]; this.wheelAngularVelocity=[0,0,0,0]; this.wheelKinematicSlipRatio=[0,0,0,0]; this.differentialLock=0; this.clutchSlip=1; this.shiftTimer=0; this.lastShift=0;
    this.engineTemperature=0; this.engineCoolingFactor=1; this.engineCoolingFan=false; this.transmissionTemperature=0; this.transmissionCoolingFactor=1; this.transmissionOverheat=false; this.transmissionTorqueFactor=1; this.transmissionProtectionActive=false; this.clutchTemperature=22; this.clutchWear=0; this.clutchTorqueFactor=1; this.clutchThermalSeverity=0; this.clutchOverheat=false; this.thermalShiftSeverity=0; this.ambientTemperature=Number.isFinite(this.config.ambientTemperature)?clamp(this.config.ambientTemperature,-10,55):22; this.distance=0;
    this.collisionCount=0; this.collisionContactTimer=0; this.impactSpeed=0; this.lastImpact=0; this.damage=0; this.surface='rubber'; this.surfaceAt=null; this.wheelSurfaceMu=[1.08,1.08,1.08,1.08]; this.tireContactPatches=Array(4).fill(null).map(()=>sampleTireContactPatch()); this.tireTreadResponses=Array(4).fill(null).map(()=>sampleTireTreadResponse({pattern:this.config.tireTreadPattern})); this.suspensionAlignmentResponses=Array(4).fill(null).map(()=>sampleSuspensionAlignment()); this.suspensionGeometryResponses=Array(4).fill(null).map(()=>sampleSuspensionGeometry()); this.softGroundRutState=createSoftGroundRutState(); this.surfaceGripAverage=1.08; this.tireCondition=retainedTireCondition; this.tireTemperature=retainedTireTemperature; this.tireThermalGrip=[1,1,1,1]; this.tireStress=Array(4).fill(null).map(()=>({wheelSlipRatio:0,slipAngle:0,brake:0,longitudinalUtilisation:0})); this.wheelSlipAngles=[0,0,0,0]; this.wheelLateralForces=[0,0,0,0]; this.wheelTargetLateralForces=[0,0,0,0]; this.wheelLateralRelaxationResponse=[0,0,0,0]; this.wheelLateralUtilization=[0,0,0,0]; this.tireRelaxationError=0; this.wheelLongitudinalForces=[0,0,0,0]; this.wheelChassisLongitudinalForces=[0,0,0,0]; this.wheelChassisLateralForces=[0,0,0,0]; this.lateralYawMoment=0; this.tirePressure=retainedTirePressure; this.tireGripCoefficient=this.surfaceGripAverage*tireCompoundSpec(this.config.tireCompound).grip*this.tirePressure.reduce((sum,pressure)=>sum+tirePressureGripFactor(pressure),0)/4; this.brakeTemperature=retainedBrakeTemperature; this.brakeWheelForce=[0,0,0,0]; this.brakeWheelDemand=[0,0,0,0]; this.brakeWheelCapacity=[0,0,0,0]; this.brakeWheelLateralDemand=[0,0,0,0]; this.brakeThermalBiasAdjustment=0; this.brakeEffectiveBias=clamp(Number.isFinite(this.config.brakeBias)?this.config.brakeBias:.62,.4,.8); this.absPressureScale=[1,1,1,1]; this.brakeCoolingFactors=[1,1,1,1];
    // Wheel order: rear-left, front-left, rear-right, front-right.
    this.suspension=this.#makeSuspension(); this.suspensionSpringLoadCorrections=[0,0,0,0]; this.bodyPitch=0; this.bodyRoll=0; this.bodyPitchRate=0; this.bodyRollRate=0; this.terrainPitch=0; this.terrainRoll=0; this.landingRecovery=0;
    return this.snapshot();
  }

  serviceTires(){this.tireCondition=[1,1,1,1];this.tireTemperature=Array(4).fill(this.ambientTemperature);this.tireThermalGrip=[1,1,1,1];this.tireGripCoefficient=this.surfaceGripAverage*tireCompoundSpec(this.config.tireCompound).grip*this.tirePressure.reduce((sum,pressure)=>sum+tirePressureGripFactor(pressure),0)/4;return this.snapshot();}

  #makeSuspension() {
    return Array.from({length:4},(_,i)=>({
      travel:this.config.suspensionTravel*.42, velocity:0, load:1,
       terrainCompression:clamp(this.config.wheelRadius*.42,.02,.145),
      front:i%2===1, right:i>=2
    }));
  }

  torqueAt(rpm) {
    const c=this.config;
    if(c.engineLayout==='V8')return sampleV8TorqueCurve(rpm,c);
    const t=clamp((rpm-c.idleRpm)/(c.redlineRpm-c.idleRpm),0,1);
    // Broad mid-range torque band: build progressively from idle, reach
    // peak output through the working rev range, then taper toward redline.
    const rise=.58+.62*Math.min(1,t*1.8);
    const taper=1-.30*Math.max(0,(t-.58)/.42);
    return c.peakTorque*rise*taper;
  }

  setInputs({throttle=0,brake=0,steer=0,handbrake=false,boost=false,reverse=false,surface='rubber',gearOverride=null,autoSequential=true,neutral=false,launchControl=false,clutchKick=false,tractionControl=true,ramps=[],terrainHeightAt=null,terrainGradeAt=null,surfaceAt=null,ambientTemperature=this.config.ambientTemperature??22}={}) {
    this.ambientTemperature=Number.isFinite(ambientTemperature)?clamp(ambientTemperature,-10,55):22;
    this.surface=typeof surface==='string'&&this.config.surfaces[surface]!==undefined?surface:'rubber';
    const hadSurfaceSampler=typeof this.surfaceAt==='function';
    this.surfaceAt=typeof surfaceAt==='function'?surfaceAt:null;
    // Seed newly enabled spatial sampling from the selected fallback surface,
    // then preserve each wheel's independent eased grip history.
    if(this.surfaceAt&&!hadSurfaceSampler){
      const initialGrip=this.config.surfaces[this.surface]??this.config.surfaces.rubber;
      this.wheelSurfaceMu=Array(4).fill(initialGrip);
      this.surfaceGripAverage=initialGrip;
    }
    if(!this.surfaceAt){const grip=this.config.surfaces[this.surface]??this.config.surfaces.rubber;this.wheelSurfaceMu=Array(4).fill(grip);this.surfaceGripAverage=grip;this.tireGripCoefficient=grip*tireCompoundSpec(this.config.tireCompound).grip*(.72+.28*this.tireCondition.reduce((sum,value)=>sum+value,0)/4);}
    this.ramps=Array.isArray(ramps)?ramps:[];
    this.terrainHeightAt=typeof terrainHeightAt==='function'?terrainHeightAt:(x,z)=>sampleTerrainHeight(x,z,this.surface);
    this.terrainGradeAt=typeof terrainGradeAt==='function'?terrainGradeAt:null;
    this.airborne=!this.grounded;
    this.throttle=clamp(finite(throttle),0,1);
    this.brakeTarget=clamp(finite(brake),0,1);
    this.steerTarget=clamp(finite(steer),-1,1);
    this.handbrake=Boolean(handbrake);
    this.reverse=Boolean(reverse);
    this.neutral=Boolean(neutral);
    this.gearOverride=gearOverride===null?null:Math.round(clamp(finite(gearOverride,1),1,this.config.gearRatios.length));
    this.autoSequential=Boolean(autoSequential);
    this.launchControl=Boolean(launchControl);
    if(this._launchControlWasActive&&!this.launchControl&&this.throttle>.15&&Math.abs(this.speed)<3)this.launchControlReleaseTimer=clamp(Number.isFinite(this.config.launchTorqueRampDuration)?this.config.launchTorqueRampDuration:.42,.12,1);
    this._launchControlWasActive=this.launchControl;
    this.clutchKick=Boolean(clutchKick);
    this.tractionControl=Boolean(tractionControl);
    if(this.clutchKick&&!this._clutchKickWasHeld){this.rpm=Math.min(this.config.redlineRpm,this.rpm+1050);this.lastShift=1;if(this.speed>2.5)this.clutchKickPulse=.18;}
    this._clutchKickWasHeld=this.clutchKick;
    this.boostRequested=Boolean(boost);
  }

  step(delta,input={},bounds=null) {
    const frame=clamp(finite(delta),0,.1);
    this.setInputs(input);
    if(frame===0)return this.snapshot();
    // Fixed small substeps prevent frame-rate-dependent handling and tunnelling.
    const count=Math.max(1,Math.ceil(frame/(1/120)));
    const dt=frame/count;
    for(let i=0;i<count;i++){
      // Landing telemetry and extra compression damping are transient, not latched.
      this.landingImpact=expDamp(this.landingImpact,6.5,dt);
      this.landingRecovery=expDamp(this.landingRecovery,4.2,dt);
      this.#integrate(dt,bounds);
      const vertical=stepVehicleVerticalPhysics(this,dt,{ramps:this.ramps,speed:this.speed,yaw:this.yaw});
      if(vertical.landed){this.landingImpact=vertical.landingImpact;this.landingRecovery=clamp(vertical.landingImpact/12,0,1);this.lastImpact=Math.max(this.lastImpact,vertical.landingImpact*.65);for(const wheel of this.suspension)wheel.velocity=clamp(wheel.velocity+vertical.landingImpact*.12,-3.2,3.2);}
      if(vertical.launched)this.rampLaunches++;
      const rutAwareTerrainHeightAt=(x,z)=>this.terrainHeightAt(x,z)-sampleSoftGroundRutHeight(this.softGroundRutState,x,z);
      const wheelContacts=solveFourWheelContacts(this,{ramps:this.ramps||[],wheelbase:this.config.wheelbase,trackWidth:.96,wheelRadius:this.config.wheelRadius,terrainHeightAt:rutAwareTerrainHeightAt});
      let frontLoad=0,rearLoad=0,leftLoad=0,rightLoad=0;
      for(let wi=0;wi<this.suspension.length;wi++){
        const wheel=this.suspension[wi],contact=wheelContacts[wi];
        wheel.contactHeight=contact.height;wheel.contactNormal=contact.normalY;
        try{wheel.surface=this.surfaceAt?.(contact.x,contact.z)||this.surface;}catch{wheel.surface=this.surface;}
        // Convert changes in each tyre's sampled terrain compression into a
        // bounded spring velocity impulse. A single bump therefore excites
        // only the wheel that actually reaches it, rather than the whole axle.
        const previousTerrainCompression=Number.isFinite(wheel.terrainCompression)?wheel.terrainCompression:contact.compression;
        const terrainCompressionDelta=contact.compression-previousTerrainCompression;
        wheel.terrainCompression=contact.compression;
        const terrainResponseScale=terrainCompressionDelta>=0?.22:.06;
         const terrainVelocityImpulse=clamp(terrainCompressionDelta/Math.max(dt,1e-4)*terrainResponseScale,-1,1);
        wheel.velocity=clamp(wheel.velocity+terrainVelocityImpulse,-2.8,2.8);
        wheel.load=this.grounded?contact.load:.06;
        this.tireContactPatches[wi]=sampleTireContactPatch({load:Number.isFinite(wheel.dynamicLoad)?wheel.dynamicLoad:wheel.load,pressure:tirePressureAtTemperature(this.tirePressure[wi],this.tireTemperature[wi]),surface:wheel.surface,normalY:contact.normalY,suspensionVelocity:wheel.velocity,airborne:!this.grounded});
        // Preserve longitudinal/lateral tyre-load transfer when terrain contact
        // refreshes the spring's geometric compression each physics substep.
        const transferredCompression=((Number.isFinite(wheel.dynamicLoad)?wheel.dynamicLoad:.25)-.25)*this.config.suspensionTravel*3.2;
        const geometry=this.suspensionGeometryResponses[wi]||sampleSuspensionGeometry({front:wheel.front,speed:this.speed,surface:wheel.surface||this.surface,airborne:this.airborne});
        const contactTarget=contact.compression+transferredCompression+geometry.travelOffset;
        wheel.travel=clamp(wheel.travel+clamp(contactTarget-wheel.travel,-.025,.025),this.config.suspensionTravel*.08,this.config.suspensionTravel*.92);
        if(wheel.front)frontLoad+=wheel.load;else rearLoad+=wheel.load;
        if(wheel.right)rightLoad+=wheel.load;else leftLoad+=wheel.load;
      }
      stepSoftGroundRuts(this.softGroundRutState,dt,this.suspension.map((wheel,index)=>({x:wheelContacts[index].x,z:wheelContacts[index].z,surface:wheel.surface,load:wheel.load,patchArea:this.tireContactPatches[index]?.area})));
      this.contactPitch=clamp((rearLoad-frontLoad)*.018,-.12,.12);
      this.contactRoll=clamp((leftLoad-rightLoad)*.018,-.12,.12);
      // Ground geometry contributes a separate, damped chassis attitude.
      // Wheel order is rear-left, front-left, rear-right, front-right.
      const frontHeight=(wheelContacts[1].height+wheelContacts[3].height)*.5;
      const rearHeight=(wheelContacts[0].height+wheelContacts[2].height)*.5;
      const leftHeight=(wheelContacts[0].height+wheelContacts[1].height)*.5;
      const rightHeight=(wheelContacts[2].height+wheelContacts[3].height)*.5;
      const terrainPitchTarget=this.grounded?clamp(Math.atan2(frontHeight-rearHeight,this.config.wheelbase),-.45,.45):0;
      const terrainRollTarget=this.grounded?clamp(Math.atan2(rightHeight-leftHeight,.96),-.45,.45):0;
      const terrainAttitudeBlend=1-Math.exp(-12*dt);
      this.terrainPitch+=(terrainPitchTarget-this.terrainPitch)*terrainAttitudeBlend;
      this.terrainRoll+=(terrainRollTarget-this.terrainRoll)*terrainAttitudeBlend;
      this.stuntScore=this.stuntScoring.step(dt,{airborne:vertical.airborne,yaw:this.yaw,height:this.height,launched:vertical.launched,landed:vertical.landed,landingImpact:vertical.landingImpact});
    }
    return this.snapshot();
  }

  #integrate(dt,bounds) {
    this.clutchKickPulse=Math.max(0,this.clutchKickPulse-dt);
    this.launchControlReleaseTimer=Math.max(0,this.launchControlReleaseTimer-dt);
    const c=this.config;
    const brakeRate=Number.isFinite(c.brakePressureResponseRate)?clamp(c.brakePressureResponseRate,2,80):28;
    this.brake+=(this.brakeTarget-this.brake)*(1-Math.exp(-brakeRate*dt));
    this.brake=clamp(this.brake,0,1);
    const oldFx=Math.sin(this.yaw), oldFz=Math.cos(this.yaw);
    const oldRx=-Math.cos(this.yaw), oldRz=Math.sin(this.yaw);
    let oldLong=this.vx*oldFx+this.vz*oldFz;
    let oldLat=this.vx*oldRx+this.vz*oldRz;
    if(!Number.isFinite(oldLong)||!Number.isFinite(oldLat)){oldLong=0;oldLat=0;this.vx=0;this.vz=0;}
    let gradePitch=0,gradeRoll=0;
    if(this.grounded&&this.terrainGradeAt){
      const gradeAt=(x,z)=>{try{return finite(this.terrainGradeAt(x,z),0);}catch{return 0;}};
      const halfWheelbase=c.wheelbase*.5,halfTrack=.48;
      const front=gradeAt(this.x+oldFx*halfWheelbase,this.z+oldFz*halfWheelbase);
      const rear=gradeAt(this.x-oldFx*halfWheelbase,this.z-oldFz*halfWheelbase);
      const right=gradeAt(this.x+oldRx*halfTrack,this.z+oldRz*halfTrack);
      const left=gradeAt(this.x-oldRx*halfTrack,this.z-oldRz*halfTrack);
      gradePitch=Math.atan2(front-rear,c.wheelbase);
      gradeRoll=Math.atan2(right-left,halfTrack*2);
    }
    const slopeAcceleration=sampleTerrainSlopeAcceleration({pitch:gradePitch,roll:gradeRoll,grounded:this.grounded,gravity:c.gravity??9.81,maxSlopeAngle:.45});
    this.vx+=(oldFx*slopeAcceleration.longitudinal+oldRx*slopeAcceleration.lateral)*dt;
    this.vz+=(oldFz*slopeAcceleration.longitudinal+oldRz*slopeAcceleration.lateral)*dt;
    oldLong=this.vx*oldFx+this.vz*oldFz;oldLat=this.vx*oldRx+this.vz*oldRz;
    const speedBeforeTurn=Math.hypot(oldLong,oldLat);
    const steeringRate=Number.isFinite(c.steeringResponseRate)?clamp(c.steeringResponseRate,2,40):14;
    this.steer+=(this.steerTarget-this.steer)*(1-Math.exp(-steeringRate*dt));
    const steeringResponse=sampleAdaptiveSteering(this.steer,oldLong,this.slipAngle,{
      maxSteerAngle:c.maxSteerAngle,referenceSpeed:c.steeringReferenceSpeed??28,
      speedStrength:c.steeringSpeedStrength??1.35,minimumScale:c.steeringMinimumScale??.3,
      countersteerStrength:c.countersteerStrength??.22,maxCountersteerAssist:c.maxCountersteerAssist??.18,
      drifting:this.drifting,handbrake:this.handbrake
    });
    const steerAngle=steeringResponse.angle;
    this.steeringSpeedScale=steeringResponse.speedScale;
    this.countersteerAssist=steeringResponse.countersteerAssist;
    // The prior substep's tyre-moment response supplies chassis yaw rate.
    // Steering now creates yaw through the front tyre contact forces, not a
    // separate bicycle-model yaw-rate override.
    const yawRate=clamp(finite(this.yawRate,0),-(c.maxYawRate??8),c.maxYawRate??8);
    const fx=Math.sin(this.yaw), fz=Math.cos(this.yaw);
    const rx=-Math.cos(this.yaw), rz=Math.sin(this.yaw);
    let longitudinal=this.vx*fx+this.vz*fz;
    let lateral=this.vx*rx+this.vz*rz;
    this.shiftTimer=Math.max(0,this.shiftTimer-dt);
    const wheelRpm=Math.abs(longitudinal)/c.wheelRadius*60/(2*Math.PI);
    if(this.reverse){this.gear=1;this.neutral=false;this.lastShift=0;}
    else if(this.neutral){this.gear=1;this.lastShift=0;}
    else if(this.gearOverride!==null){this.gear=this.gearOverride;}
    const ratio=this.neutral?0:(c.gearRatios[this.gear-1]||c.gearRatios[0]);
    const coupledRpm=wheelRpm*ratio*c.finalDrive;
    const shiftStrategy=adaptiveTransmissionShiftThresholds(this.transmissionTemperature,{upshiftRpm:c.upshiftRpm,downshiftRpm:c.downshiftRpm,...(c.thermalShiftStrategy||{})});
    this.thermalShiftSeverity=shiftStrategy.severity;
    if(!this.reverse&&!this.neutral&&this.gearOverride===null&&this.autoSequential){
      if(longitudinal<.5&&this.gear>1){this.gear=1;this.shiftTimer=.1;this.lastShift=-1;}
      else if(this.shiftTimer===0){
        if(coupledRpm>shiftStrategy.upshiftRpm&&this.gear<c.gearRatios.length){this.gear++;this.shiftTimer=.18;this.lastShift=1;}
        else if(coupledRpm<shiftStrategy.downshiftRpm&&this.gear>1){this.gear--;this.shiftTimer=.2;this.lastShift=-1;}
        else this.lastShift=0;
      }
    }
    const activeRatio=this.neutral?0:c.gearRatios[this.gear-1];
    this.clutchSlip=clamp(1-Math.abs(longitudinal)/5,0,1);
    const freeRevRpm=c.idleRpm+this.throttle*(this.reverse?1900:2600)*this.clutchSlip;
    const launchRpm=clamp(Number.isFinite(c.launchControlRpm)?c.launchControlRpm:4200,c.idleRpm,c.redlineRpm);
    const targetRpm=clamp(this.launchControl&&Math.abs(longitudinal)<3&&this.throttle>.08?launchRpm:Math.max(c.idleRpm,coupledRpm,freeRevRpm),c.idleRpm,c.redlineRpm);
    const rpmResponse=this.shiftTimer>0?5:(this.throttle>0.08?15:12);
    this.rpm+=(targetRpm-this.rpm)*(1-Math.exp(-rpmResponse*dt));
    this.rpm=clamp(this.rpm,c.idleRpm,c.redlineRpm);
    const torque=this.torqueAt(this.rpm);
     const transmissionProtection=transmissionTorqueProtection(this.transmissionTemperature,c.transmissionProtection??{});
     this.transmissionTorqueFactor=transmissionProtection.torqueFactor;
     this.transmissionProtectionActive=transmissionProtection.active;
    const boostAllowed=this.boostRequested&&this.boostCharge>0;
    this.boostActive=boostAllowed&&this.brake<.1;
    const boostFactor=this.boostActive?c.boostTorqueMultiplier:1;
    const clutchKickFactor=this.clutchKickPulse>0?1.18:1;
    const wheelForce=torque*activeRatio*c.finalDrive*c.drivetrainEfficiency*boostFactor*clutchKickFactor*this.transmissionTorqueFactor*this.clutchTorqueFactor/c.wheelRadius;
    const driveDirection=this.reverse?-1:1;
    const fallbackSurfaceMu=c.surfaces[this.surface]??c.surfaces.rubber;
    const wheelCorners=[[-c.wheelbase*.5,-.48],[c.wheelbase*.5,-.48],[-c.wheelbase*.5,.48],[c.wheelbase*.5,.48]];
    this.wheelSurfaceMu=wheelCorners.map(([longitudinalOffset,lateralOffset],wheelIndex)=>{
      if(!this.surfaceAt)return fallbackSurfaceMu;
      const sx=this.x+fx*longitudinalOffset+rx*lateralOffset;
      const sz=this.z+fz*longitudinalOffset+rz*lateralOffset;
      let material=this.suspension[wheelIndex]?.surface||this.surface,targetMu=fallbackSurfaceMu;
      try{if(this.surfaceAt)material=this.surfaceAt(sx,sz)||material;targetMu=c.surfaces[material]??fallbackSurfaceMu;}catch{}
      const treadResponse=sampleTireTreadResponse({pattern:c.tireTreadPattern||'allTerrain',surface:material,load:this.suspension[wheelIndex]?.dynamicLoad??this.suspension[wheelIndex]?.load,patchArea:this.tireContactPatches[wheelIndex]?.area,slipRatio:this.wheelSlipRatio,slipAngle:this.slipAngle,speed:longitudinal,airborne:this.airborne});
      this.tireTreadResponses[wheelIndex]=treadResponse;
      const wheel=this.suspension[wheelIndex]||{};
      const alignment=this.config.suspensionAlignment||{};
      const alignmentResponse=sampleSuspensionAlignment({camber:wheelIndex%2===1?(alignment.frontCamber??-1.2):(alignment.rearCamber??-.8),toe:wheelIndex%2===1?(alignment.frontToe??.04):(alignment.rearToe??.02),dynamicCamber:(wheel.right?1:-1)*this.bodyRoll*(alignment.camberGain??1.1)*180/Math.PI,corneringLoad:(wheel.right?1:-1)*this.slipAngle,slipAngle:this.slipAngle,speed:longitudinal});
      this.suspensionAlignmentResponses[wheelIndex]=alignmentResponse;
      targetMu*=treadResponse.tractionFactor;
      // A tyre's contact patch crosses material boundaries over a short,
      // finite interval. Smooth each wheel independently to avoid a sudden
      // whole-car grip step while retaining distinct mixed-surface contacts.
      const previousMu=this.wheelSurfaceMu[wheelIndex];
      if(!Number.isFinite(previousMu))return targetMu;
      const responseRate=Number.isFinite(c.surfaceGripResponseRate)?clamp(c.surfaceGripResponseRate,1,60):18;
      const blend=1-Math.exp(-responseRate*dt);
      return previousMu+(targetMu-previousMu)*blend;
    });
    const surfaceMu=this.wheelSurfaceMu.reduce((sum,value)=>sum+value,0)/this.wheelSurfaceMu.length;
    this.surfaceGripAverage=surfaceMu;
    const slipForTraction=Math.max(0,Math.abs(this.slipAngle)-c.tractionControlSlipThreshold);
    // Calculate the real rear-axle grip budget before deciding how much V8 torque
    // to trim. This avoids the old whole-car grip estimate under-reading RWD slip.
    const shiftTorqueFactor=transmissionShiftTorqueFactor(this.shiftTimer,this.lastShift>0?.18:this.lastShift<0?.2:.18,c.shiftTorqueTransfer??{});
    this.shiftTorqueFactor=shiftTorqueFactor;
    const rampDuration=clamp(Number.isFinite(c.launchTorqueRampDuration)?c.launchTorqueRampDuration:.42,.12,1);
    const initialLaunchFactor=clamp(Number.isFinite(c.launchTorqueInitialFactor)?c.launchTorqueInitialFactor:.58,.25,.9);
    this.launchControlTorqueFactor=this.launchControl?0:(this.launchControlReleaseTimer>0?1-(1-initialLaunchFactor)*(this.launchControlReleaseTimer/rampDuration):1);
    const rawRequestedDriveForce=(this.neutral||this.launchControl?0:wheelForce*this.throttle*driveDirection*shiftTorqueFactor*(1-this.damage*.1)*(this.airborne?.68:1)*this.launchControlTorqueFactor);
    const driveInputs={
      loads:this.suspension.map(wheel=>Number.isFinite(wheel.dynamicLoad)?wheel.dynamicLoad:(Number.isFinite(wheel.load)?wheel.load:.25)),
      surfaceMu:this.wheelSurfaceMu,tireCondition:this.tireCondition,
      tireGrip:this.tireTemperature.map((temp,i)=>tireCompoundSpec(c.tireCompound).grip*tireTemperatureGripFactor(temp,c.tireCompound)*tirePressureGripFactor(tirePressureAtTemperature(this.tirePressure[i],this.tireTemperature[i]))*(this.tireContactPatches[i]?.gripFactor??1)*(this.suspensionAlignmentResponses[i]?.gripFactor??1)),
      mass:c.mass,throttle:this.throttle,slipAngle:this.slipAngle,drifting:this.drifting,
      airborne:false,previousLock:this.differentialLock,dt,lockResponseRate:c.differentialLockResponseRate??18,speed:Math.abs(longitudinal),steer:this.steer,differentialMap:c.differentialLockMap??{},torqueVectoringStrength:c.torqueVectoringStrength??.22,
      differentialStrength:c.differentialStrength??.72
    };
    const gripPreview=distributeDriveTorque({...driveInputs,requestedForce:rawRequestedDriveForce});
    const requestedMagnitude=Math.abs(rawRequestedDriveForce);
    const availableDrivenGrip=gripPreview.totalForce;
    // This is a drive-force demand / available-grip deficit proxy, not kinematic tire slip ratio: wheel angular speed is not independently integrated here.
    this.wheelSlipRatio=requestedMagnitude>0?Math.max(0,requestedMagnitude/Math.max(availableDrivenGrip,1)-1):0;
    const wheelspinCut=requestedMagnitude>0?clamp(1-(availableDrivenGrip*1.06)/requestedMagnitude,0,c.tractionControlStrength):0;
    const corneringCut=clamp(slipForTraction*.22*c.tractionControlStrength,0,c.tractionControlStrength);
    const targetTractionCut=this.tractionControl&&!this.drifting?Math.max(wheelspinCut,corneringCut):0;
    this.tractionControlCut+=(targetTractionCut-this.tractionControlCut)*(1-Math.exp(-18*dt));
    const requestedDriveForce=rawRequestedDriveForce*(1-this.tractionControlCut);
    // Re-run the same rear-axle allocation with the grip-matched engine request.
    const driveResult=distributeDriveTorque({...driveInputs,requestedForce:requestedDriveForce});
    this.driveWheelForce=driveResult.wheelForces; this.driveWheelForceDemand=driveResult.wheelForceDemand;
    this.differentialLock=driveResult.differentialLock;this.differentialLockTarget=driveResult.differentialLockTarget;this.differentialLockSpeedFactor=driveResult.differentialLockSpeedFactor;this.differentialVectoringBias=driveResult.torqueVectoringBias;
    const driveForce=driveResult.totalForce*Math.sign(requestedDriveForce);
    // Engine-braking: a closed throttle couples the engine's rotational drag
    // back through the selected gear, slowing the car progressively in gear.
    const throttleLift=1-clamp(this.throttle,0,1);
    const engineBrakeForce=(!this.neutral&&!this.launchControl&&!this.reverse&&!this.airborne)
      ? Math.min(Math.abs(longitudinal)/Math.max(dt,.0001),c.engineBrakeForce*throttleLift*(.72+ratio*.12))
      : 0;
    const launchAssist=!this.airborne&&!this.neutral&&!this.launchControl&&this.throttle>0&&Math.abs(longitudinal)<2.2?2.2*this.throttle*driveDirection:0;
    const drag=c.aeroDrag*longitudinal*Math.abs(longitudinal);
    const rolling=longitudinal===0?0:Math.sign(longitudinal)*c.rollingResistance;
    // Feed predicted longitudinal braking load transfer into this same substep's
    // brake allocation; the previous substep's suspension loads alone lag a
    // hard pedal application by one physics tick.
    const predictedBrakeDecel=Math.min(c.brakeForce*this.brake/Math.max(c.mass,.01),Math.max(0,surfaceMu*9.81));
    const predictedLongitudinalAcceleration=(driveForce+launchAssist-drag-rolling)/c.mass
      -Math.sign(longitudinal)*(predictedBrakeDecel+engineBrakeForce/c.mass);
    const brakeLoads=distributeDynamicWheelLoads(predictedLongitudinalAcceleration,-yawRate*longitudinal,{
      wheelbase:c.wheelbase,trackWidth:.96,cgHeight:.34,gravity:9.81
    });
    this.brakeCoolingFactors=sampleFourWheelBrakeCooling({speed:Math.abs(longitudinal),wheelSpeeds:Array(4).fill(this.wheelRpm),temperatures:this.brakeTemperature,baseCooling:this.config.brakeCooling,airborne:this.airborne});
    for(let wi=0;wi<4;wi++)this.brakeTemperature[wi]=stepBrakeTemperature(this.brakeTemperature[wi],dt,{brake:this.brake,speed:Math.abs(longitudinal),load:brakeLoads[wi],airborne:this.airborne,cooling:this.brakeCoolingFactors[wi]});
    const brakeInputs={
      brake:this.brake,brakeForce:c.brakeForce,frontBias:c.brakeBias,loads:brakeLoads,
      lateralForces:brakeLoads.map(load=>Math.abs(yawRate*longitudinal)*c.mass*load),
      temperatures:this.brakeTemperature,surfaceMu:this.wheelSurfaceMu,
      tireCondition:this.tireCondition,
      tireTemperatureGrip:this.tireThermalGrip,
      tirePressureGrip:this.tirePressure.map((pressure,index)=>tirePressureGripFactor(tirePressureAtTemperature(pressure,this.tireTemperature[index]))*(this.tireContactPatches[index]?.gripFactor??1)),
      mass:c.mass,airborne:this.airborne,thermalBiasStrength:c.brakeThermalBiasStrength??.18
    };
    const brakeDemand=distributeBrakeForces(brakeInputs);
    this.absPressureScale=stepAbsPressureScales({
      current:this.absPressureScale,demand:brakeDemand.wheelDemand,capacity:brakeDemand.wheelCapacities,
      brake:this.brake,speed:longitudinal,dt,enabled:c.absEnabled!==false
    });
    const brakeResult=distributeBrakeForces({...brakeInputs,pressureScales:this.absPressureScale});
    this.brakeThermalBiasAdjustment=brakeResult.thermalBiasAdjustment;this.brakeEffectiveBias=brakeResult.effectiveFrontBias;
    this.brakeWheelForce=brakeResult.wheelForces; this.brakeWheelDemand=brakeResult.wheelForceDemand; this.brakeWheelCapacity=brakeResult.wheelCapacities; this.brakeWheelLateralDemand=brakeResult.wheelLateralDemand;
    const brakeFade=this.brakeTemperature.reduce((sum,temp)=>sum+brakeFadeFactor(temp),0)/4;
    const braking=Math.min(Math.abs(longitudinal)/Math.max(dt,.0001),brakeResult.totalForce);
    const brakeDeliveryScale=brakeResult.totalForce>1e-9?clamp(braking/brakeResult.totalForce,0,1):0;
    this.brakeWheelForce=brakeResult.wheelForces.map(force=>force*brakeDeliveryScale);
    const wheelLongitudinalForces=this.driveWheelForce.map((force,index)=>force-Math.sign(longitudinal)*(this.brakeWheelForce[index]??0));
    this.wheelLongitudinalForces=[...wheelLongitudinalForces];
    let acceleration=(driveForce+launchAssist-drag-rolling)/c.mass;
    if(this.brake>0)acceleration-=Math.sign(longitudinal)*braking/c.mass;
    if(engineBrakeForce>0)acceleration-=Math.sign(longitudinal)*engineBrakeForce/c.mass;
    const longitudinalAcceleration=acceleration;
    const travelDirectionBeforeAcceleration=Math.sign(longitudinal);
    longitudinal+=acceleration*dt;
    if(this.reverse){
      longitudinal=clamp(longitudinal,-4.5,c.maxSpeed);
      // Braking must not carry a reversing vehicle through zero into forward
      // motion; changing direction still requires an explicit drive request.
      if(travelDirectionBeforeAcceleration<0)longitudinal=Math.min(0,longitudinal);
      else if(travelDirectionBeforeAcceleration>0)longitudinal=Math.max(0,longitudinal);
    }else longitudinal=Math.max(0,longitudinal);
    longitudinal=Math.min(longitudinal,c.maxSpeed);
    this.drifting=(this.handbrake||this.clutchKick)&&speedBeforeTurn>1.2;
    // A powered drift scrubs forward speed as lateral tyre slip and steering load rise.
    // Keep the loss progressive so the V8 can still pull through a long slide.
    if(this.drifting){
      const driftSteer=clamp(Math.abs(this.steer),0,1);
      const driftSpeedFactor=clamp(speedBeforeTurn/18,.35,1.6);
      const driftScrub=(.55+2.15*driftSteer)*driftSpeedFactor;
      longitudinal=Math.max(0,longitudinal-driftScrub*dt);
    }
    this.wheelAngularDynamics=stepWheelAngularDynamics(this.wheelAngularVelocity,{dt,longitudinalSpeed:longitudinal,wheelRadius:c.wheelRadius,driveForceDemand:this.driveWheelForceDemand,driveForces:this.driveWheelForce,brakeForceDemand:this.brakeWheelDemand,brakeForces:this.brakeWheelForce,airborne:this.airborne});
    this.wheelAngularVelocity=this.wheelAngularDynamics.map(wheel=>wheel.angularVelocity);
    this.wheelKinematicSlipRatio=this.wheelAngularDynamics.map(wheel=>wheel.slipRatio);
    // Release drift grip progressively so lifting the handbrake does not create
    // an abrupt lateral-force step that snaps the chassis out of its slide.
    if(this.drifting)this.driftGripBlend=0;
    else this.driftGripBlend=clamp((Number.isFinite(this.driftGripBlend)?this.driftGripBlend:1)+dt/.24,0,1);
    // 2C: load-sensitive tyre forces. Each tyre contributes grip according to
    // its suspension load; the combined force is capped by the selected surface.
    const handbrakeMu=c.driftGrip+(c.maxLateralGrip-c.driftGrip)*this.driftGripBlend;
    const lateralAcceleration=-yawRate*longitudinal;
    const baseDynamicLoads=distributeDynamicWheelLoads(longitudinalAcceleration,lateralAcceleration,{wheelbase:c.wheelbase,trackWidth:.96,cgHeight:.34,gravity:9.81});
    const aerodynamicLoad=applyAerodynamicDownforce(baseDynamicLoads,longitudinal,{mass:c.mass,coefficient:c.aerodynamicDownforceCoefficient??.00055,frontBalance:c.aerodynamicFrontBalance??.44,maxLoadFraction:c.aerodynamicMaxLoadFraction??.35});
    // Use the already predicted brake-allocation load target on pedal onset so
    // the front axle gains braking capacity without waiting for brake pressure
    // and suspension response to settle over later substeps.
    const brakeLoadTarget=this.brakeTarget>.05
      ?applyAerodynamicDownforce(brakeLoads,longitudinal,{mass:c.mass,coefficient:c.aerodynamicDownforceCoefficient??.00055,frontBalance:c.aerodynamicFrontBalance??.44,maxLoadFraction:c.aerodynamicMaxLoadFraction??.35}).loads
      :aerodynamicLoad.loads;
    const staticTravel=c.suspensionTravel*.42;
    const rideHeightSettings=c.suspensionRideHeight||{};
    const expectedSuspensionGeometry=this.suspension.map((wheel,index)=>{
      const geometry=sampleSuspensionGeometry({front:wheel.front,speed:this.speed,surface:wheel.surface||this.surface,frontRideHeight:rideHeightSettings.front??0,rearRideHeight:rideHeightSettings.rear??0,highSpeedLowering:rideHeightSettings.highSpeedLowering??.012,offRoadLift:rideHeightSettings.offRoadLift??.022,airborne:this.airborne});
      this.suspensionGeometryResponses[index]=geometry;
      return geometry;
    });
    const expectedSuspensionTravel=this.suspension.map((wheel,index)=>this.airborne?c.suspensionTravel*.12:clamp(staticTravel+expectedSuspensionGeometry[index].travelOffset+(brakeLoadTarget[index]-.25)*c.suspensionTravel*3.2,c.suspensionTravel*.12,c.suspensionTravel*.88));
    const springLoadEstimate=estimateSuspensionNormalLoads(brakeLoadTarget,this.suspension,expectedSuspensionTravel,{springRate:c.suspensionSpringRate,dampingRate:c.suspensionDamping,gravity:9.81,maxCorrection:c.suspensionMaxNormalLoadCorrection??.12,airborne:this.airborne});
    this.suspensionSpringLoadCorrections=[...springLoadEstimate.corrections];
    const loadTransfer=stepSuspensionLoadTransfer(springLoadEstimate.shares,this.suspension.map(wheel=>wheel.dynamicLoad),dt,{timeConstant:c.suspensionLoadTransferTimeConstant??.012});
    const dynamicLoads=loadTransfer.shares;
    this.suspensionLoadTransferError=loadTransfer.settlingError;
    this.aerodynamicDownforceLoad=aerodynamicLoad.loadFraction;
    for(let wi=0;wi<this.suspension.length;wi++)this.suspension[wi].dynamicLoad=dynamicLoads[wi];
    const loadGrip=calculateLoadSensitiveGrip(dynamicLoads,c.tireLoadSensitivity);
    this.tireStress=samplePerWheelTireStress({
      driveForces:this.driveWheelForce,brakeForces:this.brakeWheelForce,loads:dynamicLoads,
      surfaceMu:this.wheelSurfaceMu,mass:c.mass,wheelSlipRatio:this.wheelSlipRatio,wheelKinematicSlipRatios:this.wheelKinematicSlipRatio,wheelSlipAngles:this.wheelSlipAngles,
      slipAngle:this.slipAngle,brake:this.brake
    });
    for(let wi=0;wi<4;wi++){
      const localStress=this.tireStress[wi];
      const wheelOptions={wheelSlipRatio:localStress.wheelSlipRatio,slipAngle:localStress.slipAngle,drifting:this.drifting,handbrake:this.handbrake,brake:localStress.brake,speed:longitudinal,load:dynamicLoads[wi],compound:c.tireCompound,airborne:this.airborne,ambient:this.ambientTemperature,temperature:this.tireTemperature[wi]};
      this.tireCondition[wi]=stepTireWear(this.tireCondition[wi],dt,{...wheelOptions,surface:this.suspension[wi].surface||this.surface});
      this.tireTemperature[wi]=stepTireTemperature(this.tireTemperature[wi],dt,wheelOptions);
      this.tireThermalGrip[wi]=stepTireThermalGrip(this.tireThermalGrip[wi],this.tireTemperature[wi],dt,{compound:c.tireCompound});
    }
    const loadWeightedSurfaceMu=this.wheelSurfaceMu.reduce((sum,value,index)=>sum+value*dynamicLoads[index],0);
    this.surfaceGripAverage=loadWeightedSurfaceMu;
    this.tireGripCoefficient=this.wheelSurfaceMu.reduce((sum,value,index)=>sum+value*dynamicLoads[index]*(.72+.28*this.tireCondition[index])*this.tireThermalGrip[index]*tirePressureGripFactor(tirePressureAtTemperature(this.tirePressure[index],this.tireTemperature[index]))*(this.tireContactPatches[index]?.gripFactor??1)*(this.suspensionAlignmentResponses[index]?.gripFactor??1),0)*tireCompoundSpec(c.tireCompound).grip;
    const effectiveMu=this.tireGripCoefficient*loadGrip*(this.airborne?.18:1);
    // Handbrake/drift grip reduction acts on the rear axle, leaving the front
    // tyres available to generate countersteer force and stabilising yaw moment.
    const wheelFrictionCoefficients=dynamicLoads.map((_,index)=>effectiveMu*((index===0||index===2)?handbrakeMu:1));
    const combinedSlip=calculateCombinedSlipCapacity({loads:dynamicLoads,longitudinalForces:wheelLongitudinalForces.map(force=>force/2.5),frictionCoefficient:effectiveMu,wheelFrictionCoefficients,mass:c.mass,gravity:9.81});
    this.combinedSlipUtilization=combinedSlip.longitudinalUtilization;
    this.combinedSlipLateralCapacity=combinedSlip.lateralCapacity;
    const lateralTireResult=calculateFourWheelLateralForces({longitudinalSpeed:longitudinal,lateralSpeed:lateral,yawRate,steerAngle,wheelbase:c.wheelbase,trackWidth:c.trackWidth??.96,mass:c.mass,corneringStiffness:c.tireCorneringStiffness,wheelLoads:dynamicLoads,wheelLateralCapacities:combinedSlip.wheelLateralCapacities,wheelLongitudinalForces,previousLateralForces:this.wheelLateralForces,dt,relaxationLength:c.tireRelaxationLength??.35,minimumRelaxationSpeed:c.minimumTireRelaxationSpeed??3,gravity:9.81,airborne:this.airborne});
    const lateralForce=lateralTireResult.lateralForce;
    this.wheelSlipAngles=[...lateralTireResult.wheelSlipAngles];
    this.wheelLateralForces=[...lateralTireResult.wheelLateralForces];
    this.wheelTargetLateralForces=[...lateralTireResult.wheelTargetLateralForces];
    this.wheelLateralRelaxationResponse=[...lateralTireResult.wheelLateralRelaxationResponse];
    this.tireRelaxationError=lateralTireResult.relaxationError;
    this.wheelLateralUtilization=[...lateralTireResult.wheelLateralUtilization];
    this.wheelChassisLongitudinalForces=[...lateralTireResult.wheelChassisLongitudinalForces];
    this.wheelChassisLateralForces=[...lateralTireResult.wheelChassisLateralForces];
    this.lateralYawMoment=lateralTireResult.yawMoment;
    this.lateralGripUtilization=Math.max(0,...this.wheelLateralUtilization);
    this.lateralTireForce=lateralForce;
    const yawInertia=c.yawInertia??c.mass*(c.wheelbase*c.wheelbase+(c.trackWidth??.96)*(c.trackWidth??.96))/12;
    // Preserve a bounded arcade countersteer assist: when the driver steers
    // against an established drift, the yaw rate is pulled toward the new
    // steering target while the four tyre forces continue to supply the base moment.
    const countersteeringAgainstYaw=(this.drifting||this.handbrake)&&this.steerTarget*yawRate>.05&&Math.abs(yawRate)>.08;
    const countersteerTarget=countersteeringAgainstYaw?-Math.sign(yawRate)*Math.max(.8,Math.abs((oldLong/c.wheelbase)*Math.tan(steerAngle))):0;
    const countersteerYawAssistMoment=countersteeringAgainstYaw?(countersteerTarget-yawRate)*yawInertia*clamp(c.countersteerYawResponseRate??18,0,18):0;
    const appliedYawMoment=lateralTireResult.yawMoment+countersteerYawAssistMoment;
    const yawDynamics=stepYawDynamics(yawRate,appliedYawMoment,dt,{yawInertia,damping:this.airborne?(c.airborneYawDamping??1.2):(c.yawDamping??.18),maxYawRate:c.maxYawRate??8});
    this.yawRate=yawDynamics.yawRate;this.yawMoment=yawDynamics.yawMoment;this.yawAcceleration=yawDynamics.yawAcceleration;
    this.countersteerYawAssistMoment=countersteerYawAssistMoment;
    this.yaw+=yawDynamics.yawDelta;
    const nextFx=Math.sin(this.yaw),nextFz=Math.cos(this.yaw),nextRx=-Math.cos(this.yaw),nextRz=Math.sin(this.yaw);
    const recovery=sampleDriftRecoveryDamping({steer:this.steer,slipAngle:Math.atan2(lateral,Math.max(.05,Math.abs(longitudinal))),speed:speedBeforeTurn,drifting:this.drifting,dt});
    this.driftRecoveryDamping=recovery.damping;
    lateral*=recovery.damping;
    longitudinal=clamp(longitudinal+(lateralTireResult.longitudinalForceCorrection/c.mass)*dt,this.reverse?-4.5:0,c.maxSpeed);
    lateral+=(lateralForce/c.mass)*dt;
    this.vx=nextFx*longitudinal+nextRx*lateral;
    this.vz=nextFz*longitudinal+nextRz*lateral;
    const totalSpeed=Math.hypot(this.vx,this.vz);
    if(totalSpeed<1e-4){
      this.vx=0;this.vz=0;
      this.wheelLateralForces=[0,0,0,0];this.wheelTargetLateralForces=[0,0,0,0];this.wheelLateralUtilization=[0,0,0,0];this.wheelLateralRelaxationResponse=[0,0,0,0];this.wheelSlipAngles=[0,0,0,0];
      this.wheelChassisLongitudinalForces=[0,0,0,0];this.wheelChassisLateralForces=[0,0,0,0];
      this.lateralTireForce=0;this.lateralYawMoment=0;this.tireRelaxationError=0;
      if(Math.abs(this.yawRate??0)<1e-4)this.yawRate=0;
    }
    else if(totalSpeed>c.maxSpeed){const scale=c.maxSpeed/totalSpeed;this.vx*=scale;this.vz*=scale;}
    this.x+=this.vx*dt;this.z+=this.vz*dt;
    if(bounds){
      const minX=finite(bounds.minX,-Infinity),maxX=finite(bounds.maxX,Infinity);
      const minZ=finite(bounds.minZ,-Infinity),maxZ=finite(bounds.maxZ,Infinity);
      if(this.x<minX){this.x=minX;this.vx=Math.abs(this.vx)*.2;}
      if(this.x>maxX){this.x=maxX;this.vx=-Math.abs(this.vx)*.2;}
      if(this.z<minZ){this.z=minZ;this.vz=Math.abs(this.vz)*.2;}
      if(this.z>maxZ){this.z=maxZ;this.vz=-Math.abs(this.vz)*.2;}
    }
    // 2A: resolve static segment and circular obstacles using a swept chassis footprint.
    // The vehicle is approximated by a conservative horizontal collision circle.
    this.collisionContactTimer=Math.max(0,this.collisionContactTimer-dt);
    const colliders=bounds?.colliders;
    if(colliders){
      const radius=c.collisionRadius;
      let deepestContact=null;
      const resolve=(nx,nz,depth)=>{
        if(depth>0&&(!deepestContact||depth>deepestContact.depth))deepestContact={nx,nz,depth};
      };
      const applyContact=(nx,nz,depth)=>{
        // Resolve the deepest contact first. Sequentially resolving every overlapping
        // capsule at a corner can alternate normals and pin the chassis between rails.
        const separation=depth+.025;
        this.x+=nx*separation;this.z+=nz*separation;
        const into=this.vx*nx+this.vz*nz;
        if(into<0){
          const impact=-into;
          this.impactSpeed=Math.max(this.impactSpeed,impact);
          // Debounce a continuous scrape/contact across physics substeps. A rail
          // touch is one sustained event, not 120 separate crashes per second.
          if(this.collisionContactTimer<=0){this.collisionCount++;this.damage=clamp(this.damage+Math.min(.08,impact*.012),0,.45);}
          this.collisionContactTimer=1.5;
          const normalX=nx*into,normalZ=nz*into;
          const tangentX=this.vx-normalX,tangentZ=this.vz-normalZ;
          this.vx=tangentX*c.collisionFriction-normalX*c.wallRestitution;
          this.vz=tangentZ*c.collisionFriction-normalZ*c.wallRestitution;
          // A head-on hit has almost no tangent velocity to carry the car clear.
          // Redirect a small, bounded share of impact energy sideways so throttle
          // can carry the player around the obstacle instead of pinning the chassis.
          // Contact direction relative to the chassis determines which side escapes.
          const forwardDot=nx*Math.sin(this.yaw)+nz*Math.cos(this.yaw);
          const rightDot=nx*(-Math.cos(this.yaw))+nz*Math.sin(this.yaw);
          const escapeSign=Math.abs(rightDot)>.12?Math.sign(rightDot):Math.sign(this.steer||1);
          const escapeImpulse=Math.min(.85,impact*.24);
          this.yaw-=escapeSign*Math.min(.22,impact*.075);
          this.vx+=-Math.cos(this.yaw)*escapeSign*escapeImpulse;
          this.vz+=Math.sin(this.yaw)*escapeSign*escapeImpulse;
          this.lastImpact=impact;
          // Transfer a bounded part of the impact into the four spring-damper units.
          // The incoming contact normal determines which axle/side takes the load.
          const frontShare=clamp((1-forwardDot)*.5,0,1);
          const rightShare=clamp((1+rightDot)*.5,0,1);
          for(const wheel of this.suspension){
            const axleShare=wheel.front?frontShare:1-frontShare;
            const sideShare=wheel.right?rightShare:1-rightShare;
            const contactShare=.25+2*axleShare*sideShare;
            wheel.velocity=clamp(wheel.velocity+impact*contactShare*.16,-2.8,2.8);
          }
        }
      };
      const testSegment=wall=>{
        const sx=wall.x2-wall.x1,sz=wall.z2-wall.z1;
        const lengthSq=sx*sx+sz*sz;
        if(lengthSq<1e-8)return;
        const t=clamp(((this.x-wall.x1)*sx+(this.z-wall.z1)*sz)/lengthSq,0,1);
        const px=wall.x1+sx*t,pz=wall.z1+sz*t;
        let dx=this.x-px,dz=this.z-pz;
        const distance=Math.hypot(dx,dz),minDistance=radius+(wall.radius||0);
        if(distance<minDistance){
          if(distance<1e-7){const inv=1/Math.sqrt(lengthSq);dx=-sz*inv;dz=sx*inv;}
          else{dx/=distance;dz/=distance;}
          resolve(dx,dz,minDistance-distance);
        }
      };
      const testCircle=obstacle=>{
        let dx=this.x-obstacle.x,dz=this.z-obstacle.z;
        const distance=Math.hypot(dx,dz),minDistance=radius+(obstacle.radius||0);
        if(distance<minDistance){
          if(distance<1e-7){dx=1;dz=0;}else{dx/=distance;dz/=distance;}
          resolve(dx,dz,minDistance-distance);
        }
      };
      if(colliders.spatialGrid){
        forEachNearbyCollision(colliders.spatialGrid,this.x,this.z,(item,kind)=>kind==='segment'?testSegment(item):testCircle(item));
      }else{
        for(const wall of colliders.segments||[])testSegment(wall);
        for(const obstacle of colliders.circles||[])testCircle(obstacle);
      }
      for(const wall of colliders.dynamicSegments||[])testSegment(wall);
      for(const obstacle of colliders.dynamicCircles||[])testCircle(obstacle);
      if(deepestContact)applyContact(deepestContact.nx,deepestContact.nz,deepestContact.depth);
    }
    this.speed=Math.hypot(this.vx,this.vz);
    this.lateralSpeed=lateral;
    this.slipAngle=Math.atan2(lateral,Math.max(.05,Math.abs(longitudinal)));
    this.wheelRpm=this.speed/c.wheelRadius*60/(2*Math.PI);
    const rpmLoad=clamp((this.rpm-c.idleRpm)/(c.redlineRpm-c.idleRpm),0,1);
    const gearLoad=this.neutral?0:clamp(ratio/Math.max(...c.gearRatios),.18,1);
    const loadTarget=this.throttle*clamp(.38+rpmLoad*.42+gearLoad*.2,0,1);
    this.engineLoad+=(loadTarget-this.engineLoad)*(1-Math.exp(-9*dt));
    if(this.throttle>.12&&this.speed>2)this.boostCharge=clamp(this.boostCharge+c.boostChargeRate*.18*dt,0,100);
    if((this.drifting||this.handbrake)&&Math.abs(this.steer)>.12&&this.speed>1.5)this.boostCharge=clamp(this.boostCharge+c.boostChargeRate*dt,0,100);
    if(this.boostActive){this.boostCharge=clamp(this.boostCharge-c.boostDurationDrain*dt,0,100);if(this.boostCharge<=0)this.boostActive=false;}
    this.distance+=this.speed*dt;
    // 2B: four independent spring-damper units respond to pitch and lateral load transfer.
    const frontAntiRoll=sampleAntiRollBar(this.suspension[1]?.travel??staticTravel,this.suspension[3]?.travel??staticTravel,c.suspensionFrontAntiRollStrength??8);
    const rearAntiRoll=sampleAntiRollBar(this.suspension[0]?.travel??staticTravel,this.suspension[2]?.travel??staticTravel,c.suspensionRearAntiRollStrength??6);
    let frontTravel=0,rearTravel=0,leftTravel=0,rightTravel=0;
    for(const wheel of this.suspension){
      // Use the same four-wheel normal-load solution as tyre grip: acceleration
      // loads the rear axle, braking loads the front, and cornering loads the
      // outside wheels. This keeps suspension travel and tyre load in agreement.
      const wheelLoad=Number.isFinite(wheel.dynamicLoad)?wheel.dynamicLoad:.25;
      const geometry=expectedSuspensionGeometry[this.suspension.indexOf(wheel)];
      const target=this.airborne?c.suspensionTravel*.12:clamp(staticTravel+geometry.travelOffset+(wheelLoad-.25)*c.suspensionTravel*3.2,c.suspensionTravel*.12,c.suspensionTravel*.88);
      // Compression and rebound use distinct damping: impacts are absorbed
      // firmly, while the suspension extends more freely to keep the tyres planted.
      const landingDamping=Number.isFinite(this.landingRecovery)?this.landingRecovery:0;
      const dampingResponse=sampleAdaptiveSuspensionDamping({velocity:wheel.velocity,load:wheelLoad,surface:wheel.surface||this.surface,landingRecovery:landingDamping});
      const stopState=sampleProgressiveSuspensionStops({travel:wheel.travel,velocity:wheel.velocity,minTravel:c.suspensionTravel*.08,maxTravel:c.suspensionTravel*.92,zoneFraction:c.suspensionStopZoneFraction??.1,compressionStrength:c.suspensionBumpStopStrength??1.4,reboundStrength:c.suspensionDroopStopStrength??1});
      wheel.upperStopEngagement=stopState.upperEngagement;wheel.lowerStopEngagement=stopState.lowerEngagement;
      const stopDamping=wheel.velocity>0?1+stopState.upperEngagement*stopState.compressionStrength:1+stopState.lowerEngagement*stopState.reboundStrength;
      const damping=(wheel.velocity>0?c.suspensionCompressionDamping*dampingResponse.compressionScale*(1+.45*landingDamping):c.suspensionReboundDamping*dampingResponse.reboundScale*(1+.12*landingDamping))*stopDamping;
      const axleAntiRoll=wheel.front?(wheel.right?frontAntiRoll.rightAcceleration:frontAntiRoll.leftAcceleration):(wheel.right?rearAntiRoll.rightAcceleration:rearAntiRoll.leftAcceleration);
      wheel.antiRollAcceleration=this.airborne?0:axleAntiRoll;
      const springAcceleration=(target-wheel.travel)*c.suspensionSpringRate-wheel.velocity*damping+wheel.antiRollAcceleration;
      wheel.velocity=clamp(wheel.velocity+springAcceleration*dt,-2.8,2.8);
      wheel.travel=clamp(wheel.travel+wheel.velocity*dt,c.suspensionTravel*.08,c.suspensionTravel*.92);
      wheel.load=this.airborne?.08:clamp(1+(staticTravel-wheel.travel)/Math.max(.01,staticTravel)*.42,.15,2.4);
      if(wheel.front)frontTravel+=wheel.travel;else rearTravel+=wheel.travel;
      if(wheel.right)rightTravel+=wheel.travel;else leftTravel+=wheel.travel;
    }
    frontTravel/=2;rearTravel/=2;leftTravel/=2;rightTravel/=2;
    const pitchTarget=clamp((rearTravel-frontTravel)*.9,-.18,.18);
    const rollTarget=clamp((leftTravel-rightTravel)*.9,-.18,.18);
    const pitchDynamics=stepChassisAttitude(this.bodyPitch,this.bodyPitchRate,pitchTarget,dt,{naturalFrequency:c.chassisPitchNaturalFrequency??7,maxAngle:c.chassisPitchLimit??.22,maxRate:c.chassisAttitudeRateLimit??2.5});
    const rollDynamics=stepChassisAttitude(this.bodyRoll,this.bodyRollRate,rollTarget,dt,{naturalFrequency:c.chassisRollNaturalFrequency??7,maxAngle:c.chassisRollLimit??.22,maxRate:c.chassisAttitudeRateLimit??2.5});
    this.bodyPitch=pitchDynamics.angle;this.bodyPitchRate=pitchDynamics.rate;
    this.bodyRoll=rollDynamics.angle;this.bodyRollRate=rollDynamics.rate;
    const engineThermal=stepEngineThermalState(this.engineTemperature,dt,{load:this.engineLoad,speed:this.speed,boost:this.boostActive,ambientTemperature:this.ambientTemperature,transmissionTemperature:this.transmissionTemperature,transmissionCoolingFactor:this.transmissionCoolingFactor??1,transmissionOverheat:Boolean(this.transmissionOverheat),radiatorEfficiency:c.radiatorEfficiency,fanThreshold:c.coolingFanThreshold});
    this.engineTemperature=engineThermal.temperature; this.engineCoolingFactor=engineThermal.coolingFactor; this.engineCoolingFan=engineThermal.fanActive;
    const transmissionThermal=stepTransmissionThermalState(this.transmissionTemperature,dt,{load:this.engineLoad,clutchSlip:this.clutchSlip,speed:this.speed,shifting:this.shiftTimer>0,ambientTemperature:this.ambientTemperature,coolingEfficiency:c.transmissionCoolingEfficiency??1});
    this.transmissionTemperature=transmissionThermal.temperature; this.transmissionCoolingFactor=transmissionThermal.coolingFactor; this.transmissionOverheat=transmissionThermal.overheat;
    const clutchThermal=stepClutchThermalState(this.clutchTemperature,dt,{slip:this.clutchSlip,load:this.engineLoad,shifting:this.shiftTimer>0,ambientTemperature:this.ambientTemperature,coolingEfficiency:c.clutchCoolingEfficiency??1,thermalCapacity:c.clutchThermalCapacity??1,wearRate:c.clutchWearRate??1});
    this.clutchTemperature=clutchThermal.temperature;this.clutchWear=clamp(this.clutchWear+clutchThermal.wear,0,1);this.clutchThermalSeverity=clutchThermal.severity;this.clutchOverheat=clutchThermal.overheat;this.clutchTorqueFactor=clamp(clutchThermal.torqueFactor-this.clutchWear*.55,.35,1);
  }
  snapshot() {
    const values={
      x:this.x,z:this.z,yaw:this.yaw,yawRate:this.yawRate??0,yawMoment:this.yawMoment??0,yawAcceleration:this.yawAcceleration??0,countersteerYawAssistMoment:this.countersteerYawAssistMoment??0,vx:this.vx,vz:this.vz,
      height:this.height,verticalVelocity:this.verticalVelocity,grounded:this.grounded,airborne:this.airborne,landingImpact:this.landingImpact,landingRecovery:this.landingRecovery,rampLaunches:this.rampLaunches,stuntScore:this.stuntScoring.snapshot(),
      speed:this.speed,speedKmh:this.speed*3.6,aerodynamicDownforceLoad:this.aerodynamicDownforceLoad??0,suspensionLoadTransferError:this.suspensionLoadTransferError??0,suspensionSpringLoadCorrections:Object.freeze([...(this.suspensionSpringLoadCorrections||[0,0,0,0])]),steeringSpeedScale:this.steeringSpeedScale??1,countersteerAssist:this.countersteerAssist??1,lateralGripUtilization:this.lateralGripUtilization??0,lateralTireForce:this.lateralTireForce??0,combinedSlipUtilization:this.combinedSlipUtilization??0,combinedSlipLateralCapacity:this.combinedSlipLateralCapacity??0,rpm:this.rpm,idleRpm:this.config.idleRpm,redlineRpm:this.config.redlineRpm,gear:this.gear,
      throttle:this.throttle,brake:this.brake,steer:this.steer,reverse:this.reverse,neutral:this.neutral,handbrake:this.handbrake,
      lateralSpeed:this.lateralSpeed,slipAngle:this.slipAngle,
      drifting:this.drifting,boostCharge:this.boostCharge,
      boostActive:this.boostActive,engineLoad:this.engineLoad,tractionControlCut:this.tractionControlCut,
      wheelRpm:this.wheelRpm,wheelSlipRatio:this.wheelSlipRatio,wheelSpinRpm:Object.freeze(this.wheelAngularDynamics?.map(wheel=>wheel.spinRpm)||[0,0,0,0]),wheelAngularVelocity:Object.freeze([...this.wheelAngularVelocity]),wheelKinematicSlipRatio:Object.freeze([...this.wheelKinematicSlipRatio]),wheelSlipAngles:Object.freeze([...this.wheelSlipAngles]),wheelLateralForces:Object.freeze([...this.wheelLateralForces]),wheelTargetLateralForces:Object.freeze([...this.wheelTargetLateralForces]),wheelLateralRelaxationResponse:Object.freeze([...this.wheelLateralRelaxationResponse]),tireRelaxationError:this.tireRelaxationError??0,wheelLateralUtilization:Object.freeze([...this.wheelLateralUtilization]),wheelLongitudinalForces:Object.freeze([...this.wheelLongitudinalForces]),wheelChassisLongitudinalForces:Object.freeze([...this.wheelChassisLongitudinalForces]),wheelChassisLateralForces:Object.freeze([...this.wheelChassisLateralForces]),lateralYawMoment:this.lateralYawMoment??0,driveWheelForce:this.driveWheelForce,launchControlTorqueFactor:this.launchControlTorqueFactor??1,launchControlReleaseTimer:this.launchControlReleaseTimer??0,differentialLock:this.differentialLock,differentialLockTarget:this.differentialLockTarget??0,differentialLockSpeedFactor:this.differentialLockSpeedFactor??1,differentialVectoringBias:this.differentialVectoringBias??0,clutchSlip:this.clutchSlip,tractionControlCut:this.tractionControlCut,shiftTimer:this.shiftTimer,gearRatio:this.neutral?0:(this.config.gearRatios[this.gear-1]||0),engineTemperature:this.engineTemperature,engineCoolingFactor:this.engineCoolingFactor??1,engineCoolingFan:Boolean(this.engineCoolingFan),transmissionTemperature:this.transmissionTemperature,transmissionCoolingFactor:this.transmissionCoolingFactor??1,transmissionOverheat:Boolean(this.transmissionOverheat),transmissionTorqueFactor:this.transmissionTorqueFactor??1,transmissionProtectionActive:Boolean(this.transmissionProtectionActive),thermalShiftSeverity:this.thermalShiftSeverity??0,shiftTorqueFactor:this.shiftTorqueFactor??1,clutchTemperature:this.clutchTemperature,clutchWear:this.clutchWear,clutchTorqueFactor:this.clutchTorqueFactor??1,clutchThermalSeverity:this.clutchThermalSeverity??0,clutchOverheat:Boolean(this.clutchOverheat),ambientTemperature:this.ambientTemperature,
      distance:this.distance,lastShift:this.lastShift,
      collisionCount:this.collisionCount,impactSpeed:this.impactSpeed,lastImpact:this.lastImpact,damage:this.damage,
      bodyPitch:this.bodyPitch+finite(this.contactPitch)+finite(this.terrainPitch),bodyRoll:this.bodyRoll+finite(this.contactRoll)+finite(this.terrainRoll),bodyPitchRate:this.bodyPitchRate??0,bodyRollRate:this.bodyRollRate??0,
      tireCondition:this.tireCondition.reduce((sum,value)=>sum+value,0)/4,tireWear:(1-this.tireCondition.reduce((sum,value)=>sum+value,0)/4)*100,tireWheelStress:Object.freeze(this.tireStress.map(stress=>Object.freeze({...stress}))),
      tireTemperature:this.tireTemperature.reduce((sum,value)=>sum+value,0)/4,tirePressures:Object.freeze(this.tirePressure.map((pressure,index)=>tirePressureAtTemperature(pressure,this.tireTemperature[index]))),tirePressureGrip:Object.freeze(this.tirePressure.map((pressure,index)=>tirePressureGripFactor(tirePressureAtTemperature(pressure,this.tireTemperature[index])))),brakeTemperature:this.brakeTemperature.reduce((sum,value)=>sum+value,0)/4,brakeBias:clamp(Number.isFinite(this.config.brakeBias)?this.config.brakeBias:.62,.4,.8),brakeEffectiveBias:this.brakeEffectiveBias??clamp(Number.isFinite(this.config.brakeBias)?this.config.brakeBias:.62,.4,.8),brakeThermalBiasAdjustment:this.brakeThermalBiasAdjustment??0,brakeWheelForce:this.brakeWheelForce.reduce((sum,value)=>sum+value,0),brakeWheelForces:Object.freeze([...this.brakeWheelForce]),brakeWheelCapacities:Object.freeze([...this.brakeWheelCapacity]),brakeWheelLateralDemand:Object.freeze([...this.brakeWheelLateralDemand]),brakeWheelUtilization:Object.freeze(this.brakeWheelCapacity.map((capacity,index)=>capacity>1e-9?clamp(this.brakeWheelForce[index]/capacity,0,1):0)),absPressureScale:Object.freeze([...this.absPressureScale]),brakeCoolingFactors:Object.freeze([...(this.brakeCoolingFactors||[1,1,1,1])]),brakeFrontForce:this.brakeWheelForce[1]+this.brakeWheelForce[3],brakeRearForce:this.brakeWheelForce[0]+this.brakeWheelForce[2],brakeEffectiveFrontBias:(this.brakeWheelForce.reduce((sum,value)=>sum+value,0)>1e-9?(this.brakeWheelForce[1]+this.brakeWheelForce[3])/this.brakeWheelForce.reduce((sum,value)=>sum+value,0):clamp(Number.isFinite(this.config.brakeBias)?this.config.brakeBias:.62,.4,.8)),brakeFade:this.brakeTemperature.reduce((sum,temp)=>sum+brakeFadeFactor(temp),0)/4,tireTemperatureGrip:this.tireTemperature.reduce((sum,value,index)=>sum+tireTemperatureGripFactor(value,this.config.tireCompound),0)/4,
      surface:this.surface,surfaceGrip:this.surfaceGripAverage,tireGripCoefficient:this.tireGripCoefficient,tireGrip:this.surfaceGripAverage*(this.drifting?this.config.driftGrip:this.config.maxLateralGrip),effectiveTireGrip:this.tireGripCoefficient*(this.drifting?this.config.driftGrip:this.config.maxLateralGrip),
      suspension:this.suspension.map(w=>Object.freeze({travel:w.travel,velocity:w.velocity,rideHeightOffset:this.suspensionGeometryResponses[this.suspension.indexOf(w)]?.rideHeightOffset??0,terrainClearanceFactor:this.suspensionGeometryResponses[this.suspension.indexOf(w)]?.terrainClearanceFactor??1,antiRollAcceleration:w.antiRollAcceleration??0,upperStopEngagement:w.upperStopEngagement??0,lowerStopEngagement:w.lowerStopEngagement??0,load:w.load,dynamicLoad:w.dynamicLoad??.25,front:w.front,right:w.right,contactHeight:w.contactHeight||0,contactNormal:w.contactNormal||1,surface:w.surface||this.surface,surfaceGrip:this.config.surfaces[w.surface||this.surface]??this.config.surfaces.rubber,tireCondition:this.tireCondition[this.suspension.indexOf(w)],tireWear:(1-this.tireCondition[this.suspension.indexOf(w)])*100,tireTemperature:this.tireTemperature[this.suspension.indexOf(w)],brakeTemperature:this.brakeTemperature[this.suspension.indexOf(w)],brakeFade:brakeFadeFactor(this.brakeTemperature[this.suspension.indexOf(w)]),brakeForce:this.brakeWheelForce[this.suspension.indexOf(w)],brakeCapacity:this.brakeWheelCapacity[this.suspension.indexOf(w)],brakeLateralDemand:this.brakeWheelLateralDemand[this.suspension.indexOf(w)],tireTemperatureGrip:this.tireThermalGrip[this.suspension.indexOf(w)],tireThermalGrip:this.tireThermalGrip[this.suspension.indexOf(w)],tirePressureCold:this.tirePressure[this.suspension.indexOf(w)],tirePressure:tirePressureAtTemperature(this.tirePressure[this.suspension.indexOf(w)],this.tireTemperature[this.suspension.indexOf(w)]),tirePressureGrip:tirePressureGripFactor(tirePressureAtTemperature(this.tirePressure[this.suspension.indexOf(w)],this.tireTemperature[this.suspension.indexOf(w)])),alignmentGrip:this.suspensionAlignmentResponses[this.suspension.indexOf(w)]?.gripFactor??1,camber:this.suspensionAlignmentResponses[this.suspension.indexOf(w)]?.effectiveCamber??0,toe:this.suspensionAlignmentResponses[this.suspension.indexOf(w)]?.effectiveToe??0}))
    };
    for(const [key,value] of Object.entries(values))
      if(typeof value==="number"&&!Number.isFinite(value))throw new Error("Engine produced non-finite "+key);
    return Object.freeze(values);
  }
}
