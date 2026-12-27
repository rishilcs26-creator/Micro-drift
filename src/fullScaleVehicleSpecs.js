// Full-scale vehicle source specifications for the Macro Drift migration.
// Provisional design targets in SI units; not live engine tuning.
// Kept separate from the miniature-era engine until the new dynamics core is validated.

const freezeSpec = (spec) => Object.freeze({ ...spec });

export const FULL_SCALE_VEHICLE_SPECS = Object.freeze({
  kei: freezeSpec({
    id: 'kei', name: 'Kestrel K', class: 'Lightweight Sport Compact',
    assetSlot: 'car_2.glb', drivetrain: 'FWD',
    massKg: 1180, wheelbaseM: 2.45, trackWidthM: 1.56, wheelRadiusM: 0.302,
    centreOfGravityHeightM: 0.49, frontWeightFraction: 0.62,
    powerKw: 125, torqueNm: 210, maxSpeedKmh: 198, provisional: true
  }),
  jdm: freezeSpec({
    id: 'jdm', name: 'Vanta R', class: 'Tuner Sports Coupe',
    assetSlot: 'car_3.glb', drivetrain: 'RWD',
    massKg: 1420, wheelbaseM: 2.62, trackWidthM: 1.60, wheelRadiusM: 0.318,
    centreOfGravityHeightM: 0.51, frontWeightFraction: 0.54,
    powerKw: 245, torqueNm: 380, maxSpeedKmh: 258, provisional: true
  }),
  outlaw: freezeSpec({
    id: 'outlaw', name: 'Outlaw GT', class: 'Performance Muscle Coupe',
    assetSlot: 'car_1.glb', drivetrain: 'RWD',
    massKg: 1680, wheelbaseM: 2.82, trackWidthM: 1.66, wheelRadiusM: 0.337,
    centreOfGravityHeightM: 0.56, frontWeightFraction: 0.55,
    powerKw: 330, torqueNm: 610, maxSpeedKmh: 285, provisional: true
  }),
  timeAttack: freezeSpec({
    id: 'timeAttack', name: 'APEX TCR', class: 'Track Performance Machine',
    assetSlot: 'car_0.glb', drivetrain: 'TBD',
    massKg: 1280, wheelbaseM: 2.68, trackWidthM: 1.64, wheelRadiusM: 0.321,
    centreOfGravityHeightM: 0.47, frontWeightFraction: 0.58,
    powerKw: 265, torqueNm: 420, maxSpeedKmh: 262, provisional: true
  })
});

const REQUIRED_POSITIVE_FIELDS = Object.freeze([
  'massKg', 'wheelbaseM', 'trackWidthM', 'wheelRadiusM',
  'centreOfGravityHeightM', 'powerKw', 'torqueNm', 'maxSpeedKmh'
]);

const RANGES = Object.freeze({
  massKg: [900, 1900], wheelbaseM: [2.25, 3.10], trackWidthM: [1.45, 1.80],
  wheelRadiusM: [0.29, 0.37], centreOfGravityHeightM: [0.40, 0.70],
  frontWeightFraction: [0.35, 0.70], powerKw: [70, 500],
  torqueNm: [100, 850], maxSpeedKmh: [140, 330]
});

export function validateFullScaleVehicleSpec(spec) {
  const errors = [];
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) {
    return Object.freeze({ valid: false, errors: Object.freeze(['Vehicle specification must be an object.']) });
  }
  for (const field of REQUIRED_POSITIVE_FIELDS) {
    if (!Number.isFinite(spec[field]) || spec[field] <= 0) errors.push(field + ' must be a finite positive number.');
  }
  for (const [field, [min, max]] of Object.entries(RANGES)) {
    if (!Number.isFinite(spec[field]) || spec[field] < min || spec[field] > max) {
      errors.push(field + ' must be between ' + min + ' and ' + max + '.');
    }
  }
  if (!['FWD', 'RWD', 'AWD', 'TBD'].includes(spec.drivetrain)) errors.push('drivetrain must be FWD, RWD, AWD or TBD.');
  if (typeof spec.id !== 'string' || !spec.id.trim()) errors.push('id is required.');
  if (typeof spec.name !== 'string' || !spec.name.trim()) errors.push('name is required.');
  if (typeof spec.assetSlot !== 'string' || !/^car_[0-3]\.glb$/.test(spec.assetSlot)) {
    errors.push('assetSlot must reference one of the four existing GLB slots.');
  }
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}

export function getFullScaleVehicleSpec(vehicleId) {
  const spec = FULL_SCALE_VEHICLE_SPECS[vehicleId];
  if (!spec) throw new RangeError('Unknown full-scale vehicle: ' + vehicleId);
  return spec;
}
