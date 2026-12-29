const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const makeKey=(x,z)=>x+','+z;

/**
 * Visual-only chunk streamer. Gameplay height/surface queries remain owned by
 * the caller; this module never exposes a mesh as a physics authority.
 */
export function createTerrainStreamer({scene,atmosphere,lighting,buildChunkGeometry,opts={}}={}){
 if(!scene?.add||!scene?.remove||typeof buildChunkGeometry!=='function')throw new TypeError('Terrain streamer requires a scene and chunk geometry builder');
 const THREE=opts.THREE;
 if(!THREE?.Group||!THREE?.LOD||!THREE?.Mesh||!THREE?.MeshStandardMaterial)throw new TypeError('Terrain streamer requires the active Three.js namespace in opts.THREE');
 const chunkSize=Math.max(64,Number(opts.chunkSize)||1000);
 const viewRadiusChunks=clamp(Math.floor(Number(opts.viewRadiusChunks)||2),1,6);
 const lodDistances=Array.isArray(opts.lodDistances)&&opts.lodDistances.length>=2?opts.lodDistances:[0,950,1900];
 const maxBuildsPerFrame=clamp(Math.floor(Number(opts.maxBuildsPerFrame)||2),1,2);
 const chunks=new Map(),queue=[],queued=new Set();
 const root=new THREE.Group();root.name='MACRO_DRIFT_streamed_visual_terrain';scene.add(root);
 const envUniforms=atmosphere?.envUniforms||{
  uTime:{value:0},uFogBaseY:{value:Number(opts.fogBaseY)||0},uFogHeight:{value:Number(opts.fogHeight)||42},
  uHeightFogColor:{value:atmosphere?.fog?.color?.clone?.()||new THREE.Color(0x9ab3c9)},
  uSunDir:{value:new THREE.Vector3(0,1,0)}
 };
 const sharedMaterials=new Map();
 function materialForTier(tier){
  if(opts.material){
   const material=opts.material;
   if(!material.userData)material.userData={};
   if(!material.userData.streamSharedAtmosphere){
    const previous=material.onBeforeCompile;
    material.onBeforeCompile=function(shader,renderer){
     previous?.call(this,shader,renderer);
     Object.assign(shader.uniforms,{uStreamTime:envUniforms.uTime,uStreamFogBaseY:envUniforms.uFogBaseY,uStreamFogHeight:envUniforms.uFogHeight,uStreamFogColor:envUniforms.uHeightFogColor,uStreamSunDir:envUniforms.uSunDir});
     shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vStreamWorldPos;');
     shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStreamWorldPos=(modelMatrix*vec4(transformed,1.0)).xyz;');
     shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uStreamFogBaseY;\nuniform float uStreamFogHeight;\nuniform vec3 uStreamFogColor;\nuniform vec3 uStreamSunDir;\nvarying vec3 vStreamWorldPos;');
     const anchor='#include <fog_fragment>';
     if(shader.fragmentShader.includes(anchor))shader.fragmentShader=shader.fragmentShader.replace(anchor,anchor+'\nfloat streamHeight=1.0-smoothstep(uStreamFogBaseY,uStreamFogBaseY+max(uStreamFogHeight,.01),vStreamWorldPos.y);\nfloat streamDistance=smoothstep(40.0,320.0,length(vStreamWorldPos-cameraPosition));\ngl_FragColor.rgb=mix(gl_FragColor.rgb,uStreamFogColor,streamHeight*streamDistance*.24);');
    };
    const previousKey=material.customProgramCacheKey?.bind(material);
    material.customProgramCacheKey=()=>String(previousKey?.()||'')+'|macro-drift-stream-shared-atmosphere-v1';
    material.userData.streamSharedAtmosphere=true;material.needsUpdate=true;
   }
   return material;
  }
  const key='terrain-tier-'+tier;if(sharedMaterials.has(key))return sharedMaterials.get(key);
  const material=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:tier===0?.88:.94,metalness:0});
  const previous=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previous?.call(this,shader,renderer);
   Object.assign(shader.uniforms,{uTime:envUniforms.uTime,uFogBaseY:envUniforms.uFogBaseY,uFogHeight:envUniforms.uFogHeight,uHeightFogColor:envUniforms.uHeightFogColor,uSunDir:envUniforms.uSunDir});
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vStreamWorldPos;');
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStreamWorldPos=(modelMatrix*vec4(transformed,1.0)).xyz;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uFogBaseY;\nuniform float uFogHeight;\nuniform vec3 uHeightFogColor;\nuniform vec3 uSunDir;\nvarying vec3 vStreamWorldPos;');
   const anchor='#include <fog_fragment>';
   if(shader.fragmentShader.includes(anchor))shader.fragmentShader=shader.fragmentShader.replace(anchor,anchor+'\nfloat streamHeight=1.0-smoothstep(uFogBaseY,uFogBaseY+max(uFogHeight,.01),vStreamWorldPos.y);\nfloat streamDistance=smoothstep(40.0,320.0,length(vStreamWorldPos-cameraPosition));\ngl_FragColor.rgb=mix(gl_FragColor.rgb,uHeightFogColor,streamHeight*streamDistance*.38);');
  };
  material.customProgramCacheKey=()=> 'macro-drift-stream-shared-atmosphere-v1';
  material.needsUpdate=true;sharedMaterials.set(key,material);return material;
 }
 function makeChunk(cx,cz){
  const lod=new THREE.LOD();lod.position.set(cx*chunkSize+chunkSize*.5,0,cz*chunkSize+chunkSize*.5);lod.name='terrain-lod-'+makeKey(cx,cz);
  const geometries=[];
  for(let tier=0;tier<lodDistances.length;tier++){
   const geometry=buildChunkGeometry(cx,cz,tier);
   if(!geometry?.isBufferGeometry)throw new TypeError('buildChunkGeometry must return BufferGeometry');
   const mesh=new THREE.Mesh(geometry,materialForTier(tier));mesh.name='terrain-chunk-'+makeKey(cx,cz)+'-lod-'+tier;
   mesh.castShadow=tier<2;mesh.receiveShadow=tier<2;mesh.frustumCulled=true;
   lod.addLevel(mesh,Math.max(0,Number(lodDistances[tier])||0));geometries.push(geometry);
   // The repository's scene.add hook registers new objects with its active CSM.
   // Explicit setup is used only when a compatible lighting adapter is supplied.
   if(tier<2){if(typeof lighting?.setupObject==='function')lighting.setupObject(mesh);else if(typeof lighting?.registerObject==='function')lighting.registerObject(mesh);}
  }
  root.add(lod);return {lod,geometries};
 }
 function enqueue(cx,cz){const key=makeKey(cx,cz);if(chunks.has(key)||queued.has(key))return;queue.push({cx,cz,key});queued.add(key);}
 function disposeChunk(entry){root.remove(entry.lod);for(const geometry of entry.geometries)geometry.dispose();}
 function update(playerPos,camera,dt=0){
  if(!playerPos||!Number.isFinite(playerPos.x)||!Number.isFinite(playerPos.z))return {active:chunks.size,queued:queue.length,built:0};
  const centerX=Math.floor(playerPos.x/chunkSize),centerZ=Math.floor(playerPos.z/chunkSize),needed=new Set();
  for(let dz=-viewRadiusChunks;dz<=viewRadiusChunks;dz++)for(let dx=-viewRadiusChunks;dx<=viewRadiusChunks;dx++){const cx=centerX+dx,cz=centerZ+dz,key=makeKey(cx,cz);needed.add(key);enqueue(cx,cz);}
  for(const [key,entry] of chunks)if(!needed.has(key)){disposeChunk(entry);chunks.delete(key);}
  let built=0;
  while(queue.length&&built<maxBuildsPerFrame){const next=queue.shift();queued.delete(next.key);if(needed.has(next.key)&&!chunks.has(next.key)){chunks.set(next.key,makeChunk(next.cx,next.cz));built++;}}
  for(const entry of chunks.values())entry.lod.update(camera);
  if(envUniforms.uTime)envUniforms.uTime.value+=clamp(Number(dt)||0,0,.05);
  if(atmosphere?.fog?.color?.isColor&&envUniforms.uHeightFogColor?.value?.copy)envUniforms.uHeightFogColor.value.copy(atmosphere.fog.color);\n  if(lighting?.csm?.lightDirection&&envUniforms.uSunDir?.value?.copy)envUniforms.uSunDir.value.copy(lighting.csm.lightDirection).negate().normalize();
  return {active:chunks.size,queued:queue.length,built};
 }
 function dispose(){for(const entry of chunks.values())disposeChunk(entry);chunks.clear();queue.length=0;queued.clear();for(const material of sharedMaterials.values())material.dispose();sharedMaterials.clear();scene.remove(root);}
 return {root,update,dispose,get activeChunkCount(){return chunks.size;},get queuedChunkCount(){return queue.length;},envUniforms};
}
