import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVehiclePanelManifest, isDecalProjectionSurface, resolveVehiclePanelNode } from '../src/vehiclePanelSlots.js';

const mesh = (name, extras = {}) => ({ name, isMesh: true, children: [], ...extras });
const group = (name, children = []) => ({ name, isMesh: false, children });

test('manifest exposes only explicitly authored semantic mesh slots', () => {
  const root = group('playerVehicle', [
    group('bodywork', [mesh('sculpted-stamped-body'), mesh('sculpted-cabin-roof')]),
    mesh('panel:body.hood'),
    mesh('door-left', { userData: { vehiclePanelId: 'body.door.left' } })
  ]);
  const manifest = buildVehiclePanelManifest(root, ['number.27', 'stripe.racing', '../unsafe']);
  assert.deepEqual(manifest.panelIds, ['body.door.left', 'body.hood']);
  assert.deepEqual(manifest.graphicIds, ['number.27', 'stripe.racing']);
  assert.equal(manifest.getPanelNode('body.hood').name, 'panel:body.hood');
  assert.equal(manifest.getPanelNode('body.shell'), null);
});

test('duplicate semantic panel IDs are excluded instead of selecting an arbitrary mesh', () => {
  const root = group('car', [mesh('panel:body.hood'), mesh('other', { userData: { vehiclePanelId: 'body.hood' } })]);
  const manifest = buildVehiclePanelManifest(root);
  assert.deepEqual(manifest.panelIds, []);
  assert.deepEqual(manifest.duplicatePanelIds, ['body.hood']);
  assert.equal(resolveVehiclePanelNode(root, 'body.hood'), null);
});

test('panel resolution returns only exact authored mesh nodes', () => {
  const hood = mesh('panel:body.hood');
  const root = group('car', [group('bodywork', [hood])]);
  assert.equal(resolveVehiclePanelNode(root, 'body.hood'), hood);
  assert.equal(resolveVehiclePanelNode(root, 'bodywork'), null);
  assert.equal(resolveVehiclePanelNode(root, '../hood'), null);
});

test('panel discovery supports Three-style traverse roots', () => {
  const nodes = [group('car'), mesh('panel:body.roof')];
  const root = { traverse(callback) { nodes.forEach(callback); } };
  assert.deepEqual(buildVehiclePanelManifest(root).panelIds, ['body.roof']);
});

test('projection accepts surfaces within max angle and rejects sharp transitions', () => {
  assert.equal(isDecalProjectionSurface([0, 0, 1], [0, 0, 1], 35), true);
  assert.equal(isDecalProjectionSurface([0.5, 0, 0.8660254], [0, 0, 1], 35), true);
  assert.equal(isDecalProjectionSurface([1, 0, 0], [0, 0, 1], 35), false);
  assert.equal(isDecalProjectionSurface([0, 0, -1], [0, 0, 1], 89), false);
});

test('projection rejects malformed normals and clamps angle limits', () => {
  assert.equal(isDecalProjectionSurface([0, 0, 0], [0, 0, 1]), false);
  assert.equal(isDecalProjectionSurface([0, 0, 1], [0, 0, 1], NaN), false);
  assert.equal(isDecalProjectionSurface([0, 0, 1], [0, 0, 1], 0), true);
  assert.equal(isDecalProjectionSurface([0, 0, 1], [1, 0, 0], 180), false);
});
