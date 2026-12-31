import test from 'node:test';
import assert from 'node:assert/strict';
import {createPCCascadedShadowState,getPCCascadeShadowMapSize,getPCCascadeShadowTuning} from '../src/pcCascadedShadows.js';
class Vector3{
 constructor(x=0,y=0,z=0){this.set(x,y,z);}
 set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}
 subVectors(a,b){this.x=a.x-b.x;this.y=a.y-b.y;this.z=a.z-b.z;return this;}
 lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z;}
 normalize(){const n=Math.sqrt(this.lengthSq())||1;this.x/=n;this.y/=n;this.z/=n;return this;}
 copy(v){return this.set(v.x,v.y,v.z);}
}
class Group{constructor(){this.children=[];this.parent=null;}add(x){this.children.push(x);x.parent=this;}remove(x){this.children=this.children.filter(y=>y!==x);x.parent=null;}traverse(fn){fn(this);for(const child of this.children){if(child.traverse)child.traverse(fn);else fn(child);}}}
class FakeCSM{
 constructor(options){this.options=options;this.lights=[0,1,2].map(()=>({color:{copy(v){this.value=v.value;}},intensity:options.lightIntensity,shadow:{mapSize:{set(w,h){this.width=w;this.height=h;}},map:null,needsUpdate:false}}));this.lightDirection=options.lightDirection;this.shaders=new Map();this.updated=0;this.frustumUpdates=0;this.disposed=false;this.removed=false;}
 setupMaterial(material){material.defines={...(material.defines||{}),USE_CSM:1,CSM_CASCADES:3};material.onBeforeCompile=shader=>{shader.csm=true;};}
 update(){this.updated++;}
 updateFrustums(){this.frustumUpdates++;}
 dispose(){this.disposed=true;}
 remove(){this.removed=true;}
}
const THREE={Group,Vector3};
function fixture(){
 const scene=new Group(),camera={far:2200},sun={position:new Vector3(-380,520,300),target:{position:new Vector3()},intensity:3.4,color:{value:'sun'},visible:true,castShadow:true};
 const material={isMeshPhysicalMaterial:true,defines:{},onBeforeCompile(shader){shader.original=true;},customProgramCacheKey(){return 'paint-key';}};
 const object={material,traverse(fn){fn(this);}};
 scene.add(object);
 return {scene,camera,sun,material,object};
}
const profile={id:'ultra',shadowMapSize:4096};
test('cascade shadow map resolution scales from the PC graphics profile',()=>{
 assert.equal(getPCCascadeShadowMapSize({shadowMapSize:2048}),1024);
 assert.equal(getPCCascadeShadowMapSize({shadowMapSize:4096}),2048);
 assert.equal(getPCCascadeShadowMapSize({shadowMapSize:512}),1024);
});
test('PC cascade state creates three cascades and hides the legacy single sun shadow',()=>{
 const f=fixture(),state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});
 assert.equal(state.csm.options.cascades,3);
 assert.equal(f.sun.visible,false);assert.equal(f.sun.castShadow,false);
 assert.equal(state.csm.lights[0].shadow.mapSize.width,2048);
 assert.equal(state.setupObject(f.object),1);
});
test('CSM shader setup composes with existing material shader callbacks',()=>{
 const f=fixture(),state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});state.setupObject(f.scene);
 const shader={};f.material.onBeforeCompile(shader,{});
 assert.equal(shader.original,true);assert.equal(shader.csm,true);
 assert.match(f.material.customProgramCacheKey(),/paint-key\|pc-csm-cascades-3-v1/);
});
test('sun direction and lighting are synchronized before cascade updates',()=>{
 const f=fixture(),state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});
 f.sun.position.set(0,10,0);f.sun.target.position.set(0,0,0);f.sun.intensity=1.8;
 state.update();
 assert.equal(state.csm.lightDirection.y,-1);
 assert.equal(state.csm.lights[0].intensity,1.8);
 assert.equal(state.csm.updated,2);
});
test('profile and camera changes refresh all cascade shadow maps and frustums',()=>{
 const f=fixture(),state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});state.setupObject(f.scene);
 assert.equal(state.setProfile({shadowMapSize:3072}),1536);
 assert.equal(state.csm.lights[2].shadow.mapSize.width,1536);
 const before=state.csm.frustumUpdates;state.resize();assert.equal(state.csm.frustumUpdates,before+1);
});
test('new scene objects receive CSM setup and disposal restores callbacks',()=>{
 const f=fixture(),state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});state.setupObject(f.scene);
 const added={isMeshStandardMaterial:true,onBeforeCompile:null},obj={traverse(fn){fn({material:added});}};
 assert.equal(state.setupObject(obj),1);
 assert.equal(added.defines.USE_CSM,1);
 state.dispose();
 assert.equal(state.csm.disposed,true);assert.equal(state.csm.removed,true);
 assert.equal(f.sun.visible,true);assert.equal(f.sun.castShadow,true);
 assert.equal(f.material.customProgramCacheKey(),'paint-key');
});

