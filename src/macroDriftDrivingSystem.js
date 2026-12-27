// ============================================================================
// MACRO DRIFT — Complete Driving Core (ES Module)
// Includes:
//   1. Engine, Gearbox, Drift, Suspension & Collision Physics (MacroDriftEngine)
//   2. Dual-Zone Touch Gesture, Keyboard & Tilt Input Controls (DrivingInputManager)
//   3. Tyre Smoke & Orange Drift Sparks VFX (DriftVFXSystem)
//   4. Bounded Instanced Rear-Tyre Skid Marks (SkidMarkSystem)
//   5. Procedural Web Audio Engine, Tyre Screech & Impact Synth (DrivingAudioEngine)
//   6. Unified Drop-In Wrapper (createMacroDriftDrivingSystem)
// ============================================================================
import * as THREE from 'three';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const safeNum = (v, fallback = 0) => {
  if (typeof v === 'boolean') return v ? 1 : 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

// ============================================================================
// 1. VEHICLE PHYSICS, ENGINE, 5-SPEED GEARBOX, DRIFT & SUSPENSION
// ============================================================================
export const ENGINE_CONFIG = Object.freeze({
  mass: 1.15,
  wheelRadius: 0.28,
  wheelBase: 1.42,
  trackWidth: 0.92,
  collisionRadius: 0.62,
  idleRpm: 1050,
  redlineRpm: 8000,
  peakTorque: 0.155,
  maxSpeed: 18.5,
  maxReverseSpeed: 4.2,
  maxLateralGrip: 1.35,
  brakeForce: 27,
  aeroDrag: 0.018,
  rollingResistance: 1.15,
  suspensionTravel: 0.16,
  suspensionStiffness: 34,
  suspensionDamping: 6.8,
  wallRestitution: 0.22,
  collisionFriction: 0.82,
  gearRatios: Object.freeze([3.1, 2.25, 1.65, 1.25, 0.96]),
  gearMaxSpeeds: Object.freeze([5.4, 9.0, 12.8, 16.0, 18.5]),
  surfaces: Object.freeze({
    asphalt: 1.15,
    rubber: 1.32,
    paper: 0.78,
    wood: 0.92,
    metal: 0.76,
    varnished: 0.84,
    notebook: 0.82,
    eraser: 1.28,
    sandpaper: 1.42,
    blueprint: 0.74,
    file: 1.24,
    oak: 0.90,
    cloth: 0.88,
    honey: 0.52,
    floorboard: 0.90,
    cardboard: 0.96,
    plastic: 1.08,
    trainwood: 1.02,
  }),
});

function closestPointOnSegment(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len2 = dx * dx + dz * dz;
  if (len2 < 1e-9) return { x: x1, z: z1, t: 0 };
  const t = clamp(((px - x1) * dx + (pz - z1) * dz) / len2, 0, 1);
  return { x: x1 + t * dx, z: z1 + t * dz, t };
}

export class MacroDriftEngine {
  constructor(overrides = {}) {
    this.config = {
      ...ENGINE_CONFIG,
      ...(overrides && typeof overrides === 'object' ? overrides : {}),
    };
    this.config.surfaces = {
      ...ENGINE_CONFIG.surfaces,
      ...(overrides?.surfaces || {}),
    };
    this.reset();
  }

  reset({ x = 0, z = 5.2, yaw = -Math.PI / 2 } = {}) {
    this.x = safeNum(x, 0);
    this.z = safeNum(z, 5.2);
    this.yaw = safeNum(yaw, -Math.PI / 2);
    this.vx = 0;
    this.vz = 0;
    this.yawRate = 0;
    this.speed = 0;
    this.speedKmh = 0;
    this.gear = 1;
    this.rpm = this.config.idleRpm;
    this.clutchSlip = 0;
    this.longitudinalSlipRatio = 0;
    this.throttle = 0;
    this.brake = 0;
    this.steer = 0;
    this.reverse = false;
    this.handbrake = false;
    this.boost = false;
    this.boostCharge = 0;
    this.boostActive = false;
    this.drifting = false;
    this.slipAngle = 0;
    this.surface = 'asphalt';
    this.tireGrip = this.config.surfaces.asphalt;
    this.gearOverride = null;
    this.autoSequential = true;
    this.neutral = false;
    this.launchControl = false;
    this.clutchKick = false;
    this.collisionCount = 0;
    this.impactSpeed = 0;
    this.lastImpact = 0;
    this.damage = 0;
    this.bodyPitch = 0;
    this.bodyRoll = 0;
    this.wheelSpin = 0;
    this._prevForward = 0;
    this._prevLateral = 0;
    this._shiftTimer = 0;
    const rest = this.config.suspensionTravel * 0.42;
    this.suspension = [
      { travel: rest, velocity: 0, load: 1 },
      { travel: rest, velocity: 0, load: 1 },
      { travel: rest, velocity: 0, load: 1 },
      { travel: rest, velocity: 0, load: 1 },
    ];
    return this.snapshot();
  }

  setInputs(raw = {}) {
    if (!raw || typeof raw !== 'object') return;
    const {
      throttle = this.throttle,
      brake = this.brake,
      steer = this.steer,
      handbrake = this.handbrake,
      boost = this.boost,
      reverse = this.reverse,
      surface = this.surface,
      gearOverride = null,
      autoSequential = true,
      neutral = false,
      launchControl = false,
      clutchKick = false,
    } = raw;

    this.throttle = clamp(safeNum(throttle, 0), 0, 1);
    this.brake = clamp(safeNum(brake, 0), 0, 1);
    this.steer = clamp(safeNum(steer, 0), -1, 1);
    this.handbrake = Boolean(handbrake);
    this.boost = Boolean(boost);
    this.reverse = Boolean(reverse);
    this.gearOverride =
      gearOverride === null || gearOverride === undefined
        ? null
        : clamp(Math.round(safeNum(gearOverride, 1)), -1, 5);
    this.autoSequential = Boolean(autoSequential);
    this.neutral = Boolean(neutral);
    this.launchControl = Boolean(launchControl);
    this.clutchKick = Boolean(clutchKick);
    if (typeof surface === 'string' && this.config.surfaces[surface] > 0) {
      this.surface = surface;
      this.tireGrip = this.config.surfaces[surface];
    }
  }

  step(rawDt, inputs, bounds = null) {
    if (inputs !== undefined) this.setInputs(inputs);
    const totalDt = clamp(safeNum(rawDt, 1 / 60), 0, 0.1);
    if (totalDt <= 0) return this.snapshot();

    // Fixed-size substeps preserve 30 FPS / 60 FPS deterministic parity
    const steps = Math.max(1, Math.ceil(totalDt / (1 / 120)));
    const dt = totalDt / steps;
    this.lastImpact = 0;
    for (let i = 0; i < steps; i++) this._substep(dt, bounds);
    return this.snapshot();
  }

  _substep(dt, bounds) {
    const cfg = this.config;
    this._shiftTimer = Math.max(0, this._shiftTimer - dt);

    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);
    const rightX = -cosY;
    const rightZ = sinY;

    let vFwd = this.vx * sinY + this.vz * cosY;
    let vLat = this.vx * rightX + this.vz * rightZ;

    const surfaceGrip = cfg.surfaces[this.surface] || 1.0;
    const averageLoad = this.suspension.reduce((s, w) => s + w.load, 0) * 0.25;
    const loadSensitivity = clamp(0.86 + averageLoad * 0.14, 0.75, 1.18);
    this.tireGrip = surfaceGrip * loadSensitivity;

    // 5-speed sequential gearbox (manual override, neutral, reverse, or auto-seq with drift gear hold)
    if (this.gearOverride !== null) {
      this.gear = this.gearOverride;
    } else if (this.reverse) {
      this.gear = -1;
    } else if (this.neutral) {
      this.gear = 0;
    } else if (this.autoSequential) {
      const speedAbs = Math.abs(vFwd);
      if (speedAbs < 0.35 && this.brake > 0) {
        this.gear = 1;
      } else if (this.gear < 1) {
        this.gear = 1;
      } else if (this._shiftTimer <= 0) {
        const upThresh = cfg.gearMaxSpeeds[this.gear - 1] * 0.84;
        const downThresh = this.gear > 1 ? cfg.gearMaxSpeeds[this.gear - 2] * 0.62 : -1;
        if (this.gear < 5 && speedAbs > upThresh && !this.drifting) {
          this.gear += 1;
          this._shiftTimer = 0.18;
        } else if (this.gear > 1 && speedAbs < downThresh) {
          this.gear -= 1;
          this._shiftTimer = 0.14;
        }
      }
    }
    if (this.gear === -1) this.reverse = true;

    // Wind-up boost activation (only when requested and charged)
    this.boostActive = Boolean(this.boost && this.boostCharge > 0 && !this.neutral && !this.launchControl);
    if (this.boostActive) {
      this.boostCharge = clamp(this.boostCharge - 38 * dt, 0, 100);
    }

    // Engine torque curve & longitudinal acceleration
    const damageFactor = 1 - this.damage * 0.1;
    const driveDirection = this.reverse ? -1 : 1;
    const gearIdx = clamp(Math.abs(this.gear) - 1, 0, 4);
    const gearRatio = cfg.gearRatios[gearIdx] || 1.5;
    const activeThrottle = this.neutral ? 0 : (this.launchControl ? 0 : this.throttle);

    const rpmNorm = clamp((this.rpm - cfg.idleRpm) / (cfg.redlineRpm - cfg.idleRpm), 0, 1);
    const torqueCurve = 0.82 + 0.32 * Math.sin(rpmNorm * Math.PI);
    const baseDrive = (cfg.peakTorque * 58) * (gearRatio / 2.2) * torqueCurve * damageFactor;
    const boostForce = this.boostActive ? 8.5 : 0;
    const honeyDrag = this.surface === 'honey' ? 3.2 : 0;

    if (activeThrottle > 0) {
      const gripCap = clamp(this.tireGrip, 0.55, 1.45);
      const requestedDriveForce = (baseDrive * activeThrottle + boostForce) * Math.min(1.18, gripCap);
      // A tyre can only transmit the force supported by its normal load. Excess
      // engine demand becomes driven-wheel slip rather than free chassis speed.
      const availableTraction = cfg.mass * 9.81 * gripCap * 1.05;
      const tractionUse = requestedDriveForce / Math.max(availableTraction, 0.01);
      const slipTarget = clamp((tractionUse - 0.84) * 1.35, 0, 1.25);
      this.longitudinalSlipRatio += (slipTarget - this.longitudinalSlipRatio) * clamp((slipTarget > this.longitudinalSlipRatio ? 13 : 7) * dt, 0, 1);
      const deliveredDriveForce = Math.min(requestedDriveForce, availableTraction);
      vFwd += driveDirection * (deliveredDriveForce / cfg.mass) * dt;
    } else {
      this.longitudinalSlipRatio += (0 - this.longitudinalSlipRatio) * clamp(8 * dt, 0, 1);
    }

    // Progressive braking (halts without reversing)
    if (this.brake > 0) {
      const decel = (cfg.brakeForce * 0.42 * this.brake * Math.min(1.2, this.tireGrip)) / cfg.mass;
      if (Math.abs(vFwd) <= decel * dt) vFwd = 0;
      else vFwd -= Math.sign(vFwd) * decel * dt;
    }

    // Aero drag & rolling resistance
    const drag = cfg.aeroDrag * vFwd * Math.abs(vFwd) + (cfg.rollingResistance + honeyDrag) * vFwd * 0.18;
    vFwd -= drag * dt;
    if (activeThrottle === 0 && Math.abs(vFwd) < 0.04) vFwd = 0;

    // Top speed caps
    const maxFwd = cfg.maxSpeed * (this.boostActive ? 1.12 : 1) * damageFactor;
    const maxRev = cfg.maxReverseSpeed;
    vFwd = clamp(vFwd, -maxRev, maxFwd);

    // Steering & drift initiation (handbrake / clutch-kick)
    const speedAbs = Math.abs(vFwd);
    const speedFactor = clamp(speedAbs / 2.8, 0, 1);
    const highSpeedDamp = clamp(1 - speedAbs / (cfg.maxSpeed * 1.65), 0.48, 1);
    const dirSign = vFwd >= -0.05 ? 1 : -1;
    const driftRequested = this.handbrake || this.clutchKick;

    const targetYawRate = -this.steer * (driftRequested ? 2.55 : 1.95) * speedFactor * highSpeedDamp * dirSign;
    this.yawRate += (targetYawRate - this.yawRate) * clamp(11 * dt, 0, 1);
    this.yaw += this.yawRate * dt;

    // Re-project velocity onto updated heading for natural slip angle
    const nSin = Math.sin(this.yaw);
    const nCos = Math.cos(this.yaw);
    const nRightX = -nCos;
    const nRightZ = nSin;
    const worldVx = vFwd * sinY + vLat * rightX;
    const worldVz = vFwd * cosY + vLat * rightZ;
    vFwd = worldVx * nSin + worldVz * nCos;
    vLat = worldVx * nRightX + worldVz * nRightZ;

    // Lateral tyre grip & deliberate drift tail-kick
    const lateralGripBase = cfg.maxLateralGrip * this.tireGrip * (driftRequested ? 0.95 : 6.8);
    if (driftRequested && speedAbs > 3.2 && Math.abs(this.steer) > 0.12) {
      vLat += -this.steer * speedAbs * 0.24 * dt;
      vFwd *= Math.exp(-0.55 * dt);
    }
    vLat *= Math.exp(-lateralGripBase * dt);

    // Prevent phantom drift speed above ceiling
    const curMag = Math.hypot(vFwd, vLat);
    const cap = vFwd < 0 ? maxRev : maxFwd;
    if (curMag > cap && curMag > 1e-6) {
      const scale = cap / curMag;
      vFwd *= scale;
      vLat *= scale;
    }

    // Integrate world position
    this.vx = vFwd * nSin + vLat * nRightX;
    this.vz = vFwd * nCos + vLat * nRightZ;
    this.x += this.vx * dt;
    this.z += this.vz * dt;

    // Collisions
    const impactEvent = this._resolveCollisions(bounds, nSin, nCos, nRightX, nRightZ);

    // Post-collision telemetry
    const finalFwd = this.vx * nSin + this.vz * nCos;
    const finalLat = this.vx * nRightX + this.vz * nRightZ;
    this.speed = Math.hypot(this.vx, this.vz);
    this.speedKmh = this.speed * 3.6;
    this.slipAngle = this.speed > 0.4 ? Math.atan2(finalLat, Math.abs(finalFwd) + 0.8) : 0;

    // Drift state & Wind-Up Boost charging
    this.drifting = Boolean(driftRequested && this.speed > 3.0 && Math.abs(this.slipAngle) > 0.11);
    if (this.drifting) {
      this.boostCharge = clamp(this.boostCharge + (14 + Math.abs(this.slipAngle) * 24) * dt, 0, 100);
    }

    // RPM & clutch slip calculation
    if (this.speed < 0.08 && activeThrottle === 0 && !this.launchControl) {
      this.gear = this.reverse ? -1 : 1;
    }
    const gearTop = cfg.gearMaxSpeeds[gearIdx] || cfg.maxSpeed;
    const wheelRpm = (Math.abs(finalFwd) / Math.max(gearTop, 1)) * (cfg.redlineRpm - cfg.idleRpm) * 0.94;
    const freeRevRpm = cfg.idleRpm + this.throttle * (cfg.redlineRpm - cfg.idleRpm) * 0.9;
    let targetRpm;
    if (this.neutral || this.launchControl) {
      targetRpm = cfg.idleRpm + this.throttle * (cfg.redlineRpm - cfg.idleRpm) * 0.88;
      this.clutchSlip = this.throttle;
    } else if (this.speed < 2.2 && this.throttle > 0) {
      const blend = clamp(this.speed / 2.2, 0, 1);
      targetRpm = freeRevRpm * (1 - blend) + (cfg.idleRpm + wheelRpm) * blend;
      this.clutchSlip = clamp((1 - blend) * this.throttle, 0, 1);
    } else {
      const slipFlare = this.drifting ? this.throttle * 650 : 0;
      targetRpm = cfg.idleRpm + wheelRpm + slipFlare;
      this.clutchSlip = this.drifting ? 0.18 : 0;
    }
    targetRpm = clamp(targetRpm, cfg.idleRpm, cfg.redlineRpm);
    this.rpm += clamp((targetRpm - this.rpm) * Math.min(1, 16 * dt), -4000 * dt, 6000 * dt);
    this.rpm = clamp(this.rpm, cfg.idleRpm, cfg.redlineRpm);

    this.wheelSpin += (finalFwd / cfg.wheelRadius) * dt;

    // 4-wheel independent suspension spring-damper & weight transfer
    const longAccel = clamp((finalFwd - this._prevForward) / Math.max(dt, 1e-4), -22, 22);
    const latAccel = clamp((finalLat - this._prevLateral) / Math.max(dt, 1e-4), -22, 22);
    this._prevForward = finalFwd;
    this._prevLateral = finalLat;

    const rest = cfg.suspensionTravel * 0.42;
    const pitchTransfer = clamp(longAccel * 0.0045, -0.045, 0.045);
    const rollTransfer = clamp((latAccel + this.yawRate * finalFwd * 0.5) * 0.0042, -0.045, 0.045);

    const targets = [
      rest - pitchTransfer - rollTransfer, // FL
      rest - pitchTransfer + rollTransfer, // FR
      rest + pitchTransfer - rollTransfer, // RL
      rest + pitchTransfer + rollTransfer, // RR
    ];
    for (let i = 0; i < 4; i++) {
      const w = this.suspension[i];
      if (impactEvent) {
        const axleMatch = (impactEvent.front && i < 2) || (!impactEvent.front && i >= 2);
        const sideMatch = (impactEvent.right && i % 2 === 1) || (!impactEvent.right && i % 2 === 0);
        if (axleMatch || sideMatch) {
          w.velocity = clamp(w.velocity + impactEvent.impulse * (axleMatch && sideMatch ? 1 : 0.55), -2.8, 2.8);
        }
      }
      const force = (targets[i] - w.travel) * cfg.suspensionStiffness - w.velocity * cfg.suspensionDamping;
      w.velocity = clamp(w.velocity + force * dt, -2.8, 2.8);
      w.travel = clamp(w.travel + w.velocity * dt, 0, cfg.suspensionTravel);
      const compression = w.travel / Math.max(cfg.suspensionTravel, 0.01);
      w.load = clamp(0.35 + compression * 1.55, 0.15, 2.4);
    }

    const frontAvg = (this.suspension[0].travel + this.suspension[1].travel) * 0.5;
    const rearAvg = (this.suspension[2].travel + this.suspension[3].travel) * 0.5;
    const leftAvg = (this.suspension[0].travel + this.suspension[2].travel) * 0.5;
    const rightAvg = (this.suspension[1].travel + this.suspension[3].travel) * 0.5;
    this.bodyPitch = clamp((rearAvg - frontAvg) * 1.6 + longAccel * -0.0025, -0.16, 0.16);
    this.bodyRoll = clamp((rightAvg - leftAvg) * 1.6 + this.steer * speedFactor * 0.035, -0.16, 0.16);
  }

  _resolveCollisions(bounds, fwdX, fwdZ, rightX, rightZ) {
    if (!bounds || typeof bounds !== 'object') return null;
    const cfg = this.config;
    const r = cfg.collisionRadius;
    let strongestImpact = null;

    const registerHit = (nx, nz, penetration) => {
      this.x += nx * penetration;
      this.z += nz * penetration;
      const vn = this.vx * nx + this.vz * nz;
      if (vn < 0) {
        const impact = -vn;
        const tx = -nz;
        const tz = nx;
        const vt = this.vx * tx + this.vz * tz;
        const bounce = impact * cfg.wallRestitution;
        let newVt = vt * cfg.collisionFriction;

        const escapeSign = this.steer !== 0 ? Math.sign(this.steer) : (vt >= 0 ? 1 : -1);
        const escapeImpulse = Math.min(0.85, impact * 0.24);
        if (Math.abs(vt) < 0.6 && impact > 0.25) {
          newVt += escapeSign * escapeImpulse;
          this.yaw -= escapeSign * Math.min(0.22, impact * 0.075);
        }

        this.vx = nx * bounce + tx * newVt;
        this.vz = nz * bounce + tz * newVt;

        this.collisionCount += 1;
        this.impactSpeed = Math.max(this.impactSpeed, impact);
        this.lastImpact = Math.max(this.lastImpact, impact);
        this.damage = clamp(this.damage + Math.min(0.08, impact * 0.012), 0, 0.45);

        const localFront = -(nx * fwdX + nz * fwdZ) >= 0;
        const localRight = -(nx * rightX + nz * rightZ) >= 0;
        if (!strongestImpact || impact > strongestImpact.impact) {
          strongestImpact = {
            impact,
            impulse: clamp(impact * 0.35, 0.08, 1.8),
            front: localFront,
            right: localRight,
          };
        }
      }
    };

    if (Number.isFinite(bounds.minX) && this.x < bounds.minX) registerHit(1, 0, bounds.minX - this.x);
    if (Number.isFinite(bounds.maxX) && this.x > bounds.maxX) registerHit(-1, 0, this.x - bounds.maxX);
    if (Number.isFinite(bounds.minZ) && this.z < bounds.minZ) registerHit(0, 1, bounds.minZ - this.z);
    if (Number.isFinite(bounds.maxZ) && this.z > bounds.maxZ) registerHit(0, -1, this.z - bounds.maxZ);

    const colliders = bounds.colliders;
    if (colliders) {
      if (Array.isArray(colliders.segments)) {
        for (const seg of colliders.segments) {
          const cp = closestPointOnSegment(this.x, this.z, seg.x1, seg.z1, seg.x2, seg.z2);
          const dx = this.x - cp.x;
          const dz = this.z - cp.z;
          const dist = Math.hypot(dx, dz);
          const minDist = r + (Number(seg.radius) || 0.08);
          if (dist < minDist) {
            const nx = dist > 1e-5 ? dx / dist : 1;
            const nz = dist > 1e-5 ? dz / dist : 0;
            registerHit(nx, nz, minDist - dist);
          }
        }
      }
      if (Array.isArray(colliders.circles)) {
        for (const c of colliders.circles) {
          const dx = this.x - c.x;
          const dz = this.z - c.z;
          const dist = Math.hypot(dx, dz);
          const minDist = r + (Number(c.radius) || 0.3);
          if (dist < minDist) {
            const nx = dist > 1e-5 ? dx / dist : 1;
            const nz = dist > 1e-5 ? dz / dist : 0;
            registerHit(nx, nz, minDist - dist);
          }
        }
      }
    }
    return strongestImpact;
  }

  snapshot() {
    return {
      x: this.x,
      z: this.z,
      vx: this.vx,
      vz: this.vz,
      yaw: this.yaw,
      yawRate: this.yawRate,
      speed: this.speed,
      speedKmh: this.speedKmh,
      rpm: this.rpm,
      idleRpm: this.config.idleRpm,
      redlineRpm: this.config.redlineRpm,
      gear: this.gear,
      clutchSlip: this.clutchSlip,
      engineLoad: clamp(this.throttle * (0.42 + clamp((this.rpm - this.config.idleRpm) / (this.config.redlineRpm - this.config.idleRpm), 0, 1) * 0.58) * (this.neutral ? 0.42 : 1), 0, 1),
      wheelSlipRatio: clamp(Math.max(Math.abs(this.slipAngle) / 0.62 * (this.drifting ? 0.82 : 0.08), this.longitudinalSlipRatio), 0, 1.5),
      steer: this.steer,
      throttle: this.throttle,
      brake: this.brake,
      reverse: this.reverse,
      handbrake: this.handbrake,
      drifting: this.drifting,
      slipAngle: this.slipAngle,
      boostCharge: this.boostCharge,
      boostActive: this.boostActive,
      surface: this.surface,
      tireGrip: this.tireGrip,
      collisionCount: this.collisionCount,
      impactSpeed: this.impactSpeed,
      lastImpact: this.lastImpact,
      damage: this.damage,
      bodyPitch: this.bodyPitch,
      bodyRoll: this.bodyRoll,
      wheelSpin: this.wheelSpin,
      neutral: this.neutral,
      launchControl: this.launchControl,
      autoSequential: this.autoSequential,
      suspension: this.suspension.map((w) => ({ ...w })),
    };
  }
}

