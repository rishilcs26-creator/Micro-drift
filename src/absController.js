// Independent four-channel ABS pressure modulation.
// Wheel order: rear-left, front-left, rear-right, front-right.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const safe=(v,fallback)=>Number.isFinite(v)?v:fallback;
export function stepAbsPressureScales({current=[1,1,1,1],demand=[0,0,0,0],capacity=[0,0,0,0],brake=0,speed=0,dt=1/120,enabled=true}={}){
 const pedal=clamp(safe(brake,0),0,1),velocity=Math.abs(safe(speed,0)),frame=clamp(safe(dt,0),0,.1);
 const active=Boolean(enabled)&&pedal>.08&&velocity>2.5&&frame>0;
 return Object.freeze(Array.from({length:4},(_,i)=>{
  const prior=clamp(safe(current?.[i],1),.12,1);
  if(!active)return prior;
  const requested=Math.max(0,safe(demand?.[i],0)),grip=Math.max(0,safe(capacity?.[i],0));
  const ratio=requested/Math.max(grip,.05);
  const target=ratio>.94?clamp(.94/ratio,.35,.94):1;
  const rate=target<prior?26:5.5,blend=1-Math.exp(-rate*frame);
  return clamp(prior+(target-prior)*blend,.12,1);
 }));
}
