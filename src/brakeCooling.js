// Per-wheel brake airflow and thermal cooling multipliers.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const safe=(v,f)=>Number.isFinite(v)?v:f;
export function sampleBrakeCooling({speed=0,wheelSpeed=0,temperature=22,ambient=22,baseCooling=1,front=false,airborne=false}={}){
 const velocity=Math.max(0,Math.abs(safe(speed,0)));
 const rotation=Math.max(0,Math.abs(safe(wheelSpeed,0)));
 const tempRise=Math.max(0,safe(temperature,22)-safe(ambient,22));
 const base=clamp(safe(baseCooling,1),.5,2.5);
 const vehicleAirflow=clamp(velocity/34,0,1.5);
 const wheelVentilation=clamp(rotation/42,0,1.35);
 const thermalHeadroom=clamp(.82+tempRise/520,.82,1.32);
 const axleDucting=front?1.1:.94;
 const airborneFlow=airborne?.72:1;
 return clamp(base*(.72+vehicleAirflow*.34+wheelVentilation*.16)*thermalHeadroom*axleDucting*airborneFlow,.5,2.5);
}
export function sampleFourWheelBrakeCooling({speed=0,wheelSpeeds=[0,0,0,0],temperatures=[22,22,22,22],ambient=22,baseCooling=1,airborne=false}={}){
 return Object.freeze(Array.from({length:4},(_,i)=>sampleBrakeCooling({speed,wheelSpeed:wheelSpeeds[i],temperature:temperatures[i],ambient,baseCooling,front:i===1||i===3,airborne})));
}
