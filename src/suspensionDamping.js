const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const SURFACE_ROUGHNESS=Object.freeze({asphalt:.18,wetAsphalt:.2,concrete:.24,grass:.42,dirt:.58,gravel:.76,rock:.9,sand:.5,mud:.62,snow:.46,ice:.12});
export function sampleAdaptiveSuspensionDamping({velocity=0,load=.25,surface='asphalt',landingRecovery=0}={}){
 const v=Number.isFinite(velocity)?clamp(velocity,-2.8,2.8):0;
 const l=Number.isFinite(load)?clamp(load,.05,2.4):.25;
 const impact=Number.isFinite(landingRecovery)?clamp(landingRecovery,0,1):0;
 const roughness=SURFACE_ROUGHNESS[surface]??SURFACE_ROUGHNESS.asphalt;
 const velocityDemand=clamp(Math.abs(v)/2.8,0,1);
 const loadDemand=clamp((l-.25)/1.55,0,1);
 const compressionScale=clamp(1+roughness*.24+velocityDemand*.18+loadDemand*.12+impact*.2,.95,1.65);
 const reboundScale=clamp(1+roughness*.12+velocityDemand*.1+loadDemand*.06+impact*.08,.9,1.35);
 return Object.freeze({compressionScale,reboundScale,roughness,velocityDemand,loadDemand});
}
