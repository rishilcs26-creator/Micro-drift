// Select destination-authored natural ground finishes for the shared PBR terrain mesh.
// The profile changes the sampled albedo/normal/roughness source without adding draw calls.
const PROFILES=Object.freeze({
 desk:Object.freeze({surface:'grass',roughness:.96,normalStrength:.52,macroVariation:1.08}),
 pencil:Object.freeze({surface:'rock',roughness:.91,normalStrength:.62,macroVariation:1.12}),
 domino:Object.freeze({surface:'gravel',roughness:.94,normalStrength:.72,macroVariation:1.24}),
 watch:Object.freeze({surface:'dirt',roughness:.97,normalStrength:.58,macroVariation:1.18}),
 painter:Object.freeze({surface:'grass',roughness:.95,normalStrength:.56,macroVariation:1.12}),
 vinyl:Object.freeze({surface:'sand',roughness:.98,normalStrength:.42,macroVariation:1.16}),
 carpenter:Object.freeze({surface:'dirt',roughness:.96,normalStrength:.64,macroVariation:1.2}),
 scholar:Object.freeze({surface:'gravel',roughness:.9,normalStrength:.48,macroVariation:1.04}),
 mechanic:Object.freeze({surface:'concrete',roughness:.88,normalStrength:.38,macroVariation:1.02}),
 breakfast:Object.freeze({surface:'grass',roughness:.97,normalStrength:.5,macroVariation:1.1}),
 attic:Object.freeze({surface:'rock',roughness:.95,normalStrength:.76,macroVariation:1.28})
});
export function getOpenWorldGroundMaterialProfile(destinationId='desk'){
 const profile=PROFILES[destinationId]||PROFILES.desk;
 return Object.freeze({destinationId:PROFILES[destinationId]?destinationId:'desk',...profile});
}
