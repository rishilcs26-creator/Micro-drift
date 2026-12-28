// Destination-aware, slowly varying weather profiles for full-scale free drive.
const PROFILES=Object.freeze({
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
export function createOpenWorldWeatherProfile(mapId){
 const source=PROFILES[mapId]||{type:'clear',rain:0,mist:0,wetness:0,windX:0,windZ:0,phase:0};
 return Object.freeze({mapId,type:source.type,rain:source.rain,mist:source.mist,wetness:source.wetness,windX:source.windX,windZ:source.windZ,phase:source.phase});
}
export function sampleOpenWorldWeather(profile,elapsedSeconds=0){
 const p=profile&&typeof profile==='object'?profile:createOpenWorldWeatherProfile('unknown');
 const time=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):0;
 const wave=.5+.5*Math.sin(time/92+(Number.isFinite(p.phase)?p.phase:0));
 const rainIntensity=clamp((Number(p.rain)||0)*(.58+.42*wave),0,1);
 const mistIntensity=clamp((Number(p.mist)||0)*(.76+.24*Math.sin(time/137+(Number(p.phase)||0)+1.4)),0,1);
 const wetness=clamp((Number(p.wetness)||0)+rainIntensity*.22,0,1);
 return Object.freeze({type:p.type||'clear',rainIntensity,mistIntensity,wetness,windX:Number.isFinite(p.windX)?p.windX:0,windZ:Number.isFinite(p.windZ)?p.windZ:0});
}
