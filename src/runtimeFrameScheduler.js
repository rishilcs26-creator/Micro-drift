/**
 * Owns requestAnimationFrame scheduling and frame-delta normalization.
 * Simulation and rendering remain supplied by the game runtime callback.
 */
export function createFrameScheduler({ requestFrame, getDelta, onFrame, maxDelta = 0.05 }) {
  if (typeof requestFrame !== 'function' || typeof getDelta !== 'function' || typeof onFrame !== 'function') {
    throw new TypeError('Frame scheduler requires requestFrame, getDelta and onFrame functions');
  }
  if (!Number.isFinite(maxDelta) || maxDelta <= 0) throw new RangeError('maxDelta must be positive and finite');
  let running = false;
  let generation = 0;
  let frameCount = 0;
  let lastRawDelta = 0;
  let lastDelta = 0;
  const schedule = token => requestFrame(() => {
    if (!running || token !== generation) return;
    schedule(token);
    const raw = getDelta();
    if (!Number.isFinite(raw) || raw < 0) {
      lastRawDelta = 0;
      lastDelta = 0;
      return;
    }
    lastRawDelta = raw;
    lastDelta = Math.min(raw, maxDelta);
    frameCount += 1;
    onFrame(lastDelta, raw);
  });
  return Object.freeze({
    start() {
      if (running) return false;
      running = true;
      generation += 1;
      schedule(generation);
      return true;
    },
    stop() {
      if (!running) return false;
      running = false;
      generation += 1;
      return true;
    },
    getSnapshot() {
      return Object.freeze({ running, frameCount, lastRawDelta, lastDelta });
    }
  });
}
