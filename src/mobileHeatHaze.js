const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,Number.isFinite(v)?v:min));
const PROFILES=Object.freeze([
 Object.freeze({width:.42,height:.82,opacity:.32,rate:1.2}),
 Object.freeze({width:.34,height:.7,opacity:.27,rate:1}),
 Object.freeze({width:.27,height:.58,opacity:.22,rate:.82})
]);
export function getMobileHeatHazeProfile(qualityTier=0){return PROFILES[Math.round(clamp(qualityTier,0,2))];}
export function getMobileHeatHazeIntensity({active=false,speed=0,throttle=0,boost=false,studio=false}={}){
 if(!active||studio)return 0;
 const velocity=clamp(Math.abs(Number(speed)||0)/52);
 const load=clamp(Number(throttle)||0);
 return clamp(.08+velocity*.42+load*.2+(boost?.14:0));
}
export function createMobileHeatHazeShaderSources(){
 return {
  vertex:`varying vec2 vUv;
void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragment:`varying vec2 vUv;
uniform float uTime;
uniform float uIntensity;
uniform float uOpacity;
uniform float uRate;
void main(){
 vec2 p=(vUv-.5)*2.0;
 float radial=exp(-dot(p*vec2(.72,.9),p*vec2(.72,.9))*2.1);
 float wave=sin(vUv.y*24.0+uTime*3.2*uRate+sin(vUv.x*13.0-uTime*1.4))*0.5+0.5;
 float filament=smoothstep(.25,.92,wave)*(.38+.62*radial);
 float alpha=radial*filament*uIntensity*uOpacity;
 vec3 warm=vec3(1.0,.48,.2);
 vec3 cool=vec3(.48,.68,.82);
 vec3 tint=mix(warm,cool,clamp(vUv.y*.7,0.0,.7));
 gl_FragColor=vec4(tint,alpha);
}`
 };
}
export function createMobileHeatHazeState(THREE,scene){
 if(!THREE?.ShaderMaterial||!THREE?.PlaneGeometry||!scene)throw new TypeError('Mobile heat haze requires Three.js and a scene');
 const sources=createMobileHeatHazeShaderSources();
 const makeMesh=()=>{
  const material=new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uIntensity:{value:0},uOpacity:{value:.27},uRate:{value:1}},vertexShader:sources.vertex,fragmentShader:sources.fragment,transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);
  mesh.frustumCulled=false;mesh.renderOrder=4;mesh.visible=false;scene.add(mesh);return mesh;
 };
 return {THREE,scene,engine:makeMesh(),exhaust:makeMesh(),disposed:false};
}
export function updateMobileHeatHaze(state,{camera,car,time=0,intensity=0,qualityTier=0}={}){
 if(!state||state.disposed)return false;
 if(!camera||!car){state.engine.visible=false;state.exhaust.visible=false;return false;}
 car.updateWorldMatrix?.(true,false);
 const profile=getMobileHeatHazeProfile(qualityTier);
 const points=[[state.engine,0,.48,-.12],[state.exhaust,0,.34,1.35]];
 for(const [mesh,x,y,z] of points){
  const u=mesh.material.uniforms;
  u.uTime.value=Number(time)||0;u.uIntensity.value=clamp(intensity);u.uOpacity.value=profile.opacity;u.uRate.value=profile.rate;
  car.localToWorld(mesh.position.set(x,y,z));
  mesh.quaternion.copy(camera.quaternion);
  mesh.scale.set(profile.width,profile.height,1);
  mesh.visible=intensity>.015;
 }
 return true;
}
export function disposeMobileHeatHazeState(state){
 if(!state||state.disposed)return false;
 state.disposed=true;
 for(const mesh of [state.engine,state.exhaust]){state.scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();}
 return true;
}
