import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('natural ground surface textures are registered before material creation', () => {
  const registry = main.match(/function getSurfaceMaps\(\)\{[\s\S]*?Object\.fromEntries\(\[([^\]]+)\]/);
  assert.ok(registry, 'surface texture registry must exist');
  const kinds = [...registry[1].matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.ok(kinds.includes('grass'), 'grass texture must be registered');
  assert.ok(kinds.includes('dirt'), 'dirt texture must be registered');
});

test('natural ground materials receive a registered colour map before repeat is configured', () => {
  const material = main.match(/function texturedMaterial\(color,kind,roughness,metalness,options=\{\}\)\{([\s\S]*?)\n\}/);
  assert.ok(material, 'texturedMaterial must exist');
  assert.match(material[1], /const maps=getSurfaceMaps\(\),map=maps\[kind\]/);
  assert.match(material[1], /kind==='wood'\|\|kind==='grass'\?map/);
  assert.match(main, /naturalGround\.map\.repeat\.set\(/);
});
