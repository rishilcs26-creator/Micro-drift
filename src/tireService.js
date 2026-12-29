export const TIRE_SERVICE_AMBIENT_TEMPERATURE=22;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const validArray=(values,fallback)=>Array.from({length:4},(_,i)=>Number.isFinite(values?.[i])?values[i]:fallback);
export function rotateTireWearState({condition=[],temperature=[]}={}){
 const wear=validArray(condition,1),heat=validArray(temperature,TIRE_SERVICE_AMBIENT_TEMPERATURE);
 for(const [rear,front] of [[0,1],[2,3]]){[wear[rear],wear[front]]=[wear[front],wear[rear]];[heat[rear],heat[front]]=[heat[front],heat[rear]];}
 return Object.freeze({condition:Object.freeze(wear.map(x=>clamp(x,0,1))),temperature:Object.freeze(heat.map(x=>clamp(x,15,180)))});
}
export function replaceTireWearState({condition=[],temperature=[]}={},axle='all',ambient=TIRE_SERVICE_AMBIENT_TEMPERATURE){
 const wear=validArray(condition,1),heat=validArray(temperature,TIRE_SERVICE_AMBIENT_TEMPERATURE);
 const indexes=axle==='front'?[1,3]:axle==='rear'?[0,2]:axle==='all'?[0,1,2,3]:[];
 if(!indexes.length) return Object.freeze({condition:Object.freeze(wear),temperature:Object.freeze(heat)});
 const safeAmbient=clamp(Number.isFinite(ambient)?ambient:TIRE_SERVICE_AMBIENT_TEMPERATURE,15,180);
 for(const i of indexes){wear[i]=1;heat[i]=safeAmbient;}
 return Object.freeze({condition:Object.freeze(wear),temperature:Object.freeze(heat)});
}
