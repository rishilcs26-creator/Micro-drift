// Explicit bridge between the live engine's wheel order and full-scale SI order.
// Live MacroDriftEngine order: RL, FL, RR, FR.
// Full-scale wheel/thermal order: FL, FR, RL, RR.
// This module only remaps telemetry; it does not infer missing wheel speed or torque.
export const LIVE_ENGINE_WHEEL_ORDER=Object.freeze(['RL','FL','RR','FR']);
export const FULL_SCALE_WHEEL_ORDER=Object.freeze(['FL','FR','RL','RR']);
const LIVE_TO_FULL_SCALE=Object.freeze([1,3,0,2]);
const FULL_SCALE_TO_LIVE=Object.freeze([2,0,3,1]);

function requireFour(values,name){
 if(!Array.isArray(values)||values.length!==4){
  throw new TypeError(`${name} must contain exactly four values in its documented wheel order.`);
 }
 return values;
}

/** Reorders a live engine array [RL, FL, RR, FR] into [FL, FR, RL, RR]. */
export function liveWheelArrayToFullScale(values){
 requireFour(values,'values');
 return Object.freeze(LIVE_TO_FULL_SCALE.map(index=>values[index]));
}

/** Reorders a full-scale array [FL, FR, RL, RR] into live order [RL, FL, RR, FR]. */
export function fullScaleWheelArrayToLive(values){
 requireFour(values,'values');
 return Object.freeze(FULL_SCALE_TO_LIVE.map(index=>values[index]));
}

/** Named telemetry helper prevents callers from silently mixing corner orders. */
export function mapLiveWheelTelemetryToFullScale({wheelAngularSpeedsRadS,brakeTorquesNm}={}){
 requireFour(wheelAngularSpeedsRadS,'wheelAngularSpeedsRadS');
 requireFour(brakeTorquesNm,'brakeTorquesNm');
 return Object.freeze({
  wheelOrder:FULL_SCALE_WHEEL_ORDER,
  wheelAngularSpeedsRadS:liveWheelArrayToFullScale(wheelAngularSpeedsRadS),
  brakeTorquesNm:liveWheelArrayToFullScale(brakeTorquesNm)
 });
}
