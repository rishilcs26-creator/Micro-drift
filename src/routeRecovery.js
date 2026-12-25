// Find the closest route segment and return a safe, player-requested recovery pose.
export function nearestRouteRecoveryPose(route, x, z, setback = 2.8) {
  if (!Array.isArray(route) || route.length < 2 || !Number.isFinite(x) || !Number.isFinite(z)) return null;
  let best = null;
  for (let i = 0; i < route.length - 1; i++) {
    const a = route[i], b = route[i + 1];
    if (!Array.isArray(a) || !Array.isArray(b) || !Number.isFinite(a[0]) || !Number.isFinite(a[1]) || !Number.isFinite(b[0]) || !Number.isFinite(b[1])) continue;
    const dx = b[0] - a[0], dz = b[1] - a[1], lengthSq = dx * dx + dz * dz;
    if (lengthSq < 1e-8) continue;
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / lengthSq));
    const px = a[0] + dx * t, pz = a[1] + dz * t;
    const distanceSq = (x - px) ** 2 + (z - pz) ** 2;
    if (!best || distanceSq < best.distanceSq) {
      const length = Math.sqrt(lengthSq), backedT = Math.max(0, t - Math.max(0, setback) / length);
      best = { x: a[0] + dx * backedT, z: a[1] + dz * backedT, yaw: Math.atan2(dx, dz), distanceSq };
    }
  }
  return best ? { x: best.x, z: best.z, yaw: best.yaw, distance: Math.sqrt(best.distanceSq) } : null;
}
