// Independent opponent pilot. It only receives its own engine; the player's
// engine and input state are never referenced here.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function createRivalPilot(waypoints,{arrivalRadius=1.55,cruiseThrottle=.68}={}){
  if(!Array.isArray(waypoints)||waypoints.length<2)throw new TypeError('Rival needs at least two waypoints');
  const route=waypoints.map(p=>({x:Number(p.x),z:Number(p.z)}));
  if(route.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.z)))throw new TypeError('Rival waypoints must be finite');
  let waypointIndex=0;
  return {
    get waypointIndex(){return waypointIndex;},
    waypoints:route,
    step(engine,dt){
      const s=engine.snapshot();
      let target=route[waypointIndex];
      if(Math.hypot(target.x-s.x,target.z-s.z)<arrivalRadius){
        waypointIndex=(waypointIndex+1)%route.length;
        target=route[waypointIndex];
      }
      const targetYaw=Math.atan2(target.x-s.x,target.z-s.z);
      const error=wrapAngle(targetYaw-s.yaw);
      // Engine yaw is negative for positive steering, so invert heading error.
      const steer=clamp(-error*1.55,-1,1);
      const brake=Math.abs(error)>1.05?.22:0;
      const throttle=Math.abs(error)>1.35?.42:cruiseThrottle;
      return engine.step(dt,{throttle,brake,steer,surface:'asphalt'});
    }
  };
}
