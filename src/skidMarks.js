// Visual-only tyre marks: emit only during a sustained, meaningful slide.
export function shouldEmitSkidMarks(sim, elapsed, interval = 0.095) {
  return Boolean(sim?.drifting && Number.isFinite(sim.speed) && sim.speed > 3.4 &&
    Number.isFinite(sim.slipAngle) && Math.abs(sim.slipAngle) > 0.12 && elapsed >= interval);
}
