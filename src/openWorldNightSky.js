// Deterministic sky decoration for full-scale open-world night driving.
const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value));
export function createOpenWorldNightSkyPlan({count=220,radius=1900,seed=1}={}){
 const safeCount=Number.isFinite(count)?Math.max(0,Math.min(600,Math.floor(count))):220;
 const safeRadius=Number.isFinite(radius)?Math.max(800,Math.min(3000,radius)):1900;
 let state=(Number.isFinite(seed)?Math.floor(seed):1)>>>0;
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const stars=[];
 for(let i=0;i<safeCount;i++){
  const y=random()*.96+.04,angle=random()*Math.PI*2;
  const ring=Math.sqrt(Math.max(0,1-y*y));
  stars.push(Object.freeze({x:Math.cos(angle)*ring*safeRadius,y:y*safeRadius,z:Math.sin(angle)*ring*safeRadius,size:.65+random()*1.45,phase:random()*Math.PI*2}));
 }
 const moonAngle=.72+(random()-.5)*.18;
 const moonElevation=.34+(random()-.5)*.08;
 const moonDirection=Object.freeze({x:Math.cos(moonAngle)*Math.cos(moonElevation),y:Math.sin(moonElevation),z:Math.sin(moonAngle)*Math.cos(moonElevation)});
 return Object.freeze({stars:Object.freeze(stars),radius:safeRadius,moonDirection,count:safeCount});
}
export function sampleOpenWorldNightSky(nightBlend=0,elapsedSeconds=0){
 const night=clamp(Number.isFinite(nightBlend)?nightBlend:0);
 const elapsed=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):0;
 return Object.freeze({opacity:night*.88,moonOpacity:night*.92,rotation:elapsed*.0009,visible:night>.01});
}
