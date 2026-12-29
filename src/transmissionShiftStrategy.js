// Shift scheduling that reduces drivetrain heat under sustained thermal stress.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function adaptiveTransmissionShiftThresholds(temperature,{upshiftRpm=6250,downshiftRpm=2250,start=.68,limit=.88,upshiftReduction=.12,downshiftReduction=.1}={}){
 const temp=Number.isFinite(temperature)?temperature:0;
 const begin=clamp(Number.isFinite(start)?start:.68,.45,.9);
 const end=clamp(Number.isFinite(limit)?limit:.88,begin+.02,.99);
 const severity=clamp((temp-begin)/(end-begin),0,1);
 const upBase=clamp(Number.isFinite(upshiftRpm)?upshiftRpm:6250,1500,12000);
 const downBase=clamp(Number.isFinite(downshiftRpm)?downshiftRpm:2250,700,upBase*.8);
 const upReduction=clamp(Number.isFinite(upshiftReduction)?upshiftReduction:.12,0,.3);
 const downReduction=clamp(Number.isFinite(downshiftReduction)?downshiftReduction:.1,0,.3);
 return Object.freeze({upshiftRpm:upBase*(1-severity*upReduction),downshiftRpm:downBase*(1-severity*downReduction),severity,active:severity>0});
}
