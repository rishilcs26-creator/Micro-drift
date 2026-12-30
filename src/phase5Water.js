/**
 * Phase 5A water and wet-surface utilities. The active Three.js namespace is injected
 * by the game so this module shares the renderer's exact Three.js instance.
 */
function requireThree(THREE){if(!THREE?.PlaneGeometry||!THREE?.ShaderMaterial)throw new TypeError('Pass the active Three.js namespace as opts.THREE');return THREE;}
export function createStylizedWaterSurface(scene,opts={}){
 const THREE=requireThree(opts.THREE);if(!scene?.add)throw new TypeError('A Three.js scene is required');
 const width=Math.max(1,Math.min(12000,Number(opts.width)||1200)),depth=Math.max(1,Math.min(12000,Number(opts.depth)||1200)),segments=Math.max(8,Math.min(192,Math.floor(opts.segments??96)));
 const geo=new THREE.PlaneGeometry(width,depth,segments,segments);geo.rotateX(-Math.PI/2);
 const vector=(v,fallback)=>v?.isVector3?v.clone().normalize():new THREE.Vector3(...fallback).normalize();
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uSunDir:{value:vector(opts.sunDir,[.45,.72,-.52])},uSunColor:{value:new THREE.Color(opts.sunColor??0xfff3d6)},uShallowColor:{value:new THREE.Color(opts.shallowColor??0x1c6e7d)},uDeepColor:{value:new THREE.Color(opts.deepColor??0x071e2b)},uSkyColor:{value:new THREE.Color(opts.skyColor??0x8fb4d8)},uRainIntensity:{value:0},uWaveScale:{value:THREE.MathUtils.clamp(Number(opts.waveScale??1),0,2)}},
 vertexShader:`uniform float uTime;uniform float uWaveScale;varying vec3 vWorldPos;varying float vWaveHeight;
 void main(){vec3 p=position;float a=sin(p.x*.08+uTime*1.35)*cos(p.z*.06+uTime*1.1)*.22;float b=sin(p.x*.21-p.z*.17+uTime*2.15)*.09;float c=cos(p.x*.45+p.z*.39-uTime*2.9)*.04;float h=(a+b+c)*uWaveScale;p.y+=h;vWaveHeight=h;vec4 w=modelMatrix*vec4(p,1.);vWorldPos=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float uTime;uniform vec3 uSunDir;uniform vec3 uSunColor;uniform vec3 uShallowColor;uniform vec3 uDeepColor;uniform vec3 uSkyColor;uniform float uRainIntensity;varying vec3 vWorldPos;varying float vWaveHeight;
 float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 void main(){vec2 p=vWorldPos.xz;float nx=cos(p.x*.21-p.y*.17+uTime*2.15)*.14+sin(p.x*.65+p.y*.31-uTime*3.1)*.07;float nz=sin(p.x*.17+p.y*.23+uTime*1.95)*.14+cos(p.x*.41-p.y*.59+uTime*2.7)*.07;vec2 cell=floor(p*.85),local=fract(p*.85)-.5;float phase=fract(uTime*1.4+hash21(cell));float ring=sin((length(local)-phase*.55)*38.)*(1.-phase)*uRainIntensity;nx+=local.x*ring*.55;nz+=local.y*ring*.55;vec3 N=normalize(vec3(-nx,1.,-nz)),V=normalize(cameraPosition-vWorldPos),L=normalize(uSunDir),H=normalize(L+V);float f=clamp(.06+pow(1.-max(dot(N,V),0.),4.)*.92,0.,1.);float d=clamp(.5+vWaveHeight*2.5,0.,1.);vec3 base=mix(uDeepColor,uShallowColor,d);vec3 reflection=mix(uSkyColor,uSunColor,pow(max(dot(reflect(-V,N),L),0.),6.)*.6);float spec=pow(max(dot(N,H),0.),180.)*1.85;vec3 color=mix(base,reflection,f)+uSunColor*spec;gl_FragColor=vec4(color,clamp(.72+f*.24,0.,.96));}`});
 const mesh=new THREE.Mesh(geo,mat);mesh.position.y=Number.isFinite(opts.waterLevel)?opts.waterLevel:-1.2;mesh.name='MACRO_DRIFT_WaterSurface';mesh.frustumCulled=true;scene.add(mesh);let disposed=false;
 return {mesh,setRainIntensity(v){if(!disposed)mat.uniforms.uRainIntensity.value=THREE.MathUtils.clamp(Number(v)||0,0,1);},setSunDir(v){if(!disposed&&v?.isVector3)mat.uniforms.uSunDir.value.copy(v).normalize();},update(dt){if(!disposed)mat.uniforms.uTime.value+=THREE.MathUtils.clamp(Number(dt)||0,0,.05);},dispose(){if(disposed)return;disposed=true;scene.remove(mesh);geo.dispose();mat.dispose();}};
}
export function applyRoadPuddlesShader(roadMaterial,opts={}){
 const THREE=opts.THREE;if(!THREE?.MathUtils?.clamp)throw new TypeError('Pass the active Three.js namespace as opts.THREE');if(!roadMaterial)throw new TypeError('A road material is required');
 const uniforms={uMacroPuddleWetness:{value:THREE.MathUtils.clamp(Number(opts.wetness??.35),0,1)},uMacroPuddleTime:{value:0},uMacroPuddleScale:{value:THREE.MathUtils.clamp(Number(opts.puddleScale??.045),.001,.5)}};
 const previous=roadMaterial.onBeforeCompile,previousKey=roadMaterial.customProgramCacheKey;
 const compile=function(shader,...args){previous?.call(this,shader,...args);shader.uniforms.uMacroPuddleWetness=uniforms.uMacroPuddleWetness;shader.uniforms.uMacroPuddleTime=uniforms.uMacroPuddleTime;shader.uniforms.uMacroPuddleScale=uniforms.uMacroPuddleScale;
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\\nvarying vec3 vMacroPuddleWorld;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\\nvMacroPuddleWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\\nuniform float uMacroPuddleWetness;uniform float uMacroPuddleTime;uniform float uMacroPuddleScale;varying vec3 vMacroPuddleWorld;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\\nvec2 macroP= vMacroPuddleWorld.xz*uMacroPuddleScale;float macroW=0.5+0.5*sin(macroP.x*2.3+sin(macroP.y*1.9+uMacroPuddleTime*.08))*cos(macroP.y*2.1-uMacroPuddleTime*.06);float macroMask=smoothstep(.62-uMacroPuddleWetness*.35,.78-uMacroPuddleWetness*.25,macroW)*uMacroPuddleWetness;roughnessFactor=mix(roughnessFactor,.055,macroMask);');
 };
 const cacheKey=()=>((previousKey?.call(roadMaterial)||'')+'|macro-puddle-phase5a-1');
 roadMaterial.onBeforeCompile=compile;roadMaterial.customProgramCacheKey=cacheKey;roadMaterial.needsUpdate=true;let disposed=false;
 return {uniforms,setWetness(v){if(!disposed)uniforms.uMacroPuddleWetness.value=THREE.MathUtils.clamp(Number(v)||0,0,1);},update(dt){if(!disposed)uniforms.uMacroPuddleTime.value+=THREE.MathUtils.clamp(Number(dt)||0,0,.05);},dispose(){if(disposed)return false;disposed=true;if(roadMaterial.onBeforeCompile===compile)roadMaterial.onBeforeCompile=previous;if(roadMaterial.customProgramCacheKey===cacheKey)roadMaterial.customProgramCacheKey=previousKey;roadMaterial.needsUpdate=true;return true;}};
}
export function createTyreSpraySystem(scene,opts={}){
 const THREE=requireThree(opts.THREE);const capacity=Math.max(1,Math.min(4096,Math.floor(opts.maxParticles??640)));
 const base=new THREE.PlaneGeometry(1,1),geo=new THREE.InstancedBufferGeometry();geo.index=base.index;geo.attributes.position=base.attributes.position;geo.attributes.uv=base.attributes.uv;geo.instanceCount=capacity;
 const offsets=new Float32Array(capacity*3),velocities=new Float32Array(capacity*3),life=new Float32Array(capacity*3);
 for(let i=0;i<capacity;i++){offsets[i*3+1]=-9999;life[i*3]=99;life[i*3+1]=.6;life[i*3+2]=.3;}
 const offsetAttr=new THREE.InstancedBufferAttribute(offsets,3).setUsage(THREE.DynamicDrawUsage),lifeAttr=new THREE.InstancedBufferAttribute(life,3).setUsage(THREE.DynamicDrawUsage);geo.setAttribute('iOffset',offsetAttr);geo.setAttribute('iLife',lifeAttr);
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec3 iOffset;attribute vec3 iLife;varying vec2 vUv;varying float vAlpha;void main(){vUv=uv;float t=clamp(iLife.x/max(iLife.y,.001),0.,1.);vAlpha=(1.-t)*.42;if(t>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}float s=iLife.z*(1.+t*2.2);vec4 mv=viewMatrix*vec4(iOffset,1.);mv.xy+=position.xy*s;gl_Position=projectionMatrix*mv;}`,fragmentShader:`varying vec2 vUv;varying float vAlpha;void main(){float d=length(vUv*2.-1.);float mask=smoothstep(1.,.15,d);gl_FragColor=vec4(.84,.90,.96,mask*vAlpha);}`});
 const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);let cursor=0,disposed=false;
 function emit(wheelPos,velocity,wetness=.5,speed=15){if(disposed||wetness<.1||speed<5||!wheelPos||!velocity)return;const i=cursor;cursor=(cursor+1)%capacity;const k=i*3;offsets[k]=wheelPos.x+(Math.random()-.5)*.2;offsets[k+1]=wheelPos.y+.12;offsets[k+2]=wheelPos.z+(Math.random()-.5)*.2;velocities[k]=-velocity.x*.18+(Math.random()-.5)*2.2;velocities[k+1]=.9+Math.min(speed*.04,2.4)*Math.random();velocities[k+2]=-velocity.z*.18+(Math.random()-.5)*2.2;life[k]=0;life[k+1]=.45+Math.random()*.35;life[k+2]=.32+wetness*.35;}
 function update(dt){if(disposed)return;const delta=THREE.MathUtils.clamp(Number(dt)||0,0,.05);for(let i=0;i<capacity;i++){const k=i*3;if(life[k]>=life[k+1])continue;life[k]+=delta;velocities[k+1]-=3.8*delta;offsets[k]+=velocities[k]*delta;offsets[k+1]+=velocities[k+1]*delta;offsets[k+2]+=velocities[k+2]*delta;}offsetAttr.needsUpdate=true;lifeAttr.needsUpdate=true;}
 function dispose(){if(disposed)return;disposed=true;scene.remove(mesh);base.dispose();geo.dispose();mat.dispose();}
 return {mesh,emit,update,dispose};
}
