import test from 'node:test';
import assert from 'node:assert/strict';
import {
 getPCVolumetricCloudProfile,samplePCVolumetricCloudWeather,
 PC_CLOUD_VERTEX_SHADER,PC_CLOUD_FRAGMENT_SHADER,
 createPCVolumetricClouds
} from '../src/pcVolumetricClouds.js';

class FakeVector2{constructor(x=0,y=0){this.x=x;this.y=y;}set(x,y){this.x=x;this.y=y;return this;}}
class FakeVector3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;}normalize(){const n=Math.hypot(this.x,this.y,this.z)||1;this.x/=n;this.y/=n;this.z/=n;return this;}}
class FakeColor{constructor(value=0xffffff){this.value=value;}copy(value){this.value=value.value??value;return this;}}
class FakeTexture{constructor(data,width,height){this.data=data;this.image={width,height};this.disposed=false;}dispose(){this.disposed=true;}}
class FakeMaterial{constructor(options){Object.assign(this,options);this.disposed=false;}dispose(){this.disposed=true;}}
class FakeGeometry{constructor(){this.disposed=false;}dispose(){this.disposed=true;}}
class FakeMesh{constructor(geometry,material){this.geometry=geometry;this.material=material;this.position=new FakeVector3();this.scale={value:1,setScalar(value){this.value=value;}};this.visible=true;}}

const fakeTHREE={
 DataTexture:FakeTexture,ShaderMaterial:FakeMaterial,SphereGeometry:FakeGeometry,Mesh:FakeMesh,
 Vector2:FakeVector2,Vector3:FakeVector3,Color:FakeColor,
 RGBAFormat:1,UnsignedByteType:2,NearestFilter:3,RepeatWrapping:4,NoColorSpace:'none',
 BackSide:5,NormalBlending:6
};

test('PC cloud quality tiers are bounded and stay inside the open-world camera far plane',()=>{
 const standard=getPCVolumetricCloudProfile('standard'),high=getPCVolumetricCloudProfile('high'),ultra=getPCVolumetricCloudProfile('ultra');
 assert.equal(standard.enabled,false);
 assert.equal(high.enabled,true);assert.equal(high.steps,8);
 assert.equal(ultra.enabled,true);assert.equal(ultra.steps,12);
 for(const profile of [standard,high,ultra]){assert.ok(profile.domeRadius<4200);assert.ok(profile.rayDistance>=profile.domeRadius);assert.ok(profile.steps<=16);}
});

test('weather response raises cloud coverage and density in rain and mist while preserving wind',()=>{
 const clear=samplePCVolumetricCloudWeather({rainIntensity:0,mistIntensity:0,wetness:0},{x:.2,z:.1},20);
 const storm=samplePCVolumetricCloudWeather({rainIntensity:1,mistIntensity:.8,wetness:1},{x:2.5,z:-1.4},20);
 assert.ok(storm.coverage>clear.coverage);
 assert.ok(storm.density>clear.density);
 assert.equal(storm.windX,2.5);assert.equal(storm.windZ,-1.4);
 assert.ok(storm.coverage<=.92);assert.ok(storm.density<=1.2);
});

test('cloud shader uses bounded ray marching, Bayer jitter and Henyey-Greenstein phase lighting',()=>{
 assert.match(PC_CLOUD_VERTEX_SHADER,/vPCCloudRay=normalize\(position\)/);
 assert.match(PC_CLOUD_FRAGMENT_SHADER,/uBlueNoise/);
 assert.match(PC_CLOUD_FRAGMENT_SHADER,/mod\(gl_FragCoord\.xy,4\.0\)/);
 assert.doesNotMatch(PC_CLOUD_FRAGMENT_SHADER,/uFrame/);
 assert.match(PC_CLOUD_FRAGMENT_SHADER,/for\(int i=0;i<16;i\+\+\)/);
 assert.match(PC_CLOUD_FRAGMENT_SHADER,/henyeyGreensteinPCCloud/);
 assert.match(PC_CLOUD_FRAGMENT_SHADER,/uSteps/);
 assert.match(PC_CLOUD_FRAGMENT_SHADER,/transmittance/);
 assert.doesNotMatch(PC_CLOUD_FRAGMENT_SHADER,/gl_FragDepth/);
});

