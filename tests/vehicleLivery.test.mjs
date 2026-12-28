import test from 'node:test';
import assert from 'node:assert/strict';
import { createVehicleLiveryState, validateVehicleLivery } from '../src/vehicleLivery.js';

const capabilities = {
  panelIds: ['body.hood', 'body.door.left', 'body.door.right'],
  graphicIds: ['number.27', 'stripe.racing', 'sponsor.sample']
};
const decal = overrides => ({
  id: 'race-number-left',
  graphicId: 'number.27',
  panelId: 'body.door.left',
  position: [0.1, 0.2, 0.03],
  rotationDeg: 12,
  scale: [0.8, 0.4],
  normal: [0, 0, 2],
  maxAngleDeg: 35,
  layerOrder: 2,
  opacity: 0.9,
  tint: '#eaeaea',
  mirrored: false,
  ...overrides
});

test('default livery state is versioned, independent and does not alter performance build data', () => {
  const first = createVehicleLiveryState();
  const second = createVehicleLiveryState();
  first.finish.bodyPaint.colour = '#ff0000';
  assert.equal(second.finish.bodyPaint.colour, '#d7dce2');
  assert.deepEqual(first.decals, []);
  assert.equal(first.version, 1);
});

test('valid panel-local decals retain stable IDs and normalized transforms', () => {
  const input = createVehicleLiveryState({ decals: [decal()] });
  const { state, warnings } = validateVehicleLivery(input, capabilities);
  assert.deepEqual(warnings, []);
  assert.equal(state.decals.length, 1);
  assert.equal(state.decals[0].id, 'race-number-left');
  assert.equal(state.decals[0].panelId, 'body.door.left');
  assert.deepEqual(state.decals[0].normal, [0, 0, 1]);
  assert.equal(state.decals[0].rotationDeg, 12);
});

test('unsupported panels and graphics are rejected rather than applied globally', () => {
  const { state, warnings } = validateVehicleLivery({
    decals: [
      decal({ id: 'bad-panel', panelId: 'body.shell' }),
      decal({ id: 'bad-graphic', graphicId: 'unapproved.image' })
    ]
  }, capabilities);
  assert.equal(state.decals.length, 0);
  assert.equal(warnings.length, 2);
  assert.ok(warnings.some(message => message.includes('unsupported vehicle panel')));
  assert.ok(warnings.some(message => message.includes('unsupported graphic')));
});

test('duplicate decal IDs are rejected deterministically', () => {
  const { state, warnings } = validateVehicleLivery({ decals: [decal(), decal({ panelId: 'body.hood' })] }, capabilities);
  assert.equal(state.decals.length, 1);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /Duplicate decal ID/);
});

test('invalid transforms, zero/negative scale and out-of-bounds positions are rejected', () => {
  const { state, warnings } = validateVehicleLivery({
    decals: [
      decal({ id: 'bad-position', position: [11, 0, 0] }),
      decal({ id: 'bad-scale', scale: [0, 1] }),
      decal({ id: 'negative-scale', scale: [-1, 1] })
    ]
  }, capabilities);
  assert.equal(state.decals.length, 0);
  assert.equal(warnings.length, 3);
});

test('paint parameters are clamped to safe PBR ranges and malformed colours fall back', () => {
  const { state } = validateVehicleLivery({
    finish: {
      bodyPaint: { colour: 'red', metallic: 3, roughness: -1, clearcoat: 2, clearcoatRoughness: 0 },
      secondaryPaint: { enabled: true, colour: '#ABCDEF' },
      glassTint: 2,
      wheelFinish: { colour: '#000000', metallic: -1, roughness: 4 }
    }
  });
  assert.equal(state.finish.bodyPaint.colour, '#d7dce2');
  assert.equal(state.finish.bodyPaint.metallic, 1);
  assert.equal(state.finish.bodyPaint.roughness, 0.04);
  assert.equal(state.finish.bodyPaint.clearcoat, 1);
  assert.equal(state.finish.bodyPaint.clearcoatRoughness, 0.02);
  assert.equal(state.finish.secondaryPaint.colour, '#abcdef');
  assert.equal(state.finish.glassTint, 0.85);
  assert.equal(state.finish.wheelFinish.metallic, 0);
  assert.equal(state.finish.wheelFinish.roughness, 1);
});

test('decals sort by layer order and stable ID without mutating input', () => {
  const input = { decals: [decal({ id: 'z-layer', layerOrder: 2 }), decal({ id: 'a-layer', layerOrder: 1 })] };
  const before = structuredClone(input);
  const { state } = validateVehicleLivery(input, capabilities);
  assert.deepEqual(input, before);
  assert.deepEqual(state.decals.map(item => item.id), ['a-layer', 'z-layer']);
});

test('legacy or missing livery data loads as a safe default', () => {
  const { state, warnings } = validateVehicleLivery(null, capabilities);
  assert.equal(state.version, 1);
  assert.deepEqual(state.decals, []);
  assert.deepEqual(warnings, []);
});

test('livery state factory tolerates null, arrays and malformed decal entries', () => {
  assert.deepEqual(createVehicleLiveryState(null).decals, []);
  assert.deepEqual(createVehicleLiveryState([]).decals, []);
  assert.deepEqual(createVehicleLiveryState({ decals: [null, 'bad', decal()] }).decals, [decal()]);
});
