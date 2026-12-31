// Destination-specific aerial perspective distances. Colours remain map-authored;
// weather/day-night systems continue to modulate the fog using their existing profiles.
const PROFILES=Object.freeze({
 desk:Object.freeze({fogNear:850,fogFar:3600}),
 pencil:Object.freeze({fogNear:720,fogFar:3400}),
 domino:Object.freeze({fogNear:1320,fogFar:4850}),
 watch:Object.freeze({fogNear:470,fogFar:2350}),
 painter:Object.freeze({fogNear:760,fogFar:3550}),
 vinyl:Object.freeze({fogNear:900,fogFar:4050}),
 carpenter:Object.freeze({fogNear:520,fogFar:2680}),
 scholar:Object.freeze({fogNear:620,fogFar:2920}),
 mechanic:Object.freeze({fogNear:740,fogFar:3180}),
 breakfast:Object.freeze({fogNear:1480,fogFar:5200}),
 attic:Object.freeze({fogNear:980,fogFar:4200})
});
export function getOpenWorldAtmosphereProfile(destinationId='desk'){
 const id=PROFILES[destinationId]?destinationId:'desk';
 return Object.freeze({destinationId:id,...PROFILES[id]});
}
