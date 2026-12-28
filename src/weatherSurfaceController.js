import {createWeatherSurfaceState} from './weatherSurfaceState.js';

// Bridges the deterministic weather model to any number of renderer-owned
// wet-surface uniform controllers. It deliberately knows nothing about Three.js.
export function createWeatherSurfaceController(options={}){
 const weather=createWeatherSurfaceState(options);
 const surfaces=new Map();
 let disposed=false;
 const assertActive=()=>{if(disposed)throw new Error('Weather surface controller has been disposed.');};
 const applyWetness=wetness=>{
  for(const surface of surfaces.values())surface.setWetness(wetness);
 };
 return Object.freeze({
  setRainIntensity(value){assertActive();return weather.setRainIntensity(value);},
  step(dtSeconds){assertActive();const state=weather.step(dtSeconds);applyWetness(state.wetness);return state;},
  getState(){assertActive();return weather.getState();},
  registerSurface(id,sink){
   assertActive();
   if(typeof id!=='string'||!id.trim())throw new TypeError('Surface id must be a non-empty string.');
   const setWetness=typeof sink==='function'?sink:sink?.setWetness?.bind(sink);
   if(typeof setWetness!=='function')throw new TypeError('Surface sink must be a function or expose setWetness(value).');
   if(surfaces.has(id))throw new Error('Surface is already registered: '+id);
   setWetness(weather.getState().wetness);
   surfaces.set(id,{setWetness});
   return ()=>surfaces.delete(id);
  },
  unregisterSurface(id){assertActive();return surfaces.delete(id);},
  getSurfaceCount(){assertActive();return surfaces.size;},
  reset(values){assertActive();const state=weather.reset(values);applyWetness(state.wetness);return state;},
  dispose(){if(disposed)return;surfaces.clear();disposed=true;}
 });
}
