// Renderer-independent full-scale powertrain primitives.
// Units: Nm, rad/s, RPM, seconds. Wheel order is front-left, front-right,
// rear-left, rear-right. No Three.js or browser dependencies.
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const positive=(value,fallback)=>Number.isFinite(value)&&value>0?value:fallback;

export const DEFAULT_GEAR_RATIOS=Object.freeze([3.20,2.12,1.52,1.18,.94,.76]);
export const DEFAULT_REVERSE_RATIO=-3.05;

function validSpec(spec){
 if(!spec||!Number.isFinite(spec.torqueNm)||spec.torqueNm<=0||!Number.isFinite(spec.powerKw)||spec.powerKw<=0)throw new TypeError('A full-scale spec with positive torqueNm and powerKw is required.');
}

export function engineTorqueAtRpm(spec,rpm,throttle=1,{idleRpm=850,redlineRpm=7200,peakStart=.28,peakEnd=.68}={}){
 validSpec(spec);
 const idle=positive(idleRpm,850),redline=Math.max(idle+500,positive(redlineRpm,7200));
 const speed=clamp(finite(rpm,idle),idle,redline);
 const pedal=clamp(finite(throttle,0),0,1);
 const t=(speed-idle)/(redline-idle);
 // Broad naturally aspirated-style torque envelope; spec values remain the peak.
 const rise=clamp(t/.24,0,1);
 const fall=clamp((1-t)/.32,0,1);
 const shape=.58+.42*Math.min(rise,fall);
 const curveTorque=spec.torqueNm*shape*pedal;
 const omega=speed*Math.PI/30;
 const powerLimit=(spec.powerKw*1000)/Math.max(omega,1);
 return Math.max(0,Math.min(curveTorque,powerLimit));
}

export function calculateClutchTransfer({engineTorqueNm=0,engineOmegaRadS=0,inputOmegaRadS=0,engagement=1,capacityNm=500}={}){
 const engage=clamp(finite(engagement,0),0,1);
 const capacity=positive(capacityNm,500)*engage;
 const requested=Math.max(0,finite(engineTorqueNm,0))*engage;
 const transmittedTorqueNm=Math.min(requested,capacity);
 const slipRadS=finite(engineOmegaRadS,0)-finite(inputOmegaRadS,0);
 const slipRatio=Math.abs(slipRadS)/Math.max(10,Math.abs(finite(engineOmegaRadS,0)));
 return Object.freeze({transmittedTorqueNm,slipRadS,slipRatio,engagement:engage,slipping:engage>0&&slipRatio>.04});
}

export function calculateGearboxOutput({engineTorqueNm=0,gear=1,gearRatios=DEFAULT_GEAR_RATIOS,finalDrive=3.9,efficiency=.9}={}){
 if(!Array.isArray(gearRatios)||gearRatios.length===0||gearRatios.some(r=>!Number.isFinite(r)||r<=0))throw new TypeError('gearRatios must be a non-empty array of positive finite ratios.');
 const selected=Math.trunc(finite(gear,0));
 const ratio=selected===0?0:selected===-1?DEFAULT_REVERSE_RATIO:gearRatios[selected-1];
 if(ratio===undefined)throw new RangeError('Selected gear is outside the supplied gear ratios.');
 const drive=positive(finalDrive,3.9),loss=clamp(finite(efficiency,.9),0,1);
 return Object.freeze({gear:selected,gearRatio:ratio,overallRatio:ratio*drive,wheelTorqueNm:finite(engineTorqueNm,0)*ratio*drive*loss});
}

function splitAxleTorque(total,slipLeft,slipRight,biasRatio){
 const leftSlip=Math.max(0,finite(slipLeft,0)),rightSlip=Math.max(0,finite(slipRight,0));
 const leftTraction=1/(1+leftSlip),rightTraction=1/(1+rightSlip);
 const bias=clamp(positive(biasRatio,1),1,5);
 let leftShare=leftTraction/(leftTraction+rightTraction);
 const minShare=1/(1+bias),maxShare=bias/(1+bias);
 leftShare=clamp(leftShare,minShare,maxShare);
 return [total*leftShare,total*(1-leftShare)];
}

/** Returns [front-left, front-right, rear-left, rear-right] wheel torque in Nm. */
export function distributeDifferentialTorque(totalWheelTorqueNm,drivetrain='RWD',wheelSlipRatios=[0,0,0,0],{
 frontRearBias=.5,limitedSlipBias=1
}={}){
 const torque=finite(totalWheelTorqueNm,0);
 if(!Array.isArray(wheelSlipRatios)||wheelSlipRatios.length!==4)throw new TypeError('wheelSlipRatios must contain four values in FL, FR, RL, RR order.');
 const slip=wheelSlipRatios.map(v=>Math.max(0,finite(v,0)));
 const wheels=[0,0,0,0];
 const axle=(indices,value)=>{
  const pair=splitAxleTorque(value,slip[indices[0]],slip[indices[1]],limitedSlipBias);
  wheels[indices[0]]=pair[0];wheels[indices[1]]=pair[1];
 };
 if(drivetrain==='FWD')axle([0,1],torque);
 else if(drivetrain==='RWD')axle([2,3],torque);
 else if(drivetrain==='AWD'){
  const front=clamp(finite(frontRearBias,.5),0,1);
  axle([0,1],torque*front);axle([2,3],torque*(1-front));
 }else throw new RangeError('drivetrain must be FWD, RWD or AWD.');
 return Object.freeze(wheels);
}

export function chooseAutomaticGear({speedMps=0,rpm=850,currentGear=1,gearCount=DEFAULT_GEAR_RATIOS.length,upshiftRpm=6500,downshiftRpm=2100,throttle=0}={}){
 const count=Math.max(1,Math.trunc(positive(gearCount,DEFAULT_GEAR_RATIOS.length)));
 const gear=Math.trunc(clamp(finite(currentGear,1),1,count));
 const engineSpeed=finite(rpm,850);
 if(engineSpeed>upshiftRpm&&gear<count)return gear+1;
 if(engineSpeed<downshiftRpm&&gear>1&&Math.abs(finite(speedMps,0))>3&&throttle>.12)return gear-1;
 return gear;
}
