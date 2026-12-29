const clamp=(value,min,max)=>Math.min(max,Math.max(min,Number.isFinite(value)?value:min));
const mix=(a,b,t)=>Math.round(a*(1-t)+b*t);
const mixHex=(a,b,t)=>{const channel=shift=>mix((a>>shift)&255,(b>>shift)&255,t);return(channel(16)<<16)|(channel(8)<<8)|channel(0);};
const PROFILES=Object.freeze([
 Object.freeze({fogStrength:.88,windScale:.82,transmission:.82,terrainDetail:.8}),
 Object.freeze({fogStrength:1,windScale:1,transmission:1,terrainDetail:1}),
 Object.freeze({fogStrength:1.08,windScale:1.12,transmission:1.12,terrainDetail:1.12})
]);
const makeColor=(hex=0x9ab3c9)=>({r:((hex>>16)&255)/255,g:((hex>>8)&255)/255,b:(hex&255)/255,isColor:true,setHex(value){this.r=((value>>16)&255)/255;this.g=((value>>8)&255)/255;this.b=(value&255)/255;return this;},setRGB(r,g,b){this.r=r;this.g=g;this.b=b;return this;},copy(value){this.r=value.r;this.g=value.g;this.b=value.b;return this;},getHex(){return(Math.round(this.r*255)<<16)|(Math.round(this.g*255)<<8)|Math.round(this.b*255);}});
const fogUniforms=new WeakMap();
const slopeUniforms=new WeakMap();

/** Stable, allocation-light atmosphere grade for the existing open-world weather clock. */
export function sampleEnvironmentalAtmosphere({baseFogColor=0x8999a5,baseSkyColor=0x344b5c,near=1050,far=3900,sunElevation=22,azimuth=135,rain=0,mist=0,qualityTier=0}={}){
 const tier=PROFILES[Math.round(clamp(qualityTier,0,2))];
 const safeSunElevation=clamp(sunElevation,-8,85);
 const elevation=clamp((safeSunElevation+12)/78,0,1);
 const rainLevel=clamp(rain,0,1),mistLevel=clamp(mist,0,1);
 const haze=clamp((rainLevel*.2+mistLevel*.48)*tier.fogStrength,0,.72);
 const golden=clamp(1-Math.abs(safeSunElevation-7)/24,0,1);
 const night=1-elevation;
 const fogColor=mixHex(mixHex(baseFogColor,0xc4b6a0,golden*.16),0x17283b,night*.48);
 const skyColor=mixHex(mixHex(baseSkyColor,0xe5a879,golden*.24),0x101b30,night*.62);
 const safeNear=Math.max(.1,Number.isFinite(near)?near:1050);
 const safeFar=Math.max(safeNear+1,Number.isFinite(far)?far:3900);
 const farScale=clamp(1-haze*.38,.55,1);
 return Object.freeze({fogColor,skyColor,near:safeNear,far:Math.max(safeNear+1,safeFar*farScale),haze,sunElevation:safeSunElevation,azimuth:((Number.isFinite(azimuth)?azimuth:135)%360+360)%360,windScale:tier.windScale,transmissionScale:tier.transmission,terrainDetailScale:tier.terrainDetail});
}

/** Apply a height-aware distance veil to a material without discarding its existing shader hooks. */
export function configureHeightFog(material,{baseY=0,height=42,color=0x9ab3c9,strength=.42,start=30,end=320}={}){
 if(!material||typeof material!=='object')return false;
 material.userData??={};
 if(!material.userData.environmentalHeightFog){
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   shader.uniforms.uEnvFogBaseY={value:0};
   shader.uniforms.uEnvFogHeight={value:42};
   shader.uniforms.uEnvFogColor={value:makeColor(0x9ab3c9)};
   shader.uniforms.uEnvFogStrength={value:.42};
   shader.uniforms.uEnvFogStart={value:30};
   shader.uniforms.uEnvFogEnd={value:320};
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vEnvFogWorldPosition;');
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEnvFogWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uEnvFogBaseY;\nuniform float uEnvFogHeight;\nuniform vec3 uEnvFogColor;\nuniform float uEnvFogStrength;\nuniform float uEnvFogStart;\nuniform float uEnvFogEnd;\nvarying vec3 vEnvFogWorldPosition;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment','#include <fog_fragment');
   const anchor='#include <fog_fragment>';
   if(!shader.fragmentShader.includes(anchor))throw new Error('Three.js fog_fragment shader chunk is unavailable');
   shader.fragmentShader=shader.fragmentShader.replace(anchor,anchor+'\nfloat envHeightMask=1.0-smoothstep(uEnvFogBaseY,uEnvFogBaseY+max(uEnvFogHeight,.01),vEnvFogWorldPosition.y);\nfloat envDistanceMask=smoothstep(uEnvFogStart,max(uEnvFogStart+.01,uEnvFogEnd),length(vEnvFogWorldPosition-cameraPosition));\nfloat envFogAmount=clamp(envHeightMask*envDistanceMask*uEnvFogStrength,0.0,.9);\ngl_FragColor.rgb=mix(gl_FragColor.rgb,uEnvFogColor,envFogAmount);');
   fogUniforms.set(this,shader.uniforms);
  };
  const priorKey=material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey=()=>String(priorKey?.()||'')+'|macro-drift-environmental-height-fog-v1';
  material.userData.environmentalHeightFog=true;
  material.needsUpdate=true;
 }
 const uniforms=fogUniforms.get(material);
 if(uniforms){
  uniforms.uEnvFogBaseY.value=Number.isFinite(baseY)?baseY:0;
  uniforms.uEnvFogHeight.value=Math.max(.01,Number.isFinite(height)?height:42);
  uniforms.uEnvFogColor.value.setHex(color);
  uniforms.uEnvFogStrength.value=clamp(strength,0,.9);
  uniforms.uEnvFogStart.value=Math.max(0,Number.isFinite(start)?start:30);
  uniforms.uEnvFogEnd.value=Math.max((uniforms.uEnvFogStart.value||0)+.01,Number.isFinite(end)?end:320);
 }
 return true;
}