test('cascade shadow map size is finite, integer and bounded for damaged profiles',()=>{
 assert.equal(getPCCascadeShadowMapSize({shadowMapSize:3072.6}),1536);
 assert.equal(getPCCascadeShadowMapSize({shadowMapSize:Infinity}),1024);
 assert.equal(getPCCascadeShadowMapSize({shadowMapSize:NaN}),1024);
 assert.equal(getPCCascadeShadowMapSize({shadowMapSize:1e9}),8192);
 assert.equal(getPCCascadeShadowMapSize({shadowMapSize:-4096}),1024);
});
test('invalid or coincident sun transforms use a finite fallback cascade direction',()=>{
 for(const invalid of [NaN,Infinity]){
  const f=fixture();f.sun.position.x=invalid;
  const state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});
  const d=state.csm.options.lightDirection;
  assert.ok([d.x,d.y,d.z].every(Number.isFinite));
  assert.equal(d.y,-1);
 }
 const f=fixture();f.sun.position.set(0,0,0);f.sun.target.position.set(0,0,0);
 const state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});
 assert.equal(state.csm.options.lightDirection.y,-1);
});

test('cascade bias and filter radius are tuned per PC graphics tier',()=>{
 const ultra=getPCCascadeShadowTuning({id:'ultra',shadowMapSize:4096}),standard=getPCCascadeShadowTuning({id:'standard',shadowMapSize:2048});
 assert.ok(Math.abs(ultra.bias)<Math.abs(standard.bias));assert.ok(ultra.normalBias<standard.normalBias);assert.ok(ultra.radius<standard.radius);
});


test('cascade light intensity remains finite when sun intensity is damaged',()=>{
 const f=fixture();f.sun.intensity=Infinity;
 const state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});
 assert.equal(state.csm.options.lightIntensity,1,'invalid constructor input uses a finite safe default');
 assert.equal(state.csm.lights.every(light=>light.intensity===0),true,'first synchronized update fails closed to zero');
 for(const value of [NaN,Infinity,-Infinity,-4]){
  f.sun.intensity=value;state.update();
  assert.equal(state.csm.lights.every(light=>Number.isFinite(light.intensity)&&light.intensity===0),true);
 }
 f.sun.intensity=1.8;state.update();
 assert.equal(state.csm.lights.every(light=>light.intensity===1.8),true);
});

test('profile changes and disposal release all cascade shadow maps',()=>{
 const f=fixture(),state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});
 let disposed=0;
 for(const light of state.csm.lights)light.shadow.map={dispose(){disposed++;}};
 state.setProfile({id:'standard',shadowMapSize:2048});
 assert.equal(disposed,3);
 assert.equal(state.csm.lights.every(light=>light.shadow.map===null),true);
 assert.equal(state.csm.lights.every(light=>light.shadow.normalBias===.026&&light.shadow.radius===1.45),true);
 for(const light of state.csm.lights)light.shadow.map={dispose(){disposed++;}};
 state.dispose();
 assert.equal(disposed,6);
});


test('cascade disposal is idempotent and blocks post-disposal mutations',()=>{
 const f=fixture(),state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});
 const material={isMeshStandardMaterial:true,onBeforeCompile(){},customProgramCacheKey(){return 'original';},needsUpdate:false};
 assert.equal(state.setupMaterial(material),true);
 let mapDisposals=0,csmDisposals=0,csmRemovals=0;
 for(const light of state.csm.lights)light.shadow.map={dispose(){mapDisposals++;}};
 state.csm.dispose=()=>{csmDisposals++;};
 state.csm.remove=()=>{csmRemovals++;};
 assert.equal(state.dispose(),true);
 assert.equal(state.dispose(),false);
 assert.equal(state.update(),false);
 assert.equal(state.resize(),false);
 assert.equal(state.setProfile(profile),false);
 assert.equal(state.setupMaterial(material),false);
 assert.equal(state.setupObject({traverse:visit=>visit({material})}),0);
 assert.equal(mapDisposals,3);
 assert.equal(csmDisposals,1);
 assert.equal(csmRemovals,1);
 assert.equal(material.customProgramCacheKey(),'original');
 assert.equal(f.sun.visible,true);
 assert.equal(f.sun.castShadow,true);
});

test('cascade disposal continues cleanup after one shadow-map disposal throws',()=>{
 const f=fixture(),state=createPCCascadedShadowState({THREE,CSM:FakeCSM,...f,profile});
 let mapDisposals=0,csmDisposals=0,csmRemovals=0;
 state.csm.lights.forEach((light,index)=>light.shadow.map={dispose(){mapDisposals++;if(index===0)throw new Error('shadow map release failed');}});
 state.csm.dispose=()=>{csmDisposals++;};
 state.csm.remove=()=>{csmRemovals++;};
 assert.throws(()=>state.dispose(),/shadow map release failed/);
 assert.equal(mapDisposals,3);
 assert.equal(state.csm.lights.every(light=>light.shadow.map===null),true);
 assert.equal(csmDisposals,1);
 assert.equal(csmRemovals,1);
 assert.equal(f.sun.visible,true);
 assert.equal(f.sun.castShadow,true);
 assert.equal(state.dispose(),false);
});
