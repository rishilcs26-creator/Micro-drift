// A short, speed-gated arcade jump. It affects only the rendered chassis pose;
// the engine remains the source of truth for ground contact, steering and speed.
export class StuntJumpController {
  constructor({minSpeed=3.5,duration=1.05,clearance=1.55,cooldown=3.2}={}) {
    this.minSpeed=minSpeed;this.duration=duration;this.clearance=clearance;this.cooldownDuration=cooldown;this.reset();
  }
  reset(){this.elapsed=0;this.cooldown=0;this.active=false;this.height=0;this.pitch=0;this.verticalVelocity=0;this.airborne=false;this.launches=0;}
  step(dt,{x,z,speed,yaw,ramp,ramps}={}){
    const delta=Math.max(0,Math.min(.05,Number.isFinite(dt)?dt:0));
    this.cooldown=Math.max(0,this.cooldown-delta);
    if(!this.active&&this.cooldown===0&&(ramp||ramps?.length)&&Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(speed)>=this.minSpeed){
      const candidates=ramps?.length?ramps:[ramp];
      for(const candidate of candidates){
        const distance=Math.hypot(x-candidate.x,z-candidate.z);
        const headingError=Math.atan2(Math.sin(yaw-candidate.yaw),Math.cos(yaw-candidate.yaw));
        if(distance<=(candidate.radius||2.5)&&Math.abs(headingError)<=.58&&Math.abs(speed)>=(candidate.minSpeed||this.minSpeed)){
          this.active=true;this.elapsed=0;this.cooldown=this.cooldownDuration;this.launches++;
          this.clearance=candidate.clearance||this.clearance;break;
        }
      }
    }
    const previous=this.height,wasActive=this.active;
    if(this.active){
      this.elapsed+=delta;const t=Math.min(1,this.elapsed/this.duration);
      this.height=this.clearance*4*t*(1-t);
      this.pitch=t<.5?-.12:.1;
      if(t>=1){this.active=false;this.height=0;this.pitch=0;}
    }else{this.height=0;this.pitch=0;}
    this.airborne=this.active;
    this.verticalVelocity=delta>0?(this.height-previous)/delta:0;
    return {height:this.height,pitch:this.pitch,airborne:this.airborne,verticalVelocity:this.verticalVelocity,landed:wasActive&&!this.active,launches:this.launches};
  }
}
