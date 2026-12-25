import * as THREE from 'three';

export class AdaptiveActionCamera{
  constructor(camera,options={}){
    this.camera=camera;this.c={cruiseDistance:8.6,actionDistance:5.1,cruiseHeight:4.1,actionHeight:2.8,...options};
    this.ray=new THREE.Raycaster();this.pivot=new THREE.Vector3();this.desired=new THREE.Vector3();this.direction=new THREE.Vector3();this.forward=new THREE.Vector3();this.right=new THREE.Vector3();this.look=new THREE.Vector3();this.up=new THREE.Vector3(0,1,0);this.viewDirection=new THREE.Vector3();this.time=0;this.distance=this.c.cruiseDistance;this.height=this.c.cruiseHeight;this.orbit=0;this.roll=0;this.actionBlend=0;this.boostBlend=0;this.trauma=0;this.ready=false;
  }
  reset(){this.distance=this.c.cruiseDistance;this.height=this.c.cruiseHeight;this.orbit=0;this.roll=0;this.actionBlend=0;this.boostBlend=0;this.trauma=0;this.ready=false}
  triggerBump(v=.45){this.trauma=Math.min(1,this.trauma+v)}
  update(rawDt,s){
    const dt=Math.min(rawDt,.05);this.time+=dt;
    const {position,quaternion,speed=0,slipAngle=0,steerInput=0,isAirborne=false,boostActive=false,lookBack=false,obstacles=[]}=s;
    const drift=THREE.MathUtils.clamp(Math.abs(slipAngle),0,1),actionTarget=THREE.MathUtils.clamp(drift*.72+(boostActive?.35:0)+(isAirborne?.55:0),0,1);this.actionBlend+=(actionTarget-this.actionBlend)*(1-Math.exp(-1.9*dt));this.boostBlend+=(Number(!!boostActive)-this.boostBlend)*(1-Math.exp(-2.4*dt));const action=this.actionBlend,boost=this.boostBlend;
    const distance=THREE.MathUtils.lerp(this.c.cruiseDistance,this.c.actionDistance,action)+Math.min(speed*.009,.55);
    const height=THREE.MathUtils.lerp(this.c.cruiseHeight,this.c.actionHeight,action)+(isAirborne?.65:0);
    this.distance+=(distance-this.distance)*(1-Math.exp(-3.4*dt));this.height+=(height-this.height)*(1-Math.exp(-3*dt));
    const wantedOrbit=THREE.MathUtils.clamp(-slipAngle*1.15-steerInput*.2,-.85,.85)+(lookBack?Math.PI:0);
    this.orbit+=(wantedOrbit-this.orbit)*(1-Math.exp(-1.65*dt));
    this.forward.set(0,0,-1).applyQuaternion(quaternion);this.forward.y=0;this.forward.normalize();this.right.set(-this.forward.z,0,this.forward.x).normalize();
    const dx=this.forward.x*Math.cos(this.orbit)-this.forward.z*Math.sin(this.orbit),dz=this.forward.x*Math.sin(this.orbit)+this.forward.z*Math.cos(this.orbit);
    this.pivot.set(position.x,position.y+.68,position.z);this.desired.set(position.x-dx*this.distance+this.right.x*drift*.9,this.height+position.y,position.z-dz*this.distance+this.right.z*drift*.9);
    this.direction.subVectors(this.desired,this.pivot);let arm=this.direction.length();this.direction.normalize();
    if(obstacles.length){this.ray.set(this.pivot,this.direction);this.ray.far=arm;const hit=this.ray.intersectObjects(obstacles,true)[0];if(hit)arm=Math.max(1.4,hit.distance-.3)}
    this.desired.copy(this.pivot).addScaledVector(this.direction,arm);
    if(!this.ready){this.camera.position.copy(this.desired);this.look.copy(this.pivot);this.ready=true}else{this.camera.position.lerp(this.desired,1-Math.exp(-4.8*dt));this.look.lerp(this.pivot,1-Math.exp(-6.2*dt))}
    const targetRoll=THREE.MathUtils.clamp(-slipAngle*.035,-.035,.035);this.roll+=(targetRoll-this.roll)*(1-Math.exp(-2.6*dt));
    const trauma=this.trauma*this.trauma;this.trauma=Math.max(0,this.trauma-dt*2.5);
    this.camera.position.y+=Math.sin(this.time*26)*.012*trauma;this.viewDirection.subVectors(this.look,this.camera.position).normalize();this.up.set(0,1,0).applyAxisAngle(this.viewDirection,this.roll);this.camera.up.copy(this.up);this.camera.lookAt(this.look);
    this.camera.fov=THREE.MathUtils.damp(this.camera.fov,70+action*9+boost*5,5,dt);this.camera.updateProjectionMatrix();
  }
}