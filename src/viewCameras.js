// Four independent race-camera controllers. Each owns its own tracking state,
// orientation, framing and response; changing views never changes vehicle input/state.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
const basis=yaw=>({fx:Math.sin(yaw),fz:Math.cos(yaw),rx:-Math.cos(yaw),rz:Math.sin(yaw)});
const pose=(x,y,z,tx,ty,tz,roll,fov)=>({
 position:{x,y,z},target:{x:tx,y:ty,z:tz},
 up:{x:Math.sin(roll),y:Math.cos(roll),z:0},roll,fov
});
function shake(controller,dt,amount){
 controller.time+=dt;controller.trauma=Math.max(0,controller.trauma-dt*2.2);
 const amp=controller.trauma*controller.trauma*amount;
 return {x:Math.sin(controller.time*41)*amp,y:Math.sin(controller.time*33+1.7)*amp};
}
function impact(controller,amount=.4){controller.trauma=Math.min(1,controller.trauma+Math.max(0,finite(amount)));}

// ACTION: low aggressive rear three-quarter camera with corner bank and impact response.
export class ActionCameraController{
 constructor(){this.reset()}
 reset(){this.ready=false;this.heading=0;this.lastYaw=0;this.yawRate=0;this.position=null;this.target=null;this.roll=0;this.fov=66;this.time=0;this.trauma=0}
 triggerImpact(amount=.45){impact(this,amount)}
 update(rawDt,car={}){
  const dt=clamp(finite(rawDt),0,.05),yaw=finite(car.yaw),x=finite(car.x),y=finite(car.y),z=finite(car.z);
  if(!this.ready){this.heading=yaw;this.lastYaw=yaw;this.position={x,y:y+1.35,z};this.target={x:x+basis(yaw).fx*10,y:y+1.82,z:z+basis(yaw).fz*10};this.ready=true}
  else if(dt>0){this.yawRate=wrap(yaw-this.lastYaw)/dt;this.lastYaw=yaw;this.heading=wrap(this.heading+wrap(yaw-this.heading)*(1-Math.exp(-9*dt)));this.position.x=damp(this.position.x,x,5.5,dt);this.position.y=damp(this.position.y,y+1.35,7,dt);this.position.z=damp(this.position.z,z,5.5,dt);const tb=basis(this.heading);this.target.x=damp(this.target.x,x+tb.fx*10,4.1,dt);this.target.y=damp(this.target.y,y+1.82,5.2,dt);this.target.z=damp(this.target.z,z+tb.fz*10,4.1,dt)}
  const b=basis(this.heading),shakeOffset=shake(this,dt,.10);
  this.roll=damp(this.roll,clamp(-this.yawRate*.035,-.07,.07),7,dt);
  const speed=clamp(Math.abs(finite(car.speed))/25.5,0,1);
  this.fov=damp(this.fov,66+speed*12+(car.boost?7:0),2,dt);
  return pose(this.position.x-b.fx*3+shakeOffset.x,this.position.y+shakeOffset.y,this.position.z-b.fz*3,
    this.target.x,this.target.y,this.target.z,this.roll,this.fov);
 }
}

// CLOSE: dedicated short-arm camera; its own tight tracking and larger vehicle framing.
export class CloseCameraController{
 constructor(){this.reset()}
 reset(){this.ready=false;this.heading=0;this.lastYaw=0;this.position=null;this.target=null;this.roll=0;this.fov=64;this.time=0;this.trauma=0}
 triggerImpact(amount=.35){impact(this,amount)}
 update(rawDt,car={}){
  const dt=clamp(finite(rawDt),0,.05),yaw=finite(car.yaw),x=finite(car.x),y=finite(car.y),z=finite(car.z);
  if(!this.ready){this.heading=yaw;this.lastYaw=yaw;this.position={x,y:y+.88,z};this.target={x:x+basis(yaw).fx*12,y:y+1.42,z:z+basis(yaw).fz*12};this.ready=true}
  else if(dt>0){this.lastYaw=yaw;this.heading=wrap(this.heading+wrap(yaw-this.heading)*(1-Math.exp(-11*dt)));this.position.x=damp(this.position.x,x,6.5,dt);this.position.y=damp(this.position.y,y+.88,8,dt);this.position.z=damp(this.position.z,z,6.5,dt);const tb=basis(this.heading);this.target.x=damp(this.target.x,x+tb.fx*12,4.8,dt);this.target.y=damp(this.target.y,y+1.42,5.8,dt);this.target.z=damp(this.target.z,z+tb.fz*12,4.8,dt)}
  const b=basis(this.heading),s=shake(this,dt,.055),speed=clamp(Math.abs(finite(car.speed))/25.5,0,1);
  this.fov=damp(this.fov,64+speed*9+(car.boost?5:0),2.4,dt);
  return pose(this.position.x-b.fx*2.35+s.x,this.position.y+s.y,this.position.z-b.fz*2.35,
    this.target.x,this.target.y,this.target.z,0,this.fov);
 }
}

