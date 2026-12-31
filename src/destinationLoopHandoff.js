/** Repositions a live vehicle at the next inbound gate without resetting its powertrain or condition. */
export function applyDestinationLoopHandoff({engine,car,state,inboundGate,terrainHeightAt=()=>0,inwardOffset=36}={}) {
 if(!engine||!car?.position||!car?.rotation||!state||!inboundGate||
    ![engine.x,engine.z,engine.yaw,engine.vx,engine.vz,inboundGate.x,inboundGate.z,inboundGate.entryYaw,inwardOffset].every(Number.isFinite)||inwardOffset<0||typeof terrainHeightAt!=='function')
  throw new TypeError('Destination handoff requires a live engine, vehicle, state and valid inbound gate');
 const radial=Math.hypot(inboundGate.x,inboundGate.z);
 if(radial<1)throw new RangeError('Destination inbound gate must be outside the map centre');
 const inwardX=-inboundGate.x/radial,inwardZ=-inboundGate.z/radial;
 const x=inboundGate.x+inwardX*inwardOffset,z=inboundGate.z+inwardZ*inwardOffset;
 const yawDelta=Math.atan2(Math.sin(inboundGate.entryYaw-engine.yaw),Math.cos(inboundGate.entryYaw-engine.yaw));
 const c=Math.cos(yawDelta),s=Math.sin(yawDelta),vx=engine.vx*c-engine.vz*s,vz=engine.vx*s+engine.vz*c;
 const ground=terrainHeightAt(x,z);
 if(!Number.isFinite(ground))throw new RangeError('Destination terrain sampler returned an invalid elevation');
 // Validate everything before committing any mutation.
 engine.x=x;engine.z=z;engine.yaw=inboundGate.entryYaw;engine.vx=vx;engine.vz=vz;
 engine.height=0;engine.verticalVelocity=0;engine.grounded=true;engine.airborne=false;
 car.position.set(x,.08+ground,z);car.rotation.set(0,inboundGate.entryYaw,0);
 state.speed=engine.speed;state.yaw=engine.yaw;state.rpm=engine.rpm;state.gear=engine.gear;
 return Object.freeze({x,z,yaw:engine.yaw,vx,vz,speed:engine.speed,groundHeight:ground,yawDelta});
}