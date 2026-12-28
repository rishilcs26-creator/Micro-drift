// Deterministic, low-count facade window illumination for open-world destinations.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createDestinationWindowGlowPlan(buildings=[],{maxWindows=240,seed=1}={}){
 const cap=Math.floor(clamp(Number.isFinite(maxWindows)?maxWindows:240,0,360));
 if(!Array.isArray(buildings)||!cap)return Object.freeze([]);
 let state=(Number.isFinite(seed)?Math.floor(seed):1)>>>0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const result=[];
 for(let bi=0;bi<buildings.length&&result.length<cap;bi++){
  const b=buildings[bi];
  if(!b||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(Number.isFinite)||b.width<5||b.depth<5||b.height<4)continue;
  const floors=Math.max(1,Math.min(8,Math.floor((b.height-2.2)/3.1)));
  const bays=Math.max(2,Math.min(8,Math.floor(b.width/3.1)));
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw);
  for(let floor=0;floor<floors&&result.length<cap;floor++)for(let bay=0;bay<bays&&result.length<cap;bay++){
   if(rand()<.28)continue;
   const along=(bay-(bays-1)/2)*(b.width*.68/Math.max(1,bays-1));
   const side=b.depth/2+.14;
   result.push(Object.freeze({
    x:b.x+along*s+side*c,z:b.z+along*c-side*s,
    y:.7+Math.min(b.height-1.1,1.6+floor*2.7),
    yaw:b.yaw,width:Math.min(1.15,b.width*.12),height:Math.min(1.25,b.height*.16),
    warmth:rand(),buildingIndex:bi
   }));
  }
 }
 return Object.freeze(result);
}
export function sampleDestinationWindowGlow(nightBlend=0){
 const night=clamp(Number.isFinite(nightBlend)?nightBlend:0,0,1);
 return Object.freeze({opacity:night*.94,emissiveIntensity:.15+night*1.7,visible:night>.015});
}
