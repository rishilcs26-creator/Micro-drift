// Biome-aware close-range ground cover density for instanced roadside grass.
// PC receives a fuller silhouette; touch/mobile keeps a lighter instance budget.
const PROFILES=Object.freeze({
 desk:Object.freeze({pcBlades:5,radius:.19,height:1.04}),
 pencil:Object.freeze({pcBlades:4,radius:.18,height:.96}),
 domino:Object.freeze({pcBlades:5,radius:.2,height:1.08}),
 watch:Object.freeze({pcBlades:6,radius:.22,height:1.12}),
 painter:Object.freeze({pcBlades:5,radius:.2,height:1.04}),
 vinyl:Object.freeze({pcBlades:4,radius:.18,height:.98}),
 carpenter:Object.freeze({pcBlades:6,radius:.22,height:1.1}),
 scholar:Object.freeze({pcBlades:4,radius:.17,height:.9}),
 mechanic:Object.freeze({pcBlades:4,radius:.16,height:.84}),
 breakfast:Object.freeze({pcBlades:5,radius:.2,height:1.02}),
 attic:Object.freeze({pcBlades:5,radius:.21,height:1.08})
});
export function getOpenWorldGroundCoverProfile(destinationId='desk',{pc=true}={}){
 const source=PROFILES[destinationId]||PROFILES.desk;
 const bladesPerTuft=pc?source.pcBlades:3;
 return Object.freeze({bladesPerTuft,radius:source.radius,height:source.height,pc:!!pc});
}
