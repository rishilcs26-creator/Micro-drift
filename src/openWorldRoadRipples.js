// Expanding, short-lived water ripples left by tyres crossing wet asphalt.
const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value));
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
export function createOpenWorldRoadRippleState({capacity=8}={}){
 const count=Math.round(clamp(finite(capacity,8),4,16));
 return {capacity:count,cursor:0,clock:0,events:Array.from({length:count},()=>({x:0,z:0,age:99,intensity:0})),wheels:Array.from({length:4},()=>({x:0,z:0,initialized:false,elapsed:0}))};
}
export function stepOpenWorldRoadRipples(state,dt,conditions={}){
 if(!state||!Array.isArray(state.events)||!Array.isArray(state.wheels))throw new TypeError('A road ripple state is required');
 const delta=clamp(finite(dt),0,.05),speed=Math.max(0,finite(conditions.speed)),wet=clamp(finite(conditions.wetness)),rain=clamp(finite(conditions.rainIntensity));
 const x=finite(conditions.x),z=finite(conditions.z),yaw=finite(conditions.yaw),c=Math.cos(yaw),sn=Math.sin(yaw);
 const wetResponse=clamp(wet*.78+rain*.22),active=speed>4&&wetResponse>.14;
 state.clock+=delta;
 for(const event of state.events)if(event.age<99)event.age+=delta;
 for(let i=0;i<4;i++){
  const side=i%2===0?-1:1,axle=i<2?1:-1;
  const localX=side*.72,localZ=axle*1.08;
  const wx=x+c*localX+sn*localZ,wz=z-sn*localX+c*localZ,wheel=state.wheels[i];
  if(wheel.initialized){const dx=wx-wheel.x,dz=wz-wheel.z;wheel.elapsed+=delta;
   const moved=Math.hypot(dx,dz);
   if(active&&(moved>=1.35||wheel.elapsed>=.42)){
    const event=state.events[state.cursor++%state.capacity];event.x=wx;event.z=wz;event.age=0;
    event.intensity=clamp(wetResponse*(.28+Math.min(speed,38)/38*.72));
    wheel.elapsed=0;
   }
  }else{wheel.initialized=true;wheel.elapsed=.42;}
  wheel.x=wx;wheel.z=wz;
 }
 for(const event of state.events)if(event.age>=1.45){event.age=99;event.intensity=0;}
 return state;
}
