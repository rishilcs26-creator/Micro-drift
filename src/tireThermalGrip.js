import {tireTemperatureGripFactor} from './tireWear.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function stepTireThermalGrip(currentGrip,temperature,dt,{compound='street',heatingRate=5.5,coolingRate=2.2}={}){
 const current=clamp(Number.isFinite(currentGrip)?currentGrip:1,.65,1.08);
 if(!Number.isFinite(dt)||dt<=0)return current;
 const target=tireTemperatureGripFactor(temperature,compound);
 const rate=target<current?heatingRate:coolingRate;
 const safeRate=clamp(Number.isFinite(rate)?rate:3,.1,20);
 return clamp(current+(target-current)*(1-Math.exp(-safeRate*dt)),.65,1.08);
}
