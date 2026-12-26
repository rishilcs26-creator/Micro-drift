// Dynamic four-tyre normal loads and load-sensitive grip.
// Wheel order: rear-left, front-left, rear-right, front-right.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function distributeDynamicWheelLoads(longitudinalAcceleration,lateralAcceleration,{wheelbase=1.35,trackWidth=.96,cgHeight=.34,gravity=9.81}={}){
 const ax=Number.isFinite(longitudinalAcceleration)?longitudinalAcceleration:0;
 const ay=Number.isFinite(lateralAcceleration)?lateralAcceleration:0;
 const safeWheelbase=Math.max(.1,wheelbase),safeTrack=Math.max(.1,trackWidth),g=Math.max(.1,gravity);
 const frontTransfer=clamp(ax*cgHeight/(g*safeWheelbase),-.22,.22);
 const leftTransfer=clamp(ay*cgHeight/(g*safeTrack),-.22,.22);
 const loads=[
  .25+frontTransfer*.5+leftTransfer*.5,
  .25-frontTransfer*.5+leftTransfer*.5,
  .25+frontTransfer*.5-leftTransfer*.5,
  .25-frontTransfer*.5-leftTransfer*.5
 ].map(v=>Math.max(.025,v));
 const total=loads.reduce((sum,v)=>sum+v,0);
 return Object.freeze(loads.map(v=>v/total));
}
export function calculateLoadSensitiveGrip(normalizedLoads,sensitivity=.11){
 if(!Array.isArray(normalizedLoads)||normalizedLoads.length!==4)return 1;
 const s=clamp(Number.isFinite(sensitivity)?sensitivity:.11,0,.5);
 const baseline=4*Math.pow(.25,1-s);
 const effective=normalizedLoads.reduce((sum,load)=>sum+Math.pow(Math.max(.001,load),1-s),0);
 return clamp(effective/baseline,.72,1.12);
}
