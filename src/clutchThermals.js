const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

export function stepClutchThermalState(previous,dt,options={}){
 const ambient=clamp(finite(options.ambientTemperature,22),-10,55);
 const priorTemperature=clamp(finite(previous,ambient),ambient,320);
 const step=clamp(finite(dt,0),0,.1);
 const slip=clamp(finite(options.slip,0),0,1);
 const load=clamp(finite(options.load,0),0,1);
 const cooling=clamp(finite(options.coolingEfficiency,1),.1,3);
 const capacity=clamp(finite(options.thermalCapacity,1),.25,4);
 const wearRate=clamp(finite(options.wearRate,1),0,5);
 const shift=options.shifting===true?1:0;
 const heat=(slip*(.11+load*.22)+shift*(.035+load*.045))/capacity;
 const coolingLoss=(priorTemperature-ambient)*(.012+.025*cooling);
 const temperature=clamp(priorTemperature+(heat-coolingLoss)*step*60,ambient,320);
 const wear=clamp((slip*(.000018+load*.000035)+shift*.000012)*step*60*wearRate,0,.0005);
 const severity=clamp((temperature-145)/95,0,1);
 const priorWear=finite(options.previousWear,0);
 const torqueFactor=clamp(1-severity*.38-priorWear*.55,.42,1);
 return {temperature,wear,severity,torqueFactor,overheat:temperature>=205};
}
