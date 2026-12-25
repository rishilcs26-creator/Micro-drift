import * as THREE from 'three';

export class AdaptiveCinematicCamera{
  constructor(camera,options={}){
    this.camera=camera;this.c={cutInterval:7.5,transitionRate:1.7,baseFov:68,...options};
    this.ray=new THREE.Raycaster();this.offset=new THREE.Vector3();this.look=new THREE.Vector3();this.pivot=new THREE.Vector3();this.target=new THREE.Vector3();this.direction=new THREE.Vector3();this.forward=new THREE.Vector3();this.right=new THREE.Vector3();this.up=new THREE.Vector3(0,1,0);this.time=0;this.cutClock=0;this.shot='chase';this.ready=false;this.trauma=0;
  }
  reset(){this.time=0;this.cutClock=0;this.shot='chase';this.ready=false;this.trauma=0}
  triggerBump(v=.4){this.trauma=Math.min(1,this.trauma+v)}
  update(rawDt,s){
    const dt=Math.min(rawDt,.05);this.time+=dt;this.cutClock+=dt;
    const {position,quaternion,velocity,speed=0,slipAngle=0,isAirborne=false,boostActive=false,lookBack=false,obstacles=[]}=s;
    this.forward.set(0,0,-1).applyQuaternion(quaternion);this.forward.y=0;this.forward.normalize();this.right.set(-this.forward.z,0,this.forward.x).normalize();
    const drift=Math.abs(slipAngle),battle=!!s.tandem,air=!!isAirborne,boost=!!boostActive;
    const candidates=[
      {id:'chase',weight:1.1+speed*.012+(drift>.28?.5:0),offset:[0,3.7,9.8],fov:70},
      {id:'side',weight:.35+drift*2.1+(battle?.9:0),offset:[7,2.6,-1.5],fov:76},
      {id:'front',weight:.2+(boost?.7:0)+(battle?.55:0),offset:[0,2.4,-7],fov:73},
      {id:'high',weight:.25+(air?2.1:0)+(boost?.55:0),offset:[0,8.2,5],fov:72}
    ];
    const rayOrigin=new THREE.Vector3(position.x,position.y+.65,position.z);
    for(const shot of candidates){
      const [lateral,height,behind]=shot.offset;
      const candidate=new THREE.Vector3(position.x+this.right.x*lateral-this.forward.x*behind*(lookBack?-1:1),position.y+height,position.z+this.right.z*lateral-this.forward.z*behind*(lookBack?-1:1));
      this.direction.subVectors(candidate,rayOrigin);
      const rayDistance=this.direction.length();this.direction.normalize();
      shot.visible=true;
      if(obstacles.length&&rayDistance>.01){
        this.ray.set(rayOrigin,this.direction);this.ray.far=rayDistance;
        const hit=this.ray.intersectObjects(obstacles,true)[0];
        if(hit){
          shot.visible=false;
          shot.weight-=Math.min(5,2.2+(rayDistance-hit.distance)*.2);
          const safeArm=THREE.MathUtils.clamp(hit.distance-.48,1.6,rayDistance);
          candidate.copy(rayOrigin).addScaledVector(this.direction,safeArm);
        }
      }
      shot.position=candidate;
    }
    candidates.sort((a,b)=>b.weight-a.weight);
    const visible=candidates.filter(x=>x.visible),best=visible[0]||candidates.find(x=>x.id==='chase')||candidates[0];
    const current=candidates.find(x=>x.id===this.shot);
    if(!this.ready||!current?.visible||(this.cutClock>=this.c.cutInterval&&best.id!==this.shot&&best.weight>current.weight+.8)){this.shot=best.id;this.cutClock=0;}
    const active=candidates.find(x=>x.id===this.shot&&x.visible)||best;
    this.target.set(position.x+this.forward.x*(lookBack?-2:2),position.y+.65,position.z+this.forward.z*(lookBack?-2:2));
    if(!this.ready){this.camera.position.copy(active.position);this.look.copy(this.target);this.ready=true}
    else{this.camera.position.lerp(active.position,1-Math.exp(-this.c.transitionRate*dt));this.look.lerp(this.target,1-Math.exp(-3.2*dt))}
    const trauma=this.trauma*this.trauma;this.trauma=Math.max(0,this.trauma-dt*2.2);
    this.camera.position.y+=Math.sin(this.time*28)*.012*trauma;
    this.camera.lookAt(this.look);this.camera.fov=THREE.MathUtils.damp(this.camera.fov,active.fov+(boost?5:0),2.2,dt);this.camera.updateProjectionMatrix();
  }
}