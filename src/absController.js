// Independent four-channel ABS pressure modulation.
// Wheel order: rear-left, front-left, rear-right, front-right.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const safe=(v,fallback)=>Number.isFinite(v)?v:fallback;
export function stepAbsPressureScales({current=[1,1,1,1],demand=[0,0,0,0],capacity=[0,0,0,0],brake=0,speed=0,dt=1/120,enabled=true,releaseThreshold=.94,reapplyThreshold=.78,releaseRate=26,reapplyRate=5.5,minPressureScale=.35}={}){
 const pedal=clamp(safe(brake,0),0,1),velocity=Math.abs(safe(speed,0)),frame=clamp(safe(dt,0),0,.1);
 const active=Boolean(enabled)&&pedal>.08&&velocity>2.5&&frame>0;
 return Object.freeze(Array.from({length:4},(_,i)=>{
  const prior=clamp(safe(current?.[i],1),.12,1);
  if(!active)return prior;
  const requested=Math.max(0,safe(demand?.[i],0)),grip=Math.max(0,safe(capacity?.[i],0));
  const ratio=requested/Math.max(grip,.05);
  const release=clamp(safe(releaseThreshold,.94),.5,1),reapply=clamp(safe(reapplyThreshold,.78),.2,release-.01);
  const floor=clamp(safe(minPressureScale,.35),.12,.8);
  // Separate release/reapply thresholds prevent pressure chatter near the grip limit.
  if(ratio>release){
   const target=clamp(release/ratio,floor,release);
   const blend=1-Math.exp(-clamp(safe(releaseRate,26),1,80)*frame);
   return clamp(prior+(target-prior)*blend,.12,1);
  }
  if(ratio<reapply){
   const blend=1-Math.exp(-clamp(safe(reapplyRate,5.5),.5,30)*frame);
   return clamp(prior+(1-prior)*blend,.12,1);
  }
  return prior;
 }));
}
