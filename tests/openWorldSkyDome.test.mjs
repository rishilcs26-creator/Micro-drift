import test from 'node:test';
import assert from 'node:assert/strict';
import {updateOpenWorldSkyDome,disposeOpenWorldSkyDome,getOpenWorldSkyCloudProfile} from '../src/openWorldSkyDome.js';
function state(){return {uniforms:{uSunDirection:{value:{set(x,y,z){this.x=x;this.y=y;this.z=z;this.length=Math.hypot(x,y,z);return this;},normalize(){const n=this.length||1;this.x/=n;this.y/=n;this.z/=n;return this;}}},uNightBlend:{value:0},uRain:{value:0},uMist:{value:0},uTime:{value:0},uCloudCoverage:{value:.58},uCloudOpacity:{value:.72},uCloudWind:{value:1}},mesh:{position:{copy(v){this.value=v;}},geometry:{dispose(){this.disposed=true;}},material:{dispose(){this.disposed=true;}}},disposed:false};}
test('updates normalized sun direction and weather/day-night uniforms',()=>{const s=state();assert.equal(updateOpenWorldSkyDome(s,{sunDirection:{x:3,y:4,z:0},nightBlend:.3,rainIntensity:.5,mistIntensity:.2,time:42,cameraPosition:{x:10,y:20,z:30}}),true);assert.equal(s.uniforms.uSunDirection.value.length,5);assert.equal(s.uniforms.uNightBlend.value,.3);assert.equal(s.uniforms.uRain.value,.5);assert.equal(s.uniforms.uMist.value,.2);assert.equal(s.uniforms.uTime.value,42);assert.equal(s.mesh.position.value.x,10);});
test('rejects invalid sky state and lighting samples',()=>{assert.throws(()=>updateOpenWorldSkyDome(null,{}),TypeError);const s=state();assert.throws(()=>updateOpenWorldSkyDome(s,{sunDirection:{x:0,y:1,z:0},nightBlend:2}),RangeError);assert.throws(()=>updateOpenWorldSkyDome(s,{sunDirection:{x:0,y:1,z:0},rainIntensity:-.1}),RangeError);});
test('disposes sky resources exactly once',()=>{const s=state();assert.equal(disposeOpenWorldSkyDome(s),true);assert.equal(s.disposed,true);assert.equal(disposeOpenWorldSkyDome(s),false);});

test('cloud profile lowers the cloud threshold and increases opacity in wet weather',()=>{
 const dry=getOpenWorldSkyCloudProfile(0,0),wet=getOpenWorldSkyCloudProfile(1,1);
 assert.ok(wet.coverage<dry.coverage);
 assert.ok(wet.opacity>dry.opacity);
 assert.ok(wet.wind>dry.wind);
});
test('cloud profile rejects invalid weather inputs',()=>{
 assert.throws(()=>getOpenWorldSkyCloudProfile(-.1,0),RangeError);
 assert.throws(()=>getOpenWorldSkyCloudProfile(0,1.1),RangeError);
});
