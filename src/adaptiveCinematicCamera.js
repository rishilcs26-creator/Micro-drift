import * as THREE from 'three';

export class AdaptiveCinematicCamera{
  constructor(camera,options={}){
    this.camera=camera;this.c={cutInterval:3.4,transitionRate:2.8,baseFov:68,...options};
    this.ray=new THREE.Raycaster();this.offset=new THREE.Vector3();this.look=new THREE.Vector3();this.pivot=new THREE.Vector3();this.target=new THREE.Vector3();this.direction=new THREE.Vector3();this.forward=new THREE.Vector3();this.right=new THREE.Vector3();this.up=new THREE.Vector3(0,1,0);this.time=0;this.cutClock=0;this.shot='chase';this.ready=false;this.trauma=0;
  }
  reset(){this.time=0;this.cutClock=0;this.shot='chase';this.ready=false;this.trauma=0}
  triggerBump(v=.4){this.trauma=Math.min(1,this.trauma+v)}
  update(rawDt,s){
    const dt=Math.min(rawDt,.05);this.time+=dt;this.cutClock+=dt;
    const {position,quaternion,velocity,speed=0,slipAngle=0,isAirborne=false,boostActive=false,lookBack=false,obstacles=[]}=s;
    this.forward.set(0,0,-1).applyQuaternion(quaternion);this.forward.y=0;this.forward.normalize();this.right.set(this.forward.z,0,-this.forward.x).normalize();
    const drift=Math.abs(slipAngle),battle=!!s.tandem,air=!!isAirborne,boost=!!boostActive;
    const candidates=[
      {id:'chase',weight:1.1+speed*.012+(drift>.28?.5:0),offset:[0,3.7,9.8],look:[0,.55,-2],fov:70},
      {id:'side',weight:.35+drift*2.1+(battle?.9:0),offset:[this.right.x*7+this.forward.x*1.5,2.6,this.right.z*7+this.forward.z*1.5],look:[0,.6,0],fov:76},
      {id:'front',weight:.2+(boost?.7:0)+(battle?.55:0),offset:[-this.forward.x*7,2.4,-this.forward.z*7],look:[0,.5,0],fov:73},
      {id:'high',weight:.25+(air?2.1:0)+(boost?.55:0),offset:[-this.forward.x*5,8.2,-this.forward.z*5],look:[0,.3,0],fov:72}
    ];
    for(const shot of candidates){
      const lateral=shot.offset[0],shotDistance=shot.offset[2];
      const candidate=new THREE.Vector3(position.x-this.forward.x*shotDistance+this.right.x*lateral,position.y+shot.offset[1],position.z-this.forward.z*shotDistance+this.right.z*lateral);
      this.direction.subVectors(candidate,new THREE.Vector3(position.x,position.y+.65,position.z));
      const rayDistance=this.direction.length();this.direction.normalize();
      shot.visible=true;if(obstacles.length){this.ray.set(new THREE.Vector3(position.x,position.y+.65,position.z),this.direction);this.ray.far=rayDistance;const hit=this.ray.intersectObjects(obstacles,true)[0];if(hit){shot.visible=false;shot.weight-=Math.min(5,2.2+(rayDistance-hit.distance)*.2);}}
      shot.position=candidate;
    }
    candidates.sort((a,b)=>b.weight-a.weight);
    const visible=candidates.filter(x=>x.visible),best=visible[0]||candidates[0];
    const current=candidates.find(x=>x.id===this.shot);
    if(this.cutClock>=this.c.cutInterval||!this.ready||!current?.visible){this.shot=best.id;this.cutClock=0;}
    const active=candidates.find(x=>x.id===this.shot&&x.visible)||best;
    this.target.set(position.x+this.forward.x*(lookBack?-2:2),position.y+.65,position.z+this.forward.z*(lookBack?-2:2));
    if(!this.ready){this.camera.position.copy(active.position);this.look.copy(this.target);this.ready=true}
    else{this.camera.position.lerp(active.position,1-Math.exp(-this.c.transitionRate*dt));this.look.lerp(this.target,1-Math.exp(-4.5*dt))}
    const trauma=this.trauma*this.trauma;this.trauma=Math.max(0,this.trauma-dt*2.2);
    this.camera.position.y+=Math.sin(this.time*47)*.1*trauma;
    this.camera.lookAt(this.look);this.camera.fov=THREE.MathUtils.damp(this.camera.fov,active.fov+(boost?5:0),3.5,dt);this.camera.updateProjectionMatrix();
  }
}