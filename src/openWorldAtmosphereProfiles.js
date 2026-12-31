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
 attic:Object.freeze({fogNear:980,fogFar:4200}),
 // Imported destinations receive authored aerial perspective instead of inheriting the generic desk fallback.
 bigsur:Object.freeze({fogNear:520,fogFar:2800}),
 waikiki01:Object.freeze({fogNear:1050,fogFar:4200}),
 waikiki02:Object.freeze({fogNear:1450,fogFar:5100}),
 waikiki03:Object.freeze({fogNear:760,fogFar:3400}),
 waikiki04:Object.freeze({fogNear:680,fogFar:3100}),
 waikiki05:Object.freeze({fogNear:1580,fogFar:5300}),
 waikiki06:Object.freeze({fogNear:920,fogFar:3900}),
 agumbe:Object.freeze({fogNear:430,fogFar:2200}),
 waikiki07:Object.freeze({fogNear:590,fogFar:2600})
});
export function getOpenWorldAtmosphereProfile(destinationId='desk'){
 const id=PROFILES[destinationId]?destinationId:'desk';
 return Object.freeze({destinationId:id,...PROFILES[id]});
}
