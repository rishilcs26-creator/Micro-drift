const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

export function getPCVolumetricCloudProfile(id='standard'){
 const quality=id==='ultra'?'ultra':id==='high'?'high':'standard';
 const profile=quality==='ultra'
  ?{enabled:true,steps:12,base:620,top:1420,density:1.08,coverageScale:1.04,extinction:.00185,noiseScale:.00082,detailScale:3.2,domeRadius:4100,rayDistance:12000,windScale:.62}
  :quality==='high'
   ?{enabled:true,steps:8,base:680,top:1380,density:.88,coverageScale:.94,extinction:.00155,noiseScale:.0009,detailScale:2.8,domeRadius:4000,rayDistance:11000,windScale:.52}
   :{enabled:false,steps:6,base:720,top:1320,density:.62,coverageScale:.78,extinction:.0012,noiseScale:.001,detailScale:2.4,domeRadius:3800,rayDistance:10000,windScale:.4};
 return Object.freeze({id:quality,...profile});
}

export function samplePCVolumetricCloudWeather(weather={},wind={},elapsedSeconds=0){
 const rain=clamp(finite(weather.rainIntensity,0),0,1);
 const mist=clamp(finite(weather.mistIntensity,0),0,1);
 const wetness=clamp(finite(weather.wetness,0),0,1);
 const windX=finite(wind.x,finite(weather.windX,0));
 const windZ=finite(wind.z,finite(weather.windZ,0));
 const wave=.5+.5*Math.sin(Math.max(0,finite(elapsedSeconds,0))*.0017);
 return Object.freeze({
  coverage:clamp(.17+rain*.48+mist*.25+wetness*.08+wave*.025,.12,.92),
  density:clamp(.44+rain*.42+mist*.24,.3,1.2),
  mist,
  rain,
  windX,
  windZ
 });
}

export const PC_CLOUD_VERTEX_SHADER=/* glsl */`
varying vec3 vPCCloudRay;
void main(){
 vPCCloudRay=normalize(position);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}`;

