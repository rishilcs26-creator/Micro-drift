// Four purpose-built driving camera controllers. Each owns its own spring state.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
const forward=yaw=>({x:Math.sin(yaw),z:Math.cos(yaw)});
const right=yaw=>({x:Math.cos(yaw),z:-Math.sin(yaw)});
const mix=(a,b,t)=>a+(b-a)*t;
const makePose=(x,y,z,tx,ty,tz,roll,fov)=>({position:{x,y,z},target:{x:tx,y:ty,z:tz},up:{x:Math.sin(roll),y:Math.cos(roll),z:0},roll,fov});
const smoothPoint=(point,x,y,z,k,dt,initialize=false)=>{if(initialize){point.x=x;point.y=y;point.z=z;return}point.x=damp(point.x,x,k,dt);point.y=damp(point.y,y,k,dt);point.z=damp(point.z,z,k,dt)};
class CameraBase{
 constructor(){this.reset()}
 reset(){this.ready=false;this.position={x:0,y:1,z:0};this.target={x:0,y:1,z:8};this.heading=0;this.lastYaw=0;this.yawRate=0;this.fov=66;this.time=0;this.trauma=0;this.roll=0;this.followOffset={x:0,y:0,z:0}}
 follow(s,offset,stiffness){
  smoothPoint(this.followOffset,offset.x,offset.y,offset.z,stiffness,s.dt,s.initializing);
  this.position.x=s.x+this.followOffset.x;this.position.y=s.y+this.followOffset.y;this.position.z=s.z+this.followOffset.z;
 }
 triggerImpact(amount=.35){this.trauma=clamp(this.trauma+Math.max(0,finite(amount)),0,1)}
 step(rawDt,car){
  const dt=clamp(finite(rawDt),0,.05),yaw=finite(car.yaw),x=finite(car.x),y=finite(car.y),z=finite(car.z),initializing=!this.ready;this.time+=dt;
  if(initializing){this.heading=yaw;this.lastYaw=yaw;this.ready=true}else if(dt>0){this.yawRate=wrap(yaw-this.lastYaw)/dt;this.lastYaw=yaw}
  this.trauma=Math.max(0,this.trauma-dt*2.4);const amp=this.trauma*this.trauma;
  return {dt,yaw,x,y,z,initializing,shakeX:Math.sin(this.time*43)*amp*.025,shakeY:Math.sin(this.time*31+1.2)*amp*.018};
 }
 pose(s,roll=this.roll){return makePose(this.position.x+s.shakeX,this.position.y+s.shakeY,this.position.z,this.target.x,this.target.y,this.target.z,roll,this.fov)}
}
export class CockpitPOVCamera extends CameraBase{
 reset(){super.reset();this.seatX=0;this.seatY=0;this.previousVx=0;this.previousVz=0;this.hasVelocity=false;this.lookYaw=0}
 update(rawDt,car={}){
  const s=this.step(rawDt,car),f=forward(s.yaw),r=right(s.yaw),speed=Math.abs(finite(car.speed)),vx=finite(car.vx),vz=finite(car.vz),dt=Math.max(s.dt,.001);
  const ax=this.hasVelocity?(vx-this.previousVx)/dt:0,az=this.hasVelocity?(vz-this.previousVz)/dt:0;
  this.previousVx=vx;this.previousVz=vz;this.hasVelocity=Number.isFinite(car.vx)&&Number.isFinite(car.vz);
  const lateralAccel=ax*r.x+az*r.z,longAccel=ax*f.x+az*f.z;
  this.seatX=damp(this.seatX,clamp(-lateralAccel*.0018,-.065,.065),9,s.dt);
  this.seatY=damp(this.seatY,clamp(longAccel*.0008,-.035,.035),8,s.dt);
  const wantedLook=clamp(-finite(car.slipAngle)*.58-clamp(finite(car.steer),-1,1)*.2,-.61,.61);
  this.lookYaw=damp(this.lookYaw,wantedLook,4.2,s.dt);const look=forward(s.yaw+this.lookYaw);
  smoothPoint(this.position,s.x+f.x*.34+r.x*.2+this.seatX,s.y+.82+this.seatY,s.z+f.z*.34+r.z*.2,22,s.dt,s.initializing);
  smoothPoint(this.target,s.x+look.x*14,s.y+.78+finite(car.bodyPitch)*.18,s.z+look.z*14,14,s.dt,s.initializing);
  this.roll=clamp(finite(car.bodyRoll)*.35,-.065,.065);
  this.fov=damp(this.fov,67+clamp(speed/55,0,1)*3+(car.boost?1.2:0),2.2,s.dt);
  return this.pose(s,this.roll);
 }
}
export class DynamicChaseCamera extends CameraBase{
 reset(){super.reset();this.distance=4.75;this.height=1.28;this.lateral=0}
 update(rawDt,car={}){
  const s=this.step(rawDt,car),speed=Math.abs(finite(car.speed)),yaw=s.yaw,vx=finite(car.vx),vz=finite(car.vz),velocitySpeed=Math.hypot(vx,vz),chassis=forward(yaw);
  const movingForward=vx*chassis.x+vz*chassis.z,reverse=!!car.reverse||movingForward<-.35;
  const velocityYaw=velocitySpeed>2?Math.atan2(vx,vz):yaw;
  const velocityBlend=!reverse&&velocitySpeed>2?clamp((velocitySpeed-2)/12,0,.32):0;
  const desiredHeading=yaw+wrap(velocityYaw-yaw)*velocityBlend;
  this.heading=wrap(this.heading+wrap(desiredHeading-this.heading)*(1-Math.exp(-4.8*s.dt)));
  const f=forward(this.heading),r=right(this.heading),slip=finite(car.slipAngle);
  const distance=4.7+clamp(finite(car.throttle),0,1)*.24-clamp(finite(car.brake),0,1 )*.18+(car.boost?.24:0);
  const height=1.27+(car.airborne?.22:0)+Math.min(.16,Math.abs(finite(car.verticalVelocity))*.012);
  this.distance=damp(this.distance,distance,3.8,s.dt);this.height=damp(this.height,height,4.2,s.dt);
  this.lateral=damp(this.lateral,clamp(-slip*1.05,-1.05,1.05),3.4,s.dt);
  this.follow(s,{x:-f.x*this.distance+r.x*this.lateral,y:this.height,z:-f.z*this.distance+r.z*this.lateral},5.4);
  // Keep the vehicle's visual centre on the optical axis; road anticipation
  // comes from the trailing camera position, not by aiming beyond the car.
  // The target is the live vehicle centre, not a damped look-ahead point.
  // Damping this point introduces visible framing lag while the car changes direction.
  this.target.x=s.x;this.target.y=s.y+.62;this.target.z=s.z;
  this.roll=clamp(-this.yawRate*.006,-.032,.032);
  this.fov=damp(this.fov,64+clamp(speed/52,0,1)*7+(car.boost?2.5:0),1.8,s.dt);
  return this.pose(s,this.roll);
 }
}
export class AdaptiveCinematicDirector extends CameraBase{
 reset(){super.reset();this.shot='chase';this.shotTimer=0;this.distance=5.25;this.height=1.5;this.side=0}
 update(rawDt,car={}){
  const s=this.step(rawDt,car),speed=Math.abs(finite(car.speed)),slip=Math.abs(finite(car.slipAngle));
  const desiredShot=car.airborne?'jump':slip>.34&&speed>4?'side':'chase';
  this.shotTimer+=s.dt;if(desiredShot!==this.shot&&this.shotTimer>.42){this.shot=desiredShot;this.shotTimer=0}
  const f=forward(s.yaw),r=right(s.yaw);let distance=5.2,height=1.48,side=0;
  if(this.shot==='side'){distance=4.55;height=1.42;side=Math.sign(finite(car.slipAngle)||finite(car.steer))*2.25}
  if(this.shot==='jump'){distance=5.65;height=1.88}
  if(car.boost&&!car.airborne)distance+=.35;
  this.distance=damp(this.distance,distance,2.6,s.dt);this.height=damp(this.height,height,2.8,s.dt);this.side=damp(this.side,side,2.5,s.dt);
  this.follow(s,{x:-f.x*this.distance+r.x*this.side,y:this.height,z:-f.z*this.distance+r.z*this.side},3.8);
  // Side/chase shot transitions retain a vehicle-centred composition.
  // The target is the live vehicle centre, not a damped look-ahead point.
  // Damping this point introduces visible framing lag while the car changes direction.
  this.target.x=s.x;this.target.y=s.y+.62;this.target.z=s.z;
  this.roll=0;this.fov=damp(this.fov,66+clamp(speed/60,0,1)*4+(car.boost?1.5:0),1.35,s.dt);
  return this.pose(s,0);
 }
}
export class AdaptiveActionDirector extends CameraBase{
 reset(){super.reset();this.distance=4.8;this.height=1.32;this.orbit=0;this.actionBlend=0}
 update(rawDt,car={}){
  const s=this.step(rawDt,car),speed=Math.abs(finite(car.speed)),slip=finite(car.slipAngle);
  const actionTarget=clamp(Math.abs(slip)*.38+(car.boost?.16:0)+(car.airborne?.2:0),0,.65);
  this.actionBlend=damp(this.actionBlend,actionTarget,2.2,s.dt);
  const distance=4.8+this.actionBlend*.34+(car.boost?.22:0)+(car.airborne?.2:0);
  const height=1.32+this.actionBlend*.14+(car.airborne?.26:0),orbit=clamp(-slip*.2,-.17,.17);
  this.distance=damp(this.distance,distance,3.1,s.dt);this.height=damp(this.height,height,3.4,s.dt);this.orbit=damp(this.orbit,orbit,2.7,s.dt);
  const f=forward(s.yaw+this.orbit),r=right(s.yaw+this.orbit),swing=clamp(-slip*.42,-.52,.52);
  this.follow(s,{x:-f.x*this.distance+r.x*swing,y:this.height,z:-f.z*this.distance+r.z*swing},5.2);
  // Action framing may orbit the car, but never deliberately aims past it.
  // The target is the live vehicle centre, not a damped look-ahead point.
  // Damping this point introduces visible framing lag while the car changes direction.
  this.target.x=s.x;this.target.y=s.y+.62;this.target.z=s.z;
  this.roll=clamp(-this.yawRate*.009+slip*.035,-.075,.075);
  this.fov=damp(this.fov,67+clamp(speed/52,0,1)*8+(car.boost?3.5:0),1.8,s.dt);
  return this.pose(s,this.roll);
 }
}
export const CAMERA_IDS=Object.freeze(['chase','cockpit','cinematic','action']);
export const CAMERA_LABELS=Object.freeze({chase:'DYNAMIC CHASE',cockpit:'COCKPIT POV',cinematic:'ADAPTIVE CINEMATIC DIRECTOR',action:'ADAPTIVE ACTION DIRECTOR'});
export const CAMERA_DESCRIPTIONS=Object.freeze({
 chase:'Low road-level trailing view with velocity-aware drift framing.',
 cockpit:'Driver-seat perspective with apex look, horizon lock and subtle G-force movement.',
 cinematic:'Smooth chase and side compositions with restrained transitions.',
 action:'Low action framing with controlled Dutch roll and impact response.'
});
export function blendCameraPoses(from,to,alpha){
 const t=clamp(finite(alpha),0,1);if(t===0)return from;if(t===1)return to;
 const point=(a,b)=>({x:mix(finite(a?.x),finite(b?.x),t),y:mix(finite(a?.y),finite(b?.y),t),z:mix(finite(a?.z),finite(b?.z),t)});
 return {position:point(from?.position,to?.position),target:point(from?.target,to?.target),up:point(from?.up,to?.up),roll:mix(finite(from?.roll),finite(to?.roll),t),fov:mix(finite(from?.fov),finite(to?.fov),t)};
}


// Re-anchor third-person transitions to the live car position so blending
// old and new camera poses never makes the vehicle drift off screen.
export function anchorThirdPersonCameraPose(pose,vehicle,mode='chase'){
 if(!pose||!vehicle||mode==='cockpit')return pose;
 return {...pose,target:{x:finite(vehicle.x),y:finite(vehicle.y)+.62,z:finite(vehicle.z)}};
}
