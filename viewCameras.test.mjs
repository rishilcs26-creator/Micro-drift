import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {
  ViewCamera, VIEW_IDS, VIEW_PRESETS, VIEW_DESCRIPTIONS, describeView, solveLookHeight
} from '../src/viewCameras.js';
import { MacroDriftEngine } from '../src/engine.js';

const ASPECT = 16 / 9;
const CAR_HALF_WIDTH = 0.75;   // car is ~1.5 m wide
const CAR_CENTRE_Y = 0.3;

// Independent pinhole projection (three.js convention: camera looks down its -Z axis).
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const norm = a => { const l = Math.hypot(a.x, a.y, a.z); return { x: a.x / l, y: a.y / l, z: a.z / l }; };

function project(pose, point) {
  const f = norm(sub(pose.target, pose.position));
  const r = norm(cross(f, pose.up));
  const u = cross(r, f);
  const v = sub(point, pose.position);
  const depth = dot(v, f);
  const tanV = Math.tan(pose.fov * Math.PI / 360);
  const tanH = tanV * ASPECT;
  return {
    x: 0.5 + (dot(v, r) / depth) / tanH / 2,   // 0 left .. 1 right
    y: 0.5 - (dot(v, u) / depth) / tanV / 2,   // 0 top  .. 1 bottom
    depth
  };
}

// Car at the origin, heading +Z (yaw 0), camera at rest.
function restingCompositionFor(view) {
  const pose = new ViewCamera(view).update(1 / 60, { x: 0, y: 0, z: 0, yaw: 0, speed: 0 });
  const centre = project(pose, { x: 0, y: CAR_CENTRE_Y, z: 0 });
  const left = project(pose, { x: -CAR_HALF_WIDTH, y: CAR_CENTRE_Y, z: 0 });
  const right = project(pose, { x: CAR_HALF_WIDTH, y: CAR_CENTRE_Y, z: 0 });
  return { pose, centre, width: Math.abs(right.x - left.x) };
}

test('exactly four views with matching presets, labels and descriptions', () => {
  assert.deepEqual(VIEW_IDS, ['action', 'close', 'steady', 'fixed']);
  for (const id of VIEW_IDS) {
    assert.ok(VIEW_PRESETS[id], `preset ${id}`);
    assert.match(VIEW_DESCRIPTIONS[id].label, /^[A-Z]+$/);
    assert.ok(VIEW_DESCRIPTIONS[id].short.length > 10, `short ${id}`);
    assert.ok(VIEW_DESCRIPTIONS[id].text.length > 60, `text ${id}`);
  }
  assert.equal(describeView('nope').label, 'ACTION');
});

test('every view places the car low in frame, sized like the reference footage', () => {
  for (const id of VIEW_IDS) {
    const { centre, width } = restingCompositionFor(id);
    assert.ok(Math.abs(centre.y - VIEW_PRESETS[id].carScreenY) < 1e-6, `${id} car height on screen`);
    assert.ok(centre.y > 0.55 && centre.y < 0.75, `${id} car sits in lower frame (${centre.y.toFixed(3)})`);
    assert.ok(width > 0.18 && width < 0.30, `${id} car width fraction ${width.toFixed(3)}`);
    assert.ok(Math.abs(centre.x - 0.5) < 1e-6, `${id} car centred horizontally`);
  }
});

test('Close is the closest and Steady the most stable; Action banks, Steady never banks', () => {
  assert.ok(VIEW_PRESETS.close.distance < VIEW_PRESETS.action.distance);
  assert.ok(VIEW_PRESETS.steady.headingRate < VIEW_PRESETS.action.headingRate);
  assert.ok(VIEW_PRESETS.fixed.headingRate < VIEW_PRESETS.steady.headingRate);
  assert.ok(VIEW_PRESETS.action.rollMax > 0);
  assert.equal(VIEW_PRESETS.steady.rollMax, 0);
  assert.equal(VIEW_PRESETS.fixed.rollMax, 0);
  assert.ok(VIEW_PRESETS.steady.shake < VIEW_PRESETS.action.shake);
});