test('cloud layer follows the camera, updates weather uniforms and disposes cleanly',()=>{
 const added=[],removed=[],scene={add:mesh=>added.push(mesh),remove:mesh=>removed.push(mesh)};
 const camera={position:new FakeVector3(10,20,30)};
 const state=createPCVolumetricClouds(fakeTHREE,scene,camera,{profile:'high'});
 assert.equal(added.length,1);assert.equal(state.mesh.visible,true);assert.equal(state.uniforms.uSteps.value,8);
 const updated=state.update({
  dt:.016,elapsedSeconds:12,weather:{rainIntensity:.7,mistIntensity:.4,wetness:.6},
  wind:{x:1.2,z:-.8},sunDirection:new FakeVector3(1,2,3),
  sunColor:new FakeColor(0xffcc88),ambientColor:new FakeColor(0x6688aa),
  sunIntensity:2.8,ambientIntensity:.9
 });
 assert.equal(updated,true);
 assert.deepEqual([state.mesh.position.x,state.mesh.position.y,state.mesh.position.z],[10,20,30]);
 assert.ok(state.uniforms.uCoverage.value>.3);
 assert.equal(state.uniforms.uWind.value.x,1.2*.52*.001);
 assert.ok(Math.abs(Math.hypot(state.uniforms.uSunDirection.value.x,state.uniforms.uSunDirection.value.y,state.uniforms.uSunDirection.value.z)-1)<1e-9);
 state.setProfile('standard');assert.equal(state.mesh.visible,false);
 state.setProfile('ultra');assert.equal(state.mesh.visible,true);assert.equal(state.uniforms.uSteps.value,12);
 const texture=state.uniforms.uBlueNoise.value,geometry=state.mesh.geometry,material=state.material;
 state.dispose();
 assert.equal(removed[0],state.mesh);assert.equal(texture.disposed,true);assert.equal(geometry.disposed,true);assert.equal(material.disposed,true);
});

test('PC volumetric clouds are wired to the desktop open-world weather loop and cache-busted entry',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(main,/createPCVolumetricClouds\(THREE,scene,camera/);
 assert.match(main,/const pcCloudState=getWorldEnvironmentState\('pcCloudState'\);if\(pcGraphicsDevice&&pcCloudState\)updatePCVolumetricClouds\(pcCloudState/);
 assert.match(main,/setWorldEnvironmentState\('pcCloudState',createPCVolumetricClouds/);
 assert.match(main,/disposePCVolumetricClouds\(environmentBundle\.getState\('pcCloudState'\)\)/);
 assert.match(main,/getWorldEnvironmentState\('pcCloudState'\)/);
 assert.match(html,/pc-volumetric-clouds-2/);
});

test('cloud shader has a real browser WebGL compile-and-render regression gate',async()=>{
 const {readFile}=await import('node:fs/promises');
 const workflow=await readFile(new URL('../.github/workflows/pc-visual-shader-regression.yml',import.meta.url),'utf8');
 const browserScript=await readFile(new URL('../scripts/verifyPCVolumetricCloudBrowser.mjs',import.meta.url),'utf8');
 const fixture=await readFile(new URL('./pcVolumetricClouds.browser.html',import.meta.url),'utf8');
 assert.match(workflow,/three@0\.160\.0/);
 assert.match(workflow,/playwright/);
 assert.match(workflow,/verifyPCVolumetricCloudBrowser\.mjs/);
 assert.match(browserScript,/--use-angle=swiftshader/);
 assert.match(browserScript,/result\.glError!==0/);
 assert.match(fixture,/gl\.getError\(\)/);
 assert.match(fixture,/createPCVolumetricClouds/);
});

test('cloud drift converts physical wind speed into a stable world-space UV velocity',()=>{
 const state=createPCVolumetricClouds(fakeTHREE,{add(){},remove(){}},{position:new FakeVector3()},{profile:'high'});
 state.update({dt:.016,elapsedSeconds:10,weather:{rainIntensity:.2,mistIntensity:.1},wind:{x:12,z:-6}});
 assert.ok(Math.abs(state.uniforms.uWind.value.x-12*.52*.001)<1e-12);
 assert.ok(Math.abs(state.uniforms.uWind.value.y+6*.52*.001)<1e-12);
 state.dispose();
});
