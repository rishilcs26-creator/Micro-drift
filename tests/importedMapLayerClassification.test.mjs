import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyImportedMapMesh, summarizeImportedMapMeshes } from '../src/importedMapLayerClassification.js';
const mesh = (name, options = {}) => ({ name, userData: options.userData || {}, material: options.material || { name: '' }, geometry: { attributes: { position: { count: options.vertices || 30 }, ...(options.colors ? { color: {} } : {}) }, index: { count: options.indices || 60 } } });
test('classifies canonical source layers and common road/trail/terrain aliases', () => {
  assert.equal(classifyImportedMapMesh(mesh('Roads')).layer, 'roads');
  assert.equal(classifyImportedMapMesh(mesh('highway_surface')).layer, 'roads');
  assert.equal(classifyImportedMapMesh(mesh('Paths & Trails')).layer, 'trails');
  assert.equal(classifyImportedMapMesh(mesh('Terrain Ice')).layer, 'terrain');
});
test('inherits semantic labels from parent groups when leaf meshes are unnamed', () => {
  const result = classifyImportedMapMesh(mesh('Mesh_004'), { ancestors: [{ name: 'Road Network' }] });
  assert.equal(result.layer, 'roads'); assert.equal(result.confidence, 'semantic-label');
});
test('reads GLTF extras and material names without requiring exact node names', () => {
  assert.equal(classifyImportedMapMesh(mesh('Object_1', { userData: { extras: { layerName: 'Pedestrian Paths' } } })).layer, 'trails');
  assert.equal(classifyImportedMapMesh(mesh('Object_2', { material: { name: 'Asphalt Road Surface' } })).layer, 'roads');
});
test('ambiguous and unrelated labels remain unclassified rather than guessed', () => {
  const result = classifyImportedMapMesh(mesh('Road Terrain')); assert.equal(result.layer, 'other'); assert.equal(result.confidence, 'unclassified');
});
test('reports per-layer mesh, triangle and vertex totals independently', () => {
  const summary = summarizeImportedMapMeshes([{ layer: 'roads', triangles: 20, vertices: 40 }, { layer: 'roads', triangles: 5, vertices: 10 }, { layer: 'terrain', triangles: 100, vertices: 150 }, { layer: 'other', triangles: 7, vertices: 12 }]);
  assert.equal(summary.meshCount, 4); assert.equal(summary.triangleCount, 132); assert.equal(summary.classifiedMeshCount, 3); assert.equal(summary.unclassifiedMeshCount, 1);
  assert.deepEqual(summary.layers.roads, { meshes: 2, triangles: 25, vertices: 50 });
});