// ============================================================================
// 2. DUAL-ZONE GESTURE, KEYBOARD & TILT INPUT CONTROLS
// ============================================================================
export function gestureDriveInput(startY, currentY, range = 34) {
  const span = Math.max(1, Number(range) || 34);
  const dy = Number(startY) - Number(currentY); // upward drag = throttle
  if (!Number.isFinite(dy) || Math.abs(dy) < 1e-6) {
    return { throttle: 0, brake: 0, reverse: false };
  }
  if (dy > 0) return { throttle: clamp(dy / span, 0, 1), brake: 0, reverse: false };
  return { throttle: clamp(-dy / span, 0, 1), brake: 0, reverse: true };
}

export function gestureSteerInput(startX, currentX, range = 36) {
  const span = Math.max(1, Number(range) || 36);
  const dx = Number(currentX) - Number(startX);
  if (!Number.isFinite(dx) || Math.abs(dx) < 1e-6) return 0;
  return clamp(dx / span, -1, 1);
}

export function composeGestureControls({
  keys = new Set(),
  leftGesture = { throttle: 0, brake: 0, reverse: false },
  rightGesture = { steer: 0, drift: 0 },
  handbrakeHeld = false,
  tiltSteer = 0,
  wheelSteer = 0,
  steeringMode = 'touch',
} = {}) {
  const keyThrottle = keys.has('w') || keys.has('arrowup') ? 1 : 0;
  const keyBrake = keys.has('s') || keys.has('arrowdown') ? 1 : 0;
  const reverseByKey = keys.has('r');
  const reverseByDrag = Boolean(leftGesture.reverse);
  const reverse = reverseByKey || reverseByDrag;

  const dragThrottle = clamp(Number(leftGesture.throttle) || 0, 0, 1);
  const throttle = reverseByKey
    ? Math.max(keyThrottle, dragThrottle, 0.85)
    : Math.max(keyThrottle, dragThrottle);
  const brake = reverseByDrag ? 0 : Math.max(keyBrake, clamp(Number(leftGesture.brake) || 0, 0, 1));

  const keySteer =
    (keys.has('d') || keys.has('arrowright') ? 1 : 0) -
    (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  const gestureSteer = clamp(Number(rightGesture.steer) || 0, -1, 1);
  const fallbackSteer = steeringMode === 'tilt' ? (Number(tiltSteer) || 0) : (Number(wheelSteer) || 0);
  const steer = clamp(keySteer || gestureSteer || fallbackSteer, -1, 1);

  const driftRatio = clamp(Number(rightGesture.drift) || 0, 0, 1);
  const handbrake = Boolean(handbrakeHeld || keys.has(' ') || keys.has('space') || driftRatio > 0.25);

  return { throttle, brake, reverse, steer, handbrake, driftRatio };
}

export class DrivingInputManager {
  constructor({
    gestureTarget = null,
    steeringSensitivity = 0.78,
    steeringMode = 'touch',
    isActive = () => true,
    getSpeed = () => 0,
    getGear = () => 1,
    getBoostCharge = () => 0,
    onCameraSelect = null,
    onCameraCycle = null,
    onPause = null,
    onGearChange = null,
  } = {}) {
    this.gestureTarget = gestureTarget;
    this.steeringSensitivity = clamp(steeringSensitivity, 0.35, 1);
    this.steeringMode = steeringMode;
    this.isActive = isActive;
    this.getSpeed = getSpeed;
    this.getGear = getGear;
    this.getBoostCharge = getBoostCharge;
    this.onCameraSelect = onCameraSelect;
    this.onCameraCycle = onCameraCycle;
    this.onPause = onPause;
    this.onGearChange = onGearChange;

    this.gearPositions = [-1, 0, 1, 2, 3, 4, 5];
    this.autoSequential = true;
    this.gearOverride = null;
    this.neutral = false;
    this.launchControl = false;
    this.clutchKick = false;
    this.boostRequested = false;

    this.keys = new Set();
    this.gesturePointers = new Map();
    this.leftGesture = { throttle: 0, brake: 0, reverse: false };
    this.rightGesture = { steer: 0, drift: 0 };
    this.handbrakeHeld = false;
    this.tiltSteer = 0;
    this.wheelSteer = 0;
    this._lastLeftTap = 0;
    this._heldReleases = [];

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onOrientation = this._handleOrientation.bind(this);
    this._onVisibility = () => {
      if (document.hidden) this.clearHeld();
    };

    if (typeof window !== 'undefined') this.attach();
  }

  attach() {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('deviceorientation', this._onOrientation);
    document.addEventListener('visibilitychange', this._onVisibility);
    if (this.gestureTarget) {
      this.gestureTarget.addEventListener('pointerdown', this._onPointerDown);
      this.gestureTarget.addEventListener('pointermove', this._onPointerMove);
      this.gestureTarget.addEventListener('pointerup', this._onPointerUp);
      this.gestureTarget.addEventListener('pointercancel', this._onPointerUp);
      this.gestureTarget.addEventListener('lostpointercapture', this._onPointerUp);
    }
  }

  detach() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('deviceorientation', this._onOrientation);
    document.removeEventListener('visibilitychange', this._onVisibility);
    if (this.gestureTarget) {
      this.gestureTarget.removeEventListener('pointerdown', this._onPointerDown);
      this.gestureTarget.removeEventListener('pointermove', this._onPointerMove);
      this.gestureTarget.removeEventListener('pointerup', this._onPointerUp);
      this.gestureTarget.removeEventListener('pointercancel', this._onPointerUp);
      this.gestureTarget.removeEventListener('lostpointercapture', this._onPointerUp);
    }
  }

  bindHoldButton(el, onDown, onUp) {
    if (!el) return;
    let pid = null;
    const up = () => {
      pid = null;
      el.classList.remove('engaged');
      onUp();
    };
    this._heldReleases.push(up);
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      pid = e.pointerId;
      el.classList.add('engaged');
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      onDown();
    });
    el.addEventListener('pointerup', (e) => { if (e.pointerId === pid) up(); });
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
  }

  shiftGear(delta) {
    this.autoSequential = false;
    const cur = this.gearOverride !== null ? this.gearOverride : this.getGear();
    const idx = Math.max(0, this.gearPositions.indexOf(cur));
    const nextGear = this.gearPositions[clamp(idx + delta, 0, this.gearPositions.length - 1)];
    this.gearOverride = nextGear;
    this.neutral = nextGear === 0;
    if (this.onGearChange) this.onGearChange(nextGear, delta);
  }

  toggleAutoSequential() {
    this.autoSequential = !this.autoSequential;
    if (this.autoSequential) {
      this.gearOverride = null;
      this.neutral = false;
    }
    return this.autoSequential;
  }

  requestBoost() {
    if (this.getBoostCharge() >= 5) this.boostRequested = true;
  }

  clearHeld() {
    this.keys.clear();
    this.gesturePointers.clear();
    this.leftGesture = { throttle: 0, brake: 0, reverse: false };
    this.rightGesture = { steer: 0, drift: 0 };
    this.handbrakeHeld = false;
    this.wheelSteer = 0;
    this.launchControl = false;
    this.clutchKick = false;
    for (const rel of this._heldReleases) rel();
  }

  _handleKeyDown(e) {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!this.keys.has(k)) {
      if (k === 'e' || k === 'shift') this.shiftGear(1);
      if (k === 'q' || k === 'control') this.shiftGear(-1);
      if (k === 'f') this.requestBoost();
      if (k === 'c' && this.onCameraCycle) this.onCameraCycle();
      if ((k === '1' || k === '2' || k === '3' || k === '4') && this.onCameraSelect) {
        this.onCameraSelect(['chase', 'cockpit', 'cinema', 'action'][Number(k) - 1]);
      }
      if (k === 'escape' && this.onPause) this.onPause();
    }
    this.keys.add(k);
  }

  _handleKeyUp(e) {
    this.keys.delete(e.key.toLowerCase());
  }

  _handlePointerDown(e) {
    if (!this.isActive()) return;
    if (e.target && e.target.closest('button,input,select')) return;
    e.preventDefault();
    try { this.gestureTarget.setPointerCapture(e.pointerId); } catch (_) {}
    const side = e.clientX < window.innerWidth * 0.5 ? 'left' : 'right';
    const now = performance.now();
    this.gesturePointers.set(e.pointerId, {
      side,
      startX: e.clientX,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: now,
    });
    if (side === 'left') {
      if (now - this._lastLeftTap < 280 && this.getSpeed() < 1.2) {
        this.launchControl = true;
      }
      this._lastLeftTap = now;
    }
  }

  _handlePointerMove(e) {
    if (!e || e.pointerId === undefined || !this.gesturePointers.has(e.pointerId)) return;
    const p = this.gesturePointers.get(e.pointerId);
    if (p.side === 'left') {
      const now = performance.now();
      const dtMs = Math.max(12, now - p.lastTime);
      const swipeVel = (p.lastY - e.clientY) / dtMs;
      if (Math.abs(swipeVel) > 1.45 && Math.abs(p.lastY - e.clientY) > 26) {
        this.shiftGear(swipeVel > 0 ? 1 : -1);
        p.lastY = e.clientY;
        p.lastTime = now;
      }
      this.leftGesture = gestureDriveInput(p.startY, e.clientY, 34);
      if (this.launchControl && this.leftGesture.throttle > 0.75) {
        this.launchControl = false;
        this.clutchKick = true;
      }
    } else {
      const dy = e.clientY - p.startY;
      this.rightGesture = {
        steer: gestureSteerInput(p.startX, e.clientX),
        drift: clamp((dy - 18) / 48, 0, 1),
      };
    }
  }

  _handlePointerUp(e) {
    if (!e || e.pointerId === undefined || !this.gesturePointers.has(e.pointerId)) return;
    const p = this.gesturePointers.get(e.pointerId);
    this.gesturePointers.delete(e.pointerId);
    if (p.side === 'left') {
      this.leftGesture = { throttle: 0, brake: 0, reverse: false };
      this.launchControl = false;
    } else {
      this.rightGesture = { steer: 0, drift: 0 };
    }
  }

  _handleOrientation(e) {
    if (this.steeringMode !== 'tilt' || typeof e.beta !== 'number') return;
    this.tiltSteer = clamp(e.beta / 28, -1, 1);
  }

  readFrameInputs(surface = 'asphalt') {
    const arrowSteer = (this.keys.has('arrowright') ? 1 : 0) - (this.keys.has('arrowleft') ? 1 : 0);
    const composed = composeGestureControls({
      keys: this.keys,
      leftGesture: this.leftGesture,
      rightGesture: arrowSteer ? { steer: arrowSteer, drift: this.rightGesture.drift } : this.rightGesture,
      handbrakeHeld: this.handbrakeHeld,
      tiltSteer: this.tiltSteer,
      wheelSteer: this.wheelSteer,
      steeringMode: this.steeringMode,
    });

    const clutchKick = this.clutchKick;
    this.clutchKick = false;

    return {
      throttle: composed.brake ? 0 : composed.throttle,
      brake: composed.brake,
      steer: composed.steer * this.steeringSensitivity,
      rawSteer: composed.steer,
      handbrake: composed.handbrake,
      boost: this.boostRequested,
      reverse: composed.reverse || this.gearOverride === -1,
      surface,
      gearOverride: this.gearOverride,
      autoSequential: this.autoSequential,
      neutral: this.neutral,
      launchControl: this.launchControl,
      clutchKick,
    };
  }
}

