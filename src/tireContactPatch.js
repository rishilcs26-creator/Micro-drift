// Load-, inflation- and terrain-aware deformation of each tyre's contact patch.
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const SURFACE_COMPLIANCE=Object.freeze({
 asphalt:.14,wetAsphalt:.16,concrete:.2,grass:.68,dirt:.74,gravel:.82,rock:.24,
 sand:.88,mud:.94,snow:.8,ice:.08,rubber:.12,wood:.28,metal:.1
});
export function sampleTireContactPatch({load=.25,pressure=26,surface='asphalt',normalY=1,suspensionVelocity=0,airborne=false}={}){
 const wheelLoad=clamp(finite(load,.25),0,1.8);
 const inflation=clamp(finite(pressure,26),12,45);
 const surfaceCompliance=SURFACE_COMPLIANCE[surface]??.25;
 const slopeQuality=clamp(finite(normalY,1),.65,1);
 const inflationRatio=inflation/26;
 const area=airborne?0:clamp(.014*(wheelLoad/.25)/inflationRatio*(1+surfaceCompliance*.12),.003,.038);
 const width=airborne?0:clamp(.18*(1+surfaceCompliance*.06),.15,.205);
 const length=width>0?area/width:0;
 const areaRatio=clamp(area/.014,.25,2.2);
 const bounce=clamp(Math.abs(finite(suspensionVelocity,0))/3,0,1);
 const conformity=surfaceCompliance*.025;
 const gripFactor=airborne?.72:clamp(1+(areaRatio-1)*.035+conformity-(1-slopeQuality)*.16-bounce*.055,.88,1.075);
 return Object.freeze({area,width,length,gripFactor,contactQuality:airborne?0:clamp(slopeQuality*(1-bounce*.18),0,1),surfaceCompliance,inflationRatio});
}
