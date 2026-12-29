import { Vector2, Uniform } from 'three';
import { Effect, BlendFunction } from 'postprocessing';

const fragmentShader=`
uniform vec2 uResolution;
uniform vec2 uEngineUv;
uniform vec2 uExhaustUv;
uniform vec2 uCarUv;
uniform vec2 uMotionUv;
uniform float uTime;
uniform float uIntensity;
uniform float uStrength;
uniform float uRadius;
uniform float uOpacity;
uniform float uMotionAmount;
uniform float uMotionScale;
uniform float uCarRadius;
float heatField(vec2 uv,vec2 centre,vec2 radius){
 vec2 delta=(uv-centre)/radius;
 return exp(-dot(delta,delta)*1.65);
}
void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){
 vec2 aspect=vec2(uResolution.x/max(uResolution.y,1.0),1.0);
 float engineHeat=heatField(uv,uEngineUv,vec2(.115,.085)*uRadius*aspect);
 float exhaustHeat=heatField(uv,uExhaustUv,vec2(.085,.12)*uRadius*aspect);
 float heatMask=max(engineHeat*.72,exhaustHeat);
 float shimmerA=sin(uv.y*218.0+uTime*7.4+sin(uv.x*39.0+uTime*2.1));
 float shimmerB=cos(uv.x*146.0-uTime*5.3+uv.y*27.0);
 vec2 direction=vec2(shimmerA*.62+shimmerB*.38,cos(uv.y*184.0-uTime*6.1+uv.x*31.0));
 vec2 offset=direction*(uStrength/max(uResolution,vec2(1.0)))*heatMask*uIntensity;
 vec3 refracted=texture2D(inputBuffer,clamp(uv+offset,vec2(.001),vec2(.999))).rgb;
 float haze=clamp(heatMask*uIntensity*uOpacity,0.0,.82);
 vec3 result=mix(inputColor.rgb,refracted,haze)+vec3(.018,.012,.006)*haze;
 vec2 carDelta=(uv-uCarUv)/vec2(max(uCarRadius,.001)*aspect.x,max(uCarRadius,.001));
 float carMask=exp(-dot(carDelta,carDelta)*2.4);
 vec2 blurStep=clamp(uMotionUv,vec2(-.012),vec2(.012))*uMotionAmount*uMotionScale*carMask;
 vec3 motion=texture2D(inputBuffer,clamp(uv-blurStep,vec2(.001),vec2(.999))).rgb*.12;
 motion+=texture2D(inputBuffer,clamp(uv-blurStep*.5,vec2(.001),vec2(.999))).rgb*.22;
 motion+=inputColor.rgb*.32;
 motion+=texture2D(inputBuffer,clamp(uv+blurStep*.5,vec2(.001),vec2(.999))).rgb*.22;
 motion+=texture2D(inputBuffer,clamp(uv+blurStep,vec2(.001),vec2(.999))).rgb*.12;
 result=mix(result,motion,clamp(carMask*uMotionAmount*.58,0.0,.58));
 outputColor=vec4(result,inputColor.a);
}`;
export class PCHeatHazeEffect extends Effect{
 constructor(profile={}){
  const uniforms=new Map([
   ['uResolution',new Uniform(new Vector2(1,1))],['uEngineUv',new Uniform(new Vector2(.5,.5))],
   ['uExhaustUv',new Uniform(new Vector2(.5,.5))],['uCarUv',new Uniform(new Vector2(.5,.5))],
   ['uMotionUv',new Uniform(new Vector2())],['uTime',new Uniform(0)],['uIntensity',new Uniform(0)],
   ['uStrength',new Uniform(profile.strength??2.7)],['uRadius',new Uniform(profile.radius??1)],
   ['uOpacity',new Uniform(profile.opacity??.68)],['uMotionAmount',new Uniform(0)],
   ['uMotionScale',new Uniform(profile.blurPixels??2.1)],['uCarRadius',new Uniform(profile.carRadius??.13)]
  ]);
  super('MACRO DRIFT PC Heat Haze',fragmentShader,{blendFunction:BlendFunction.NORMAL,uniforms});
 }
}
function project(THREE,car,camera,x,y,z){
 return car.localToWorld(new THREE.Vector3(x,y,z)).project(camera);
}
export function updatePCHeatHazeEffect(effect,{THREE,car,camera,time=0,intensity=0,profile={},velocity={x:0,z:0},motionIntensity=0,width=1,height=1}={}){
 if(!effect||!car||!camera)return false;
 const u=effect.uniforms;
 car.updateMatrixWorld?.(true);camera.updateMatrixWorld?.(true);
 const point=(x,y,z)=>{const p=project(THREE,car,camera,x,y,z);return new THREE.Vector2(p.x*.5+.5,p.y*.5+.5);};
 const engine=point(0,.48,-.12),exhaust=point(0,.34,1.35),centre=point(0,.62,0);
 const vx=Number(velocity.x)||0,vz=Number(velocity.z)||0,len=Math.hypot(vx,vz);
 const delta=len>.001?new THREE.Vector3(vx,0,vz).multiplyScalar(.045/len):new THREE.Vector3();
 const motion=car.localToWorld(new THREE.Vector3(0,.62,0)).add(delta).project(camera);
 u.get('uResolution').value.set(Math.max(1,width),Math.max(1,height));
 u.get('uEngineUv').value.copy(engine);u.get('uExhaustUv').value.copy(exhaust);
 u.get('uCarUv').value.copy(centre);u.get('uMotionUv').value.set(motion.x*.5+.5-centre.x,motion.y*.5+.5-centre.y);
 u.get('uTime').value=Number(time)||0;u.get('uIntensity').value=Math.max(0,Math.min(1,Number(intensity)||0));
 u.get('uStrength').value=profile.strength??2.7;u.get('uRadius').value=profile.radius??1;
 u.get('uOpacity').value=profile.opacity??.68;u.get('uMotionAmount').value=Math.max(0,Math.min(1,Number(motionIntensity)||0));
 u.get('uMotionScale').value=profile.blurPixels??2.1;u.get('uCarRadius').value=profile.carRadius??.13;
 return true;
}
