// Four race camera views for Micro-drift: ACTION, CLOSE, STEADY and FIXED.
// Pure JavaScript with no Three.js import, so composition and motion can be tested in Node.
// src/main.js applies the returned pose to the THREE.PerspectiveCamera each frame.
//
// Conventions (match src/engine.js): forward = (sin yaw, cos yaw) on the ground plane,
// right = (-cos yaw, sin yaw), y is up, distances in metres, speed in m/s.

export const VIEW_IDS = Object.freeze(['action', 'close', 'steady', 'fixed']);
export const DEFAULT_VIEW = 'action';

const CAR_CENTRE_HEIGHT = 0.3;   // car body mid-height above its base (car is ~1 m tall)
const REFERENCE_SPEED = 18.5;    // engine maxSpeed, m/s

// Each preset defines what the car looks like on screen, not a raw look-at angle:
// carScreenY is where the car centre sits on the frame (0 = top, 1 = bottom), and the
// aim is solved from it. Motion values control how quickly each view reacts.
export const VIEW_PRESETS = Object.freeze({
  action: Object.freeze({
    distance: 3.0, height: 1.35, lookAhead: 10, carScreenY: 0.70,
    fov: 66, fovSpeed: 8, fovBoost: 6,
    headingRate: 9,
    rollGain: 0.035, rollMax: 0.07, rollRate: 7,
    shake: 0.10
  }),
  close: Object.freeze({
    distance: 2.4, height: 0.9, lookAhead: 12, carScreenY: 0.66,
    fov: 64, fovSpeed: 5, fovBoost: 4,
    headingRate: 11,
    rollGain: 0.012, rollMax: 0.025, rollRate: 8,
    shake: 0.06
  }),
  steady: Object.freeze({
    distance: 3.0, height: 1.0, lookAhead: 12, carScreenY: 0.63,
    fov: 58, fovSpeed: 3, fovBoost: 2,
    headingRate: 2.2,
    rollGain: 0, rollMax: 0, rollRate: 4,
    shake: 0.02
  }),
  fixed: Object.freeze({
    distance: 3.4, height: 1.1, lookAhead: 12, carScreenY: 0.60,
    fov: 62, fovSpeed: 4, fovBoost: 3,
    headingRate: 1.8, lookLiveHeading: true,
    rollGain: 0, rollMax: 0, rollRate: 4,
    shake: 0.04
  })
});

export const VIEW_DESCRIPTIONS = Object.freeze({
  action: Object.freeze({
    label: 'ACTION',
    short: 'Low, tight chase that banks into corners',
    text: 'A low, tight chase camera just behind the car. It banks into corners, shakes on hard hits and widens on boost, for an aggressive, in-the-moment feel.'
  }),
  close: Object.freeze({
    label: 'CLOSE',
    short: 'Lowest and closest, with the car filling the lower frame',
    text: 'The closest view. The camera sits low behind the car, which fills the lower part of the frame, and it follows the heading tightly with only a slight bank.'
  }),
  steady: Object.freeze({
    label: 'STEADY',
    short: 'Higher, calm follow with a level horizon',
    text: 'A higher, calmer follow camera. It responds slowly to steering, never banks, and shakes very little, keeping a stable horizon for clean, readable racing.'
  }),
  fixed: Object.freeze({
    label: 'FIXED',
    short: 'Locked-off chase; the car swings across the frame',
    text: 'A locked-off chase camera. It keeps its distance and barely rotates, so the car swings across the frame on corners and drifts back to centre as the camera catches up.'
  })
});

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const damp = (current, target, rate, dt) => current + (target - current) * (1 - Math.exp(-rate * dt));
const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
const finiteOr = (v, fallback = 0) => (Number.isFinite(Number(v)) ? Number(v) : fallback);

// Solve the look-at height so the car centre lands at preset.carScreenY on screen.
// Exact for a pinhole camera: the car's angle from the view centre equals the angle
// the frame's vertical position implies.
export function solveLookHeight(preset) {
  const tanHalfV = Math.tan(preset.fov * Math.PI / 360);
  const ndcY = (0.5 - preset.carScreenY) * 2;          // +1 top of frame, -1 bottom
  const carAngle = Math.atan2(CAR_CENTRE_HEIGHT - preset.height, preset.distance);
  const offset = Math.atan(ndcY * tanHalfV);            // car sits `offset` above view centre
  const viewAngle = carAngle - offset;
  return preset.height + Math.tan(viewAngle) * (preset.distance + preset.lookAhead);
}

