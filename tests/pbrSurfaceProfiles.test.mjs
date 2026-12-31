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
 assert.match(source,/if\(openWorldTerrainPlan\)\{/);
 assert.match(source,/groundGeometry\.setAttribute\('uv'/);
 assert.match(source,/groundProfile=getOpenWorldGroundMaterialProfile\(map\.id\),groundMaps=createSurfaceDetailMaps\(groundProfile\.surface\)/);\n
assert.match(source,/map:getSurfaceMaps\(\)\[groundProfile\.surface\],normalMap:groundMaps\.normalMap/);
 assert.match(source,/roughnessMap:groundMaps\.roughnessMap/);
});
test('terrain shader defines its roughness inputs before using them',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const start=source.indexOf("shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>'");
 const end=source.indexOf("groundMaterial.customProgramCacheKey",start);
 const shader=source.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.ok(shader.indexOf('float groundMeso')<shader.indexOf('roughnessFactor = clamp'));
 assert.ok(shader.indexOf('float puddleMask')<shader.indexOf('roughnessFactor = clamp'));
});
