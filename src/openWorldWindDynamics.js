// Coherent destination wind with slow gust fronts and subtle directional shear.
// Output is renderer-facing only: no vehicle forces or collision simulation.
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
export function sampleOpenWorldWindDynamics(profile,elapsedSeconds=0){
 const p=profile&&typeof profile==='object'?profile:{};
 const baseX=Number.isFinite(p.windX)?p.windX:0;
 const baseZ=Number.isFinite(p.windZ)?p.windZ:0;
 const magnitude=Math.hypot(baseX,baseZ);
 if(magnitude<.025)return Object.freeze({x:0,z:0,sway:0,gust:0,turbulence:0,magnitude:0});
 const time=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):0;
 const phase=Number.isFinite(p.phase)?p.phase:0;
 const front=.5+.5*Math.sin(time*.047+phase*.83);
 const pulse=.5+.5*Math.sin(time*.173+phase*1.91+Math.sin(time*.031+phase)*.42);
 const gust=clamp(.56+.34*front+.1*pulse,.56,1);
 const shear=Math.sin(time*.092+phase*1.37)*.105+Math.sin(time*.29+phase*2.11)*.022;
 const angle=Math.atan2(baseZ,baseX)+shear;
 const sway=clamp(magnitude/3.4*gust,0,1);
 const turbulence=clamp((.5+.5*Math.sin(time*.51+phase*2.7))*pulse*gust,0,1);
 return Object.freeze({x:Math.cos(angle),z:Math.sin(angle),sway,gust,turbulence,magnitude:magnitude*gust});
}
