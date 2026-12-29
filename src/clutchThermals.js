const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function stepClutchThermalState(previous,dt,{slip=0,load=0,shifting=false,ambientTemperature=22,coolingEfficiency=1,thermalCapacity=1,wearRate=1}={}){
 const h=clamp(Number.isFinite(previous)?previous:ambientTemperature,ambientTemperature,320);
 const step=clamp(Number.isFinite(dt)?dt:0,0,.1);
 const s=clamp(Number.isFinite(slip)?slip:0,0,1),l=clamp(Number.isFinite(load)?load:0,0,1);
 const ambient=clamp(Number.isFinite(ambientTemperature)?ambientTemperature:22,-10,55);
 const capacity=clamp(Number.isFinite(thermalCapacity)?thermalCapacity:1,.25,4);
 const cooling=clamp(Number.isFinite(coolingEfficiency)?coolingEfficiency:1,.1,3);
 const shift=shifting?1:0;
 const heat=(s*(.11+l*.22)+shift*(.035+l*.045))/capacity;
 const loss=(h-ambient)*(.012+.025*clamp(cooling,.1,3));
 const temperature=clamp(h+(heat-loss)*step*60,ambient,320);
 const wear=clamp((s*(.000018+l*.000035)+shift*.000012)*step*60*clamp(Number.isFinite(wearRate)?wearRate:1,0,5),0,.0005);
 const severity=clamp((temperature-145)/95,0,1);
 const torqueFactor=clamp(1-severity*.38-(Number.isFinite(previous?.wear)?previous.wear:0)*.55,.42,1);
 return {temperature,wear,severity,torqueFactor,overheat:temperature>=205};
}
