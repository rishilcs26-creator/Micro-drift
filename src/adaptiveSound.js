const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const SURFACE_TONE=Object.freeze({asphalt:.92,wetAsphalt:.78,concrete:1.08,grass:.62,dirt:.72,gravel:1.22,rock:1.12,sand:.58,mud:.52,snow:.44,ice:.86});
export function sampleAdaptiveSoundMix({speed=0,throttle=0,brake=0,handbrake=false,boost=false,slipAngle=0,wheelSlipRatio=0,surface='asphalt',airborne=false,windSpeed=0,rainIntensity=0}={}){
 const velocity=clamp(Math.abs(finite(speed))/55,0,1);
 const pedal=clamp(finite(throttle),0,1),braking=clamp(finite(brake),0,1);
 const slip=clamp((Math.abs(finite(slipAngle))-.08)/.85,0,1);
 const wheelspin=clamp(Math.max(0,finite(wheelSlipRatio))/1.4,0,1);
 const weatherWind=clamp(finite(windSpeed)/30,0,1),rain=clamp(finite(rainIntensity),0,1);
 const surfaceTone=SURFACE_TONE[surface]??1;
 const drift=airborne?0:slip*velocity;
 const launch=boost?Math.max(wheelspin,pedal*.28):wheelspin*pedal;
 return Object.freeze({
  windGain:airborne?velocity*.09:clamp(.018+velocity*.19+weatherWind*.045,0,.25),
  windRate:clamp(.82+velocity*.55+weatherWind*.12,.75,1.5),
  driftGain:clamp(drift*(.12+surfaceTone*.12),0,.25),
  driftRate:clamp(.82+velocity*.32+slip*.2,.75,1.45),
  wheelspinGain:clamp(launch*(.08+velocity*.14),0,.22),
  wheelspinRate:clamp(.88+velocity*.25+wheelspin*.2,.75,1.45),
  roadWetness:rain,
  tyreLoad:clamp(pedal*.58+braking*.42+(handbrake?.2:0),0,1),
  surfaceTone,
  airborne:Boolean(airborne)
 });
}
