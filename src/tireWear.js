// Per-wheel tyre condition model. Condition is 1.0 for a new tyre and 0.0 when worn out.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const TIRE_COMPOUNDS=Object.freeze({street:Object.freeze({grip:1,wear:1,optimumTemp:76,heatRise:78}),semiSlick:Object.freeze({grip:1.045,wear:1.12,optimumTemp:88,heatRise:72}),slick:Object.freeze({grip:1.09,wear:1.34,optimumTemp:98,heatRise:84}),drift:Object.freeze({grip:.94,wear:.78,optimumTemp:82,heatRise:62})});
export function tireCompoundSpec(compound='street'){return TIRE_COMPOUNDS[compound]||TIRE_COMPOUNDS.street;}
export const TIRE_AMBIENT_TEMPERATURE=22;
export function stepTireTemperature(temperature,dt,{wheelSlipRatio=0,slipAngle=0,drifting=false,handbrake=false,brake=0,speed=0,load=.25,compound='street',ambient=TIRE_AMBIENT_TEMPERATURE,airborne=false}={}){
 const current=clamp(Number.isFinite(temperature)?temperature:TIRE_AMBIENT_TEMPERATURE,15,180);
 if(!Number.isFinite(dt)||dt<=0)return current;
 const spec=tireCompoundSpec(compound),spin=clamp(Number.isFinite(wheelSlipRatio)?wheelSlipRatio:0,0,3)/3;
 const slide=clamp(Math.abs(Number.isFinite(slipAngle)?slipAngle:0)/.72,0,1);
 const braking=clamp(Number.isFinite(brake)?brake:0,0,1),loadFactor=clamp((Number.isFinite(load)?load:.25)/.25,.35,1.8);
 const abuse=clamp(spin*.72+slide*(drifting?1.05:.48)+(handbrake?.22:0)+braking*.12,0,1.8);
 const airTemperature=clamp(Number.isFinite(ambient)?ambient:TIRE_AMBIENT_TEMPERATURE,-40,80);\n const target=airTemperature+abuse*spec.heatRise*loadFactor*(airborne?.18:1);
 const airflow=clamp(Math.abs(Number.isFinite(speed)?speed:0)/36,0,1.4);
 const response=abuse>.025?.42+airflow*.09:.13+airflow*.2;
 return clamp(current+(target-current)*(1-Math.exp(-response*dt)),15,180);
}
export function tireTemperatureGripFactor(temperature,compound='street'){
 const spec=tireCompoundSpec(compound),temp=Number.isFinite(temperature)?temperature:TIRE_AMBIENT_TEMPERATURE;
 const cold=clamp((temp-(spec.optimumTemp-48))/30,0,1);
 const hot=clamp(1-(temp-(spec.optimumTemp+8))/58,0,1);
 return clamp(.88+.16*Math.min(cold,hot),.88,1.04);
}
// Relative game-tuning coefficients, not absolute laboratory wear rates.
// Rough aggregate surfaces abrade more; wet pavement is reduced to represent
// the lubrication effect reported in road-wear studies.
export const TIRE_SURFACE_ABRASION=Object.freeze({
 rubber:.8,asphalt:1,wetAsphalt:.8,concrete:1.05,grass:.7,dirt:1.15,gravel:1.35,rock:1.4,
 sand:1.02,mud:.78,snow:.72,ice:.55,paper:.62,wood:.78,metal:.82,varnished:.72,
 notebook:.64,eraser:.9,sandpaper:1.9,blueprint:.7,file:.88,oak:.78,cloth:.66,
 honey:.42,floorboard:.8,cardboard:.74,plastic:.76,trainwood:.84
});
export function tireSurfaceAbrasionFactor(surface='asphalt'){
 return TIRE_SURFACE_ABRASION[typeof surface==='string'?surface:'']??1;
}
export function stepTireWear(condition,dt,{wheelSlipRatio=0,slipAngle=0,drifting=false,handbrake=false,surface='asphalt',load=.25,compound='street',temperature=22}={}){
 const current=clamp(Number.isFinite(condition)?condition:1,0,1);
 if(!Number.isFinite(dt)||dt<=0)return current;
 const spin=clamp(Number.isFinite(wheelSlipRatio)?wheelSlipRatio:0,0,3)/3;
 const slide=clamp(Math.abs(Number.isFinite(slipAngle)?slipAngle:0)/.72,0,1);
 const loadFactor=clamp((Number.isFinite(load)?load:.25)/.25,.35,1.8);
 const abuse=spin*.9+slide*(drifting?1.25:.55)+(handbrake?.16:0);
 const abrasion=tireSurfaceAbrasionFactor(surface);
 const thermalWear=clamp(1+Math.max(0,clamp(Number.isFinite(temperature)?temperature:22,15,180)-(tireCompoundSpec(compound).optimumTemp+10))*.0025,1,1.22);
 const wearPerSecond=abuse*.00019*abrasion*loadFactor*tireCompoundSpec(compound).wear*thermalWear;
 return clamp(current-wearPerSecond*dt,0,1);
}

/**
 * Approximate tyre grip sensitivity to inflation pressure (PSI).
 * 26 PSI is the baseline; pressure outside the usable range is sanitized.
 */
export function tirePressureGripFactor(pressure){
 const psi=clamp(Number.isFinite(pressure)?pressure:26,12,45);
 const deviation=Math.abs(psi-26);
 return clamp(1-deviation*.008,.82,1);
}
