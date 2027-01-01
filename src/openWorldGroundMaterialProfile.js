// Select destination-authored natural ground finishes for the shared PBR terrain mesh.
// The profile changes the sampled albedo/normal/roughness source without adding draw calls.
const PROFILES=Object.freeze({
 desk:Object.freeze({surface:'grass',roughness:.96,normalStrength:.52,macroVariation:1.08,tint:0x9bad8e,tintStrength:0.1,erosionStrength:0.24}),
 pencil:Object.freeze({surface:'rock',roughness:.91,normalStrength:.62,macroVariation:1.12,tint:0xa9b5b5,tintStrength:0.1,erosionStrength:0.11}),
 domino:Object.freeze({surface:'gravel',roughness:.94,normalStrength:.72,macroVariation:1.24,tint:0xb98d6e,tintStrength:0.13,erosionStrength:0.18}),
 watch:Object.freeze({surface:'dirt',roughness:.97,normalStrength:.58,macroVariation:1.18,tint:0x78917a,tintStrength:0.12,erosionStrength:0.32}),
 painter:Object.freeze({surface:'grass',roughness:.95,normalStrength:.56,macroVariation:1.12,tint:0x91b2ad,tintStrength:0.1,erosionStrength:0.22}),
 vinyl:Object.freeze({surface:'sand',roughness:.98,normalStrength:.42,macroVariation:1.16,tint:0xc6ad82,tintStrength:0.11,erosionStrength:0.12}),
 carpenter:Object.freeze({surface:'dirt',roughness:.96,normalStrength:.64,macroVariation:1.2,tint:0x718e69,tintStrength:0.12,erosionStrength:0.3}),
 scholar:Object.freeze({surface:'gravel',roughness:.9,normalStrength:.48,macroVariation:1.04,tint:0xa68a7c,tintStrength:0.1,erosionStrength:0.14}),
 mechanic:Object.freeze({surface:'concrete',roughness:.88,normalStrength:.38,macroVariation:1.02,tint:0x929da1,tintStrength:0.09,erosionStrength:0.06}),
 breakfast:Object.freeze({surface:'grass',roughness:.97,normalStrength:.5,macroVariation:1.1,tint:0xb2aa72,tintStrength:0.12,erosionStrength:0.25}),
 attic:Object.freeze({surface:'rock',roughness:.95,normalStrength:.76,macroVariation:1.28,tint:0x999a91,tintStrength:0.11,erosionStrength:0.16})
});
export function getOpenWorldGroundMaterialProfile(destinationId='desk'){
 const profile=PROFILES[destinationId]||PROFILES.desk;
 return Object.freeze({destinationId:PROFILES[destinationId]?destinationId:'desk',...profile});
}
