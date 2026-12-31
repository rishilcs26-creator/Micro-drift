import test from 'node:test';
import assert from 'node:assert/strict';
import { createImportedMapLoadLifecycle } from '../src/importedMapLoadLifecycle.js';

function harness() {
  const pending = [];
  const disposed = [];
  let currentTarget = null;
  const lifecycle = createImportedMapLoadLifecycle({
    load: (asset, resolve, reject) => pending.push({ asset, resolve, reject }),
    dispose: root => disposed.push(root),
    isTargetCurrent: target => target === currentTarget
  });
  return { lifecycle, pending, disposed, setTarget: target => { currentTarget = target; } };
}

test('stale map load is disposed and never attached', () => {
  const h = harness(), first = {}, second = {}, root = {};
  h.setTarget(first);
  let attached = 0;
  h.lifecycle.request({ asset: 'first.glb', target: first, onReady: () => attached++ });
  h.setTarget(second);
  h.lifecycle.request({ asset: 'second.glb', target: second, onReady: () => attached++ });
  h.pending[0].resolve({ scene: root });
  assert.deepEqual(h.disposed, [root]);
  assert.equal(attached, 0);
});

test('current map load is delivered exactly once', () => {
  const h = harness(), target = {}, root = {};
  h.setTarget(target);
  let received = null;
  h.lifecycle.request({ asset: 'map.glb', target, onReady: value => { received = value; } });
  h.pending[0].resolve({ scene: root });
  assert.equal(received, root);
  assert.deepEqual(h.disposed, []);
});

test('invalidating or disposing lifecycle rejects late results safely', () => {
  const h = harness(), target = {}, root = {};
  h.setTarget(target);
  let attached = 0;
  h.lifecycle.request({ asset: 'map.glb', target, onReady: () => attached++ });
  h.lifecycle.invalidate();
  h.pending[0].resolve(root);
  assert.equal(attached, 0);
  assert.deepEqual(h.disposed, [root]);
  h.lifecycle.request({ asset: 'late.glb', target, onReady: () => attached++ });
  h.lifecycle.dispose();
  assert.equal(h.pending.length, 2, 'dispose invalidates but cannot cancel the underlying loader request');
  const lateRoot = {};
  h.pending[1].resolve(lateRoot);
  assert.deepEqual(h.disposed, [root, lateRoot]);
});

test('load errors and synchronous loader exceptions are reported only for current requests', () => {
  const target = {};
  let fail = null;
  const lifecycle = createImportedMapLoadLifecycle({
    load: (_asset, _resolve, reject) => reject(new Error('network')),
    dispose: () => {},
    isTargetCurrent: value => value === target
  });
  lifecycle.request({ asset: 'map.glb', target, onError: error => { fail = error.message; } });
  assert.equal(fail, 'network');
  const broken = createImportedMapLoadLifecycle({
    load: () => { throw new Error('sync'); },
    dispose: () => {},
    isTargetCurrent: () => true
  });
  let sync = null;
  broken.request({ asset: 'map.glb', target, onError: error => { sync = error.message; } });
  assert.equal(sync, 'sync');
});

test('missing assets do not call the loader', () => {
  const h = harness();
  h.lifecycle.request({ asset: '', target: {}, onReady: () => assert.fail('must not load') });
  assert.equal(h.pending.length, 0);
});
