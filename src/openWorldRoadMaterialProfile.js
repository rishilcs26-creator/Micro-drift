// Destination-authored asphalt response. Base road tint remains map-owned;
// this profile controls PBR roughness, relief response and texel density.
const PROFILES=Object.freeze({
 desk:Object.freeze({roughness:.88,normalStrength:.62,bumpScale:.032,repeat:8}),
 pencil:Object.freeze({roughness:.76,normalStrength:.38,bumpScale:.022,repeat:9}),
 domino:Object.freeze({roughness:.94,normalStrength:.78,bumpScale:.05,repeat:7}),
 watch:Object.freeze({roughness:.9,normalStrength:.7,bumpScale:.038,repeat:8}),
 painter:Object.freeze({roughness:.84,normalStrength:.56,bumpScale:.03,repeat:9}),
 vinyl:Object.freeze({roughness:.78,normalStrength:.42,bumpScale:.024,repeat:10}),
 carpenter:Object.freeze({roughness:.89,normalStrength:.72,bumpScale:.04,repeat:8}),
 scholar:Object.freeze({roughness:.82,normalStrength:.48,bumpScale:.026,repeat:10}),
 mechanic:Object.freeze({roughness:.72,normalStrength:.38,bumpScale:.02,repeat:7}),
 breakfast:Object.freeze({roughness:.93,normalStrength:.74,bumpScale:.046,repeat:7}),
 attic:Object.freeze({roughness:.92,normalStrength:.8,bumpScale:.045,repeat:8})
});
export function getOpenWorldRoadMaterialProfile(destinationId='desk'){
 const id=PROFILES[destinationId]?destinationId:'desk';
 return Object.freeze({destinationId:id,...PROFILES[id]});
}