export function describeView(view) {
  return VIEW_DESCRIPTIONS[VIEW_IDS.includes(view) ? view : DEFAULT_VIEW];
}

export class ViewCamera {
  constructor(view = DEFAULT_VIEW) {
    this.setView(view);
  }

  setView(view) {
    this.view = VIEW_IDS.includes(view) ? view : DEFAULT_VIEW;
    this.preset = VIEW_PRESETS[this.view];
    this.lookHeight = solveLookHeight(this.preset);
    this.reset();
  }

  reset() {
    this.ready = false;
    this.heading = 0;
    this.lastYaw = 0;
    this.yawRate = 0;
    this.roll = 0;
    this.fov = this.preset.fov;
    this.trauma = 0;
    this.time = 0;
    this.pos = null;
    this.look = null;
  }

  triggerImpact(amount = 0.4) {
    this.trauma = Math.min(1, this.trauma + Math.max(0, finiteOr(amount)));
  }

  // car: { x, y, z, yaw, speed (m/s), boost }. Returns a camera pose for THREE.PerspectiveCamera.
  update(rawDt, car = {}) {
    const dt = clamp(finiteOr(rawDt), 0, 0.05);
    const p = this.preset;
    const cx = finiteOr(car.x), cy = finiteOr(car.y), cz = finiteOr(car.z);
    const yaw = finiteOr(car.yaw);

    if (!this.ready) {
      this.heading = yaw;
      this.lastYaw = yaw;
      this.yawRate = 0;
    } else if (dt > 0) {
      this.yawRate = wrapAngle(yaw - this.lastYaw) / dt;
      this.lastYaw = yaw;
      this.heading = wrapAngle(this.heading + wrapAngle(yaw - this.heading) * (1 - Math.exp(-p.headingRate * dt)));
    }

    const sinH = Math.sin(this.heading), cosH = Math.cos(this.heading);
    const fwd = { x: sinH, z: cosH };
    const right = { x: -cosH, z: sinH };

    const idealPos = { x: cx - fwd.x * p.distance, y: cy + p.height, z: cz - fwd.z * p.distance };
    // Fixed aims along the car's live heading while its camera lags; the other views share the smoothed heading.
    const aimYaw = p.lookLiveHeading ? yaw : this.heading;
    const aim = { x: Math.sin(aimYaw), z: Math.cos(aimYaw) };
    const idealLook = { x: cx + aim.x * p.lookAhead, y: cy + this.lookHeight, z: cz + aim.z * p.lookAhead };

    // Position and look target track the car exactly, so the car's on-screen spot stays
    // fixed at any speed. Only the heading is smoothed: that is what separates the views.
    this.pos = idealPos;
    this.look = idealLook;
    if (!this.ready) {
      this.roll = 0;
      this.fov = p.fov;
      this.ready = true;
    }

    const rollTarget = clamp(-this.yawRate * p.rollGain, -p.rollMax, p.rollMax);
    this.roll = damp(this.roll, rollTarget, p.rollRate, dt);

    // Impact shake: trauma squared, deterministic sine offsets so tests and replays are repeatable.
    this.time += dt;
    this.trauma = Math.max(0, this.trauma - dt * 2.2);
    const amp = this.trauma * this.trauma * p.shake;
    const sx = Math.sin(this.time * 41) * amp;
    const sy = Math.sin(this.time * 33 + 1.7) * amp;

    const speedN = clamp(Math.abs(finiteOr(car.speed)) / REFERENCE_SPEED, 0, 1);
    const fovTarget = p.fov + speedN * p.fovSpeed + (car.boost ? p.fovBoost : 0);
    this.fov = damp(this.fov, fovTarget, 2, dt);

    const position = {
      x: this.pos.x + right.x * sx,
      y: Math.max(0.05, this.pos.y + sy),
      z: this.pos.z + right.z * sx
    };
    const up = {
      x: right.x * Math.sin(this.roll),
      y: Math.cos(this.roll),
      z: right.z * Math.sin(this.roll)
    };

    return {
      view: this.view,
      position,
      target: { ...this.look },
      up,
      fov: this.fov,
      roll: this.roll
    };
  }
}