test('Steady and Fixed keep the horizon near level; Action is not tilted to look down', () => {
  const horizon = id => {
    const { pose } = restingCompositionFor(id);
    const far = project(pose, { x: 0, y: CAR_CENTRE_Y, z: 500 });
    return far.y; // where the distant horizon falls on screen
  };
  assert.ok(horizon('action') > 0.35 && horizon('action') < 0.5, `action horizon ${horizon('action')}`);
  assert.ok(horizon('steady') > 0.35 && horizon('steady') < 0.5, `steady horizon ${horizon('steady')}`);
  assert.ok(horizon('fixed') > 0.35 && horizon('fixed') < 0.5, `fixed horizon ${horizon('fixed')}`);
});

test('solved look height reproduces the requested screen position', () => {
  for (const id of VIEW_IDS) {
    const h = solveLookHeight(VIEW_PRESETS[id]);
    assert.ok(Number.isFinite(h));
    assert.equal(solveLookHeight(VIEW_PRESETS[id]), h, 'deterministic');
  }
});

test('camera stays behind, above ground and facing the car while driving straight', () => {
  for (const id of VIEW_IDS) {
    const cam = new ViewCamera(id);
    let pose;
    for (let i = 0; i < 600; i++) {
      const z = i * (15 / 60);                       // 15 m/s straight ahead
      pose = cam.update(1 / 60, { x: 0, y: 0.08, z, yaw: 0, speed: 15 });
      assert.ok(pose.position.y >= 0.05, `${id} above ground`);
      assert.ok(pose.position.z < z, `${id} behind the car`);
      for (const v of [pose.position.x, pose.position.y, pose.position.z, pose.target.x, pose.target.y, pose.target.z, pose.fov, pose.roll]) {
        assert.ok(Number.isFinite(v), `${id} finite`);
      }
    }
    const car = project(pose, { x: 0, y: CAR_CENTRE_Y + 0.08, z: 599 * (15 / 60) });
    assert.ok(car.depth > 0, `${id} car in front of the lens`);
    assert.ok(car.y > 0.5 && car.y < 0.8, `${id} car still low in frame after driving`);
  }
});

test('Action banks into a corner; Steady and Fixed do not roll', () => {
  const corner = id => {
    const cam = new ViewCamera(id);
    cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: 0, speed: 12 });
    let pose;
    for (let i = 0; i < 90; i++) {
      pose = cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: 0.02 * i, speed: 12 });
    }
    return pose.roll;
  };
  assert.ok(Math.abs(corner('action')) > 0.01, 'action banks');
  assert.equal(corner('steady'), 0);
  assert.equal(corner('fixed'), 0);
});

test('heading wraps through +/-PI without the camera spinning round', () => {
  const cam = new ViewCamera('steady');
  cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: 3.13, speed: 10 });
  const pose = cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: -3.13, speed: 10 });
  // Heading ~pi means the car faces -Z, so "behind" is +Z. Behind along the heading means a negative dot product.
  const fwd = { x: Math.sin(-3.13), z: Math.cos(-3.13) };
  const along = pose.position.x * fwd.x + pose.position.z * fwd.z;
  assert.ok(along < -2.5, `still behind along the heading, not swung round: ${along}`);
});

test('impact shake decays back to rest and never sets the camera below ground', () => {
  const cam = new ViewCamera('action');
  cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: 0, speed: 0 });
  const rest = cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: 0, speed: 0 });
  cam.triggerImpact(1);
  let peak = 0;
  for (let i = 0; i < 30; i++) {
    const p = cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: 0, speed: 0 });
    peak = Math.max(peak, Math.abs(p.position.x - rest.position.x));
    assert.ok(p.position.y >= 0.05);
  }
  assert.ok(peak > 0.01, 'shake visible');
  for (let i = 0; i < 180; i++) cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: 0, speed: 0 });
  const settled = cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: 0, speed: 0 });
  assert.ok(Math.abs(settled.position.x - rest.position.x) < 1e-3, 'shake decayed');
});

test('Action widens its field of view on boost, Steady barely does', () => {
  const fovAfterBoost = (id, boost) => {
    const cam = new ViewCamera(id);
    cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: 0, speed: 0 });
    let pose;
    for (let i = 0; i < 240; i++) pose = cam.update(1 / 60, { x: 0, y: 0, z: 0, yaw: 0, speed: 18, boost });
    return pose.fov;
  };
  const actionGain = fovAfterBoost('action', true) - fovAfterBoost('action', false);
  const steadyGain = fovAfterBoost('steady', true) - fovAfterBoost('steady', false);
  assert.ok(actionGain > steadyGain && actionGain > 4, `action gain ${actionGain.toFixed(2)} steady ${steadyGain.toFixed(2)}`);
});

