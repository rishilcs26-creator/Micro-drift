// Bounded wind response for instanced open-world tree canopies.
// The result is deterministic for a destination and elapsed world time.
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
export function sampleOpenWorldFoliageWind(profile,elapsedSeconds=0){
 const p=profile&&typeof profile==='object'?profile:{};
 const time=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):0;
 const x=Number.isFinite(p.windX)?p.windX:0;
 const z=Number.isFinite(p.windZ)?p.windZ:0;
 const magnitude=Math.hypot(x,z);
 if(magnitude<.025)return Object.freeze({x:0,z:0,sway:0,gust:0});
 const phase=Number.isFinite(p.phase)?p.phase:0;
 const gust=.72+.28*(.5+.5*Math.sin(time*.19+phase));
 const sway=clamp(magnitude/3.4*gust,0,1);
 return Object.freeze({x:x/magnitude,z:z/magnitude,sway,gust});
}