// ============================================================================
// 3. TYRE SMOKE & ORANGE DRIFT SPARKS VFX
// ============================================================================
export class DriftVFXSystem {
  constructor(scene, { smokeCount = 48, sparkCount = 36 } = {}) {
    this.smoke = [];
    this.sparks = [];
    this.smokeIdx = 0;
    this.sparkIdx = 0;

    const smokeGeo = new THREE.SphereGeometry(0.22, 8, 8);
    for (let i = 0; i < smokeCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xeae6dc,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(smokeGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      this.smoke.push({ mesh, mat, life: 0, vx: 0, vy: 0, vz: 0 });
    }

    const sparkGeo = new THREE.BoxGeometry(0.05, 0.05, 0.34);
    for (let i = 0; i < sparkCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffb732,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(sparkGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      this.sparks.push({ mesh, mat, life: 0, vx: 0, vy: 0, vz: 0 });
    }
  }

  emitSmoke(x, y, z) {
    const p = this.smoke[this.smokeIdx++ % this.smoke.length];
    p.mesh.position.set(x, y, z);
    p.mesh.scale.setScalar(0.6);
    p.mesh.visible = true;
    p.mat.opacity = 0.52;
    p.life = 0.65;
    p.vx = (Math.random() - 0.5) * 1.4;
    p.vy = 0.8 + Math.random() * 0.6;
    p.vz = (Math.random() - 0.5) * 1.4;
  }

  emitSpark(x, y, z, vx, vz) {
    const p = this.sparks[this.sparkIdx++ % this.sparks.length];
    p.mesh.position.set(x, y, z);
    p.mesh.visible = true;
    p.mat.opacity = 1.0;
    p.life = 0.28 + Math.random() * 0.14;
    p.vx = -vx * 0.45 + (Math.random() - 0.5) * 4.2;
    p.vy = 1.8 + Math.random() * 2.4;
    p.vz = -vz * 0.45 + (Math.random() - 0.5) * 4.2;
  }

  update(dt, sim, emitNow = false) {
    if (emitNow && sim) {
      const sinY = Math.sin(sim.yaw);
      const cosY = Math.cos(sim.yaw);
      const rx = -cosY;
      const rz = sinY;
      for (const side of [-1, 1]) {
        const wx = sim.x - sinY * 0.82 + rx * (side * 0.54);
        const wz = sim.z - cosY * 0.82 + rz * (side * 0.54);
        if (Math.random() < 0.72) this.emitSmoke(wx, 0.14, wz);
        if (Math.abs(sim.slipAngle) > 0.26 && Math.random() < 0.45) {
          this.emitSpark(wx, 0.16, wz, sim.vx, sim.vz);
        }
      }
    }

    for (const p of this.smoke) {
      if (p.life <= 0) continue;
      p.life -= dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.addScalar(dt * 2.2);
      p.mat.opacity = Math.max(0, p.life * 0.7);
      if (p.life <= 0) p.mesh.visible = false;
    }

    for (const s of this.sparks) {
      if (s.life <= 0) continue;
      s.life -= dt;
      s.vy -= 12 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y = Math.max(0.06, s.mesh.position.y + s.vy * dt);
      s.mesh.position.z += s.vz * dt;
      s.mesh.lookAt(s.mesh.position.x + s.vx, s.mesh.position.y + s.vy, s.mesh.position.z + s.vz);
      s.mat.opacity = Math.max(0, s.life * 3.0);
      if (s.life <= 0) s.mesh.visible = false;
    }
  }
}

// ============================================================================
// 4. BOUNDED INSTANCED REAR-TYRE SKID MARKS
// ============================================================================
export function shouldEmitSkidMarks(sim, elapsed = 0) {
  if (!sim || !sim.drifting) return false;
  const speed = Number(sim.speed) || 0;
  const slip = Math.abs(Number(sim.slipAngle) || 0);
  const dt = Number(elapsed) || 0;
  return speed >= 4.2 && slip >= 0.12 && dt >= 0.06;
}

export class SkidMarkSystem {
  constructor(scene, { capacity = 600, color = 0x141210, opacity = 0.42 } = {}) {
    this.capacity = capacity;
    this.index = 0;
    this.clock = 0;
    this.dummy = new THREE.Object3D();
    this.material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), this.material, capacity);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
    this.reset();
  }