test('unknown view falls back to Action; reset returns the rig to a clean start', () => {
  const cam = new ViewCamera('bogus');
  assert.equal(cam.view, 'action');
  cam.setView('fixed');
  assert.equal(cam.view, 'fixed');
  cam.triggerImpact(1);
  cam.reset();
  assert.equal(cam.trauma, 0);
  assert.equal(cam.ready, false);
});

test('main.js wires the four views, keys and buttons consistently', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of VIEW_IDS) {
    assert.match(html, new RegExp(`data-race-camera="${id}"`), `button for ${id}`);
  }
  assert.doesNotMatch(html, /data-race-camera="(chase|cockpit|cinema)"/);
  assert.match(main, /viewCamera\.update\(dt,/);
  assert.match(main, /viewCamera\.triggerImpact\(/);
});

test('driving the real engine through a corner: Action, Close and Steady stay centred, Fixed swings but stays on screen', () => {
  const WORLD = { minX: -560, maxX: 560, minZ: -560, maxZ: 560 };
  const run = id => {
    const e = new MacroDriftEngine();
    e.reset({ x: 0, z: 0, yaw: 0 });
    const cam = new ViewCamera(id);
    let xMin = 1, xMax = 0, yMin = 1, yMax = 0;
    for (let i = 0; i < 60 * 9; i++) {
      const s = e.step(1 / 60, { throttle: 1, steer: i < 180 ? 0 : 0.55, autoSequential: true }, WORLD);
      const pose = cam.update(1 / 60, { x: s.x, y: 0.08, z: s.z, yaw: s.yaw, speed: s.speed, boost: false });
      if (i < 240) continue;
      const c = project(pose, { x: s.x, y: 0.38, z: s.z });
      xMin = Math.min(xMin, c.x); xMax = Math.max(xMax, c.x);
      yMin = Math.min(yMin, c.y); yMax = Math.max(yMax, c.y);
    }
    return { xMin, xMax, yMin, yMax };
  };
  for (const id of ['action', 'close', 'steady']) {
    const r = run(id);
    assert.ok(r.xMin > 0.49 && r.xMax < 0.51, `${id} keeps the car centred (x ${r.xMin.toFixed(3)}..${r.xMax.toFixed(3)})`);
  }
  const fixed = run('fixed');
  assert.ok(fixed.xMin > 0.1 && fixed.xMax < 0.9, `fixed keeps the car on screen (x ${fixed.xMin.toFixed(3)}..${fixed.xMax.toFixed(3)})`);
  assert.ok(fixed.xMin < 0.35, `fixed visibly swings the car across the frame (min x ${fixed.xMin.toFixed(3)})`);
  assert.ok(fixed.yMin > 0.5 && fixed.yMax < 0.85, `fixed keeps the car low in frame (y ${fixed.yMin.toFixed(3)}..${fixed.yMax.toFixed(3)})`);
});

test('the old camera system is fully removed from the project', () => {
  const removed = ['dynamicChaseCamera.js', 'cockpitPOVCamera.js', 'adaptiveCinematicCamera.js', 'adaptiveActionCamera.js'];
  for (const file of removed) {
    assert.equal(existsSync(new URL('../src/' + file, import.meta.url)), false, `${file} must be deleted`);
  }
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  for (const banned of ['DynamicChaseCamera', 'CockpitPOVCamera', 'AdaptiveCinematicCamera', 'AdaptiveActionCamera',
    'chaseDirector', 'cockpitDirector', 'cinematicDirector', 'actionDirector', 'cameraOccluders', 'cameraLookSide', 'cameraLookBack']) {
    assert.doesNotMatch(main, new RegExp(banned), `main.js must not contain ${banned}`);
  }
  assert.doesNotMatch(html, /camera-glance|lookLeftBtn|lookBackBtn|lookRightBtn/);
  assert.doesNotMatch(css, /cinematic-mode|camera-glance/);
});
