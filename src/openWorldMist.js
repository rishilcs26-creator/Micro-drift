// Lightweight, soft-edged mist banks that drift around the player in open worlds.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const randomFor=(seed,index)=>{
 let value=(Math.imul((seed^0x9e3779b9)>>>0,1664525)+Math.imul(index+1,1013904223))>>>0;
 value^=value>>>16;value=Math.imul(value,2246822519)>>>0;value=(value^(value>>>13))>>>0;
 return value/4294967296;
};
export function createOpenWorldMistPlan({count=48,seed=1}={}){
 const total=clamp(Math.floor(Number.isFinite(count)?count:48),0,96),safeSeed=Number.isFinite(seed)?Math.floor(seed):1;
 const particles=Array.from({length:total},(_,i)=>({
  x:(randomFor(safeSeed,i*5)-.5)*132,
  y:1.4+randomFor(safeSeed,i*5+1)*5.8,
  z:(randomFor(safeSeed,i*5+2)-.5)*154,
  phase:randomFor(safeSeed,i*5+3)*Math.PI*2,
  speed:.55+randomFor(safeSeed,i*5+4)*.65
 }));
 return Object.freeze({particles:Object.freeze(particles.map(Object.freeze)),count:total});
}
export function sampleOpenWorldMistField(plan,elapsedSeconds=0,wind={x:0,z:0}){
 if(!plan||!Array.isArray(plan.particles))throw new TypeError('A mist plan is required');
 const time=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):0;
 const wx=Number.isFinite(wind?.x)?wind.x:0,wz=Number.isFinite(wind?.z)?wind.z:0;
 return plan.particles.map((p,index)=>{
  const drift=time*p.speed;
  return Object.freeze({
   x:(((p.x+Math.sin(time*.11+p.phase)*5+wx*drift*1.4+66)%132)+132)%132-66,
   y:p.y+Math.sin(time*.22+p.phase)*.34,
   z:(((p.z+Math.cos(time*.09+p.phase)*7+wz*drift*1.4+77)%154)+154)%154-77
  });
 });
}
export function sampleOpenWorldMistOpacity(mistIntensity){
 const intensity=clamp(Number.isFinite(mistIntensity)?mistIntensity:0,0,1);
 return Object.freeze({opacity:intensity<.035?0:.025+intensity*.19,visible:intensity>=.035,activeCount:Math.round(intensity*48)});
}
