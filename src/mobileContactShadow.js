const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,Number.isFinite(v)?v:min));
const PROFILES=Object.freeze([
 Object.freeze({width:2.35,length:4.8,opacity:.34,softness:.82}),
 Object.freeze({width:2.1,length:4.35,opacity:.28,softness:.72}),
 Object.freeze({width:1.85,length:3.9,opacity:.22,softness:.62})
]);
export function getMobileContactShadowProfile(qualityTier=0){return PROFILES[Math.round(clamp(qualityTier,0,2))];}
export function sampleMobileContactShadow({airborne=false,height=0,suspension=0,qualityTier=0}={}){
 const profile=getMobileContactShadowProfile(qualityTier);
 const lift=clamp(Math.max(0,Number(height)||0)/1.25);
 const travel=clamp(Math.abs(Number(suspension)||0)/.35);
 const air=airborne?1:lift;
 return Object.freeze({opacity:profile.opacity*(1-air*.92)*(1-travel*.16),scale:1+air*.24,softness:profile.softness,visible:air<.985});
}
export function createMobileContactShadowState(THREE,scene){
 if(!THREE?.ShaderMaterial||!THREE?.PlaneGeometry||!scene)throw new TypeError('Mobile contact shadow requires Three.js and a scene');
 const material=new THREE.ShaderMaterial({
  uniforms:{uOpacity:{value:.3},uSoftness:{value:.72}},
  vertexShader:'varying vec2 vUv;\nvoid main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`varying vec2 vUv;
uniform float uOpacity;
uniform float uSoftness;
void main(){
 vec2 p=(vUv-.5)*2.0;
 float d=length(p*vec2(1.0,1.12));
 float alpha=(1.0-smoothstep(uSoftness,1.0,d))*uOpacity;
 gl_FragColor=vec4(vec3(.012,.016,.02),alpha);
}`,
  transparent:true,depthWrite:false,depthTest:true,polygonOffset:true,polygonOffsetFactor:-2,toneMapped:false
 });
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);
 mesh.rotation.x=-Math.PI/2;mesh.position.y=.018;mesh.renderOrder=2;mesh.frustumCulled=false;scene.add(mesh);
 return {THREE,scene,mesh,material,disposed:false};
}
export function updateMobileContactShadow(state,{car,airborne=false,height=0,suspension=0,qualityTier=0}={}){
 if(!state||state.disposed||!car)return false;
 const profile=getMobileContactShadowProfile(qualityTier);
 const response=sampleMobileContactShadow({airborne,height,suspension,qualityTier});
 state.mesh.position.x=car.position.x;state.mesh.position.z=car.position.z;state.mesh.rotation.z=-car.rotation.y;
 state.mesh.scale.set(profile.width*response.scale,profile.length*response.scale,1);
 state.material.uniforms.uOpacity.value=response.opacity;
 state.material.uniforms.uSoftness.value=response.softness;
 state.mesh.visible=response.visible&&response.opacity>.008;
 return true;
}
export function disposeMobileContactShadowState(state){
 if(!state||state.disposed)return false;
 state.disposed=true;state.scene.remove(state.mesh);state.mesh.geometry.dispose();state.material.dispose();return true;
}
