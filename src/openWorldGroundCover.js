// Biome-aware close-range ground cover. Each region has its own blade silhouette,
// density and natural colour family; instance batching remains shared per spatial cell.
const PROFILES=Object.freeze({
 desk:Object.freeze({pcBlades:5,radius:.19,height:1.04,bladeSegments:4,bladeWidthScale:1,palette:Object.freeze([0x71834c,0x526c3e,0x91945e])}),
 pencil:Object.freeze({pcBlades:4,radius:.18,height:.96,bladeSegments:5,bladeWidthScale:.9,palette:Object.freeze([0x84935c,0x657e4a,0xa19b6b])}),
 domino:Object.freeze({pcBlades:5,radius:.2,height:1.08,bladeSegments:3,bladeWidthScale:.85,palette:Object.freeze([0x8b884f,0x6e7a42,0xa08c59])}),
 watch:Object.freeze({pcBlades:6,radius:.22,height:1.12,bladeSegments:4,bladeWidthScale:1.08,palette:Object.freeze([0x36583a,0x294b35,0x60764a])}),
 painter:Object.freeze({pcBlades:5,radius:.2,height:1.04,bladeSegments:5,bladeWidthScale:1,palette:Object.freeze([0x71834b,0x879154,0x9a9565])}),
 vinyl:Object.freeze({pcBlades:4,radius:.18,height:.98,bladeSegments:4,bladeWidthScale:1.05,palette:Object.freeze([0x899253,0x73864b,0xa39462])}),
 carpenter:Object.freeze({pcBlades:6,radius:.22,height:1.1,bladeSegments:4,bladeWidthScale:1.1,palette:Object.freeze([0x496b40,0x385a36,0x827d4e])}),
 scholar:Object.freeze({pcBlades:4,radius:.17,height:.9,bladeSegments:5,bladeWidthScale:.85,palette:Object.freeze([0x647a4a,0x526b42,0x918d68])}),
 mechanic:Object.freeze({pcBlades:4,radius:.16,height:.84,bladeSegments:3,bladeWidthScale:.8,palette:Object.freeze([0x64765a,0x52674f,0x898a73])}),
 breakfast:Object.freeze({pcBlades:5,radius:.2,height:1.02,bladeSegments:4,bladeWidthScale:1.15,palette:Object.freeze([0x90984d,0x7b8c43,0xb0a269])}),
 attic:Object.freeze({pcBlades:5,radius:.21,height:1.08,bladeSegments:5,bladeWidthScale:1.02,palette:Object.freeze([0x647a4d,0x4b6b43,0x97906a])})
});
export function getOpenWorldGroundCoverProfile(destinationId='desk',{pc=true}={}){
 const source=PROFILES[destinationId]||PROFILES.desk;
 return Object.freeze({
  bladesPerTuft:pc?source.pcBlades:3,radius:source.radius,height:source.height,
  bladeSegments:source.bladeSegments,bladeWidthScale:source.bladeWidthScale,
  palette:source.palette,pc:!!pc
 });
}
