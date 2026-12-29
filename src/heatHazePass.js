const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function normalizeHeatHazeOptions({intensity=0,centerX=.5,centerY=.5,time=0}={}){
 return Object.freeze({intensity:clamp(Number.isFinite(intensity)?intensity:0,0,.8),centerX:clamp(Number.isFinite(centerX)?centerX:.5,0,1),centerY:clamp(Number.isFinite(centerY)?centerY:.5,0,1),time:Number.isFinite(time)?time:0});
}
export function createHeatHazePass(THREE,renderer){
 if(!THREE?.WebGLRenderTarget||!renderer?.render)throw new TypeError('Three.js and a WebGL renderer are required');
 let time=0;
 const target=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false});
 target.texture.name='macro-drift-heat-haze-scene';
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1),geometry=new THREE.PlaneGeometry(2,2);
 const material=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:target.texture},uHeatCenter:{value:new THREE.Vector2(.5,.5)},uHeatIntensity:{value:0},uHeatTime:{value:0},uHeatAspect:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 uHeatCenter;uniform float uHeatIntensity;uniform float uHeatTime;uniform float uHeatAspect;varying vec2 vUv;
float heatNoise(vec2 p){return sin(p.x*31.0+sin(p.y*17.0+uHeatTime*1.8))*sin(p.y*23.0-uHeatTime*1.25);}
void main(){
 vec2 delta=vUv-uHeatCenter;delta.x*=uHeatAspect;
 float radius=length(delta);
 float mask=(1.0-smoothstep(.035,.31,radius))*smoothstep(.01,.075,radius);
 float shimmer=heatNoise(vUv*vec2(1.0,1.8)+vec2(0.0,uHeatTime*.12));
 vec2 offset=vec2(shimmer*.0018,cos(vUv.y*38.0-uHeatTime*3.2)*.0012)*uHeatIntensity*mask;
 vec4 base=texture2D(tDiffuse,vUv),refracted=texture2D(tDiffuse,vUv+offset);
 gl_FragColor=mix(base,refracted,clamp(uHeatIntensity*mask*1.8,0.0,.72));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,depthTest:false,depthWrite:false,toneMapped:false});
 const quad=new THREE.Mesh(geometry,material);quad.frustumCulled=false;scene.add(quad);
 function resize(){const width=Math.max(1,renderer.domElement?.width||1),height=Math.max(1,renderer.domElement?.height||1);target.setSize(width,height);material.uniforms.uHeatAspect.value=width/height;}
 function render(world,worldCamera,{dt=0,intensity=0,centerX=.5,centerY=.5}={}){
  const profile=normalizeHeatHazeOptions({intensity,centerX,centerY});
  time+=clamp(Number.isFinite(dt)?dt:0,0,.05);
  if(profile.intensity<=.001){renderer.render(world,worldCamera);return;}
  material.uniforms.uHeatCenter.value.set(profile.centerX,profile.centerY);
  material.uniforms.uHeatIntensity.value=profile.intensity;material.uniforms.uHeatTime.value=time;
  renderer.setRenderTarget(target);renderer.render(world,worldCamera);renderer.setRenderTarget(null);
  const oldAutoClear=renderer.autoClear;renderer.autoClear=true;renderer.render(scene,camera);renderer.autoClear=oldAutoClear;
 }
 function dispose(){target.dispose();geometry.dispose();material.dispose();}
 resize();return {render,resize,dispose,target};
}
