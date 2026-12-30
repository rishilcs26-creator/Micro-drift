import {createActiveParticleIndexPool} from './activeParticlePool.js';
// Bounded four-wheel spray simulation for wet-weather open-world driving.
const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value));
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
function random(state){state.seed=(Math.imul(state.seed,1664525)+1013904223)>>>0;return state.seed/4294967296;}
export function createOpenWorldTireSprayState({capacity=64,seed=1}={}){
 const count=Math.round(clamp(finite(capacity,64),8,96));
 return {capacity:count,seed:(Math.floor(finite(seed,1))>>>0)||1,cursor:0,clock:0,activePool:createActiveParticleIndexPool(count),retiredIndices:[],particles:Array.from({length:count},()=>({life:0,maxLife:0,x:0,y:-100,z:0,vx:0,vy:0,vz:0,fade:0}))};
}
function emit(state,pose,intensity,speed,side,axle,wheelPosition=null){
 const slot=state.cursor++%state.capacity,p=state.particles[slot],c=Math.cos(pose.yaw),sn=Math.sin(pose.yaw);
 state.activePool.activate(slot);
 if(wheelPosition&&Number.isFinite(wheelPosition.x)&&Number.isFinite(wheelPosition.y)&&Number.isFinite(wheelPosition.z)){p.x=wheelPosition.x;p.y=wheelPosition.y;p.z=wheelPosition.z;}
 else{const localX=side*.72,localZ=axle*1.08;p.x=pose.x+c*localX+sn*localZ;p.y=.16;p.z=pose.z-sn*localX+c*localZ;}
 const backward=.28+speed*.032,spread=.34+intensity*.42;
 p.vx=-sn*backward+c*side*spread+(random(state)-.5)*.55;
 p.vz=c*backward+sn*side*spread+(random(state)-.5)*.55;
 p.vy=.18+random(state)*(.36+intensity*.3);
 p.maxLife=.24+intensity*.32+random(state)*.12;p.life=.001;p.fade=1;
}
export function stepOpenWorldTireSpray(state,dt,conditions={}){
 if(!state||!Array.isArray(state.particles))throw new TypeError('A tire spray state is required');
 const delta=clamp(finite(dt),0,.05),speed=Math.max(0,finite(conditions.speed)),wetness=clamp(finite(conditions.wetness)),rain=clamp(finite(conditions.rainIntensity));
 const intensity=clamp(wetness*.78+rain*.22),pose={x:finite(conditions.x),z:finite(conditions.z),yaw:finite(conditions.yaw)};
 const windX=finite(conditions.windX),windZ=finite(conditions.windZ);
 if(speed>8&&intensity>.14){
  state.clock+=delta;
  const speedBlend=clamp((speed-8)/34);
  const interval=.2-(.11*intensity*speedBlend);
  while(state.clock>=interval){state.clock-=interval;if(Array.isArray(conditions.wheelPositions)&&conditions.wheelPositions.length>=4){for(const wheel of conditions.wheelPositions)emit(state,pose,intensity,speed,finite(wheel.side,1),finite(wheel.axle,1),wheel);}else for(const side of [-1,1])for(const axle of [-1,1])emit(state,pose,intensity,speed,side,axle);}
 }else state.clock=0;
 let activeIndex=0;
 while(activeIndex<state.activePool.activeCount){
  const slot=state.activePool.indexAt(activeIndex),p=state.particles[slot];
  if(p.life>0){
   p.life+=delta;p.x+=p.vx*delta;p.y+=p.vy*delta;p.z+=p.vz*delta;
   p.vx+=windX*delta*.12;p.vz+=windZ*delta*.12;p.vy-=.82*delta;
   p.vx*=Math.exp(-1.8*delta);p.vz*=Math.exp(-1.8*delta);
   if(p.life>=p.maxLife){p.life=0;p.fade=0;state.activePool.removeAt(activeIndex);state.retiredIndices.push(slot);continue;}
   else p.fade=(1-p.life/p.maxLife)*Math.min(1,p.life*9);
  }else{p.fade=0;state.activePool.removeAt(activeIndex);continue;}
  activeIndex++;
 }
 return state;
}
export function sampleOpenWorldTireSprayIntensity({wetness=0,rainIntensity=0,speed=0}={}){
 const wet=clamp(finite(wetness)),rain=clamp(finite(rainIntensity)),velocity=Math.max(0,finite(speed));
 return clamp(wet*.78+rain*.22)*clamp((velocity-8)/18);
}