export const PC_CLOUD_FRAGMENT_SHADER=/* glsl */`
uniform sampler2D uBlueNoise;
uniform vec2 uWind;
uniform float uTime;
uniform float uFrame;
uniform float uCloudBase;
uniform float uCloudTop;
uniform float uCloudScale;
uniform float uDetailScale;
uniform float uCoverage;
uniform float uDensity;
uniform float uMist;
uniform float uRain;
uniform float uExtinction;
uniform float uMaxDistance;
uniform float uSteps;
uniform float uSunIntensity;
uniform float uAmbientIntensity;
uniform vec3 uSunDirection;
uniform vec3 uSunColor;
uniform vec3 uAmbientColor;
varying vec3 vPCCloudRay;

float hashPCCloud(vec2 p){
 return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);
}
float noisePCCloud(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.0-2.0*f);
 float a=hashPCCloud(i);
 float b=hashPCCloud(i+vec2(1.0,0.0));
 float c=hashPCCloud(i+vec2(0.0,1.0));
 float d=hashPCCloud(i+vec2(1.0,1.0));
 return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
float fbmPCCloud(vec2 p){
 float value=0.0,amplitude=.5;
 for(int octave=0;octave<3;octave++){
  value+=noisePCCloud(p)*amplitude;
  p=p*2.03+vec2(17.17,9.23);
  amplitude*=.5;
 }
 return value;
}
float henyeyGreensteinPCCloud(float cosine,float g){
 float g2=g*g;
 return (1.0-g2)/(12.5663706*pow(max(1.0+g2-2.0*g*cosine,.001),1.5));
}
float densityPCCloud(vec3 worldPosition){
 float height01=clamp((worldPosition.y-uCloudBase)/max(uCloudTop-uCloudBase,1.0),0.0,1.0);
 float vertical=smoothstep(0.0,.14,height01)*(1.0-smoothstep(.76,1.0,height01));
 vec2 drift=uWind*uTime;
 vec2 uv=worldPosition.xz*uCloudScale+drift+vec2(worldPosition.y*.00017,-worldPosition.y*.00011);
 float base=fbmPCCloud(uv);
 float detail=fbmPCCloud(uv*uDetailScale+vec2(13.7,7.9));
 float threshold=mix(.72,.39,uCoverage);
 float shape=smoothstep(threshold,threshold+.2,base+(detail-.5)*.24);
 return shape*vertical*uDensity*(1.0+uMist*.16+uRain*.08);
}
void main(){
 vec3 rayDirection=normalize(vPCCloudRay);
 if(abs(rayDirection.y)<.002)discard;
 float a=(uCloudBase-cameraPosition.y)/rayDirection.y;
 float b=(uCloudTop-cameraPosition.y)/rayDirection.y;
 float rayStart=max(min(a,b),0.0);
 float rayEnd=min(max(a,b),uMaxDistance);
 if(rayEnd<=rayStart)discard;
 float stepLength=(rayEnd-rayStart)/uSteps;
 vec2 jitterUV=mod(gl_FragCoord.xy+vec2(mod(uFrame,4.0),mod(uFrame*3.0,4.0)),4.0)/4.0;
 float jitter=texture2D(uBlueNoise,jitterUV).r;
 float distanceAlongRay=rayStart+stepLength*jitter;
 float transmittance=1.0;
 vec3 radiance=vec3(0.0);
 for(int i=0;i<16;i++){
  if(float(i)>=uSteps||transmittance<.025)break;
  vec3 samplePosition=cameraPosition+rayDirection*distanceAlongRay;
  float density=densityPCCloud(samplePosition);
  if(density>.001){
   float opticalDepth=density*stepLength*uExtinction;
   float sampleAlpha=1.0-exp(-opticalDepth);
   float forwardPhase=henyeyGreensteinPCCloud(dot(rayDirection,uSunDirection),.58);
   float backPhase=henyeyGreensteinPCCloud(dot(-rayDirection,uSunDirection),-.12);
   float phase=.22+forwardPhase*2.2+backPhase*.38;
   float selfShadow=exp(-density*1.35);
   vec3 ambient=uAmbientColor*uAmbientIntensity*(.48+.52*selfShadow);
   vec3 direct=uSunColor*uSunIntensity*phase*(.24+.76*selfShadow);
   vec3 sampleLight=ambient+direct;
   radiance+=transmittance*sampleAlpha*sampleLight;
   transmittance*=1.0-sampleAlpha;
  }
  distanceAlongRay+=stepLength;
 }
 float alpha=1.0-transmittance;
 if(alpha<.004)discard;
 vec3 straightColor=radiance/max(alpha,.0001);
 gl_FragColor=vec4(straightColor,alpha);
}`;

function createBlueNoiseTexture(THREE){
 const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 const data=new Uint8Array(4*4*4);
 for(let i=0;i<16;i++){const value=Math.round((bayer[i]+.5)/16*255),offset=i*4;data[offset]=value;data[offset+1]=value;data[offset+2]=value;data[offset+3]=255;}
 const texture=new THREE.DataTexture(data,4,4,THREE.RGBAFormat,THREE.UnsignedByteType);
 texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestFilter;
 texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
 if('colorSpace'in texture&&THREE.NoColorSpace!==undefined)texture.colorSpace=THREE.NoColorSpace;
 texture.generateMipmaps=false;texture.needsUpdate=true;
 return texture;
}

