const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const LENS_MM=Object.freeze([24,35,50,85]);
export function photoLensFov(focalLength=35,sensorHeight=24){
 const lens=LENS_MM.includes(Number(focalLength))?Number(focalLength):35;
 const sensor=Number.isFinite(sensorHeight)?clamp(sensorHeight,18,36):24;
 return 2*Math.atan(sensor/(2*lens))*180/Math.PI;
}
export function photoRollRadians(degrees=0){
 const value=Number.isFinite(Number(degrees))?clamp(Number(degrees),-15,15):0;
 return value*Math.PI/180;
}
export function photoHourToElapsed(profile={},hour=12){
 const cycle=Number.isFinite(profile?.cycleSeconds)&&profile.cycleSeconds>0?profile.cycleSeconds:720;
 const offset=Number.isFinite(profile?.phaseOffset)?profile.phaseOffset:0;
 const normalized=((clamp(Number.isFinite(Number(hour))?Number(hour):12,0,24)/24)-.25-offset+1)%1;
 return normalized*cycle;
}
export function photoElapsedToHour(profile={},elapsed=0){
 const cycle=Number.isFinite(profile?.cycleSeconds)&&profile.cycleSeconds>0?profile.cycleSeconds:720;
 const offset=Number.isFinite(profile?.phaseOffset)?profile.phaseOffset:0;
 const seconds=Number.isFinite(elapsed)?Math.max(0,elapsed):0;
 return (((.25+seconds/cycle+offset)%1+1)%1)*24;
}
