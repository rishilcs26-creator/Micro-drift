import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('natural ground surface textures are registered before material creation', () => {
  const registry = main.match(/const SURFACE_TEXTURE_KINDS=\[([^\]]+)\]/);
  assert.ok(registry, 'surface texture registry must exist');
  const kinds = [...registry[1].matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.ok(kinds.includes('grass'), 'grass texture must be registered');
  assert.ok(kinds.includes('dirt'), 'dirt texture must be registered');
});

test('natural ground materials receive registered PBR maps and synchronized repeat settings', () => {
  const material = main.match(/function texturedMaterial\(color,kind,roughness,metalness,options=\{\}\)\{([\s\S]*?)\n\}/);
  assert.ok(material, 'texturedMaterial must exist');
  assert.match(material[1], /const maps=getSurfaceMaps\(\),map=maps\[kind\]/);
  assert.match(material[1], /PBR_ALBEDO_KINDS\.has\(kind\)\?map:null/);
  assert.match(material[1], /normalMap:detail\.normalMap/);
  assert.match(material[1], /roughnessMap:detail\.roughnessMap/);
  assert.match(main, /function setSurfaceRepeat\(kind,x,y=x\)/);
  assert.match(main, /setSurfaceRepeat\('grass'/);
});
