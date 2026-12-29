// Deterministic transmission heat balance driven by clutch slip, torque load and shift work.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const safe=(v,f)=>Number.isFinite(v)?v:f;

export function stepTransmissionThermalState(temperature,dt,{load=0,clutchSlip=0,speed=0,shifting=false,ambientTemperature=22,coolingEfficiency=1}={}){
 const ambient=clamp(safe(ambientTemperature,22),-10,55);
 const baseline=clamp((ambient+5)/150,.02,.4);
 const current=clamp(safe(temperature,baseline),baseline,1);
 if(!Number.isFinite(dt)||dt<=0)return Object.freeze({temperature:current,coolingFactor:1,overheat:current>=.82});
 const engineLoad=clamp(safe(load,0),0,1);
 const slip=clamp(Math.abs(safe(clutchSlip,0)),0,1);
 const velocity=Math.max(0,safe(speed,0));
 const efficiency=clamp(safe(coolingEfficiency,1),.4,1.8);
 const airflow=clamp(velocity/38,0,1.5);
 const coolingFactor=clamp((.1+airflow*.48)*efficiency,.06,1.5);
 const shiftWork=shifting?.055:0;
 const heatInput=engineLoad*.055+slip*.19+shiftWork;
 const cooled=baseline+(current-baseline)*Math.exp(-coolingFactor*dt);
 const next=clamp(cooled+heatInput*dt,baseline,1);
 return Object.freeze({temperature:next,coolingFactor,overheat:next>=.82});
}