// STEADY: independently damped higher follow camera, fixed horizon and almost no shake.
export class SteadyCameraController{
 constructor(){this.reset()}
 reset(){this.ready=false;this.heading=0;this.lastYaw=0;this.position=null;this.target=null;this.fov=58;this.time=0;this.trauma=0}
 triggerImpact(amount=.12){impact(this,amount)}
 update(rawDt,car={}){
  const dt=clamp(finite(rawDt),0,.05),yaw=finite(car.yaw),x=finite(car.x),y=finite(car.y),z=finite(car.z);
  if(!this.ready){this.heading=yaw;this.lastYaw=yaw;this.ready=true;this.position={x,y:y+1.1,z};this.target={x:x+basis(yaw).fx*12,y:y+1.7,z:z+basis(yaw).fz*12}}
  else {this.heading=wrap(this.heading+wrap(yaw-this.heading)*(1-Math.exp(-2.2*dt)));this.position.x=damp(this.position.x,x,18,dt);this.position.y=damp(this.position.y,y+1.1,18,dt);this.position.z=damp(this.position.z,z,18,dt);const tb=basis(this.heading);this.target.x=damp(this.target.x,x+tb.fx*12,12,dt);this.target.y=damp(this.target.y,y+1.7,12,dt);this.target.z=damp(this.target.z,z+tb.fz*12,12,dt)}
  const b=basis(this.heading),s=shake(this,dt,.012),speed=clamp(Math.abs(finite(car.speed))/25.5,0,1);
  this.fov=damp(this.fov,58+speed*6+(car.boost?3:0),1.8,dt);
  return pose(this.position.x-b.fx*3+s.x,this.position.y+s.y,this.position.z-b.fz*3,
    this.target.x,this.target.y,this.target.z,0,this.fov);
 }
}

// FIXED: follows car translation but keeps its own world-locked heading/orientation.
// The vehicle therefore turns and drifts across the frame instead of the camera
// rotating to keep its rear permanently centred.
export class FixedCameraController{
 constructor(){this.reset()}
 reset(){this.ready=false;this.anchorYaw=0;this.position=null;this.target=null;this.fov=62;this.time=0;this.trauma=0}
 triggerImpact(amount=.18){impact(this,amount)}
 update(rawDt,car={}){
  const dt=clamp(finite(rawDt),0,.05),yaw=finite(car.yaw),x=finite(car.x),y=finite(car.y),z=finite(car.z);
  if(!this.ready){this.anchorYaw=yaw;this.ready=true}
  // FIXED is a fixed viewing direction, not a tripod: follow the car's world position
  // while keeping the camera's original heading so the vehicle moves across frame on turns.
  const b=basis(this.anchorYaw),desiredPosition={x:x-b.fx*3.35,y:y+1.2,z:z-b.fz*3.35};
  const desiredTarget={x:x+b.fx*12,y:y+1.5,z:z+b.fz*12};
  if(!this.position){this.position=desiredPosition;this.target=desiredTarget}
  else if(dt>0){this.position.x=damp(this.position.x,desiredPosition.x,16,dt);this.position.y=damp(this.position.y,desiredPosition.y,16,dt);this.position.z=damp(this.position.z,desiredPosition.z,16,dt);this.target.x=damp(this.target.x,desiredTarget.x,16,dt);this.target.y=damp(this.target.y,desiredTarget.y,16,dt);this.target.z=damp(this.target.z,desiredTarget.z,16,dt)}
  const s=shake(this,dt,.018),speed=clamp(Math.abs(finite(car.speed))/25.5,0,1);
  this.fov=damp(this.fov,62+speed*7+(car.boost?4:0),1.8,dt);
  return pose(this.position.x+s.x,this.position.y+s.y,this.position.z,
    this.target.x,this.target.y,this.target.z,0,this.fov);
 }
}
export const CAMERA_IDS=Object.freeze(['action','close','steady','fixed']);
export const CAMERA_LABELS=Object.freeze({action:'ACTION',close:'CLOSE',steady:'STEADY',fixed:'FIXED'});
export const CAMERA_DESCRIPTIONS=Object.freeze({
 action:'Low aggressive rear three-quarter angle with corner bank.',
 close:'Very close low rear angle; the car fills more of the frame.',
 steady:'Higher stable rear-follow angle with a level horizon.',
 fixed:'Fixed viewing direction that follows the car; turns move the car across frame.'
});

/** Smoothly blends between camera poses without sharing controller tracking state. */
export function blendCameraPoses(from,to,alpha){
 const t=clamp(finite(alpha),0,1);if(t===0)return from;if(t===1)return to;const mix=(a,b)=>finite(a)+(finite(b)-finite(a))*t;
 const point=(a,b)=>({x:mix(a?.x,b?.x),y:mix(a?.y,b?.y),z:mix(a?.z,b?.z)});
 return {position:point(from?.position,to?.position),target:point(from?.target,to?.target),up:point(from?.up,to?.up),roll:mix(from?.roll,to?.roll),fov:mix(from?.fov,to?.fov)};
}
