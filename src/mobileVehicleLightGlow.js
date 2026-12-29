const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,Number.isFinite(v)?v:min));
const PROFILE=Object.freeze([{size:.54,opacity:.48},{size:.42,opacity:.38},{size:.32,opacity:.28}]);
export function getMobileLightGlowProfile(qualityTier=0){return PROFILE[Math.round(clamp(qualityTier,0,2))];}
export function createMobileLightGlowShader(){
 return {
  vertex:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragment:`varying vec2 vUv;uniform vec3 uGlowColor;uniform float uGlowIntensity;uniform float uGlowOpacity;
void main(){vec2 p=(vUv-.5)*2.0;float r=dot(p,p);float core=exp(-r*8.0);float halo=exp(-r*2.6);float alpha=(core*.78+halo*.22)*uGlowIntensity*uGlowOpacity;if(alpha<.002)discard;gl_FragColor=vec4(uGlowColor,alpha);}`
 };
}
export function createMobileVehicleLightGlow(THREE,vehicle){
 if(!THREE?.ShaderMaterial||!vehicle?.add)throw new TypeError('Mobile vehicle light glow needs Three.js and a vehicle group');
 const source=createMobileLightGlowShader();
 const make=(name,x,y,z,color)=>{const material=new THREE.ShaderMaterial({uniforms:{uGlowColor:{value:new THREE.Color(color)},uGlowIntensity:{value:0},uGlowOpacity:{value:.4}},vertexShader:source.vertex,fragmentShader:source.fragment,transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);mesh.name=name;mesh.position.set(x,y,z);mesh.renderOrder=5;mesh.visible=false;vehicle.add(mesh);return mesh;};
 const lights=[];
 for(const x of [-.34,.34]){lights.push({mesh:make('mobile-headlamp-glow',x,.61,1.115,0xffe6bd),kind:'head'});lights.push({mesh:make('mobile-tail-lamp-glow',x,.58,-1.13,0xff3024),kind:'tail'});}
 return {vehicle,lights,disposed:false};
}
export function updateMobileVehicleLightGlow(state,{camera,headlightIntensity=0,brakeIntensity=.28,qualityTier=0}={}){
 if(!state||state.disposed)return false;
 const profile=getMobileLightGlowProfile(qualityTier);
 for(const entry of state.lights){
  const mesh=entry.mesh,head=entry.kind==='head';
  mesh.quaternion.copy(camera?.quaternion??mesh.parent.quaternion);
  mesh.scale.setScalar(profile.size*(head?1:.82));
  mesh.material.uniforms.uGlowOpacity.value=profile.opacity;
  mesh.material.uniforms.uGlowIntensity.value=clamp(head?headlightIntensity/2.4:brakeIntensity/2.1);
  mesh.visible=mesh.material.uniforms.uGlowIntensity.value>.015;
 }
 return true;
}
export function disposeMobileVehicleLightGlow(state){
 if(!state||state.disposed)return false;
 state.disposed=true;
 for(const {mesh} of state.lights){mesh.parent?.remove?.(mesh);mesh.geometry?.dispose?.();mesh.material?.dispose?.();}
 state.lights.length=0;return true;
}
