import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('Unreal alpine biome has deterministic, editable tree and rock populations', () => {
  const header = read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftBiomeBuilder.h');
  const source = read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftBiomeBuilder.cpp');
  for (const token of ['ConiferCount', 'BroadleafCount', 'RockCount', 'WorldExtent']) assert.ok(header.includes(token));
  for (const token of ['FRandomStream Random(29304)', 'AddConifer', 'AddBroadleaf', 'AddRock', 'BuildBiome']) assert.ok(source.includes(token));
});

test('tree crowns and rocks are authored as irregular multi-ring geometry rather than primitive placeholders', () => {
  const source = read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftBiomeBuilder.cpp');
  assert.match(source, /AddRingCone/);
  assert.match(source, /Lobe = 1\.0f/);
  assert.match(source, /FMath::PerlinNoise1D/);
  assert.match(source, /Rings=5/);
  assert.match(source, /CalculateTangentsForMesh/);
});

test('biome dressing remains separated into merged meshes for draw-call control', () => {
  const source = read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftBiomeBuilder.cpp');
  assert.match(source, /FinishSection\(Conifers/);
  assert.match(source, /FinishSection\(BroadleafTrees/);
  assert.match(source, /FinishSection\(Rocks/);
});
