// Per-wheel brake thermal model. Temperatures are Celsius; no browser dependencies.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export const BRAKE_AMBIENT_TEMPERATURE=22;
export function stepBrakeTemperature(temperature,dt,{brake=0,speed=0,load=.25,airborne=false,ambient=BRAKE_AMBIENT_TEMPERATURE,cooling=1}={}){
 const current=clamp(Number.isFinite(temperature)?temperature:ambient,ambient,900);
 if(!Number.isFinite(dt)||dt<=0)return current;
 const pressure=clamp(Number.isFinite(brake)?brake:0,0,1);
 const velocity=Math.max(0,Number.isFinite(speed)?Math.abs(speed):0);
 const wheelLoad=clamp(Number.isFinite(load)?load:.25,.06,.65);
 const loadFactor=clamp(wheelLoad/.25,.35,1.8);
 const heating=pressure*velocity*.95*loadFactor*(airborne?.12:1);
 const airflow=clamp(velocity/34,0,1.5);
 const ducting=clamp(Number.isFinite(cooling)?cooling:1,.5,2.5);
 const coolingRate=(.025+airflow*.036)*ducting;
 return clamp(ambient+(current-ambient)*Math.exp(-coolingRate*dt)+heating*dt,ambient,900);
}
export function brakeFadeFactor(temperature){
 const temp=Number.isFinite(temperature)?temperature:BRAKE_AMBIENT_TEMPERATURE;
 return clamp(1-Math.max(0,temp-360)/540*.42,.58,1);
}
