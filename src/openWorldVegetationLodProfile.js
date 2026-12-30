const PROFILES=Object.freeze({
 desk:{pcFarDensityRatio:.42,mobileFarDensityRatio:.24,pcDetailScale:1.12,mobileDetailScale:.78},
 pencil:{pcFarDensityRatio:.30,mobileFarDensityRatio:.18,pcDetailScale:1.08,mobileDetailScale:.74},
 domino:{pcFarDensityRatio:.28,mobileFarDensityRatio:.17,pcDetailScale:1.02,mobileDetailScale:.72},
 watch:{pcFarDensityRatio:.46,mobileFarDensityRatio:.27,pcDetailScale:1.18,mobileDetailScale:.82},
 painter:{pcFarDensityRatio:.40,mobileFarDensityRatio:.23,pcDetailScale:1.12,mobileDetailScale:.78},
 vinyl:{pcFarDensityRatio:.27,mobileFarDensityRatio:.16,pcDetailScale:1.04,mobileDetailScale:.72},
 carpenter:{pcFarDensityRatio:.50,mobileFarDensityRatio:.30,pcDetailScale:1.2,mobileDetailScale:.84},
 scholar:{pcFarDensityRatio:.18,mobileFarDensityRatio:.12,pcDetailScale:.9,mobileDetailScale:.66},
 mechanic:{pcFarDensityRatio:.16,mobileFarDensityRatio:.10,pcDetailScale:.88,mobileDetailScale:.64},
 breakfast:{pcFarDensityRatio:.22,mobileFarDensityRatio:.14,pcDetailScale:.96,mobileDetailScale:.68},
 attic:{pcFarDensityRatio:.36,mobileFarDensityRatio:.21,pcDetailScale:1.1,mobileDetailScale:.76}
});
export function getOpenWorldVegetationLodProfile(destinationId,{pc=true}={}){
 const id=typeof destinationId==='string'&&PROFILES[destinationId]?destinationId:'desk';
 const profile=PROFILES[id];
 return Object.freeze({destinationId:id,pc:Boolean(pc),farDensityRatio:pc?profile.pcFarDensityRatio:profile.mobileFarDensityRatio,detailDistanceScale:pc?profile.pcDetailScale:profile.mobileDetailScale,minFarInstances:pc?8:5});
}
