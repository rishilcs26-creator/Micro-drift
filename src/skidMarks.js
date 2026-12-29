export function shouldEmitSkidMarks(sim,elapsed,interval=.095){return Boolean(sim?.drifting&&Number.isFinite(sim.speed)&&sim.speed>3.4&&Number.isFinite(sim.slipAngle)&&Math.abs(sim.slipAngle)>.12&&elapsed>=interval);}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
export function getSkidSurfaceTint(s='asphalt'){if(s==='wet'||s==='water')return [.11,.13,.16,.38];if(['gravel','dirt','sand','mud'].includes(s))return [.34,.27,.19,.31];return [.045,.045,.052,.7];}
export function getSkidAlpha(slip=0,surface='asphalt'){return clamp(getSkidSurfaceTint(surface)[3]*clamp(Number(slip)||0,0,1.35),0,.92);}
export function createSkidMarkSystem(scene,opts={}){
 const T=opts.THREE;if(!T?.BufferGeometry||!T?.ShaderMaterial||!T?.BufferAttribute)throw new TypeError('Skid marks require Three.js');
 const cap=Math.floor(clamp(Number(opts.maxSegments)||3072,64,12000)),life=clamp(Number(opts.maxAge)||20,1,90),lift=clamp(Number(opts.yOffset??.028),.005,.12),maxGap=clamp(Number(opts.maxGap)||2,.25,8);
 const pos=new Float32Array(cap*12),uv=new Float32Array(cap*8),col=new Float32Array(cap*16),base=new Float32Array(cap),age=new Float32Array(cap);age.fill(life+1);
 const ix=new Uint32Array(cap*6);for(let s=0;s<cap;s++){let v=s*4,i=s*6;ix.set([v,v+1,v+2,v+2,v+1,v+3],i);}
 const geo=new T.BufferGeometry(),pa=new T.BufferAttribute(pos,3),ua=new T.BufferAttribute(uv,2),ca=new T.BufferAttribute(col,4);for(const a of [pa,ua,ca])a.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pa);geo.setAttribute('uv',ua);geo.setAttribute('color',ca);geo.setIndex(new T.BufferAttribute(ix,1));geo.boundingSphere=new T.Sphere(new T.Vector3(),1e6);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,polygonOffset:true,polygonOffsetFactor:-2,vertexShader:`attribute vec4 color;varying vec4 vColor;varying vec2 vUv;void main(){vColor=color;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec4 vColor;varying vec2 vUv;void main(){float e=smoothstep(0.,.16,vUv.x)*(1.-smoothstep(.84,1.,vUv.x));float g=.9+.1*sin(vUv.y*31.);float a=vColor.a*e*g;if(a<.008)discard;gl_FragColor=vec4(vColor.rgb,a);}`});
 const mesh=new T.Mesh(geo,mat);mesh.name='MACRO_DRIFT_dynamic_tyre_skidmarks';mesh.frustumCulled=false;mesh.renderOrder=3;scene.add(mesh);
 const states=new Map();let cursor=0,lo=Infinity,hi=-1,dead=false;const right=new T.Vector3(),dir=new T.Vector3(),up=new T.Vector3(0,1,0);
 const dirty=i=>{lo=Math.min(lo,i);hi=Math.max(hi,i);};
 function addSegment(id,p,f,slip,width=.28,surface='asphalt'){if(dead||!p||!f)return false;let amount=clamp(Number(slip)||0,0,1.5),st=states.get(id);if(amount<.12){if(st)st.active=false;return false;}if(!st){st={active:false,last:new T.Vector3(),left:new T.Vector3(),right:new T.Vector3(),distance:0};states.set(id,st);}
 dir.copy(f).setY(0);if(dir.lengthSq()<1e-6)dir.set(0,0,1);dir.normalize();right.crossVectors(up,dir).normalize();let h=clamp(Number(width)||.28,.12,.48)*.5,y=p.y+lift,lx=p.x-right.x*h,lz=p.z-right.z*h,rx=p.x+right.x*h,rz=p.z+right.z*h,gap=st.active?Math.hypot(p.x-st.last.x,p.y-st.last.y,p.z-st.last.z):0;
 if(!st.active||gap>maxGap){st.active=true;st.last.set(p.x,y,p.z);st.left.set(lx,y,lz);st.right.set(rx,y,rz);st.distance=0;return false;}if(gap<.055)return false;
 let s=cursor;cursor=(cursor+1)%cap;age[s]=0;let b=s*12,u=s*8,c=s*16;pos.set([st.left.x,st.left.y,st.left.z,st.right.x,st.right.y,st.right.z,lx,y,lz,rx,y,rz],b);uv.set([0,st.distance,1,st.distance,0,st.distance+gap,1,st.distance+gap],u);let tint=getSkidSurfaceTint(surface),alpha=getSkidAlpha(amount,surface);base[s]=alpha;for(let k=0;k<4;k++){let j=c+k*4;col[j]=tint[0];col[j+1]=tint[1];col[j+2]=tint[2];col[j+3]=alpha;}st.last.set(p.x,y,p.z);st.left.set(lx,y,lz);st.right.set(rx,y,rz);st.distance+=gap;dirty(s);pa.clearUpdateRanges?.();ua.clearUpdateRanges?.();pa.addUpdateRange?.(b,12);ua.addUpdateRange?.(u,8);pa.needsUpdate=true;ua.needsUpdate=true;return true;}
 function update(dt){if(dead)return;let step=clamp(Number(dt)||0,0,.1);for(let s=0;s<cap;s++){if(age[s]>life)continue;age[s]=Math.min(life+1,age[s]+step);let a=base[s]*Math.pow(Math.max(0,1-age[s]/life),1.65),c=s*16;for(let k=0;k<4;k++)col[c+k*4+3]=a;dirty(s);}if(hi>=lo){let first=lo*4,count=(hi-lo+1)*4;ca.clearUpdateRanges?.();ca.addUpdateRange?.(first*4,count*4);if(!ca.addUpdateRange){ca.updateRange.offset=first*4;ca.updateRange.count=count*4;}ca.needsUpdate=true;lo=Infinity;hi=-1;}}
 function breakContinuity(id){let st=states.get(id);if(st)st.active=false;}
 function dispose(){if(dead)return;dead=true;scene.remove(mesh);geo.dispose();mat.dispose();states.clear();}
 return {mesh,addSegment,update,breakContinuity,dispose,get capacity(){return cap;},get activeWheelCount(){return states.size;}};
}
