// Build 2.34: swept-path detection keeps sector gates and lap lines reliable at speed.
const validPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
function segmentTouchesCircle(from,to,center,radius){
 if(!validPoint(center))return false;
 if(!validPoint(from)||!validPoint(to))return Math.hypot(to.x-center.x,to.z-center.z)<radius;
 const dx=to.x-from.x,dz=to.z-from.z,lengthSq=dx*dx+dz*dz;
 const t=lengthSq>1e-12?Math.max(0,Math.min(1,((center.x-from.x)*dx+(center.z-from.z)*dz)/lengthSq)):0;
 const x=from.x+dx*t-center.x,z=from.z+dz*t-center.z;
 return x*x+z*z<radius*radius;
}
export function advanceRaceProgress({gates=[],progress=0,position,previousPosition=null,start,finishArmed=false,lap=1,maxLaps=3,radius=2.2}={}){
 const safeProgress=Array.isArray(gates)&&Number.isInteger(progress)?Math.max(0,Math.min(gates.length,progress)):0;
 const safeLap=Number.isInteger(lap)?Math.max(1,Math.min(maxLaps,lap)):1;
 if(!Array.isArray(gates)||!validPoint(position)||!validPoint(start)||!Number.isFinite(radius)||radius<=0||!Number.isInteger(maxLaps)||maxLaps<1)return {progress:safeProgress,checkpoint:safeProgress,finishArmed:false,lap:safeLap,gateAdvanced:false,lapAdvanced:false,finished:false};
 const from=validPoint(previousPosition)?previousPosition:position;
 let next=safeProgress,armed=!!finishArmed,lapNow=safeLap,gateAdvanced=false,lapAdvanced=false,finished=false;
 if(next<gates.length){const gate=gates[next];if(segmentTouchesCircle(from,position,gate,radius)){next++;gateAdvanced=true;}}
 else if(armed&&segmentTouchesCircle(from,position,start,radius)){
  if(lapNow>=maxLaps)finished=true;
  else{lapNow++;next=0;armed=false;lapAdvanced=true;}
 }else if(!armed&&Math.hypot(position.x-start.x,position.z-start.z)>=radius)armed=true;
 return {progress:next,checkpoint:Math.min(3,Math.floor(next/Math.max(1,gates.length)*3)),finishArmed:armed,lap:lapNow,gateAdvanced,lapAdvanced,finished};
}
