import test from 'node:test';
import assert from 'node:assert/strict';
import { disposeSceneResource } from '../src/sceneResourceDisposal.js';

function disposable(extra = {}) {
  return { calls: 0, dispose() { this.calls += 1; }, ...extra };
}

test('disposes object geometry but preserves shared geometry', () => {
  const geometry = disposable();
  const shared = disposable();
  disposeSceneResource({ geometry });
  disposeSceneResource({ geometry: shared }, shared);
  assert.equal(geometry.calls, 1);
  assert.equal(shared.calls, 0);
});

test('disposes skeleton bone texture', () => {
  const boneTexture = disposable();
  disposeSceneResource({ skeleton: { boneTexture } });
  assert.equal(boneTexture.calls, 1);
});

test('disposes material textures and material instances with shared maps only once', () => {
  const map = disposable({ isTexture: true });
  const normalMap = disposable({ isTexture: true });
  const materialA = disposable({ map, normalMap });
  const materialB = disposable({ map });
  disposeSceneResource({ material: [materialA, null, materialB] });
  assert.equal(map.calls, 1);
  assert.equal(normalMap.calls, 1);
  assert.equal(materialA.calls, 1);
  assert.equal(materialB.calls, 1);
});

test('disposes a texture referenced by multiple slots only once across a material array', () => {
  const texture = disposable({ isTexture: true });
  const material = disposable({ map: texture, emissiveMap: texture });
  disposeSceneResource({ material });
  assert.equal(texture.calls, 1);
  assert.equal(material.calls, 1);
});

test('handles missing objects and absent resources safely', () => {
  assert.doesNotThrow(() => disposeSceneResource(null));
  assert.doesNotThrow(() => disposeSceneResource({}));
  assert.doesNotThrow(() => disposeSceneResource({ material: [null, undefined] }));
});
