const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function normalizeRoadParallaxOptions({steps=10,heightScale=0.018}={}){
 return Object.freeze({steps:Math.round(clamp(Number.isFinite(steps)?steps:10,4,16)),heightScale:clamp(Number.isFinite(heightScale)?heightScale:0.018,0.001,0.04)});
}
export function applyRoadParallaxOcclusion(material,options={}){
 if(!material)throw new TypeError('A road material is required');
 const profile=normalizeRoadParallaxOptions(options);
 const previous=material.onBeforeCompile;
 material.onBeforeCompile=shader=>{
  previous?.(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\\nuniform float uRoadParallaxScale;\\nconst int MACRO_POM_STEPS='+profile.steps+';');
  const mapChunk='#include <map_fragment>';
  const pom=`vec2 macroRoadUv=vMapUv;
  vec3 macroDp1=dFdx(-vViewPosition),macroDp2=dFdy(-vViewPosition);
  vec2 macroDu1=dFdx(vMapUv),macroDu2=dFdy(vMapUv);
  vec3 macroT=normalize(macroDp1*macroDu2.y-macroDp2*macroDu1.y);
  vec3 macroB=normalize(-macroDp1*macroDu2.x+macroDp2*macroDu1.x);
  vec3 macroN=normalize(normal);
  mat3 macroTbn=mat3(macroT,macroB,macroN);
  vec3 macroViewDir=transpose(macroTbn)*normalize(-vViewPosition);
  float macroLayerDepth=1.0/float(MACRO_POM_STEPS);
  float macroCurrentLayer=0.0;
  vec2 macroDelta=macroViewDir.xy/max(abs(macroViewDir.z),0.18)*uRoadParallaxScale/float(MACRO_POM_STEPS);
  vec2 macroCurrentUv=macroRoadUv;
  float macroHeight=1.0-texture2D(map,macroCurrentUv).r;
  for(int macroStep=0;macroStep<MACRO_POM_STEPS;macroStep++){
   if(macroCurrentLayer>=macroHeight)break;
   macroCurrentUv-=macroDelta;macroCurrentLayer+=macroLayerDepth;
   macroHeight=1.0-texture2D(map,macroCurrentUv).r;
  }
  vec2 macroPreviousUv=macroCurrentUv+macroDelta;
  float macroAfter=macroHeight-macroCurrentLayer;
  float macroBefore=(1.0-texture2D(map,macroPreviousUv).r)-(macroCurrentLayer-macroLayerDepth);
  float macroWeight=clamp(macroAfter/(macroAfter-macroBefore+0.0001),0.0,1.0);
  macroRoadUv=mix(macroCurrentUv,macroPreviousUv,macroWeight);
  vec4 texelColor=texture2D(map,macroRoadUv);
  texelColor=mapTexelToLinear(texelColor);
  diffuseColor*=texelColor;`;
  shader.fragmentShader=shader.fragmentShader.replace(mapChunk,pom);
  shader.uniforms.uRoadParallaxScale={value:profile.heightScale};
  material.userData.roadParallaxShader=shader;
 };
 material.customProgramCacheKey=()=>`macro-road-pom-${profile.steps}-${profile.heightScale}`;
 material.userData.roadParallaxProfile=profile;
 return profile;
}
