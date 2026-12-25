// Independent rival pilot with traffic awareness and racing-line recovery.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function nearestRoutePoint(route,p){
  let best={distance:Infinity,x:route[0].x,z:route[0].z,index:0,tangent:{x:0,z:1}};
  for(let i=0;i<route.length;i++){
    const a=route[i],b=route[(i+1)%route.length],dx=b.x-a.x,dz=b.z-a.z;
    const len2=dx*dx+dz*dz||1,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/len2,0,1);
    const x=a.x+t*dx,z=a.z+t*dz,d= Math.hypot(p.x-x,p.z-z);
    if(d<best.distance){const len=Math.sqrt(len2);best={distance:d,x,z,index:i,tangent:{x:dx/len,z:dz/len}};}
  }
  return best;
}
export function createRivalPilot(waypoints,{arrivalRadius=1.55,cruiseThrottle=.72,passOffset=1.25}={}){
  if(!Array.isArray(waypoints)||waypoints.length<2)throw new TypeError('Rival needs at least two waypoints');
  const route=waypoints.map(p=>({x:Number(p.x),z:Number(p.z)}));
  if(route.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.z)))throw new TypeError('Rival waypoints must be finite');
  let waypointIndex=0,mode='racing';
  return {
    get waypointIndex(){return waypointIndex;},
    get mode(){return mode;},
    waypoints:route,
    step(engine,dt,{traffic=[]}={}){
      const s=engine.snapshot(),line=nearestRoutePoint(route,s);
      let target=route[waypointIndex];
      if(distance(target,s)<arrivalRadius){waypointIndex=(waypointIndex+1)%route.length;target=route[waypointIndex];}
      const tx=target.x, tz=target.z;
      const tangent=line.tangent,normal={x:tangent.z,z:-tangent.x};
      const nearestTraffic=traffic.filter(v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.z))
        .map(v=>({v,dx:v.x-s.x,dz:v.z-s.z}))
        .map(o=>({...o,along:o.dx*tangent.x+o.dz*tangent.z,side:o.dx*normal.x+o.dz*normal.z,range:Math.hypot(o.dx,o.dz)}))
        .filter(o=>o.range<5.5&&o.along>-.8)
        .sort((a,b)=>a.range-b.range)[0];
      let targetX=tx,targetZ=tz,throttle=cruiseThrottle,brake=0;
      if(line.distance>2.0){
        // Rejoin the centreline before resuming the normal waypoint sequence.
        targetX=line.x+tangent.x*1.8;targetZ=line.z+tangent.z*1.8;
        throttle=.48;mode='recovering';
      }else if(nearestTraffic&&Math.abs(nearestTraffic.side)<2.05&&nearestTraffic.along>-.8){
        // Move to the clearer side of the lane while keeping the player in view.
        const side=nearestTraffic.side>=0?-1:1;
        targetX+=normal.x*passOffset*side;targetZ+=normal.z*passOffset*side;
        throttle=nearestTraffic.along<2.1?.46:.82;
        brake=nearestTraffic.along<1.15?.18:0;
        mode=nearestTraffic.along>1.2?'overtaking':'avoiding';
      }else mode='racing';
      const targetYaw=Math.atan2(targetX-s.x,targetZ-s.z);
      const error=wrapAngle(targetYaw-s.yaw);
      const steer=clamp(-error*1.65,-1,1);
      if(Math.abs(error)>1.05)brake=Math.max(brake,.18);
      if(Math.abs(error)>1.35)throttle=Math.min(throttle,.42);
      return engine.step(dt,{throttle,brake,steer,surface:'asphalt'});
    }
  };
}