/** Update already-compiled height-fog materials without forcing shader recompilation. */
export function updateHeightFog(material,{baseY=0,height=42,color=0x9ab3c9,strength=.42,start=30,end=320}={}){
 const uniforms=fogUniforms.get(material);
 if(!uniforms)return false;
 uniforms.uEnvFogBaseY.value=Number.isFinite(baseY)?baseY:0;
 uniforms.uEnvFogHeight.value=Math.max(.01,Number.isFinite(height)?height:42);
 uniforms.uEnvFogColor.value.setRGB(((color>>16)&255)/255,((color>>8)&255)/255,(color&255)/255);
 uniforms.uEnvFogStrength.value=clamp(strength,0,.9);
 uniforms.uEnvFogStart.value=Math.max(0,Number.isFinite(start)?start:30);
 uniforms.uEnvFogEnd.value=Math.max(uniforms.uEnvFogStart.value+.01,Number.isFinite(end)?end:320);
 return true;
}

/** Blend steep terrain faces toward rock while preserving the source PBR map and material hooks. */
export function configureSlopeTerrainBlend(material,{rockColor=0x5c5852,threshold=.68,blend=.75}={}){
 if(!material||typeof material!=='object')return false;
 material.userData??={};
 if(!material.userData.environmentalSlopeBlend){
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   shader.uniforms.uEnvRockColor={value:makeColor(0x5c5852)};
   shader.uniforms.uEnvSlopeThreshold={value:.68};
   shader.uniforms.uEnvSlopeBlend={value:.75};
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vEnvTerrainNormal;');
   shader.vertexShader=shader.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\nvEnvTerrainNormal=normalize(mat3(modelMatrix)*objectNormal);');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uEnvRockColor;\nuniform float uEnvSlopeThreshold;\nuniform float uEnvSlopeBlend;\nvarying vec3 vEnvTerrainNormal;');
   const anchor='#include <map_fragment>';
   if(!shader.fragmentShader.includes(anchor))throw new Error('Three.js map_fragment shader chunk is unavailable');
   shader.fragmentShader=shader.fragmentShader.replace(anchor,anchor+'\nfloat envCliffMask=1.0-smoothstep(uEnvSlopeThreshold-.15,uEnvSlopeThreshold+.1,abs(normalize(vEnvTerrainNormal).y));\ndiffuseColor.rgb=mix(diffuseColor.rgb,uEnvRockColor,envCliffMask*uEnvSlopeBlend);');
   slopeUniforms.set(this,shader.uniforms);
  };
  const priorKey=material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey=()=>String(priorKey?.()||'')+'|macro-drift-environmental-slope-blend-v1';
  material.userData.environmentalSlopeBlend=true;
  material.needsUpdate=true;
 }
 const uniforms=slopeUniforms.get(material);
 if(uniforms){
  uniforms.uEnvRockColor.value.setHex(rockColor);
  uniforms.uEnvSlopeThreshold.value=clamp(threshold,.05,.98);
  uniforms.uEnvSlopeBlend.value=clamp(blend,0,1);
 }
 return true;
}

/** Synchronize an existing directional sun and optional CSM direction; no duplicate light is created. */
export function syncEnvironmentalSun({sun,sunDirection,csm,azimuth=135,elevation=22}={}){
 if(!sun?.position)return null;
 const el=clamp(elevation,-8,85)*Math.PI/180,az=((Number.isFinite(azimuth)?azimuth:135)%360+360)%360*Math.PI/180;
 const direction={x:Math.cos(el)*Math.sin(az),y:Math.sin(el),z:Math.cos(el)*Math.cos(az)};
 const length=Math.hypot(direction.x,direction.y,direction.z)||1;
 direction.x/=length;direction.y/=length;direction.z/=length;
 const target=sunDirection?.set?sunDirection.set(direction.x,direction.y,direction.z):direction;
 sun.position.set(-direction.x*520,-direction.y*520,-direction.z*520);
 sun.target?.position?.set?.(0,0,0);
 if(csm?.lightDirection?.copy)csm.lightDirection.copy(target).negate().normalize();
 return Object.freeze(direction);
}
