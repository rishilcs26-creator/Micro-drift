import * as THREE from 'three';
import {
  BlendFunction,
  ChromaticAberrationEffect,
  NoiseEffect,
  VignetteEffect,
  EffectPass,
} from 'postprocessing';

/**
 * Phase 5B — restrained speed-reactive cinematic lens treatment.
 * This pass is appended to the existing PC HDR composer only; mobile remains
 * on its current lightweight renderer path.
 */
export function createCinematicCameraRig(camera, opts = {}) {
  const baseFov = Number.isFinite(opts.baseFov) ? opts.baseFov : 58;
  const maxFov = Number.isFinite(opts.maxFov) ? opts.maxFov : 76;
  const maxSpeedRef = Math.max(1, Number(opts.maxSpeedRef) || 70);
  let currentFov = baseFov;
  let shakeIntensity = 0;
  const shakeOffset = new THREE.Vector3();

  function addShake(amount = 0) {
    shakeIntensity = THREE.MathUtils.clamp(shakeIntensity + Math.max(0, Number(amount) || 0), 0, 1);
  }

  function update(dt, speedMs = 0, isBoosting = false) {
    const delta = THREE.MathUtils.clamp(Number(dt) || 0, 0, .05);
    const speedNorm = THREE.MathUtils.clamp((Number(speedMs) || 0) / maxSpeedRef, 0, 1);
    const targetFov = THREE.MathUtils.lerp(baseFov, maxFov, speedNorm) + (isBoosting ? 3.5 : 0);
    currentFov = THREE.MathUtils.lerp(currentFov, targetFov, 1 - Math.exp(-delta * 5));
    if (camera && Math.abs(camera.fov - currentFov) > .02) {
      camera.fov = currentFov;
      camera.updateProjectionMatrix();
    }
    shakeIntensity = Math.max(0, shakeIntensity - delta * 2.8);
    const amp = shakeIntensity * .09 + (isBoosting ? .025 : 0);
    shakeOffset.set((Math.random() - .5) * amp, (Math.random() - .5) * amp * .7, 0);
    return shakeOffset;
  }
  return { addShake, update, getFov: () => currentFov };
}

export function attachCinematicLensPass(composer, camera, opts = {}) {
  if (!composer?.addPass || !camera) throw new TypeError('Composer and camera are required');
  const chromatic = new ChromaticAberrationEffect({
    offset: new THREE.Vector2(.00025, .00018),
    radialModulation: true,
    modulationOffset: .25,
  });
  const noise = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: true });
  noise.blendMode.opacity.value = THREE.MathUtils.clamp(Number(opts.grainOpacity ?? .022), 0, .08);
  const vignette = new VignetteEffect({
    eskil: false,
    offset: .35,
    darkness: THREE.MathUtils.clamp(Number(opts.vignetteDarkness ?? .28), 0, .6),
  });
  const pass = new EffectPass(camera, chromatic, noise, vignette);
  composer.addPass(pass);
  let disposed = false;

  function updateSpeedFX(speedNorm = 0, isBoosting = false) {
    if (disposed) return false;
    const speed = THREE.MathUtils.clamp(Number(speedNorm) || 0, 0, 1);
    const shift = .00025 + speed * .00095 + (isBoosting ? .0007 : 0);
    chromatic.offset.set(shift, shift * .72);
    return true;
  }
  function dispose() {
    if (disposed) return false;
    disposed = true;
    pass.dispose?.();
    return true;
  }
  return { pass, chromatic, noise, vignette, updateSpeedFX, dispose };
}
