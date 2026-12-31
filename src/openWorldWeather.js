// Map-specific climate identity plus deterministic, continuously evolving weather fronts.
const PROFILES=Object.freeze({
 // Active imported destinations: deliberately authored independently of their legacy biome templates.
 bigsur:{type:'coastal-mist',rain:.10,mist:.48,wetness:.26,windX:4.1,windZ:-1.3,phase:.37,cloudCover:.62,humidity:.84,temperatureC:17,rainPattern:'drizzle',skyColor:0x9db6c1,fogColor:0x8fa9b4,rainColor:0xc5dce8,mistColor:0xd8e5e9},
 waikiki01:{type:'tropical-showers',rain:.16,mist:.13,wetness:.24,windX:3.2,windZ:.8,phase:1.13,cloudCover:.43,humidity:.78,temperatureC:28,rainPattern:'showers',skyColor:0x8fc4d0,fogColor:0x9ebfc0,rainColor:0xc6e7ee,mistColor:0xd9ece8},
 waikiki02:{type:'trade-wind-sun',rain:0,mist:.035,wetness:.025,windX:2.4,windZ:-.4,phase:2.21,cloudCover:.18,humidity:.66,temperatureC:29,rainPattern:'none',skyColor:0x73b6d1,fogColor:0xa5c5c7,rainColor:0xc9e6ed,mistColor:0xe0efeb},
 waikiki03:{type:'humid-island-clouds',rain:.28,mist:.27,wetness:.42,windX:2.7,windZ:-1.5,phase:3.07,cloudCover:.72,humidity:.9,temperatureC:26,rainPattern:'showers',skyColor:0x829eaa,fogColor:0x91a6a8,rainColor:0xb8d0d8,mistColor:0xd2dfdf},
 waikiki04:{type:'tropical-squalls',rain:.48,mist:.22,wetness:.62,windX:4.8,windZ:1.9,phase:4.19,cloudCover:.86,humidity:.93,temperatureC:25,rainPattern:'squall',skyColor:0x6f8792,fogColor:0x82969d,rainColor:0xb4cbd5,mistColor:0xcbd9dd},
 waikiki05:{type:'dry-golden-coast',rain:0,mist:.018,wetness:.012,windX:.9,windZ:.35,phase:5.23,cloudCover:.12,humidity:.54,temperatureC:30,rainPattern:'none',skyColor:0x9cc7d4,fogColor:0xc3c6ae,rainColor:0xd0e2e4,mistColor:0xe6eee2},
 waikiki06:{type:'humid-trade-cloud',rain:.075,mist:.34,wetness:.2,windX:2.9,windZ:.6,phase:6.31,cloudCover:.58,humidity:.86,temperatureC:27,rainPattern:'drizzle',skyColor:0x91b0b9,fogColor:0x9eafb0,rainColor:0xc3d8dd,mistColor:0xdce7e3},
 agumbe:{type:'western-ghats-monsoon',rain:.86,mist:.58,wetness:.9,windX:2.2,windZ:1.6,phase:7.17,cloudCover:.94,humidity:.98,temperatureC:22,rainPattern:'monsoon',skyColor:0x526c66,fogColor:0x71877d,rainColor:0xa9c5c4,mistColor:0xc4d5cb},
 waikiki07:{type:'windward-highland-mist',rain:.22,mist:.62,wetness:.4,windX:3.7,windZ:-2.1,phase:8.09,cloudCover:.78,humidity:.91,temperatureC:23,rainPattern:'showers',skyColor:0x7d969f,fogColor:0x899da1,rainColor:0xb9cdd3,mistColor:0xd0dce0},
 // Legacy template identities remain supported for older callers and regression coverage.
 desk:{type:'mist',rain:0,mist:.14,wetness:.04,windX:.12,windZ:.08,phase:.2},
 pencil:{type:'rain',rain:.62,mist:.28,wetness:.72,windX:2.8,windZ:-1.2,phase:1.1},
 domino:{type:'clear',rain:0,mist:.08,wetness:.02,windX:1.4,windZ:.2,phase:2.2},
 watch:{type:'mist',rain:0,mist:.68,wetness:.16,windX:.2,windZ:.1,phase:2.8},
 painter:{type:'mist',rain:0,mist:.34,wetness:.18,windX:.45,windZ:-.2,phase:3.4},
 vinyl:{type:'clear',rain:0,mist:.04,wetness:.02,windX:1.1,windZ:.1,phase:4.1},
 carpenter:{type:'mist',rain:0,mist:.24,wetness:.12,windX:.3,windZ:.5,phase:4.8},
 scholar:{type:'clear',rain:0,mist:.06,wetness:.02,windX:.15,windZ:.1,phase:5.3},
 mechanic:{type:'rain',rain:.34,mist:.2,wetness:.48,windX:1.8,windZ:.7,phase:5.9},
 breakfast:{type:'clear',rain:0,mist:.05,wetness:.02,windX:.7,windZ:.25,phase:6.4},
 attic:{type:'mist',rain:0,mist:.3,wetness:.2,windX:.8,windZ:-.5,phase:7.1}
});
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const DEFAULTS=Object.freeze({cloudCover:.2,humidity:.5,temperatureC:24,rainPattern:'showers',skyColor:0x8fb2c1,fogColor:0xa0b0b3,rainColor:0xc6dce5,mistColor:0xdce6ec});
export function createOpenWorldWeatherProfile(mapId){
 const source=PROFILES[mapId]||{type:'clear',rain:0,mist:0,wetness:0,windX:0,windZ:0,phase:0};
 return Object.freeze({mapId,type:source.type,rain:source.rain,mist:source.mist,wetness:source.wetness,windX:source.windX,windZ:source.windZ,phase:source.phase,cloudCover:source.cloudCover??DEFAULTS.cloudCover,humidity:source.humidity??DEFAULTS.humidity,temperatureC:source.temperatureC??DEFAULTS.temperatureC,rainPattern:source.rainPattern??DEFAULTS.rainPattern,skyColor:source.skyColor??DEFAULTS.skyColor,fogColor:source.fogColor??DEFAULTS.fogColor,rainColor:source.rainColor??DEFAULTS.rainColor,mistColor:source.mistColor??DEFAULTS.mistColor});
}
export function sampleOpenWorldWeather(profile,elapsedSeconds=0){
 const p=profile&&typeof profile==='object'?profile:createOpenWorldWeatherProfile('unknown'),time=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):0,phase=Number.isFinite(p.phase)?p.phase:0;
 const wave=.5+.5*Math.sin(time/92+phase),cloudWave=.5+.5*Math.sin(time/181+phase*1.37),rainWave=.5+.5*Math.sin(time/67+phase*1.91);
 const pattern=p.rainPattern||'showers',rainFactor=pattern==='none'?0:pattern==='monsoon'?.78+.22*wave:pattern==='squall'?.18+.82*rainWave:pattern==='drizzle'?.42+.18*wave:.12+.88*rainWave;
 const rainIntensity=clamp((Number(p.rain)||0)*rainFactor,0,1),mistIntensity=clamp((Number(p.mist)||0)*(.76+.24*Math.sin(time/137+phase+1.4)),0,1),wetness=clamp((Number(p.wetness)||0)+rainIntensity*.22,0,1);
 const cloudCover=clamp((Number(p.cloudCover)||0)+(.13*(cloudWave-.5)*2)+rainIntensity*.12+mistIntensity*.06,0,1);
 const humidity=clamp((Number(p.humidity)||0)+rainIntensity*.06+mistIntensity*.035,0,1),temperatureC=(Number.isFinite(p.temperatureC)?p.temperatureC:DEFAULTS.temperatureC)+Math.sin(time/420+phase)*1.4-rainIntensity*.8;
 const baseX=Number.isFinite(p.windX)?p.windX:0,baseZ=Number.isFinite(p.windZ)?p.windZ:0,baseSpeed=Math.hypot(baseX,baseZ);
 const gustFront=.5+.5*Math.sin(time*.024+phase*.71),gustPulse=.5+.5*Math.sin(time*.19+phase*1.83+Math.sin(time*.047+phase)*.38);
 const windGustFactor=baseSpeed<.025?0:clamp(.72+.28*gustFront+.12*gustPulse,.72,1.12),windShear=baseSpeed<.025?0:Math.sin(time*.037+phase*1.29)*.055+Math.sin(time*.113+phase*2.07)*.018;
 const angle=baseSpeed<.025?0:Math.atan2(baseZ,baseX)+windShear,windSpeed=baseSpeed*windGustFactor,windX=baseSpeed<.025?0:Math.cos(angle)*windSpeed,windZ=baseSpeed<.025?0:Math.sin(angle)*windSpeed;
 const windTurbulence=baseSpeed<.025?0:clamp(gustPulse*(.16+rainIntensity*.58+mistIntensity*.2),0,1);
 return Object.freeze({type:p.type||'clear',rainPattern:pattern,rainIntensity,mistIntensity,wetness,cloudCover,humidity,temperatureC,windX,windZ,windSpeed,windGustFactor,windTurbulence,windShear,skyColor:p.skyColor??DEFAULTS.skyColor,fogColor:p.fogColor??DEFAULTS.fogColor,rainColor:p.rainColor??DEFAULTS.rainColor,mistColor:p.mistColor??DEFAULTS.mistColor});
}
