// Rear-axle limited-slip differential torque allocation.
// Wheel order: rear-left, front-left, rear-right, front-right.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const safe=(v,fallback)=>Number.isFinite(v)?v:fallback;

export function distributeDriveTorque({
 requestedForce=0,loads=[.25,.25,.25,.25],surfaceMu=[1,1,1,1],
 tireCondition=[1,1,1,1],tireGrip=[1,1,1,1],mass=1.15,
 throttle=0,slipAngle=0,drifting=false,airborne=false,differentialStrength=.72
}={}){
 const request=safe(requestedForce,0);
 const cleanLoads=Array.from({length:4},(_,i)=>Math.max(.001,safe(loads?.[i],.25)));
 const loadTotal=cleanLoads.reduce((a,b)=>a+b,0);
 const load=cleanLoads.map(v=>v/loadTotal);
 const capacities=[0,2].map(i=>airborne?0:Math.max(0,safe(surfaceMu?.[i],1))*load[i]*Math.max(.1,safe(mass,1.15))*9.81*2.5
  *(.72+.28*clamp(safe(tireCondition?.[i],1),0,1))*clamp(safe(tireGrip?.[i],1),.2,1.1));
 const totalCapacity=capacities[0]+capacities[1];
 const delivered=Math.min(Math.abs(request),totalCapacity);
 const lock=clamp(safe(differentialStrength,.72)*(.18+.52*clamp(safe(throttle,0),0,1)+.22*clamp(Math.abs(safe(slipAngle,0)),0,1)+(drifting?.22:0)),0,.9);
 // Open-diff allocation follows each contact's capacity. Increasing lock
 // progressively equalises axle torque while retaining each tyre's grip cap.
 const base=totalCapacity>1e-9?capacities.map(v=>v/totalCapacity):[.5,.5];
 let shares=base.map(v=>v*(1-lock)+.5*lock);
 let forces=shares.map(v=>delivered*v);
 // Redistribute any over-capacity wheel torque to the other rear contact.
 for(let i=0;i<2;i++)if(forces[i]>capacities[i]){const excess=forces[i]-capacities[i];forces[i]=capacities[i];forces[1-i]=Math.min(capacities[1-i],forces[1-i]+excess);}
 const total=forces[0]+forces[1];
 const rearShares=total>1e-9?forces.map(v=>v/total):[.5,.5];
 const wheelForces=[Math.sign(request)*forces[0],0,Math.sign(request)*forces[1],0];
 return Object.freeze({wheelForces:Object.freeze(wheelForces),wheelCapacities:Object.freeze([capacities[0],0,capacities[1],0]),
  rearShares:Object.freeze(rearShares),totalForce:total,differentialLock:lock});
}
