import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('Unreal world builder creates full-scale terrain and road meshes', () => {
  const header = read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
  const source = read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
  assert.match(header, /WorldExtent = 18000\.0f/);
  assert.match(source, /BuildTerrain\(\)/);
  assert.match(source, /BuildRoad\(\)/);
  assert.match(source, /CreateMeshSection_LinearColor/);
  assert.match(source, /CalculateTangentsForMesh/);
  assert.match(source, /SampleRoadCenter/);
});

test('native environment includes a cinematic PC lighting stack', () => {
  const source = read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
  for (const token of ['UDirectionalLightComponent', 'USkyLightComponent', 'USkyAtmosphereComponent',
    'UExponentialHeightFogComponent', 'SetVolumetricFog(true)', 'UPostProcessComponent',
    'BloomIntensity', 'AEM_Histogram']) assert.ok(source.includes(token), token);
});

test('full-game migration inventory distinguishes planned ports from completed work', () => {
  const inventory = read('../docs/UNREAL_MIGRATION_INVENTORY.md');
  assert.match(inventory, /JavaScript\/Three\.js modules cannot be copied into a UE project/);
  assert.match(inventory, /Chaos Vehicles/);
  assert.match(inventory, /World Partition/);
  assert.match(inventory, /MetaSounds/);
  assert.match(inventory, /not yet all ported/);
});
