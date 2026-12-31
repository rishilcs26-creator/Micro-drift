import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getPbrSurfaceProfile,listPbrSurfaceProfiles} from '../src/pbrSurfaceProfiles.js';

test('PBR surface profiles cover the driving and scenery material families',()=>{
 const profiles=listPbrSurfaceProfiles();
 for(const kind of ['asphalt','grass','dirt','gravel','rock','sand','mud','snow','concrete','rubber','paint'])assert.ok(profiles.includes(kind),kind+' profile is present');
});

test('PBR roughness and normal response values stay within physically useful bounds',()=>{
 for(const kind of listPbrSurfaceProfiles()){
  const profile=getPbrSurfaceProfile(kind);
  assert.ok(profile.roughness>=0&&profile.roughness<=1,kind+' roughness');
  assert.ok(profile.roughnessVariation>=0&&profile.roughnessVariation<=.25,kind+' roughness variation');
  assert.ok(profile.normalStrength>=0&&profile.normalStrength<=1,kind+' normal strength');
 }
});

test('road asphalt is rougher than automotive paint and wet-look material families remain distinct',()=>{
 assert.ok(getPbrSurfaceProfile('asphalt').roughness>getPbrSurfaceProfile('paint').roughness);
 assert.ok(getPbrSurfaceProfile('rubber').roughness>getPbrSurfaceProfile('paint').roughness);
 assert.ok(getPbrSurfaceProfile('rock').normalStrength>getPbrSurfaceProfile('snow').normalStrength);
});

test('open-world ground receives UV-mapped albedo, normal and roughness textures',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/if\(getOpenWorldRuntimeState\(\)\.terrainPlan\)\{/);
 assert.match(source,/groundGeometry\.setAttribute\('uv'/);
 assert.match(source,/groundProfile=getOpenWorldGroundMaterialProfile\(map\.id\),groundMaps=createSurfaceDetailMaps\(groundProfile\.surface\)/);
 assert.match(source,/map:getSurfaceMaps\(\)\[groundProfile\.surface\],normalMap:groundMaps\.normalMap/);
 assert.match(source,/roughnessMap:groundMaps\.roughnessMap/);
});
test('terrain noise inputs are declared in color_fragment before roughness uses them',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const color=source.indexOf("shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>'");
 const roughness=source.indexOf("shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>'");
 const end=source.indexOf("groundMaterial.customProgramCacheKey",roughness);
 assert.ok(color>=0&&roughness>color&&end>roughness);
 const colorStage=source.slice(color,roughness),roughnessStage=source.slice(roughness,end);
 assert.ok(colorStage.indexOf('float groundMeso')>=0);
 assert.ok(colorStage.indexOf('float puddleMask')>=0);
 assert.ok(roughnessStage.indexOf('roughnessFactor = clamp')>=0);
 assert.ok(!roughnessStage.includes('float groundMeso'));
});

test('PC PBR texture resolution scales with graphics tier and keeps mobile memory bounded',async()=>{
 const {getPbrTextureResolution}=await import('../src/pbrTextureResolution.js');
 assert.equal(getPbrTextureResolution({pc:false,profileId:'ultra'}),256);
 assert.equal(getPbrTextureResolution({pc:true,profileId:'standard'}),256);
 assert.equal(getPbrTextureResolution({pc:true,profileId:'high'}),512);
 assert.equal(getPbrTextureResolution({pc:true,profileId:'ultra'}),512);
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/canvas\.width=size;canvas\.height=size/);
 assert.match(source,/ctx\.scale\(size\/256,size\/256\)/);
 assert.match(source,/const size=source\.width\|\|256/);
 assert.match(source,/detailDensity=\(size\/256\)\*\*2/);
});
