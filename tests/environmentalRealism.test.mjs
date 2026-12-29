import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleEnvironmentalAtmosphere,configureHeightFog,updateHeightFog,configureSlopeTerrainBlend,syncEnvironmentalSun} from '../src/environmentalRealism.js';

test('atmosphere grade stays finite and bounded for weather and quality tiers',()=>{
 for(let qualityTier=0;qualityTier<3;qualityTier++){
  const grade=sampleEnvironmentalAtmosphere({qualityTier,rain:.7,mist:.8,sunElevation:15});
  assert.ok(Number.isFinite(grade.near)&&grade.near>0);
  assert.ok(Number.isFinite(grade.far)&&grade.far>grade.near);
  assert.ok(grade.haze>=0&&grade.haze<=.72);
 }
});
test('mist and rain increase atmospheric depth while preserving base colour range',()=>{
 const clear=sampleEnvironmentalAtmosphere({mist:0,rain:0});
 const hazy=sampleEnvironmentalAtmosphere({mist:1,rain:1});
 assert.ok(hazy.far<clear.far);
 assert.ok(hazy.haze>clear.haze);
 assert.ok(hazy.fogColor>=0&&hazy.fogColor<=0xffffff);
});
test('sun sync normalizes the direction and reuses existing light and CSM',()=>{
 const sun={position:{set(x,y,z){this.x=x;this.y=y;this.z=z;}},target:{position:{set(){}}}};
 const csm={lightDirection:{copy(v){this.v=v;return this;},negate(){return this;},normalize(){return this;}}};
 const direction=syncEnvironmentalSun({sun,csm,elevation:30,azimuth:90});
 assert.ok(Math.abs(Math.hypot(direction.x,direction.y,direction.z)-1)<1e-9);
 assert.ok(Number.isFinite(sun.position.x));
 assert.ok(csm.lightDirection.v);
});
test('shader hooks preserve prior callbacks and safely reject absent materials',()=>{
 assert.equal(configureHeightFog(null),false);
 assert.equal(configureSlopeTerrainBlend(null),false);
 let called=0;
 const material={userData:{},onBeforeCompile(){called++;},customProgramCacheKey(){return 'existing';}};
 assert.equal(configureHeightFog(material),true);
 assert.equal(configureSlopeTerrainBlend(material),true);
 assert.ok(material.customProgramCacheKey().includes('existing'));
 const shader={uniforms:{},vertexShader:'#include <common>\\n#include <begin_vertex>\\n#include <defaultnormal_vertex>',fragmentShader:'#include <common>\\n#include <map_fragment>\\n#include <fog_fragment>'};
 material.onBeforeCompile(shader,{});
 assert.equal(called,1);
 assert.ok(shader.vertexShader.includes('vEnvFogWorldPosition'));
 assert.ok(shader.fragmentShader.includes('envFogAmount'));
 assert.ok(shader.fragmentShader.includes('envCliffMask'));
 assert.equal(updateHeightFog(material,{strength:.2}),true);
});
test('invalid atmosphere input remains finite',()=>{
 const grade=sampleEnvironmentalAtmosphere({sunElevation:NaN,azimuth:Infinity,near:NaN,far:NaN,rain:NaN,mist:NaN,qualityTier:99});
 for(const value of Object.values(grade))assert.ok(Number.isFinite(value));
});

test('height fog updates compiled uniforms without requesting recompilation',()=>{
 const material={userData:{},needsUpdate:false};
 configureHeightFog(material);
 const shader={uniforms:{},vertexShader:'#include <common>\\n#include <begin_vertex>',fragmentShader:'#include <common>\\n#include <fog_fragment>'};
 material.onBeforeCompile(shader,{});
 const before=material.needsUpdate;
 assert.equal(updateHeightFog(material,{strength:.31,start:80,end:640,color:0x778899}),true);
 assert.equal(shader.uniforms.uEnvFogStrength.value,.31);
 assert.equal(shader.uniforms.uEnvFogStart.value,80);
 assert.equal(shader.uniforms.uEnvFogEnd.value,640);
 assert.equal(shader.uniforms.uEnvFogColor.value.getHex(),0x778899);
 assert.equal(material.needsUpdate,before);
});
