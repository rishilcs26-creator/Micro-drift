import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IMPORTED_MAP_SOURCE_TO_WORLD_SCALE,
  applyImportedMapAssetTransform
} from '../src/importedMapAssetTransform.js';

function createRoot() {
  return {
    rotation: { x: 0 },
    scale: { value: 1, setScalar(value) { this.value = value; } },
    userData: {},
    matrixUpdates: 0,
    updateMatrixWorld(force) { assert.equal(force, true); this.matrixUpdates += 1; }
  };
}

test('original imported map scale is fixed and never auto-fitted', () => {
  assert.equal(IMPORTED_MAP_SOURCE_TO_WORLD_SCALE, 6.25);
  const root = createRoot();
  applyImportedMapAssetTransform(root);
  assert.equal(root.scale.value, 6.25);
  assert.equal(root.userData.importedMapTransform.autoFit, false);
  assert.equal(root.userData.importedMapTransform.metresPerSourceUnit, 6.25);
});

test('imported map transform changes orientation without replacing source geometry', () => {
  const root = createRoot();
  const geometry = { source: 'original-imported-mesh' };
  const mesh = { geometry };
  root.children = [mesh];
  const returned = applyImportedMapAssetTransform(root);
  assert.equal(returned, root);
  assert.equal(root.rotation.x, -Math.PI / 2);
  assert.equal(root.children[0].geometry, geometry);
  assert.equal(root.matrixUpdates, 1);
});

test('invalid imported map roots are rejected instead of silently receiving a fallback scale', () => {
  assert.throws(() => applyImportedMapAssetTransform({}), TypeError);
});
