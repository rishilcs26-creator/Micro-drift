const PROFILES=Object.freeze({
 standard:Object.freeze({strength:1.8,radius:0.82,opacity:0.52,blurPixels:1.2}),
 high:Object.freeze({strength:2.7,radius:1,opacity:0.68,blurPixels:2.1}),
 ultra:Object.freeze({strength:3.8,radius:1.18,opacity:0.78,blurPixels:3.0})
});
const VERSION='pc-thermal-heat-haze-motion-blur-v2';
export function getPCHeatHazeProfile(tier='standard'){
 return PROFILES[tier]||PROFILES.standard;
}
export function getPCHeatHazeIntensity({active=false,speed=0,throttle=0,boost=false,studio=false}={}){
 if(!active||studio)return 0;
 const velocity=Math.min(1,Math.max(0,Math.abs(Number(speed)||0)/52));
 const load=Math.min(1,Math.max(0,Number(throttle)||0));
 return Math.min(1,0.12+velocity*.48+load*.24+(boost?.16:0));
}
export function createPCHeatHazeShaderSources(){
 return {
  vertex:`varying vec2 vUv;
void main(){
 vUv=uv;
 gl_Position=vec4(position.xy,0.0,1.0);
}`,
  fragment:`#include <common>
#include <tonemapping_pars_fragment>
#include <colorspace_pars_fragment>
uniform sampler2D tDiffuse;
uniform vec2 uResolution;
uniform vec2 uEngineUv;
uniform vec2 uExhaustUv;
uniform float uTime;
uniform float uIntensity;
uniform float uStrength;
uniform float uRadius;
uniform float uOpacity;
uniform vec2 uCarUv;
uniform vec2 uMotionUv;
uniform float uMotionAmount;
uniform float uMotionScale;
uniform float uCarRadius;
varying vec2 vUv;
float heatField(vec2 uv,vec2 centre,vec2 radius){
 vec2 delta=(uv-centre)/radius;
 return exp(-dot(delta,delta)*1.65);
}
void main(){
 vec2 aspect=vec2(uResolution.x/max(uResolution.y,1.0),1.0);
 float engineHeat=heatField(vUv,uEngineUv,vec2(0.115,0.085)*uRadius*aspect);
 float exhaustHeat=heatField(vUv,uExhaustUv,vec2(0.085,0.12)*uRadius*aspect);
 float heatMask=max(engineHeat*0.72,exhaustHeat);
 float shimmerA=sin(vUv.y*218.0+uTime*7.4+sin(vUv.x*39.0+uTime*2.1));
 float shimmerB=cos(vUv.x*146.0-uTime*5.3+vUv.y*27.0);
 float turbulence=shimmerA*0.62+shimmerB*0.38;
 vec2 direction=vec2(turbulence,cos(vUv.y*184.0-uTime*6.1+vUv.x*31.0));
 vec2 offset=direction*(uStrength/uResolution)*heatMask*uIntensity;
 vec2 sampleUv=clamp(vUv+offset,vec2(0.001),vec2(0.999));
 vec4 original=texture2D(tDiffuse,vUv);
 vec4 refracted=texture2D(tDiffuse,sampleUv);
 float haze=clamp(heatMask*uIntensity*uOpacity,0.0,0.82);
 vec3 softened=mix(original.rgb,refracted.rgb,haze);
 softened+=vec3(0.018,0.012,0.006)*haze;
 vec2 carDelta=(vUv-uCarUv)/vec2(max(uCarRadius,0.001)*aspect.x,max(uCarRadius,0.001));
 float carMask=exp(-dot(carDelta,carDelta)*2.4);
 vec2 blurStep=clamp(uMotionUv,vec2(-0.012),vec2(0.012))*uMotionAmount*uMotionScale*carMask;
 vec3 motion=texture2D(tDiffuse,clamp(vUv-blurStep,vec2(0.001),vec2(0.999))).rgb*0.12;
 motion+=texture2D(tDiffuse,clamp(vUv-blurStep*0.5,vec2(0.001),vec2(0.999))).rgb*0.22;
 motion+=original.rgb*0.32;
 motion+=texture2D(tDiffuse,clamp(vUv+blurStep*0.5,vec2(0.001),vec2(0.999))).rgb*0.22;
 motion+=texture2D(tDiffuse,clamp(vUv+blurStep,vec2(0.001),vec2(0.999))).rgb*0.12;
 softened=mix(softened,motion,clamp(carMask*uMotionAmount*0.58,0.0,0.58));
 gl_FragColor=vec4(softened,original.a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
 };
}
export function createPCHeatHazeState(THREE,renderer){
 if(!THREE?.WebGLRenderTarget||!renderer?.getDrawingBufferSize)throw new TypeError('PC heat haze requires Three.js and a WebGL renderer');
 const size=renderer.getDrawingBufferSize(new THREE.Vector2());
 const target=new THREE.WebGLRenderTarget(Math.max(1,size.x),Math.max(1,size.y),{depthBuffer:false,stencilBuffer:false});
 target.texture.minFilter=THREE.LinearFilter;target.texture.magFilter=THREE.LinearFilter;target.texture.generateMipmaps=false;
 const sources=createPCHeatHazeShaderSources();
 const material=new THREE.ShaderMaterial({uniforms:{
  tDiffuse:{value:target.texture},uResolution:{value:new THREE.Vector2(Math.max(1,size.x),Math.max(1,size.y))},
  uEngineUv:{value:new THREE.Vector2(.5,.5)},uExhaustUv:{value:new THREE.Vector2(.5,.5)},
  uTime:{value:0},uIntensity:{value:0},uStrength:{value:2.7},uRadius:{value:1},uOpacity:{value:.68},
  uCarUv:{value:new THREE.Vector2(.5,.5)},uMotionUv:{value:new THREE.Vector2(0,0)},uMotionAmount:{value:0},uMotionScale:{value:1},uCarRadius:{value:.12}
 },vertexShader:sources.vertex,fragmentShader:sources.fragment,depthTest:false,depthWrite:false,toneMapped:true});
 const postScene=new THREE.Scene(),postCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);quad.frustumCulled=false;postScene.add(quad);
 return {target,material,postScene,postCamera,quad,disposed:false,THREE};
}
function updateTargetSize(state,renderer){
 const size=renderer.getDrawingBufferSize(new state.THREE.Vector2());
 const width=Math.max(1,Math.floor(size.x)),height=Math.max(1,Math.floor(size.y));
 if(state.target.width!==width||state.target.height!==height){
  state.target.setSize(width,height);state.material.uniforms.uResolution.value.set(width,height);
 }
}
function projectLocalPoint(THREE,car,camera,x,y,z){
 const point=new THREE.Vector3(x,y,z);
 car.localToWorld(point);point.project(camera);
 return new THREE.Vector2(point.x*.5+.5,point.y*.5+.5);
}
export function renderPCHeatHaze(state,{renderer,scene,camera,car,time=0,intensity=0,profile=getPCHeatHazeProfile(),velocity={x:0,z:0},motionIntensity=0}={}){
 if(!state||state.disposed||!renderer||!scene||!camera||!car)return false;
 const THREE=state.THREE,uniforms=state.material.uniforms;
 try{
  updateTargetSize(state,renderer);
  car.updateMatrixWorld?.(true);camera.updateMatrixWorld?.(true);
  const engineUv=projectLocalPoint(THREE,car,camera,0,.48,-.12);
  const exhaustUv=projectLocalPoint(THREE,car,camera,0,.34,1.35);
  const carUv=projectLocalPoint(THREE,car,camera,0,.62,0);
  const velocityX=Number(velocity?.x)||0,velocityZ=Number(velocity?.z)||0;
  const velocityLength=Math.hypot(velocityX,velocityZ);
  const motionPoint=new THREE.Vector3(velocityX,0,velocityZ);
  if(velocityLength>0.001)motionPoint.multiplyScalar(.045/velocityLength);
  else motionPoint.set(0,0,0);
  const projectedMotion=car.localToWorld(new THREE.Vector3(0,.62,0)).add(motionPoint).project(camera);
  const motionUv=new THREE.Vector2(projectedMotion.x*.5+.5,projectedMotion.y*.5+.5).sub(carUv);
  const motionAmount=Math.max(0,Math.min(1,Number(motionIntensity)||0));
  uniforms.tDiffuse.value=state.target.texture;
  uniforms.uEngineUv.value.copy(engineUv);uniforms.uExhaustUv.value.copy(exhaustUv);
  uniforms.uCarUv.value.copy(carUv);uniforms.uMotionUv.value.copy(motionUv);uniforms.uMotionAmount.value=motionAmount;uniforms.uMotionScale.value=profile.blurPixels||1;uniforms.uCarRadius.value=profile.carRadius||.13;
  uniforms.uTime.value=Number(time)||0;uniforms.uIntensity.value=Math.max(0,Math.min(1,Number(intensity)||0));
  uniforms.uStrength.value=profile.strength;uniforms.uRadius.value=profile.radius;uniforms.uOpacity.value=profile.opacity;
  renderer.setRenderTarget(state.target);renderer.render(scene,camera);
  renderer.setRenderTarget(null);renderer.render(state.postScene,state.postCamera);
  return true;
 }catch(error){
  try{renderer.setRenderTarget(null);renderer.render(scene,camera);}catch{}
  state.lastError=String(error?.message||error);
  return false;
 }
}
export function disposePCHeatHazeState(state){
 if(!state||state.disposed)return false;
 state.disposed=true;state.target.dispose();state.material.dispose();state.quad.geometry.dispose();
 state.postScene.clear();return true;
}
export {VERSION as PC_HEAT_HAZE_VERSION};
