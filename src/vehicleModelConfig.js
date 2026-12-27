export const VEHICLE_MODEL_ASSETS = Object.freeze({
  timeAttack: Object.freeze({ url: './assets/cars/car_0.glb', longAxis: 'x' }),
  outlaw: Object.freeze({ url: './assets/cars/car_1.glb', longAxis: 'z' }),
  kei: Object.freeze({ url: './assets/cars/car_2.glb', longAxis: 'z' }),
  jdm: Object.freeze({ url: './assets/cars/car_3.glb', longAxis: 'x' })
});
export function vehicleModelRotationY(vehicleId) {
  const model = VEHICLE_MODEL_ASSETS[vehicleId];
  return model?.longAxis === 'x' ? Math.PI / 2 : 0;
}
export function vehicleModelScale(bounds, targetLength = 2.05) {
  const width = bounds?.x, length = bounds?.z;
  if (!Number.isFinite(width) || !Number.isFinite(length) || width <= 0 || length <= 0) {
    throw new TypeError('Vehicle model bounds must have positive finite x and z dimensions');
  }
  if (!Number.isFinite(targetLength) || targetLength <= 0) {
    throw new TypeError('Vehicle model target length must be a positive finite number');
  }
  const scale = targetLength / Math.max(width, length);
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new RangeError('Vehicle model scale must be a positive finite number');
  }
  return scale;
}
export function vehicleModelIsRenderable(bounds, meshCount) {
  return Number.isInteger(meshCount) && meshCount > 0 &&
    ['x', 'y', 'z'].every(axis => Number.isFinite(bounds?.[axis]) && bounds[axis] > 0);
}
