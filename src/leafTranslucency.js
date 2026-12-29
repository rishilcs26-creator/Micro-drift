// Bounded backlighting response for thin foliage surfaces.
export function sampleLeafTranslucency({normalDotSun=0,strength=1}={}){
 const facing=Number.isFinite(normalDotSun)?Math.max(0,Math.min(1,-normalDotSun)):0;
 const amount=Number.isFinite(strength)?Math.max(0,Math.min(1,strength)):0;
 return Math.min(.32,Math.pow(facing,2)*amount*.32);
}
