const PROFILES=Object.freeze({
 standard:Object.freeze({intensity:.11,density:48,threshold:.993,flakeRadius:.085,orangePeel:.0012}),
 high:Object.freeze({intensity:.17,density:66,threshold:.989,flakeRadius:.09,orangePeel:.0018}),
 ultra:Object.freeze({intensity:.23,density:84,threshold:.985,flakeRadius:.095,orangePeel:.0024})
});
const PATCH_VERSION='pc-cellular-fresnel-orange-peel-v2';
const uniformsByMaterial=new WeakMap();
export function getPCMetallicFlakeProfile(tier='standard'){
 return PROFILES[tier]||PROFILES.standard;
}
export function createPCMetallicFlakeShader(){
 return {
  vertexHeader:'varying vec3 vPcFlakeWorldPosition;',
  vertexBody:'vPcFlakeWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;',
  fragmentHeader:`varying vec3 vPcFlakeWorldPosition;
uniform float pcFlakeIntensity;
uniform float pcFlakeDensity;
uniform float pcFlakeThreshold;
uniform float pcFlakeRadius;
uniform float pcOrangePeelStrength;
vec3 pcFlakeHash3(vec3 p){
 return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);
}
float pcPaintCellularFlake(vec3 p){
 vec3 cell=floor(p),local=fract(p);
 float nearest=10.0,second=10.0,seed=0.0;
 for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
  vec3 offset=vec3(float(x),float(y),float(z));
  vec3 hash=pcFlakeHash3(cell+offset);
  vec3 feature=offset+0.18+hash*0.64-local;
  float distanceSquared=dot(feature,feature);
  if(distanceSquared<nearest){second=nearest;nearest=distanceSquared;seed=hash.x;}
  else if(distanceSquared<second){second=distanceSquared;}
 }
 float cellEdge=sqrt(max(second,0.0))-sqrt(max(nearest,0.0));
 float core=1.0-smoothstep(pcFlakeRadius*0.35,pcFlakeRadius,sqrt(max(nearest,0.0)));
 return core*(0.72+0.28*seed)*smoothstep(0.0,pcFlakeRadius*0.9,cellEdge);
}`,
  fragmentBody:`float pcFlakeDistance=length(vPcFlakeWorldPosition-cameraPosition);
float pcFlakeFade=1.0-smoothstep(24.0,95.0,pcFlakeDistance);
vec3 pcFlakeView=normalize(-vViewPosition);
float pcFlakeFresnel=pow(1.0-clamp(abs(dot(normalize(normal),pcFlakeView)),0.0,1.0),1.65);
float pcFlakePattern=pcPaintCellularFlake(vPcFlakeWorldPosition*pcFlakeDensity);
float pcFlakeGlint=pcFlakePattern*pcFlakeFade*(0.22+0.78*pcFlakeFresnel);
totalEmissiveRadiance+=vec3(1.0,0.91,0.78)*pcFlakeGlint*pcFlakeIntensity;`,
  clearcoatBody:`float pcOrangePeelNoise=sin(dot(vPcFlakeWorldPosition,vec3(91.7,113.1,77.3)))*sin(dot(vPcFlakeWorldPosition,vec3(47.3,59.9,83.1)));
vec2 pcOrangePeelSlope=vec2(dFdx(pcOrangePeelNoise),dFdy(pcOrangePeelNoise))*pcOrangePeelStrength;
clearcoatNormal=normalize(clearcoatNormal+vec3(pcOrangePeelSlope,0.0));`
 };
}
function inject(source,anchor,addition){
 if(!source.includes(anchor))throw new Error('Expected Three.js shader chunk missing: '+anchor);
 return source.replace(anchor,anchor+'\n'+addition);
}
export function configurePCMetallicFlakes(material,profile=getPCMetallicFlakeProfile()){
 if(!material?.isMeshPhysicalMaterial)return false;
 if(!material.userData)material.userData={};
 if(!material.userData.pcMetallicFlakesPatched){
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   const patch=createPCMetallicFlakeShader();
   shader.vertexShader=inject(shader.vertexShader,'#include <common>',patch.vertexHeader);
   shader.vertexShader=inject(shader.vertexShader,'#include <begin_vertex>',patch.vertexBody);
   shader.fragmentShader=inject(shader.fragmentShader,'#include <common>',patch.fragmentHeader);
   shader.fragmentShader=inject(shader.fragmentShader,'#include <emissivemap_fragment>',patch.fragmentBody);
   if(shader.fragmentShader.includes('#include <clearcoat_normal_fragment_maps>')){
    shader.fragmentShader=inject(shader.fragmentShader,'#include <clearcoat_normal_fragment_maps>',patch.clearcoatBody);
   }
   shader.uniforms.pcFlakeIntensity={value:this.userData.pcMetallicFlakeProfile.intensity};
   shader.uniforms.pcFlakeDensity={value:this.userData.pcMetallicFlakeProfile.density};
   shader.uniforms.pcFlakeThreshold={value:this.userData.pcMetallicFlakeProfile.threshold};
   shader.uniforms.pcFlakeRadius={value:this.userData.pcMetallicFlakeProfile.flakeRadius};
   shader.uniforms.pcOrangePeelStrength={value:this.userData.pcMetallicFlakeProfile.orangePeel};
   uniformsByMaterial.set(this,shader.uniforms);
  };
  const previousKey=material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey=()=>String(previousKey?.()||'')+'|'+PATCH_VERSION;
  material.userData.pcMetallicFlakesPatched=true;
  material.needsUpdate=true;
 }
 material.userData.pcMetallicFlakeProfile=profile;
 const uniforms=uniformsByMaterial.get(material);
 if(uniforms){
  uniforms.pcFlakeIntensity.value=profile.intensity;
  uniforms.pcFlakeDensity.value=profile.density;
  uniforms.pcFlakeThreshold.value=profile.threshold;
  uniforms.pcFlakeRadius.value=profile.flakeRadius;
  uniforms.pcOrangePeelStrength.value=profile.orangePeel;
 }
 return true;
}
export function applyPCMetallicFlakes(root,profile=getPCMetallicFlakeProfile()){
 if(!root?.traverse)return 0;
 let count=0;
 root.traverse(object=>{
  const materials=Array.isArray(object.material)?object.material:(object.material?[object.material]:[]);
  for(const material of materials){
   if(!material?.isMeshPhysicalMaterial)continue;
   const reflective=(Number(material.metalness)||0)>.18&&(Number(material.clearcoat)||0)>.35;
   if(reflective&&configurePCMetallicFlakes(material,profile))count++;
  }
 });
 return count;
}
