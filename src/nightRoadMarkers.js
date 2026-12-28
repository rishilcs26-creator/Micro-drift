// Low-cost roadside delineators for night-time open-world navigation.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function createNightRoadMarkerPlan(roads=[],{spacing=34,maxMarkers=520,shoulderOffset=3.4}={}){
 const step=Number.isFinite(spacing)?clamp(spacing,18,90):34;
 const cap=Number.isFinite(maxMarkers)?Math.floor(clamp(maxMarkers,0,900)):520;
 const extra=Number.isFinite(shoulderOffset)?clamp(shoulderOffset,1.5,8):3.4;
 const markers=[];
 for(const road of Array.isArray(roads)?roads:[]){
  if(!road||![road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite)||road.length<24||road.width<4)continue;
  const count=Math.max(1,Math.floor((road.length-12)/step));
  const c=Math.cos(road.yaw),s=Math.sin(road.yaw);
  for(let i=0;i<=count;i++){
   const along=-road.length*.5+6+i*(road.length-12)/count;
   const x=road.x+s*along,z=road.z+c*along;
   for(const side of [-1,1]){
    if(markers.length>=cap)return Object.freeze(markers);
    markers.push(Object.freeze({x:x+c*side*(road.width*.5+extra),z:z-s*side*(road.width*.5+extra),yaw:road.yaw,side}));
   }
  }
 }
 return Object.freeze(markers);
}
export function sampleNightRoadMarkerGlow(nightBlend=0,rainIntensity=0){
 const night=clamp(Number.isFinite(nightBlend)?nightBlend:0,0,1);
 const rain=clamp(Number.isFinite(rainIntensity)?rainIntensity:0,0,1);
 return Object.freeze({opacity:night*.9,emissiveIntensity:.15+night*(.65+rain*.35)});
}
