import { mapLiveWheelTelemetryToFullScale } from './fullScaleWheelOrder.js';

// Adapter for callers that already possess measured wheel speed and actual
// applied brake torque in live-engine order. Never pass pedal requests here.
export function stepBrakeThermalSystemFromLiveTelemetry(system,{
 appliedBrakeTorquesNm,
 measuredWheelAngularSpeedsRadS,
 vehicleSpeedMps,
 dtSeconds,
 ambientTemperatureC
}={}){
 if(!system||typeof system.step!=='function'){
  throw new TypeError('system must expose a brake thermal step() method.');
 }
 if(!Number.isFinite(vehicleSpeedMps)||vehicleSpeedMps<0){
  throw new RangeError('vehicleSpeedMps must be a finite non-negative speed.');
 }
 if(!Number.isFinite(dtSeconds)||dtSeconds<=0){
  throw new RangeError('dtSeconds must be a finite positive timestep.');
 }
 const mapped=mapLiveWheelTelemetryToFullScale({
  brakeTorquesNm:appliedBrakeTorquesNm,
  wheelAngularSpeedsRadS:measuredWheelAngularSpeedsRadS
 });
 return system.step({
  brakeTorquesNm:mapped.brakeTorquesNm,
  wheelOmegaRadS:mapped.wheelAngularSpeedsRadS,
  vehicleSpeedMps,
  dtSeconds,
  ...(Number.isFinite(ambientTemperatureC)?{ambientTemperatureC}:{})
 });
}
