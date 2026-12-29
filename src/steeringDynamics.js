const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

// Progressive steering authority: preserve parking-lot response, reduce
// sensitivity at speed, and retain measured countersteer authority in a drift.
export function sampleAdaptiveSteering(steer,speed,slipAngle,{
  maxSteerAngle=.52,referenceSpeed=28,speedStrength=1.35,
  minimumScale=.3,countersteerStrength=.22,maxCountersteerAssist=.18,
  drifting=false,handbrake=false
}={}){
 const input=clamp(finite(steer,0),-1,1);
 const velocity=Math.abs(finite(speed,0));
 const slip=clamp(finite(slipAngle,0),-Math.PI/2,Math.PI/2);
 const reference=clamp(finite(referenceSpeed,28),5,100);
 const strength=clamp(finite(speedStrength,1.35),0,8);
 const minimum=clamp(finite(minimumScale,.3),.1,1);
 const speedRatio=velocity/reference;
 const driftMinimum=drifting?Math.max(minimum,.42):minimum;
 const speedScale=clamp(1/(1+Math.pow(speedRatio,1.25)*strength),driftMinimum,1);
 const isCountersteering=(drifting||handbrake)&&input*slip<0&&velocity>2.5;
 const assist=isCountersteering
  ?1+clamp(Math.abs(slip)*finite(countersteerStrength,.22),0,clamp(finite(maxCountersteerAssist,.18),0,.35))
  :1;
 const angle=clamp(input*clamp(finite(maxSteerAngle,.52),.05,1.2)*speedScale*assist,-1.2,1.2);
 return Object.freeze({angle,speedScale,countersteerAssist:assist,isCountersteering});
}
