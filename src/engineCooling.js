// Deterministic engine heat balance with road-speed radiator airflow and automatic fan control.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const safe=(value,fallback)=>Number.isFinite(value)?value:fallback;

export function stepEngineThermalState(temperature,dt,{load=0,speed=0,boost=false,ambientTemperature=22,radiatorEfficiency=1,fanThreshold=.68}={}){
 const ambient=clamp(safe(ambientTemperature,22),-10,55);
 const ambientBaseline=clamp((ambient+5)/150,.02,.4);
 const current=clamp(safe(temperature,ambientBaseline),ambientBaseline,1);
 if(!Number.isFinite(dt)||dt<=0)return Object.freeze({temperature:current,coolingFactor:1,fanActive:current>=clamp(safe(fanThreshold,.68),.45,.9)});
 const engineLoad=clamp(safe(load,0),0,1);
 const velocity=Math.max(0,safe(speed,0));
 const radiator=clamp(safe(radiatorEfficiency,1),.4,1.8);
 const airflow=clamp(velocity/42,0,1.5);
 const threshold=clamp(safe(fanThreshold,.68),.45,.9);
 const fanActive=current>=threshold||engineLoad>.94;
 const coolingFactor=clamp((.12+airflow*.55*radiator+(fanActive?.24:0))*radiator,.08,1.8);
 const heatInput=engineLoad*.16+(boost?.075:0);
 const cooled=ambientBaseline+(current-ambientBaseline)*Math.exp(-coolingFactor*dt);
 const next=clamp(cooled+heatInput*dt,ambientBaseline,1);
 return Object.freeze({temperature:next,coolingFactor,fanActive});
}
