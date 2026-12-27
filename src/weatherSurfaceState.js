// Deterministic, frame-rate-independent weather-to-surface wetness model.
// Renderer-independent: visual materials consume the resulting wetness value.
const clamp01=value=>Math.min(1,Math.max(0,Number.isFinite(value)?value:0));
export function stepSurfaceWetness({wetness=0,rainIntensity=0,dtSeconds,wettingRate=.22,dryingRate=.035}={}){
 if(!(Number.isFinite(dtSeconds)&&dtSeconds>=0))throw new RangeError('dtSeconds must be finite and non-negative.');
 if(!(Number.isFinite(wettingRate)&&wettingRate>0))throw new RangeError('wettingRate must be positive and finite.');
 if(!(Number.isFinite(dryingRate)&&dryingRate>0))throw new RangeError('dryingRate must be positive and finite.');
 const current=clamp01(wetness),rain=clamp01(rainIntensity);
 if(dtSeconds===0)return current;
 // Exact solution of dW/dt = wettingRate*R*(1-W) - dryingRate*(1-R)*W.
 const wetting=wettingRate*rain,drying=dryingRate*(1-rain),total=wetting+drying;
 if(total===0)return current;
 const equilibrium=wetting/total;
 return clamp01(equilibrium+(current-equilibrium)*Math.exp(-total*dtSeconds));
}
export function createWeatherSurfaceState({initialWetness=0,initialRainIntensity=0,wettingRate=.22,dryingRate=.035}={}){
 let wetness=clamp01(initialWetness),rainIntensity=clamp01(initialRainIntensity);
 if(!(Number.isFinite(wettingRate)&&wettingRate>0))throw new RangeError('wettingRate must be positive and finite.');
 if(!(Number.isFinite(dryingRate)&&dryingRate>0))throw new RangeError('dryingRate must be positive and finite.');
 return Object.freeze({
  setRainIntensity(value){rainIntensity=clamp01(value);return rainIntensity;},
  step(dtSeconds){wetness=stepSurfaceWetness({wetness,rainIntensity,dtSeconds,wettingRate,dryingRate});return this.getState();},
  getState(){return Object.freeze({wetness,rainIntensity});},
  reset({wetness:nextWetness=0,rainIntensity:nextRain=0}={}){wetness=clamp01(nextWetness);rainIntensity=clamp01(nextRain);return this.getState();}
 });
}