  reset() {
    this.index = 0;
    this.clock = 0;
    this.dummy.scale.set(0, 0, 0);
    this.dummy.updateMatrix();
    for (let i = 0; i < this.capacity; i++) {
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  emit(sim) {
    const sinY = Math.sin(sim.yaw);
    const cosY = Math.cos(sim.yaw);
    const rightX = -cosY;
    const rightZ = sinY;
    for (const side of [-1, 1]) {
      const wx = sim.x - sinY * 0.76 + rightX * (side * 0.52);
      const wz = sim.z - cosY * 0.76 + rightZ * (side * 0.52);
      this.dummy.position.set(wx, 0.042, wz);
      this.dummy.rotation.set(0, sim.yaw, 0);
      this.dummy.scale.set(0.18, 0.006, Math.max(0.35, sim.speed * 0.055));
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(this.index, this.dummy.matrix);
      this.index = (this.index + 1) % this.capacity;
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  update(dt, sim) {
    this.clock += dt;
    if (shouldEmitSkidMarks(sim, this.clock)) {
      this.emit(sim);
      this.clock = 0;
    }
  }
}

// ============================================================================
// 5. PROCEDURAL WEB AUDIO ENGINE, TYRE SCREECH, GEAR SHIFT & IMPACT SYNTH
//    (The left-out audio layer, now fully integrated)
// ============================================================================
export class DrivingAudioEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.engOsc = null;
    this.subOsc = null;
    this.exhaustOsc = null;
    this.exhaustGain = null;
    this.engFilter = null;
    this.engGain = null;
    this.screechGain = null;
    this.screechFilter = null;
    this.roadNoiseGain = null;
    this.roadNoiseFilter = null;
    this.wheelspinGain = null;
    this.wheelspinFilter = null;
    this.turboGain = null;
    this.turboOsc = null;
    this._lastGear = 1;
    this._lastThrottle = 0;
  }

  init() {
    if (this.ctx || typeof window === 'undefined') return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;

    const ctx = new Ctx();
    this.ctx = ctx;

    // Dual-oscillator engine synth (sawtooth main + triangle sub-harmonic)
    this.engFilter = ctx.createBiquadFilter();
    this.engFilter.type = 'lowpass';
    this.engFilter.frequency.value = 520;
    this.engFilter.Q.value = 2.4;

    this.engGain = ctx.createGain();
    this.engGain.gain.value = 0.0001;

    this.engOsc = ctx.createOscillator();
    this.engOsc.type = 'sawtooth';
    this.engOsc.frequency.value = 55;

    this.subOsc = ctx.createOscillator();
    this.subOsc.type = 'triangle';
    this.subOsc.frequency.value = 27.5;

    this.engOsc.connect(this.engFilter);
    this.subOsc.connect(this.engFilter);
    this.engFilter.connect(this.engGain);
    this.engGain.connect(ctx.destination);
    this.engOsc.start();
    this.subOsc.start();

    // A separate low-mid exhaust harmonic adds body to the engine note.
    this.exhaustOsc = ctx.createOscillator();
    this.exhaustOsc.type = 'square';
    this.exhaustOsc.frequency.value = 82;
    const exhaustFilter = ctx.createBiquadFilter();
    exhaustFilter.type = 'lowpass';
    exhaustFilter.frequency.value = 520;
    exhaustFilter.Q.value = 1.1;
    this.exhaustGain = ctx.createGain();
    this.exhaustGain.gain.value = 0.0001;
    this.exhaustOsc.connect(exhaustFilter);
    exhaustFilter.connect(this.exhaustGain);
    this.exhaustGain.connect(ctx.destination);
    this.exhaustOsc.start();

    // Subtle high-pitched turbo spool whine
    this.turboOsc = ctx.createOscillator();
    this.turboOsc.type = 'sine';
    this.turboOsc.frequency.value = 950;
    this.turboGain = ctx.createGain();
    this.turboGain.gain.value = 0.0001;
    this.turboOsc.connect(this.turboGain);
    this.turboGain.connect(ctx.destination);
    this.turboOsc.start();

    // Looped white noise -> resonant bandpass filter for tyre drift screech
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buf;
    noiseSrc.loop = true;

    this.screechFilter = ctx.createBiquadFilter();
    this.screechFilter.type = 'bandpass';
    this.screechFilter.frequency.value = 1450;
    this.screechFilter.Q.value = 6.0;

    this.screechGain = ctx.createGain();
    this.screechGain.gain.value = 0.0001;

    noiseSrc.connect(this.screechFilter);
    this.screechFilter.connect(this.screechGain);
    this.screechGain.connect(ctx.destination);
    noiseSrc.start();

    // Continuous tyre/road texture: filtered rolling noise changes with
    // vehicle speed and the physical surface under the car.
    const roadNoise = ctx.createBufferSource();
    roadNoise.buffer = buf;
    roadNoise.loop = true;
    this.roadNoiseFilter = ctx.createBiquadFilter();
    this.roadNoiseFilter.type = 'lowpass';
    this.roadNoiseFilter.frequency.value = 380;
    this.roadNoiseFilter.Q.value = .7;
    this.roadNoiseGain = ctx.createGain();
    this.roadNoiseGain.gain.value = .0001;
    roadNoise.connect(this.roadNoiseFilter);
    this.roadNoiseFilter.connect(this.roadNoiseGain);
    this.roadNoiseGain.connect(ctx.destination);
    roadNoise.start();

    // A distinct high-frequency tyre scrub layer reports driven-wheel slip
    // independently of the sustained lateral-drift screech.
    const wheelspinNoise = ctx.createBufferSource();
    wheelspinNoise.buffer = buf;
    wheelspinNoise.loop = true;
    this.wheelspinFilter = ctx.createBiquadFilter();
    this.wheelspinFilter.type = 'bandpass';
    this.wheelspinFilter.frequency.value = 2100;
    this.wheelspinFilter.Q.value = 2.2;
    this.wheelspinGain = ctx.createGain();
    this.wheelspinGain.gain.value = 0.0001;
    wheelspinNoise.connect(this.wheelspinFilter);
    this.wheelspinFilter.connect(this.wheelspinGain);
    this.wheelspinGain.connect(ctx.destination);
    wheelspinNoise.start();
  }

  playImpact(intensity = 1.0) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 + Math.min(180, intensity * 40), t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      gain.gain.setValueAtTime(Math.min(0.28, intensity * 0.08), t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    } catch (_) {}
  }

  playShiftPop(upshift = true) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(upshift ? 185 : 240, t);
      osc.frequency.exponentialRampToValueAtTime(upshift ? 65 : 120, t + 0.08);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    } catch (_) {}
  }

  playTurboBlowOff() {
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * 0.16);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(2600, t);
      flt.frequency.exponentialRampToValueAtTime(1100, t + 0.15);
      flt.Q.value = 4.2;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      src.connect(flt);
      flt.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t);
    } catch (_) {}
  }

  update(sim, active = true) {
    if (!this.ctx || !this.engOsc || !this.engGain) return;
    if (this.ctx.state === 'suspended' && this.enabled && active) {
      this.ctx.resume().catch(() => {});
    }

    const t = this.ctx.currentTime;
    const muted = !this.enabled || !active;
    const rpmNorm = clamp((sim.rpm - 1050) / 6950, 0, 1);

    // Gear-change exhaust pop + throttle-lift turbo flutter
    if (active && this.enabled) {
      if (sim.gear !== this._lastGear && sim.speed > 2.5) {
        const upshift = sim.gear > this._lastGear;
        this.playShiftPop(upshift);
        // Brief drivetrain torque interruption gives each gear change a
        // perceptible engine-load dip, followed by a clean return to power.
        const shiftTime = this.ctx.currentTime;
        const baseGain = 0.06 + (sim.throttle || 0) * 0.08 + rpmNorm * 0.06;
        this.engGain.gain.cancelScheduledValues(shiftTime);
        this.engGain.gain.setTargetAtTime(Math.max(0.0001, baseGain * (upshift ? 0.48 : 0.7)), shiftTime, 0.012);
        this.engGain.gain.setTargetAtTime(baseGain, shiftTime + (upshift ? 0.075 : 0.045), 0.035);
        const pitchDip = upshift ? 0.82 : 0.94;
        this.engOsc.frequency.setTargetAtTime((46 + rpmNorm * 175) * pitchDip, shiftTime, 0.012);
        this.engOsc.frequency.setTargetAtTime(46 + rpmNorm * 175, shiftTime + 0.07, 0.045);
        this.exhaustGain.gain.setTargetAtTime(Math.max(0.0001, (0.018 + rpmNorm * 0.026) * (upshift ? 0.62 : 0.82)), shiftTime, 0.012);
        this.exhaustGain.gain.setTargetAtTime(0.018 + rpmNorm * 0.026, shiftTime + 0.07, 0.04);
      }
      if (this._lastThrottle > 0.65 && sim.throttle < 0.15 && rpmNorm > 0.45) {
        this.playTurboBlowOff();
      }
    }
    this._lastGear = sim.gear;
    this._lastThrottle = sim.throttle;

    // Continuous engine pitch, filter sweep & volume
    this.engOsc.frequency.setTargetAtTime(46 + rpmNorm * 175, t, 0.03);
    this.subOsc.frequency.setTargetAtTime(23 + rpmNorm * 87, t, 0.03);
    this.exhaustOsc.frequency.setTargetAtTime(72 + rpmNorm * 245, t, 0.035);
    this.engFilter.frequency.setTargetAtTime(340 + rpmNorm * 1400 + sim.throttle * 420, t, 0.04);
    this.engGain.gain.setTargetAtTime(muted ? 0.0001 : 0.06 + sim.throttle * 0.08 + rpmNorm * 0.06, t, 0.04);
    const load = clamp(sim.engineLoad ?? sim.throttle * rpmNorm, 0, 1);
    // Closed-throttle overrun adds a restrained exhaust note while the gearbox
    // keeps the engine coupled to the moving car; neutral and near-stop coast
    // remain quiet rather than sounding like a loaded engine.
    const overrun = clamp((1 - sim.throttle) * clamp((sim.speed || 0) / 8, 0, 1) * (sim.gear > 1 ? 1 : 0.55), 0, 1);
    this.exhaustOsc.frequency.setTargetAtTime(72 + rpmNorm * 245 - overrun * 18, t, 0.035);
    this.exhaustGain.gain.setTargetAtTime(muted ? 0.0001 : 0.018 + rpmNorm * 0.026 + load * 0.045 + overrun * 0.012, t, 0.045);

    // Turbo spool pitch & volume
    const boostVol = sim.throttle > 0.4 && rpmNorm > 0.3 ? (rpmNorm * 0.028 + (sim.boostActive ? 0.03 : 0)) : 0.0001;
    this.turboOsc.frequency.setTargetAtTime(880 + rpmNorm * 1650 + (sim.boostActive ? 450 : 0), t, 0.05);
    this.turboGain.gain.setTargetAtTime(muted ? 0.0001 : boostVol, t, 0.05);

    // Tyre screech volume & pitch linked to slip angle and surface
    const slipVol = sim.drifting ? Math.min(0.11, Math.abs(sim.slipAngle) * 0.22) : 0.0001;
    const surfacePitch = sim.surface === 'sandpaper' ? 1750 : (sim.surface === 'paper' ? 1200 : 1450);
    this.screechFilter.frequency.setTargetAtTime(surfacePitch + Math.abs(sim.slipAngle) * 320, t, 0.05);
    this.screechGain.gain.setTargetAtTime(muted ? 0.0001 : slipVol, t, 0.05);

    const speedNorm = clamp((sim.speed || 0) / 25.5, 0, 1);
    const surfaceRumble = ({asphalt:.72,rubber:.38,wood:.58,cardboard:.82,paper:.92,metal:.48,sandpaper:1,cloth:.68})[sim.surface] ?? .7;
    this.roadNoiseFilter.frequency.setTargetAtTime(240 + speedNorm * 1750 + surfaceRumble * 420, t, .08);
    const rollingVolume = speedNorm > .025 ? .004 + speedNorm * (.018 + surfaceRumble * .016) : .0001;
    this.roadNoiseGain.gain.setTargetAtTime(muted ? .0001 : rollingVolume, t, .12);

    const wheelSlip = clamp(Number(sim.wheelSlipRatio) || 0, 0, 2);
    const wheelspinVolume = wheelSlip > .035 ? Math.min(.075, .012 + wheelSlip * .045) : .0001;
    this.wheelspinFilter.frequency.setTargetAtTime(1750 + wheelSlip * 1050, t, .035);
    this.wheelspinGain.gain.setTargetAtTime(muted ? .0001 : wheelspinVolume, t, .045);
  }
}

