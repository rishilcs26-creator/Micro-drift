// Three-dimensional ground/ramp contact and ballistic vehicle motion.
export function stepVehicleVerticalPhysics(state,dt,{ramps=[],speed=0,yaw=0,gravity=9.81}={}){
 const step=Math.max(0,Math.min(.05,Number.isFinite(dt)?dt:0));
 state.height=Number.isFinite(state.height)?Math.max(0,state.height):0;
 state.verticalVelocity=Number.isFinite(state.verticalVelocity)?state.verticalVelocity:0;
 state.rampCooldown=Number.isFinite(state.rampCooldown)?Math.max(0,state.rampCooldown):0;
 const wasGrounded=state.grounded!==false;
 let rampContact=null;
 if(Number.isFinite(state.x)&&Number.isFinite(state.z)&&Number.isFinite(yaw))for(const ramp of (Array.isArray(ramps)?ramps:[])){
  if(!ramp||![ramp.x,ramp.z,ramp.yaw,ramp.width,ramp.length,ramp.height].every(Number.isFinite))continue;
  const minSpeed=ramp.minSpeed===undefined?3:ramp.minSpeed;
  if(!Number.isFinite(minSpeed)||ramp.width<=0||ramp.length<=0||ramp.height<=0||minSpeed<=0)continue;
  const dx=state.x-ramp.x,dz=state.z-ramp.z;
  const forward=dx*Math.sin(ramp.yaw)+dz*Math.cos(ramp.yaw);
  const lateral=dx*Math.cos(ramp.yaw)-dz*Math.sin(ramp.yaw);
  const heading=Math.abs(Math.atan2(Math.sin(yaw-ramp.yaw),Math.cos(yaw-ramp.yaw)));
  // `speed` is often an unsigned chassis-speed magnitude. Use velocity projected
  // onto the ramp's forward axis whenever the engine exposes world velocity.
  const approachSpeed=Number.isFinite(state.vx)&&Number.isFinite(state.vz)
   ?state.vx*Math.sin(ramp.yaw)+state.vz*Math.cos(ramp.yaw)
   :speed;
  const along=forward+ramp.length*.5;
  const progress=along/ramp.length;
  if(Math.abs(lateral)>ramp.width*.5-.35||progress<0||progress>1)continue;
  const surface=ramp.height*Math.max(0,Math.min(1,progress));
  // Airborne landing is geometric contact; it must not require launch speed or heading.
  if(state.grounded===false&&state.verticalVelocity<0&&state.height>=surface-.06){
   rampContact={ramp,progress,surface,approachSpeed,minSpeed,landing:true};break;
  }
  if(state.grounded!==false&&heading<=.68&&state.height<=surface+.16&&state.verticalVelocity<=.5&&approachSpeed>=minSpeed){
   rampContact={ramp,progress,surface,approachSpeed,minSpeed};break;
  }
 }
 let launched=false,landed=false,landingImpact=0;
 if(state.grounded!==false&&rampContact&&rampContact.progress>=.76&&rampContact.approachSpeed>=rampContact.minSpeed&&!state.rampCooldown){
  const slope=Math.atan2(rampContact.ramp.height,rampContact.ramp.length);
  state.verticalVelocity=Math.max(3.1,rampContact.approachSpeed*Math.sin(slope)+2.25);
  state.height=Math.max(state.height||0,rampContact.surface);
  state.grounded=false;state.rampCooldown=.8;launched=true;
 }else{
  state.rampCooldown=Math.max(0,(state.rampCooldown||0)-step);
  if(state.grounded!==false&&rampContact){state.height=rampContact.surface;state.verticalVelocity=0;}
  else if(state.grounded===false){
   const safeGravity=Number.isFinite(gravity)&&gravity>0?gravity:9.81;
   state.verticalVelocity=Math.max(-28,(Number.isFinite(state.verticalVelocity)?state.verticalVelocity:0)-safeGravity*step);
   state.height=Math.max(0,(state.height||0)+state.verticalVelocity*step);
   if(rampContact&&state.verticalVelocity<0&&state.height<=rampContact.surface+.06){
    landingImpact=Math.abs(state.verticalVelocity);state.height=rampContact.surface;state.verticalVelocity=0;state.grounded=true;landed=true;
   }else if(state.height===0&&state.verticalVelocity<=0){landingImpact=Math.abs(state.verticalVelocity);state.verticalVelocity=0;state.grounded=true;landed=true;}
  }
 }
 if(state.grounded!==false&&!rampContact)state.height=0;
 state.airborne=state.grounded===false;
 return {height:state.height,verticalVelocity:state.verticalVelocity,grounded:state.grounded,airborne:state.airborne,launched,landed,landingImpact,rampContact:!!rampContact,wasGrounded};
}
