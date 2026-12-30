const clamp=(value,min,max)=>Math.max(min,Math.min(max,Number.isFinite(value)?value:min));
export function getDriftEmissionProfile(slip=0,surface='asphalt'){
 const amount=clamp(Number(slip)||0,0,1.5);
 if(amount<.2)return {count:0,scale:0,lifetime:0,opacity:0};
 const offroad=surface==='gravel'||surface==='dirt'||surface==='sand'||surface==='mud';
 const wet=surface==='wet'||surface==='water';
 return {count:amount>.72?2:1,scale:(offroad?.78:.56)+amount*.42,lifetime:wet?1.05:offroad?2.6:2.0,opacity:wet?.34:offroad?.62:.48};
}

/**
 * Instanced, shader-billboard drift plume pool. Particle state is updated in a
 * bounded CPU ring buffer; billboard expansion, swirl, wind advection and
 * soft alpha shaping run in the vertex/fragment shaders. Depth softening is
 * optional and only enabled when the caller supplies a compatible depth map.
 */
export function createDriftSmokeSystem(scene,opts={}){
 const THREE=opts.THREE;
 if(!THREE?.InstancedBufferGeometry||!THREE?.ShaderMaterial||!THREE?.CanvasTexture)throw new TypeError('Drift smoke requires the active Three.js namespace');
 const maxParticles=clamp(Math.floor(Number(opts.maxParticles)||1200),64,5000);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');
 if(!ctx)throw new Error('Canvas 2D context unavailable for smoke texture');
 const lobes=[[.5,.5,.46,.55],[.42,.46,.34,.35],[.58,.44,.32,.32],[.48,.58,.36,.28]];
 for(const [x,y,r,a] of lobes){const gradient=ctx.createRadialGradient(256*x,256*y,10,256*x,256*y,256*r);gradient.addColorStop(0,'rgba(245,246,248,'+a+')');gradient.addColorStop(.55,'rgba(220,224,230,'+(a*.45)+')');gradient.addColorStop(1,'rgba(200,205,212,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);}
 const texture=new THREE.CanvasTexture(canvas);if(THREE.SRGBColorSpace!==undefined)texture.colorSpace=THREE.SRGBColorSpace;
 const baseGeometry=new THREE.PlaneGeometry(1,1),geometry=new THREE.InstancedBufferGeometry();
 geometry.index=baseGeometry.index;geometry.attributes.position=baseGeometry.attributes.position;geometry.attributes.uv=baseGeometry.attributes.uv;geometry.instanceCount=maxParticles;
 const offsets=new Float32Array(maxParticles*3),velocities=new Float32Array(maxParticles*3),life=new Float32Array(maxParticles*4),colors=new Float32Array(maxParticles*4);
 for(let i=0;i<maxParticles;i++){offsets[i*3+1]=-9999;life[i*4]=99;life[i*4+1]=1;life[i*4+2]=.5;life[i*4+3]=(i*2.399963)%6.283185;colors[i*4]=.92;colors[i*4+1]=.92;colors[i*4+2]=.94;colors[i*4+3]=.48;}
 const offsetAttr=new THREE.InstancedBufferAttribute(offsets,3),lifeAttr=new THREE.InstancedBufferAttribute(life,4),colorAttr=new THREE.InstancedBufferAttribute(colors,4);
 for(const attr of [offsetAttr,lifeAttr,colorAttr])attr.setUsage(THREE.DynamicDrawUsage);
 geometry.setAttribute('iOffset',offsetAttr);geometry.setAttribute('iLife',lifeAttr);geometry.setAttribute('iColor',colorAttr);
 const wind=opts.wind?.clone?.()||new THREE.Vector3(1.6,.25,.7);
 const uniforms={uMap:{value:texture},uTime:{value:0},uWind:{value:wind},uOpacity:{value:clamp(Number(opts.opacity??.5),0,1)},uDepthTex:{value:opts.depthTexture||null},uHasDepth:{value:opts.depthTexture?1:0},uCameraNear:{value:Number(opts.cameraNear)||.1},uCameraFar:{value:Number(opts.cameraFar)||1000},uResolution:{value:new THREE.Vector2(opts.width||1280,opts.height||720)},uSoftFadeRange:{value:Math.max(.05,Number(opts.softFadeRange)||1.4)}};
 const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:THREE.NormalBlending,uniforms,vertexShader:`attribute vec3 iOffset;attribute vec4 iLife;attribute vec4 iColor;uniform float uTime;uniform vec3 uWind;varying vec2 vUv;varying float vLifeNorm;varying vec4 vColor;varying float vViewDepth;varying float vWorldY;void main(){vUv=uv;vColor=iColor;float age=iLife.x;float t=clamp(age/max(iLife.y,.001),0.,1.);vLifeNorm=t;if(t>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}float scale=iLife.z*(1.+t*4.8);float rot=iLife.w+t*1.4;float c=cos(rot),s=sin(rot);vec2 rotated=mat2(c,-s,s,c)*position.xy*scale;vec3 drift=uWind*age*.65;vec3 swirl=vec3(sin(uTime*1.9+iLife.w*5.+age*2.2),.35*t,cos(uTime*1.6+iLife.w*4.+age*1.8))*(.25+t*.9);vec3 center=iOffset+drift+swirl;vWorldY=center.y;vec4 mv=viewMatrix*vec4(center,1.);mv.xy+=rotated;vViewDepth=-mv.z;gl_Position=projectionMatrix*mv;}`,fragmentShader:`#include <packing>\nuniform sampler2D uMap;uniform float uOpacity;uniform sampler2D uDepthTex;uniform float uHasDepth;uniform float uCameraNear;uniform float uCameraFar;uniform vec2 uResolution;uniform float uSoftFadeRange;varying vec2 vUv;varying float vLifeNorm;varying vec4 vColor;varying float vViewDepth;varying float vWorldY;float linearDepth(float z){return -perspectiveDepthToViewZ(z,uCameraNear,uCameraFar);}void main(){vec4 tex=texture2D(uMap,vUv);if(tex.a<.01)discard;float alpha=tex.a*smoothstep(0.,.12,vLifeNorm)*(1.-smoothstep(.32,1.,vLifeNorm))*uOpacity*vColor.a;if(uHasDepth>.5){vec2 uv=gl_FragCoord.xy/uResolution;float sceneDepth=linearDepth(texture2D(uDepthTex,uv).x);alpha*=clamp((sceneDepth-vViewDepth)/uSoftFadeRange,0.,1.);}alpha*=smoothstep(-.15,.45,vWorldY);gl_FragColor=vec4(vColor.rgb*tex.rgb,alpha);}`});
 const mesh=new THREE.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=6;mesh.name='MACRO_DRIFT_drift_smoke_pool';scene.add(mesh);
 const activeIndices=new Int32Array(maxParticles),activePosition=new Int32Array(maxParticles);activePosition.fill(-1);let cursor=0,activeCount=0,disposed=false;
 function emit(position,velocity,slip=0,surface='asphalt'){
  const profile=getDriftEmissionProfile(slip,surface);if(!profile.count||disposed)return false;
  const i=cursor;cursor=(cursor+1)%maxParticles;const i3=i*3,i4=i*4,random=()=>((i*9301+cursor*49297+Math.floor(uniforms.uTime.value*1000)*233)%233280)/233280;if(activePosition[i]<0){activePosition[i]=activeCount;activeIndices[activeCount++]=i;}
  offsets[i3]=position.x+(random()-.5)*.24;offsets[i3+1]=position.y+.14;offsets[i3+2]=position.z+(random()-.5)*.24;
  velocities[i3]=(velocity?.x||0)*.18+(random()-.5)*1.2;velocities[i3+1]=.55+random()*.65*Math.min(slip,1.5);velocities[i3+2]=(velocity?.z||0)*.18+(random()-.5)*1.2;
  life[i4]=0;life[i4+1]=profile.lifetime*(.85+random()*.3);life[i4+2]=profile.scale;life[i4+3]=random()*Math.PI*2;
  const tint=surface==='gravel'?[.68,.59,.46]:surface==='dirt'||surface==='mud'||surface==='sand'?[.62,.49,.34]:surface==='wet'||surface==='water'?[.78,.85,.94]:[.91,.92,.95];
  colors.set([...tint,profile.opacity],i*4);return true;
 }
 function update(dt){if(disposed)return;const step=clamp(Number(dt)||0,0,.05);uniforms.uTime.value+=step;let index=0;while(index<activeCount){const i=activeIndices[index],i4=i*4;if(life[i4]>=life[i4+1]){activeCount--;const moved=activeIndices[activeCount];activeIndices[index]=moved;activePosition[moved]=index;activePosition[i]=-1;continue;}life[i4]+=step;const i3=i*3,drag=Math.exp(-step*1.85);velocities[i3]*=drag;velocities[i3+2]*=drag;velocities[i3+1]+=step*.45;offsets[i3]+=velocities[i3]*step;offsets[i3+1]+=velocities[i3+1]*step;offsets[i3+2]+=velocities[i3+2]*step;index++;}if(activeCount){offsetAttr.needsUpdate=true;lifeAttr.needsUpdate=true;colorAttr.needsUpdate=true;}}
 function setDepthTexture(depth,camera){uniforms.uDepthTex.value=depth||null;uniforms.uHasDepth.value=depth?1:0;if(camera){uniforms.uCameraNear.value=camera.near;uniforms.uCameraFar.value=camera.far;}}
 function resize(width,height){uniforms.uResolution.value.set(Math.max(1,width),Math.max(1,height));}
 function dispose(){if(disposed)return;disposed=true;scene.remove(mesh);baseGeometry.dispose();geometry.dispose();material.dispose();texture.dispose();}
 return {mesh,emit,update,setDepthTexture,resize,dispose,uniforms,get activeCapacity(){return maxParticles;},get activeCount(){return activeCount;}};
}
