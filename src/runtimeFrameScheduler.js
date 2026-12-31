/**
 * Owns requestAnimationFrame lifecycle and delta-time normalization.
 * Simulation and rendering remain supplied by the game runtime callback.
 */
export function createFrameScheduler({ requestFrame, getDelta, onFrame, maxDelta = 0.05 }) {
  if (typeof requestFrame !== 'function' || typeof getDelta !== 'function' || typeof onFrame !== 'function') {
    throw new TypeError('Frame scheduler requires requestFrame, getDelta and onFrame functions');
  }
  if (!Number.isFinite(maxDelta) || maxDelta <= 0) throw new RangeError('maxDelta must be positive and finite');
  let running = false;
  let scheduled = false;
  let frameCount = 0;
  let lastRawDelta = 0;
  let lastDelta = 0;
  const tick = () => {
    scheduled = false;
    if (!running) return;
    scheduled = true;
    requestFrame(tick);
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
  };
  return Object.freeze({
    start() {
      if (running) return false;
      running = true;
      if (!scheduled) {
        scheduled = true;
        requestFrame(tick);
      }
      return true;
    },
    stop() {
      if (!running) return false;
      running = false;
      scheduled = false;
      return true;
    },
    getSnapshot() {
      return Object.freeze({ running, scheduled, frameCount, lastRawDelta, lastDelta });
    }
  });
}