export function createPCVolumetricClouds(THREE,scene,camera,{profile='standard'}={}){
 if(!THREE?.ShaderMaterial||!THREE?.SphereGeometry||!THREE?.Mesh||!scene?.add||!camera?.position)throw new TypeError('PC volumetric clouds require Three.js, a scene and a camera');
 const noiseTexture=createBlueNoiseTexture(THREE);
 const uniforms={
  uBlueNoise:{value:noiseTexture},uWind:{value:new THREE.Vector2(0,0)},
  uTime:{value:0},uFrame:{value:0},uCloudBase:{value:680},uCloudTop:{value:1380},
  uCloudScale:{value:.0009},uDetailScale:{value:2.8},uCoverage:{value:.24},uDensity:{value:.8},
  uMist:{value:0},uRain:{value:0},uExtinction:{value:.00155},uMaxDistance:{value:13500},
  uSteps:{value:8},uSunIntensity:{value:2.4},uAmbientIntensity:{value:.8},
  uSunDirection:{value:new THREE.Vector3(-.4,.82,.3).normalize()},
  uSunColor:{value:new THREE.Color(0xffdfb2)},uAmbientColor:{value:new THREE.Color(0x9bb7d6)}
 };
 const material=new THREE.ShaderMaterial({
  uniforms,vertexShader:PC_CLOUD_VERTEX_SHADER,fragmentShader:PC_CLOUD_FRAGMENT_SHADER,
  transparent:true,depthTest:true,depthWrite:false,side:THREE.BackSide,
  blending:THREE.NormalBlending,fog:false,toneMapped:false
 });
 const geometry=new THREE.SphereGeometry(1,48,32);
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='pc-volumetric-cloud-dome';mesh.frustumCulled=false;mesh.renderOrder=0;
 scene.add(mesh);
 let currentProfile=getPCVolumetricCloudProfile(profile),disposed=false,elapsed=0,frame=0;
 const applyProfile=next=>{
  currentProfile=getPCVolumetricCloudProfile(next);
  mesh.visible=currentProfile.enabled;
  mesh.scale.setScalar(currentProfile.domeRadius);
  uniforms.uCloudBase.value=currentProfile.base;
  uniforms.uCloudTop.value=currentProfile.top;
  uniforms.uDensity.value=currentProfile.density;
  uniforms.uCloudScale.value=currentProfile.noiseScale;
  uniforms.uDetailScale.value=currentProfile.detailScale;
  uniforms.uExtinction.value=currentProfile.extinction;
  uniforms.uSteps.value=currentProfile.steps;
  uniforms.uMaxDistance.value=currentProfile.rayDistance;
  return currentProfile;
 };
 applyProfile(profile);
 const update=({dt=0,weather={},wind={},sunDirection,sunColor,ambientColor,sunIntensity,ambientIntensity,elapsedSeconds}={})=>{
  if(disposed||!currentProfile.enabled)return false;
  const delta=clamp(finite(dt,0),0,.1);
  elapsed=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):elapsed+delta;
  frame=(frame+1)%4096;
  const sample=samplePCVolumetricCloudWeather(weather,wind,elapsed);
  mesh.position.copy(camera.position);
  uniforms.uTime.value=elapsed;uniforms.uFrame.value=frame;
  uniforms.uCoverage.value=clamp(sample.coverage*currentProfile.coverageScale,.08,.94);
  uniforms.uDensity.value=currentProfile.density*sample.density;
  uniforms.uMist.value=sample.mist;uniforms.uRain.value=sample.rain;
  uniforms.uWind.value.set(sample.windX*currentProfile.windScale,sample.windZ*currentProfile.windScale);
  if(sunDirection?.isVector3)uniforms.uSunDirection.value.copy(sunDirection).normalize();
  else if(sunDirection&&Number.isFinite(sunDirection.x)&&Number.isFinite(sunDirection.y)&&Number.isFinite(sunDirection.z))uniforms.uSunDirection.value.set(sunDirection.x,sunDirection.y,sunDirection.z).normalize();
  if(sunColor?.isColor)uniforms.uSunColor.value.copy(sunColor);
  if(ambientColor?.isColor)uniforms.uAmbientColor.value.copy(ambientColor);
  uniforms.uSunIntensity.value=clamp(finite(sunIntensity,2.4),0,6);
  uniforms.uAmbientIntensity.value=clamp(finite(ambientIntensity,.8),0,3);
  return true;
 };
 const dispose=()=>{
  if(disposed)return;disposed=true;scene.remove(mesh);geometry.dispose();material.dispose();noiseTexture.dispose();
 };
 return {mesh,material,uniforms,get profile(){return currentProfile;},setProfile:applyProfile,update,dispose};
}

export function updatePCVolumetricClouds(state,options){return state?.update?.(options)??false;}
export function disposePCVolumetricClouds(state){state?.dispose?.();}
