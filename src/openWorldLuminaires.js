// Sparse, deterministic roadside luminaires for mobile-friendly night ambience.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function createRoadsideLuminairePlan(roads=[],{maxLights=6,minRoadLength=110,shoulderOffset=6.2,seed=1}={}){
 const cap=Math.floor(clamp(Number.isFinite(maxLights)?maxLights:6,0,10));
 const offset=clamp(Number.isFinite(shoulderOffset)?shoulderOffset:6.2,4.5,10);
 const candidates=(Array.isArray(roads)?roads:[]).filter(r=>r&&[r.x,r.z,r.length,r.width,r.yaw].every(Number.isFinite)&&r.length>=minRoadLength&&r.width>=5);
 if(!candidates.length||!cap)return Object.freeze([]);
 let state=(Number.isFinite(seed)?Math.floor(seed):1)>>>0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const ordered=[...candidates].sort((a,b)=>a.length-b.length);
 const result=[];
 for(let i=0;i<cap&&i<ordered.length*2;i++){
  const roadIndex=(i+Math.floor(rand()*ordered.length))%ordered.length;
  const road=ordered[roadIndex];
  const along=(rand()-.5)*Math.max(0,road.length-36);
  const side=rand()<.5?-1:1,c=Math.cos(road.yaw),s=Math.sin(road.yaw);
  result.push(Object.freeze({x:road.x+s*along+c*side*(road.width*.5+offset),z:road.z+c*along-s*side*(road.width*.5+offset),yaw:road.yaw,side,roadIndex,height:7.2,range:42}));
 }
 return Object.freeze(result);
}
export function sampleRoadsideLuminaireState(nightBlend=0,rainIntensity=0){
 const night=clamp(Number.isFinite(nightBlend)?nightBlend:0,0,1);
 const rain=clamp(Number.isFinite(rainIntensity)?rainIntensity:0,0,1);
 return Object.freeze({opacity:night,lightIntensity:night*(1.15+rain*.18),emissiveIntensity:.12+night*(1.15+rain*.2)});
}
