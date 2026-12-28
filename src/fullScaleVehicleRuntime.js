// Converts SI vehicle targets into the current game's world-unit physics scale.
// The conversion keeps the existing car meshes and handling envelope intact while
// making mass, proportions, power, gearing ceiling and driven-axle grip vehicle-specific.
const BASELINE = Object.freeze({
  massKg: 1280, wheelbaseM: 2.68, trackWidthM: 1.64, wheelRadiusM: 0.321,
  centreOfGravityHeightM: 0.47, powerKw: 265, torqueNm: 420, maxSpeedKmh: 262,
  worldWheelbase: 1.404, worldTrackWidth: 0.859, worldWheelRadius: 0.168, worldCgHeight: 0.246
});
const finitePositive = (value, label) => {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(label + ' must be a finite positive number.');
  return value;
};
export function createFullScaleVehicleRuntimeConfig(spec, garageConfig) {
  if (!spec || typeof spec !== 'object' || !garageConfig || typeof garageConfig !== 'object') {
    throw new TypeError('A vehicle specification and garage tuning are required.');
  }
  const massRatio = finitePositive(spec.massKg, 'massKg') / BASELINE.massKg;
  const powerRatio = finitePositive(spec.powerKw, 'powerKw') / BASELINE.powerKw;
  const torqueRatio = finitePositive(spec.torqueNm, 'torqueNm') / BASELINE.torqueNm;
  const speedRatio = finitePositive(spec.maxSpeedKmh, 'maxSpeedKmh') / BASELINE.maxSpeedKmh;
  const frontWeightFraction = spec.frontWeightFraction;
  if (!Number.isFinite(frontWeightFraction) || frontWeightFraction <= 0 || frontWeightFraction >= 1) {
    throw new RangeError('frontWeightFraction must be between zero and one.');
  }
  const drivetrain = spec.drivetrain;
  if (!['FWD', 'RWD', 'AWD', 'TBD'].includes(drivetrain)) throw new RangeError('Unsupported drivetrain: ' + drivetrain);
  const drivenAxleGripFactor = drivetrain === 'FWD'
    ? 2 * frontWeightFraction
    : drivetrain === 'RWD' ? 2 * (1 - frontWeightFraction) : 1;
  return Object.freeze({
    ...garageConfig,
    mass: finitePositive(garageConfig.mass, 'garage mass') * massRatio,
    wheelbase: BASELINE.worldWheelbase * finitePositive(spec.wheelbaseM, 'wheelbaseM') / BASELINE.wheelbaseM,
    trackWidth: BASELINE.worldTrackWidth * finitePositive(spec.trackWidthM, 'trackWidthM') / BASELINE.trackWidthM,
    wheelRadius: BASELINE.worldWheelRadius * finitePositive(spec.wheelRadiusM, 'wheelRadiusM') / BASELINE.wheelRadiusM,
    cgHeight: BASELINE.worldCgHeight * finitePositive(spec.centreOfGravityHeightM, 'centreOfGravityHeightM') / BASELINE.centreOfGravityHeightM,
    peakTorque: finitePositive(garageConfig.peakTorque, 'garage peakTorque') * torqueRatio,
    maxSpeed: finitePositive(garageConfig.maxSpeed, 'garage maxSpeed') * speedRatio,
    brakeForce: finitePositive(garageConfig.brakeForce, 'garage brakeForce') * massRatio,
    drivetrain,
    frontWeightFraction,
    drivenAxleGripFactor,
    powerToWeightRatio: powerRatio / massRatio
  });
}
