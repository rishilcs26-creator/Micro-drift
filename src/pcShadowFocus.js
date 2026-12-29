const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function updatePCShadowFocus(light,position,{halfExtent=190}={}){
 if(!light?.shadow?.camera||!light?.shadow?.mapSize||!position)return false;
 const size=Math.max(1,Math.min(light.shadow.mapSize.x||2048,light.shadow.mapSize.y||2048));
 const extent=clamp(Number.isFinite(halfExtent)?halfExtent:190,80,320);
 const texel=(extent*2)/size;
 const x=Math.round((Number.isFinite(position.x)?position.x:0)/texel)*texel;
 const y=Number.isFinite(position.y)?position.y:0;
 const z=Math.round((Number.isFinite(position.z)?position.z:0)/texel)*texel;
 light.userData=light.userData||{};
 if(!light.userData.pcShadowOffset){
  const target=light.target?.position||{x:0,y:0,z:0};
  light.userData.pcShadowOffset={x:light.position.x-target.x,y:light.position.y-target.y,z:light.position.z-target.z};
 }
 const offset=light.userData.pcShadowOffset;
 if(light.target?.position?.set)light.target.position.set(x,y,z);
 light.position.set(x+offset.x,y+offset.y,z+offset.z);
 const camera=light.shadow.camera;
 camera.left=-extent;camera.right=extent;camera.top=extent;camera.bottom=-extent;
 camera.updateProjectionMatrix?.();
 light.shadow.needsUpdate=true;
 return true;
}
