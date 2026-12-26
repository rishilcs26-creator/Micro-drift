// Build 2.33: ordered sector progression with a separately armed lap line.
export function advanceRaceProgress({gates=[],progress=0,position,start,finishArmed=false,lap=1,maxLaps=3,radius=2.2}={}){
 const safeProgress=Array.isArray(gates)&&Number.isInteger(progress)?Math.max(0,Math.min(gates.length,progress)):0;
 const safeLap=Number.isInteger(lap)?Math.max(1,Math.min(maxLaps,lap)):1;
 const validPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
 if(!Array.isArray(gates)||!validPoint(position)||!validPoint(start)||!Number.isFinite(radius)||radius<=0||!Number.isInteger(maxLaps)||maxLaps<1)return {progress:safeProgress,checkpoint:safeProgress,finishArmed:false,lap:safeLap,gateAdvanced:false,lapAdvanced:false,finished:false};
 let next=safeProgress,armed=!!finishArmed,lapNow=safeLap,gateAdvanced=false,lapAdvanced=false,finished=false;
 if(next<gates.length){const gate=gates[next];if(validPoint(gate)&&Math.hypot(position.x-gate.x,position.z-gate.z)<radius){next++;gateAdvanced=true;}}
 else {const distance=Math.hypot(position.x-start.x,position.z-start.z);if(distance>=radius)armed=true;else if(armed){if(lapNow>=maxLaps)finished=true;else{lapNow++;next=0;armed=false;lapAdvanced=true;}}}
 return {progress:next,checkpoint:Math.min(3,Math.floor(next/Math.max(1,gates.length)*3)),finishArmed:armed,lap:lapNow,gateAdvanced,lapAdvanced,finished};
}
