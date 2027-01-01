import {calculateTireLoadSensitivity} from './tireLoadSensitivity.js?v=build-321-load-sensitivity-1';
import { adaptiveDifferentialLockTarget } from './differentialLockMap.js?v=adaptive-differential-lock-map-1';
// Rear-axle limited-slip differential torque allocation.
// Wheel order: rear-left, front-left, rear-right, front-right.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const safe=(v,fallback)=>Number.isFinite(v)?v:fallback;

export function distributeDriveTorque({
 requestedForce=0,loads=[.25,.25,.25,.25],surfaceMu=[1,1,1,1],
 tireCondition=[1,1,1,1],tireGrip=[1,1,1,1],mass=1.15,
 throttle=0,slipAngle=0,drifting=false,airborne=false,differentialStrength=.72,
 previousLock=0,dt=1/60,lockResponseRate=18,speed=0,steer=0,differentialMap={},torqueVectoringStrength=.22,loadSensitivityExponent=1
}={}){
 const request=safe(requestedForce,0);
 const cleanLoads=Array.from({length:4},(_,i)=>Math.max(.001,safe(loads?.[i],.25)));
 const loadTotal=cleanLoads.reduce((a,b)=>a+b,0);
 const load=cleanLoads.map(v=>v/loadTotal);
 const vehicleMass=Math.max(.1,safe(mass,1.15)),nominalWheelLoad=vehicleMass*9.81/4;
 const wheelLoadSensitivityFactors=load.map(share=>calculateTireLoadSensitivity(share*vehicleMass*9.81,nominalWheelLoad,loadSensitivityExponent).factor);
 const capacities=[0,2].map(i=>airborne?0:Math.max(0,safe(surfaceMu?.[i],1))*wheelLoadSensitivityFactors[i]*load[i]*vehicleMass*9.81*2.7
  *(.72+.28*clamp(safe(tireCondition?.[i],1),0,1))*clamp(safe(tireGrip?.[i],1),.2,1.2));
 const totalCapacity=capacities[0]+capacities[1];
 const delivered=Math.min(Math.abs(request),totalCapacity);
 const lockMap=adaptiveDifferentialLockTarget({throttle,slipAngle,drifting,differentialStrength,speed,steer},differentialMap);
 const lockTarget=lockMap.target;
 // The LSD clutch pack cannot change lock instantly. A bounded first-order
 // actuator response avoids abrupt axle-balance changes during throttle lifts.
 const step=clamp(safe(dt,0),0,.1);
 const response=clamp(safe(lockResponseRate,18),1,60);
 const blend=1-Math.exp(-response*step);
 const lock=clamp(safe(previousLock,0)+(lockTarget-safe(previousLock,0))*blend,0,.9);
 const base=totalCapacity>1e-9?capacities.map(v=>v/totalCapacity):[.5,.5];
 const shares=base.map(v=>v*(1-lock)+.5*lock);
 // Steering-linked rear torque vectoring biases the outside tyre to help the
 // chassis rotate into a corner, while preserving a bounded total axle request.
 const vectoringBias=clamp(safe(steer,0)*clamp(safe(throttle,0),0,1)*clamp(safe(torqueVectoringStrength,.22),0,.5),-.18,.18);
 shares[0]=Math.max(0,shares[0]-vectoringBias);shares[1]=Math.max(0,shares[1]+vectoringBias);
 const shareTotal=shares[0]+shares[1];if(shareTotal>1e-9){shares[0]/=shareTotal;shares[1]/=shareTotal;}
 const forces=shares.map(v=>delivered*v);
 const requestedWheelForces=[Math.sign(request)*Math.abs(request)*shares[0],0,Math.sign(request)*Math.abs(request)*shares[1],0];
 for(let i=0;i<2;i++)if(forces[i]>capacities[i]){
  const excess=forces[i]-capacities[i];forces[i]=capacities[i];
  forces[1-i]=Math.min(capacities[1-i],forces[1-i]+excess);
 }
 const total=forces[0]+forces[1];
 const rearShares=total>1e-9?forces.map(v=>v/total):[.5,.5];
 const wheelForces=[Math.sign(request)*forces[0],0,Math.sign(request)*forces[1],0];
 // The differential can transfer torque to the opposite rear tyre after a
 // corner reaches its limit; report the resulting axle-side demand, not a
 // stale pre-transfer share that would falsely brake the receiving wheel.
 const wheelForceDemand=requestedWheelForces.map((demand,index)=>Math.sign(request)*Math.max(Math.abs(demand),Math.abs(wheelForces[index])));
 return Object.freeze({wheelForces:Object.freeze(wheelForces),wheelForceDemand:Object.freeze(wheelForceDemand),wheelCapacities:Object.freeze([capacities[0],0,capacities[1],0]),
  rearShares:Object.freeze(rearShares),totalForce:total,differentialLock:lock,differentialLockTarget:lockTarget,differentialLockSpeedFactor:lockMap.speedFactor,torqueVectoringBias:vectoringBias,wheelLoadSensitivityFactors:Object.freeze(wheelLoadSensitivityFactors)});
}