// ============================================================================
// 6. UNIFIED DROP-IN DRIVING SYSTEM FACTORY
// ============================================================================
export function createMacroDriftDrivingSystem({
  scene,
  gestureTarget = null,
  engineOverrides = {},
  surfaceAt = () => 'asphalt',
  getBounds = () => ({ minX: -76, maxX: 76, minZ: -76, maxZ: 76 }),
  isActive = () => true,
  onImpact = null,
} = {}) {
  const engine = new MacroDriftEngine(engineOverrides);
  const vfx = new DriftVFXSystem(scene);
  const skids = new SkidMarkSystem(scene);
  const audio = new DrivingAudioEngine();
  const input = new DrivingInputManager({
    gestureTarget,
    isActive,
    getSpeed: () => engine.speed,
    getGear: () => engine.gear,
    getBoostCharge: () => engine.boostCharge,
  });

  let lastCollisionCount = 0;

  return {
    engine,
    input,
    vfx,
    skids,
    audio,

    startAudio() {
      audio.init();
    },

    reset(pose) {
      lastCollisionCount = 0;
      input.clearHeld();
      skids.reset();
      return engine.reset(pose);
    },

    step(dt) {
      const active = isActive();
      let sim = engine.snapshot();

      if (active) {
        const surface = surfaceAt(engine.x, engine.z);
        const frameInputs = input.readFrameInputs(surface);
        sim = engine.step(dt, frameInputs, getBounds());

        if (sim.boostCharge <= 0 && !sim.boostActive) {
          input.boostRequested = false;
        }

        const newImpacts = Math.max(0, sim.collisionCount - lastCollisionCount);
        lastCollisionCount = sim.collisionCount;
        if (newImpacts > 0 && sim.lastImpact > 0.65) {
          audio.playImpact(sim.lastImpact);
          if (onImpact) onImpact(sim.lastImpact);
        }

        skids.update(dt, sim);
      }

      vfx.update(dt, sim, active && sim.drifting);
      audio.update(sim, active);
      return sim;
    },
  };
}
