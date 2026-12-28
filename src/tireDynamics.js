// Dynamic four-tyre normal loads and load-sensitive grip.
// Wheel order: rear-left, front-left, rear-right, front-right.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const positiveOr=(value,fallback)=>Number.isFinite(value)&&value>0?value:fallback;
export function distributeDynamicWheelLoads(longitudinalAcceleration,lateralAcceleration,options={}){
 const settings=options&&typeof options==='object'?options:{};
 const {wheelbase=1.35,trackWidth=.96,cgHeight=.34,gravity=9.81}=settings;
 const ax=Number.isFinite(longitudinalAcceleration)?longitudinalAcceleration:0;
 const ay=Number.isFinite(lateralAcceleration)?lateralAcceleration:0;
 const safeWheelbase=positiveOr(wheelbase,1.35),safeTrack=positiveOr(trackWidth,.96),g=positiveOr(gravity,9.81);
 const height=Number.isFinite(cgHeight)?Math.max(0,cgHeight):.34;
 const frontTransfer=clamp(ax*height/(g*safeWheelbase),-.22,.22);
 const leftTransfer=clamp(ay*height/(g*safeTrack),-.22,.22);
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
 const clean=normalizedLoads.map(load=>Number.isFinite(load)?Math.max(0,load):0);
 const total=clean.reduce((sum,load)=>sum+load,0);
 if(total<=1e-9)return 1;
 const baseline=4*Math.pow(.25,1-s);
 const effective=clean.reduce((sum,load)=>sum+Math.pow(Math.max(.001,load/total),1-s),0);
 return clamp(effective/baseline,.72,1.12);
}
