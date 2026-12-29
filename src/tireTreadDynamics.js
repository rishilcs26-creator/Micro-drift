// Per-wheel tread engagement and terrain-specific traction response.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const finite=(v,f)=>Number.isFinite(v)?v:f;
const PATTERNS=Object.freeze({
 road:Object.freeze({asphalt:1.045,wetAsphalt:1.015,concrete:1.035,grass:.72,dirt:.66,gravel:.61,rock:.84,sand:.43,mud:.32,snow:.42,ice:.28}),
 allTerrain:Object.freeze({asphalt:.985,wetAsphalt:1.015,concrete:.99,grass:1.08,dirt:1.12,gravel:1.1,rock:1.04,sand:1.04,mud:1.02,snow:1.03,ice:.72}),
 mudTerrain:Object.freeze({asphalt:.88,wetAsphalt:.94,concrete:.9,grass:1.12,dirt:1.19,gravel:1.03,rock:.96,sand:1.08,mud:1.28,snow:.94,ice:.58}),
 snowTerrain:Object.freeze({asphalt:.93,wetAsphalt:.98,concrete:.95,grass:.98,dirt:1.02,gravel:1.04,rock:.96,sand:.86,mud:.9,snow:1.29,ice:.91})
});
const SOFTNESS=Object.freeze({grass:.55,dirt:.68,gravel:.5,sand:.88,mud:1,snow:.82});
export const TIRE_TREAD_PATTERNS=Object.freeze(Object.keys(PATTERNS));
export function sampleTireTreadResponse({pattern='allTerrain',surface='asphalt',load=.25,patchArea=.014,slipRatio=0,slipAngle=0,speed=0,airborne=false}={}){
 const selected=PATTERNS[pattern]?pattern:'allTerrain';
 const base=PATTERNS[selected][surface]??.96;
 const softness=SOFTNESS[surface]??0;
 const wheelLoad=clamp(finite(load,.25)/.25,.25,2.2);
 const patch=clamp(finite(patchArea,.014)/.014,.35,2.4);
 const slip=clamp(Math.abs(finite(slipRatio,0)),0,2);
 const lateral=clamp(Math.abs(finite(slipAngle,0))/.72,0,1.5);
 const speedFactor=clamp(Math.abs(finite(speed,0))/18,0,1);
 const lugEngagement=clamp((.45+wheelLoad*.35+patch*.2)*(1+softness*.12),.35,1.65);
 const selfCleaning=selected==='mudTerrain'&&surface==='mud'?clamp(.94+slip*.12,.94,1.12):1;
 const slipPenalty=1-softness*clamp(Math.max(0,slip-.72)*.065,0,.13);
 const lateralPenalty=1-softness*clamp(Math.max(0,lateral-.9)*.045,0,.08);
 const tractionFactor=airborne?.72:clamp(base*(1+(lugEngagement-1)*softness*.12)*selfCleaning*slipPenalty*lateralPenalty,.2,1.42);
 const rollingResistanceFactor=clamp(1+softness*(.055+speedFactor*.035)*(selected==='road'?.45:1),.98,1.11);
 return Object.freeze({pattern:selected,surface,tractionFactor,rollingResistanceFactor,lugEngagement,selfCleaningFactor:selfCleaning,softness,airborne:!!airborne});
}
