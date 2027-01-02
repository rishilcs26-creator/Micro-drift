const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function photoFocalLengthToFov(focalLength,sensorWidth=36,aspectRatio=1.5){
 const focal=clamp(Number.isFinite(Number(focalLength))?Number(focalLength):35,12,200);
 const sensor=clamp(Number.isFinite(Number(sensorWidth))?Number(sensorWidth):24,12,48);
 return 2*Math.atan(sensor/(2*focal))*180/Math.PI;
}
export function photoHourToElapsedSeconds(hour,{phaseOffset=0,cycleSeconds=720}={}){
 const h=clamp(Number.isFinite(Number(hour))?Number(hour):12,0,24);
 const cycle=clamp(Number.isFinite(Number(cycleSeconds))?Number(cycleSeconds):720,60,86400);
 const offset=Number.isFinite(Number(phaseOffset))?Number(phaseOffset):0;
 return (((h/24-.25-offset)%1+1)%1)*cycle;
}
export function photoElapsedSecondsToHour(elapsedSeconds,{phaseOffset=0,cycleSeconds=720}={}){
 const cycle=clamp(Number.isFinite(Number(cycleSeconds))?Number(cycleSeconds):720,60,86400);
 const elapsed=Number.isFinite(Number(elapsedSeconds))?Math.max(0,Number(elapsedSeconds)):0;
 const offset=Number.isFinite(Number(phaseOffset))?Number(phaseOffset):0;
 return (((.25+elapsed/cycle+offset)%1+1)%1)*24;
}

export function clampPhotoRollDegrees(value){
 return clamp(Number.isFinite(Number(value))?Number(value):0,-15,15);
}
