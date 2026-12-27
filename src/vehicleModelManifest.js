export const VEHICLE_MODEL_TARGET_LENGTH = 2.2;

export const VEHICLE_MODEL_MANIFEST = Object.freeze({
  timeAttack: Object.freeze({assetSlot:'car_0.glb',url:'./assets/vehicles/car_0.glb',flip:false}),
  outlaw: Object.freeze({assetSlot:'car_1.glb',url:'./assets/vehicles/car_1.glb',flip:false}),
  kei: Object.freeze({assetSlot:'car_2.glb',url:'./assets/vehicles/car_2.glb',flip:false}),
  jdm: Object.freeze({assetSlot:'car_3.glb',url:'./assets/vehicles/car_3.glb',flip:false})
});

export function getVehicleModelAsset(vehicleId) {
  const asset = VEHICLE_MODEL_MANIFEST[vehicleId];
  if (!asset) throw new RangeError('Unknown vehicle model: ' + vehicleId);
  return asset;
}

export function calculateVehicleModelFit({sizeX,sizeY,sizeZ,targetLength=VEHICLE_MODEL_TARGET_LENGTH,flip=false}) {
  for (const [key,value] of Object.entries({sizeX,sizeY,sizeZ,targetLength})) {
    if (!Number.isFinite(value) || value <= 0) throw new RangeError(key + ' must be a finite positive number.');
  }
  const longAxis = sizeX > sizeZ ? 'x' : 'z';
  const sourceLength = Math.max(sizeX,sizeZ);
  const sourceWidth = Math.min(sizeX,sizeZ);
  const scale = targetLength / sourceLength;
  return Object.freeze({
    longAxis,
    rotationY:(longAxis === 'x' ? Math.PI/2 : 0) + (flip ? Math.PI : 0),
    scale,
    length:sourceLength*scale,
    width:sourceWidth*scale,
    height:sizeY*scale
  });
}
