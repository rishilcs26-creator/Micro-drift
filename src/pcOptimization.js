/** Bounded CPU frame profiler. GPU timing remains in the renderer's disjoint timer-query controller. */
export function createFrameProfiler(renderer,opts={}){
 const targetFps=Math.max(1,Number(opts.targetFps)||60),windowSize=Math.max(1,Math.floor(opts.sampleWindow??60));
 const samples=new Float32Array(windowSize);let cursor=0,count=0,sum=0,lastMs=0;
 function record(frameMs){if(!Number.isFinite(frameMs)||frameMs<=0)return;const value=Math.min(250,frameMs);if(count===windowSize)sum-=samples[cursor];else count++;samples[cursor]=value;sum+=value;cursor=(cursor+1)%windowSize;lastMs=value;}
 function getStats(){const avg=count?sum/count:0,info=renderer?.info,sorted=count?Array.from(samples.subarray(0,count)).sort((a,b)=>a-b):[],p95=count?sorted[Math.max(0,Math.ceil(count*.95)-1)]:0,peak=count?sorted[count-1]:0;return {avgMs:Number(avg.toFixed(2)),lastMs:Number(lastMs.toFixed(2)),p95Ms:Number(p95.toFixed(2)),peakMs:Number(peak.toFixed(2)),cpuBudgetFps:avg?Math.round(1000/avg):0,cpuBudgetUtilization:avg?Number((avg/(1000/targetFps)*100).toFixed(1)):0,drawCalls:info?.render?.calls??0,triangles:info?.render?.triangles??0,geometries:info?.memory?.geometries??0,textures:info?.memory?.textures??0,targetFps};}
 return {record,getStats};
}
/** Build an instanced prop batch using the active Three.js namespace supplied by the caller. */
export function createInstancedPropBatch(THREE,geometry,material,transforms,castShadow=true){
 if(!THREE?.InstancedMesh||!THREE?.Object3D||!geometry||!material||!Array.isArray(transforms))throw new TypeError('Three.js, geometry, material and transforms are required');
 const mesh=new THREE.InstancedMesh(geometry,material,transforms.length);mesh.castShadow=!!castShadow;mesh.receiveShadow=true;
 const dummy=new THREE.Object3D();
 transforms.forEach((t,i)=>{dummy.position.set(Number(t.x)||0,Number(t.y)||0,Number(t.z)||0);dummy.rotation.set(Number(t.rx)||0,Number(t.ry)||0,Number(t.rz)||0);const s=Number.isFinite(t.s)?t.s:1;dummy.scale.set(Number.isFinite(t.sx)?t.sx:s,Number.isFinite(t.sy)?t.sy:s,Number.isFinite(t.sz)?t.sz:s);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
 mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();return mesh;
}
