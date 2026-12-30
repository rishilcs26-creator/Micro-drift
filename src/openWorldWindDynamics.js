// Coherent destination wind with slow gust fronts, weather coupling and subtle directional shear.
// Renderer-facing only: it does not apply forces to vehicle physics or collision simulation.
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
export function sampleOpenWorldWindDynamics(profile,elapsedSeconds=0,weather=null){
 const p=profile&&typeof profile==='object'?profile:{},source=weather&&typeof weather==='object'?weather:p;
 const baseX=Number.isFinite(source.windX)?source.windX:(Number.isFinite(p.windX)?p.windX:0),baseZ=Number.isFinite(source.windZ)?source.windZ:(Number.isFinite(p.windZ)?p.windZ:0),magnitude=Math.hypot(baseX,baseZ);
 if(magnitude<.025)return Object.freeze({x:0,z:0,sway:0,gust:0,turbulence:0,magnitude:0});
 const time=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):0,phase=Number.isFinite(p.phase)?p.phase:0;
 const front=.5+.5*Math.sin(time*.047+phase*.83),pulse=.5+.5*Math.sin(time*.173+phase*1.91+Math.sin(time*.031+phase)*.42);
 const rain=clamp(Number.isFinite(weather?.rainIntensity)?weather.rainIntensity:0,0,1),mist=clamp(Number.isFinite(weather?.mistIntensity)?weather.mistIntensity:0,0,1),weatherGust=clamp(Number.isFinite(weather?.windGustFactor)?weather.windGustFactor:1,.72,1.12);
 const gust=clamp((.56+.34*front+.1*pulse)*weatherGust,.56,1.18),shear=(Number.isFinite(weather?.windShear)?weather.windShear:0)+Math.sin(time*.092+phase*1.37)*.105+Math.sin(time*.29+phase*2.11)*.022,angle=Math.atan2(baseZ,baseX)+shear;
 const sway=clamp(magnitude/3.4*gust*(1+rain*.12+mist*.06),0,1),turbulence=clamp(Math.max((.5+.5*Math.sin(time*.51+phase*2.7))*pulse*gust,Number(weather?.windTurbulence)||0)+rain*.08,0,1);
 return Object.freeze({x:Math.cos(angle),z:Math.sin(angle),sway,gust,turbulence,magnitude:magnitude*gust});
}
