export const TIRE_PRESSURE_LIMITS=Object.freeze({min:18,max:38,step:.5,defaultFront:28,defaultRear:28});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),finite=(v,f)=>Number.isFinite(v)?v:f;
export function normalizeTirePressureSetup({front=TIRE_PRESSURE_LIMITS.defaultFront,rear=TIRE_PRESSURE_LIMITS.defaultRear}={}){
 const f=clamp(finite(Number(front),28),18,38),r=clamp(finite(Number(rear),28),18,38);
 return Object.freeze({front:f,rear:r,wheelPressures:Object.freeze([r,f,r,f])});
}
export function sampleGarageTireDiagnostics({pressures=[],temperatures=[],condition=[],patches=[],treadResponses=[],surfaces=[]}={}){
 return Object.freeze([0,1,2,3].map(i=>{const p=patches[i]||{},t=treadResponses[i]||{};return Object.freeze({
 wheel:['RL','FL','RR','FR'][i],pressure:finite(pressures[i],28),temperature:finite(temperatures[i],22),
 condition:clamp(finite(condition[i],1),0,1),patchArea:Math.max(0,finite(p.area,0)),
 patchWidth:Math.max(0,finite(p.width,0)),patchLength:Math.max(0,finite(p.length,0)),
 grip:clamp(finite(t.tractionFactor,1),0,2),surface:String(surfaces[i]||t.surface||'unknown')
 });}));
}
