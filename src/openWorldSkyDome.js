const VERTEX = String.raw\`
attribute vec3 position;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec3 vSkyDirection;
void main(){vSkyDirection=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
\`;
const FRAGMENT = String.raw\`
precision highp float;
uniform vec3 uSunDirection;
uniform float uNightBlend,uRain,uMist,uTime;
varying vec3 vSkyDirection;
float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash21(i),hash21(i+vec2(1.0,0.0)),f.x),mix(hash21(i+vec2(0.0,1.0)),hash21(i+vec2(1.0,1.0)),f.x),f.y);}
float fbm(vec2 p){float value=0.0,amplitude=.52;for(int i=0;i<4;i++){value+=noise2(p)*amplitude;p=p*2.03+vec2(17.1,9.2);amplitude*=.5;}return value;}
void main(){
 vec3 dir=normalize(vSkyDirection);float h=clamp(dir.y*.5+.5,0.0,1.0);
 vec3 dayZenith=vec3(.105,.245,.405),dayHorizon=vec3(.68,.77,.81),nightZenith=vec3(.012,.026,.064),nightHorizon=vec3(.075,.12,.19);
 float horizon=smoothstep(.02,.78,h);
 vec3 daySky=mix(dayHorizon,dayZenith,pow(horizon,.72)),nightSky=mix(nightHorizon,nightZenith,pow(horizon,.82));
 float weather=clamp(uRain*.62+uMist*.78,0.0,.88);
 vec3 overcast=mix(vec3(.34,.42,.49),vec3(.20,.28,.37),horizon);
 vec3 sky=mix(daySky,nightSky,clamp(uNightBlend,0.0,1.0));sky=mix(sky,overcast,weather*.72);
 float sunDot=max(dot(dir,normalize(uSunDirection)),0.0);
 float sunHalo=pow(sunDot,12.0)*.17+pow(sunDot,72.0)*.72+pow(sunDot,420.0)*2.2;
 vec2 cloudUv=dir.xz/max(.22,dir.y+.68);cloudUv=cloudUv*3.2+vec2(uTime*.0025,uTime*.0008);
 float clouds=fbm(cloudUv)+.28*fbm(cloudUv*2.4+8.1);
 float cloudCoverage=mix(.70,.43,weather);
 float cloudMask=smoothstep(cloudCoverage,cloudCoverage+.22,clouds)*smoothstep(-.18,.38,dir.y);
 float cloudLight=mix(.72,1.08,smoothstep(-.05,.55,dot(dir,normalize(uSunDirection))));
 vec3 cloudColor=mix(vec3(.31,.38,.46),vec3(.91,.94,.96),cloudLight);
 cloudMask*=mix(.82,.52,uNightBlend);sky=mix(sky,cloudColor,cloudMask*.68);
 sky+=vec3(1.0,.68,.42)*sunHalo*(1.0-uNightBlend)*(1.0-weather*.6);
 float horizonHaze=(1.0-smoothstep(.0,.24,abs(dir.y)))*(.10+uMist*.24+uRain*.08);
 sky=mix(sky,vec3(.64,.72,.76),horizonHaze);
 gl_FragColor=vec4(sky,1.0);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
\`;
export function createOpenWorldSkyDome(THREE,{radius=4100}={}){
 if(!THREE?.SphereGeometry||!THREE?.ShaderMaterial||!Number.isFinite(radius)||radius<1000)throw new TypeError('A valid Three.js namespace and sky radius are required');
 const geometry=new THREE.SphereGeometry(radius,48,24);
 const uniforms={uSunDirection:{value:new THREE.Vector3(.2,.8,.4).normalize()},uNightBlend:{value:0},uRain:{value:0},uMist:{value:0},uTime:{value:0}};
 const material=new THREE.ShaderMaterial({uniforms,vertexShader:VERTEX,fragmentShader:FRAGMENT,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,transparent:false,toneMapped:true});
 const mesh=new THREE.Mesh(geometry,material);mesh.name='macro-drift-dynamic-atmospheric-sky';mesh.frustumCulled=false;mesh.renderOrder=-1000;
 return {mesh,uniforms,disposed:false};
}
export function updateOpenWorldSkyDome(state,{sunDirection,nightBlend=0,rainIntensity=0,mistIntensity=0,time=0,cameraPosition=null}={}){
 if(!state||state.disposed||!state.uniforms)throw new TypeError('An active atmospheric sky state is required');
 if(!sunDirection||![sunDirection.x,sunDirection.y,sunDirection.z,nightBlend,rainIntensity,mistIntensity,time].every(Number.isFinite)||nightBlend<0||nightBlend>1||rainIntensity<0||rainIntensity>1||mistIntensity<0||mistIntensity>1)throw new RangeError('Atmospheric sky inputs are invalid');
 state.uniforms.uSunDirection.value.set(sunDirection.x,sunDirection.y,sunDirection.z).normalize();
 state.uniforms.uNightBlend.value=nightBlend;state.uniforms.uRain.value=rainIntensity;state.uniforms.uMist.value=mistIntensity;state.uniforms.uTime.value=time;
 if(cameraPosition)state.mesh.position.copy(cameraPosition);
 return true;
}
export function disposeOpenWorldSkyDome(state){if(!state||state.disposed)return false;state.mesh?.geometry?.dispose?.();state.mesh?.material?.dispose?.();state.disposed=true;return true;}
