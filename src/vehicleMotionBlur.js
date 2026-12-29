const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function normalizeVehicleMotionBlur({intensity=0,centerX=.5,centerY=.5,velocityX=0,velocityY=0}={}){
 const magnitude=Math.hypot(Number.isFinite(velocityX)?velocityX:0,Number.isFinite(velocityY)?velocityY:0);
 const scale=magnitude>.018?.018/magnitude:1;
 return Object.freeze({intensity:clamp(Number.isFinite(intensity)?intensity:0,0,.78),centerX:clamp(Number.isFinite(centerX)?centerX:.5,0,1),centerY:clamp(Number.isFinite(centerY)?centerY:.5,0,1),velocityX:(Number.isFinite(velocityX)?velocityX:0)*scale,velocityY:(Number.isFinite(velocityY)?velocityY:0)*scale});
}
export function createVehicleMotionBlurPass(THREE,renderer){
 if(!THREE?.WebGLRenderTarget||!renderer?.render)throw new TypeError('Three.js and a WebGL renderer are required');
 let previousCenter=null;
 const target=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false});
 target.texture.name='macro-drift-vehicle-motion-blur-scene';
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1),geometry=new THREE.PlaneGeometry(2,2);
 const material=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:target.texture},uBlurCenter:{value:new THREE.Vector2(.5,.5)},uBlurVelocity:{value:new THREE.Vector2(0,0)},uBlurIntensity:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 uBlurCenter;uniform vec2 uBlurVelocity;uniform float uBlurIntensity;varying vec2 vUv;
void main(){
 vec2 d=vUv-uBlurCenter;float radius=length(d*vec2(1.0,1.25));
 float mask=(1.0-smoothstep(.075,.235,radius))*smoothstep(.018,.065,radius);
 vec2 streak=uBlurVelocity*2.6;
 vec4 colour=texture2D(tDiffuse,vUv)*.28;
 colour+=texture2D(tDiffuse,vUv-streak*.50)*.24;
 colour+=texture2D(tDiffuse,vUv-streak*.25)*.20;
 colour+=texture2D(tDiffuse,vUv+streak*.18)*.16;
 colour+=texture2D(tDiffuse,vUv+streak*.38)*.12;
 vec4 sharp=texture2D(tDiffuse,vUv);
 gl_FragColor=mix(sharp,colour,clamp(uBlurIntensity*mask,0.0,.72));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,depthTest:false,depthWrite:false,toneMapped:false});
 const quad=new THREE.Mesh(geometry,material);quad.frustumCulled=false;scene.add(quad);
 function resize(){const width=Math.max(1,renderer.domElement?.width||1),height=Math.max(1,renderer.domElement?.height||1);target.setSize(width,height);}
 function render(world,worldCamera,{intensity=0,centerX=.5,centerY=.5}={}){
  const rawX=Number.isFinite(centerX)?centerX:.5,rawY=Number.isFinite(centerY)?centerY:.5;
  const velocity=previousCenter?{velocityX:rawX-previousCenter.x,velocityY:rawY-previousCenter.y}:{velocityX:0,velocityY:0};
  previousCenter={x:rawX,y:rawY};
  const p=normalizeVehicleMotionBlur({intensity,centerX:rawX,centerY:rawY,...velocity});
  if(p.intensity<=.005){renderer.render(world,worldCamera);return;}
  material.uniforms.uBlurCenter.value.set(p.centerX,p.centerY);
  material.uniforms.uBlurVelocity.value.set(p.velocityX,p.velocityY);
  material.uniforms.uBlurIntensity.value=p.intensity;
  renderer.setRenderTarget(target);
  renderer.render(world,worldCamera);
  renderer.setRenderTarget(null);
  const oldAutoClear=renderer.autoClear;renderer.autoClear=true;
  try{renderer.render(scene,camera);}finally{renderer.autoClear=oldAutoClear;}
 }
 function dispose(){target.dispose();geometry.dispose();material.dispose();previousCenter=null;}
 resize();return {render,resize,dispose,target};
}
