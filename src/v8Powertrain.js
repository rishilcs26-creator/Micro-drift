// Shared V8 powertrain calibration for every player vehicle.
export const V8_POWERTRAIN=Object.freeze({
 engineLayout:'V8',engineCylinders:8,engineDisplacementLitres:5.0,
 idleRpm:900,redlineRpm:7200,upshiftRpm:6600,downshiftRpm:2350,
 peakTorque:.76,finalDrive:5.4,drivetrainEfficiency:.88,
 gearRatios:Object.freeze([3.05,2.12,1.52,1.12,.68]),tractionControlStrength:.92
});
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const smoothstep=value=>value*value*(3-2*value);
export function sampleV8TorqueCurve(rpm,{idleRpm=V8_POWERTRAIN.idleRpm,redlineRpm=V8_POWERTRAIN.redlineRpm,peakTorque=V8_POWERTRAIN.peakTorque}={}){
 const safeIdle=Number.isFinite(idleRpm)?idleRpm:900;
 const safeRedline=Number.isFinite(redlineRpm)&&redlineRpm>safeIdle?redlineRpm:7200;
 const safeRpm=clamp(Number.isFinite(rpm)?rpm:safeIdle,safeIdle,safeRedline);
 const t=clamp((safeRpm-safeIdle)/(safeRedline-safeIdle),0,1);
 const torqueRamp=smoothstep(clamp(t/.3,0,1));
 const highRpmTaper=smoothstep(clamp((t-.72)/.28,0,1));
 return Math.max(0,Number.isFinite(peakTorque)?peakTorque:.76)*(.72+.48*torqueRamp)*(1-.24*highRpmTaper);
}
