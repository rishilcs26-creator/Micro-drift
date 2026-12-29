const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finiteRange=(value,fallback,min,max)=>clamp(Number.isFinite(value)?value:fallback,min,max);
const add=(a,b)=>({x:a.x+b.x,y:a.y+b.y,z:a.z+b.z});
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const scale=(v,s)=>({x:v.x*s,y:v.y*s,z:v.z*s});
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const length=v=>Math.hypot(v.x,v.y,v.z);
const normalize=v=>{const n=length(v);return n>1e-8?scale(v,1/n):{x:0,y:0,z:0};};
function rotateByQuaternion(v,q){
 const u={x:q.x,y:q.y,z:q.z},uv=cross(u,v),uuv=cross(u,uv);
 return add(v,add(scale(uv,2*q.w),scale(uuv,2)));
}
function setVector(target,value){if(target?.set)target.set(value.x,value.y,value.z);else Object.assign(target,value);}
export function createPCShadowFitState(interval=.12){
 const safeInterval=finiteRange(interval,.12,.04,1);
 return {interval:safeInterval,elapsed:safeInterval,updates:0,lastBounds:null};
}
export function fitPCShadowToCamera({camera,light,profile,padding=18,nearDistance=8,farDistance=1100}){
 if(!camera?.position||!camera?.quaternion||!light?.position||!light?.target?.position||!light?.shadow?.camera)throw new TypeError('Camera, directional light and shadow camera are required');
 const fov=finiteRange(Number(camera.fov),60,10,150)*Math.PI/180,aspect=finiteRange(Number(camera.aspect),1,.1,8);
 const near=finiteRange(Number(nearDistance),8,.1,5000),far=Math.max(near+1,finiteRange(Number(farDistance),1100,1,10000));
 const safePadding=finiteRange(Number(padding),18,1,500);
 const rawQ=camera.quaternion,qLength=Math.hypot(rawQ.x,rawQ.y,rawQ.z,rawQ.w);
 if(![rawQ.x,rawQ.y,rawQ.z,rawQ.w,qLength].every(Number.isFinite)||qLength<1e-8)throw new TypeError('Camera quaternion must be finite and non-zero');
 const rotation={x:rawQ.x/qLength,y:rawQ.y/qLength,z:rawQ.z/qLength,w:rawQ.w/qLength};
 const cameraPosition={x:Number(camera.position.x),y:Number(camera.position.y),z:Number(camera.position.z)};
 if(![cameraPosition.x,cameraPosition.y,cameraPosition.z].every(Number.isFinite))throw new TypeError('Camera position must be finite');
 camera.updateMatrixWorld?.();
 const corners=[];
 for(const distance of [near,far]){
  const halfHeight=Math.tan(fov*.5)*distance,halfWidth=halfHeight*aspect;
  for(const x of [-halfWidth,halfWidth])for(const y of [-halfHeight,halfHeight]){
   const local={x,y,z:-distance};
   corners.push(add(cameraPosition,rotateByQuaternion(local,rotation)));
  }
 }
 const center=corners.reduce((sum,p)=>add(sum,p),{x:0,y:0,z:0});
 center.x/=corners.length;center.y/=corners.length;center.z/=corners.length;
 const sunDirection=normalize(light.userData?.pcShadowDirection||sub(light.position,light.target.position));
 if(length(sunDirection)<.5)throw new TypeError('Directional light has no valid direction');
 if(![sunDirection.x,sunDirection.y,sunDirection.z].every(Number.isFinite)||length(sunDirection)<.5)throw new TypeError('Directional light has no valid direction');
 const forward=scale(sunDirection,-1),worldUp={x:0,y:1,z:0};
 let right=normalize(cross(forward,worldUp));
 if(length(right)<.1)right=normalize(cross(forward,{x:0,y:0,z:1}));
 const up=normalize(cross(right,forward));
 const project=(axis,origin,p)=>dot(sub(p,origin),axis);
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,minDepth=Infinity,maxDepth=-Infinity;
 for(const point of corners){
  const x=project(right,center,point),y=project(up,center,point),depth=project(sunDirection,center,point);
  minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  minDepth=Math.min(minDepth,depth);maxDepth=Math.max(maxDepth,depth);
 }
 const mapSize=Math.round(finiteRange(Number(profile?.shadowMapSize),2048,256,16384));
 const spanX=maxX-minX+safePadding*2,spanY=maxY-minY+safePadding*2;
 const texelX=spanX/mapSize,texelY=spanY/mapSize;
 const centerX=dot(center,right),centerY=dot(center,up);
 center.x+=right.x*(Math.round(centerX/texelX)*texelX-centerX)+up.x*(Math.round(centerY/texelY)*texelY-centerY);
 center.y+=right.y*(Math.round(centerX/texelX)*texelX-centerX)+up.y*(Math.round(centerY/texelY)*texelY-centerY);
 center.z+=right.z*(Math.round(centerX/texelX)*texelX-centerX)+up.z*(Math.round(centerY/texelY)*texelY-centerY);
 minX=Infinity;maxX=-Infinity;minY=Infinity;maxY=-Infinity;
 for(const point of corners){
  const x=project(right,center,point),y=project(up,center,point);
  minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
 }
 const depthRange=Math.max(1,maxDepth-minDepth),lightDistance=maxDepth+safePadding+2;
 const shadowCamera=light.shadow.camera;
 setVector(light.target.position,center);
 setVector(light.position,add(center,scale(sunDirection,lightDistance)));
 shadowCamera.left=minX-safePadding;shadowCamera.right=maxX+safePadding;
 shadowCamera.bottom=minY-safePadding;shadowCamera.top=maxY+safePadding;
 shadowCamera.near=Math.max(.1,safePadding*.2);shadowCamera.far=Math.max(shadowCamera.near+1,depthRange+safePadding*2+4);
 shadowCamera.updateProjectionMatrix?.();
 light.target.updateMatrixWorld?.();light.updateMatrixWorld?.();
 light.shadow.needsUpdate=true;
 return {center,texelX,texelY,mapSize,shadowNear:shadowCamera.near,shadowFar:shadowCamera.far,
  bounds:{left:shadowCamera.left,right:shadowCamera.right,bottom:shadowCamera.bottom,top:shadowCamera.top}};
}
export function stepPCShadowFit(state,options){
 if(!state||typeof state!=='object')return false;
 const interval=finiteRange(state.interval,.12,.04,1);
 state.interval=interval;
 state.elapsed=Number.isFinite(state.elapsed)?clamp(state.elapsed,0,interval):0;
 const rawDt=Number(options?.dt);
 const dt=Number.isFinite(rawDt)?clamp(rawDt,0,.1):0;
 state.elapsed+=dt;
 if(state.elapsed+1e-8<state.interval)return false;
 state.elapsed%=state.interval;
 state.lastBounds=fitPCShadowToCamera(options);state.updates++;
 return true;
}
