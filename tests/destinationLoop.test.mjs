import test from 'node:test';
import assert from 'node:assert/strict';
import { createDestinationLoop } from '../src/destinationLoop.js';

const ids = ['bigsur','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','agumbe','waikiki07'];

test('all imported destinations form one deterministic closed loop', () => {
  const loop = createDestinationLoop(ids);
  assert.deepEqual(loop.order, ids);
  assert.equal(loop.snapshot.destinationCount, 9);
  assert.equal(loop.snapshot.legCount, 9);
  assert.equal(loop.snapshot.closed, true);
  assert.equal(loop.getNext('waikiki07'), 'bigsur');
  assert.equal(loop.getPrevious('bigsur'), 'waikiki07');
  assert.equal(loop.getLeg('waikiki07').closesLoop, true);
});

test('loop start can be rotated without losing or duplicating destinations', () => {
  const loop = createDestinationLoop(ids, { startId: 'agumbe' });
  assert.equal(loop.order[0], 'agumbe');
  assert.equal(loop.getPrevious('agumbe'), 'waikiki06');
  assert.equal(loop.getNext('agumbe'), 'waikiki07');
  assert.deepEqual([...loop.order].sort(), [...ids].sort());
});

test('invalid, duplicate and unknown destinations fail closed', () => {
  assert.throws(() => createDestinationLoop(['one','two']), /at least three/);
  assert.throws(() => createDestinationLoop(['one','two','one']), /unique/);
  assert.throws(() => createDestinationLoop(['one','two','three'], { startId: 'missing' }), /unknown/);
  const loop = createDestinationLoop(ids);
  assert.equal(loop.getNext('missing'), null);
  assert.equal(loop.getPrevious('missing'), null);
  assert.equal(loop.getLeg('missing'), null);
});
