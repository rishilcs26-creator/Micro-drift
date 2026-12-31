// Destination-authored water response for streams, pools and cascades.
// Geometry/topology stays shared; only water colour, micro-roughness and ripple response vary.
const PROFILES=Object.freeze({
 desk:Object.freeze({color:0x719da8,roughness:.16,opacity:.85,rippleIntensity:.12,rippleScale:.36,bankColor:0x77796e,rockColor:0x77766f,shoreColor:0x827d6c,wetRockColor:0x4c5552,foamColor:0xd0e0df,waterfallColor:0xa9cbd1,waterfallRoughness:.2,waterfallOpacity:.78,waterfallIntensity:.14}),
 pencil:Object.freeze({color:0x4e8b91,roughness:.19,opacity:.82,rippleIntensity:.1,rippleScale:.29,bankColor:0x777e75,rockColor:0x727a72,shoreColor:0x7b8a82,wetRockColor:0x405a5b,foamColor:0xd6e7e4,waterfallColor:0x8ebdc2,waterfallRoughness:.18,waterfallOpacity:.8,waterfallIntensity:.12}),
 domino:Object.freeze({color:0x82978b,roughness:.24,opacity:.88,rippleIntensity:.08,rippleScale:.31,bankColor:0x8b765e,rockColor:0x857866,shoreColor:0x927d65,wetRockColor:0x57564d,foamColor:0xd9dfd2,waterfallColor:0xb4c7bc,waterfallRoughness:.24,waterfallOpacity:.74,waterfallIntensity:.1}),
 watch:Object.freeze({color:0x4e7770,roughness:.26,opacity:.9,rippleIntensity:.13,rippleScale:.4,bankColor:0x625f55,rockColor:0x62665c,shoreColor:0x5c5c50,wetRockColor:0x354e49,foamColor:0xc3d8d0,waterfallColor:0x8eb4ad,waterfallRoughness:.22,waterfallOpacity:.82,waterfallIntensity:.15}),
 painter:Object.freeze({color:0x568e9b,roughness:.14,opacity:.84,rippleIntensity:.14,rippleScale:.32,bankColor:0x858273,rockColor:0x7c8177,shoreColor:0x888575,wetRockColor:0x3e6264,foamColor:0xd9e8e5,waterfallColor:0x9bc7d0,waterfallRoughness:.16,waterfallOpacity:.8,waterfallIntensity:.16}),
 vinyl:Object.freeze({color:0x55969b,roughness:.17,opacity:.81,rippleIntensity:.12,rippleScale:.27,bankColor:0x9a886e,rockColor:0x8e826e,shoreColor:0x9d8b72,wetRockColor:0x476467,foamColor:0xe1e8df,waterfallColor:0x9dc9c9,waterfallRoughness:.17,waterfallOpacity:.8,waterfallIntensity:.14}),
 carpenter:Object.freeze({color:0x4d7973,roughness:.23,opacity:.87,rippleIntensity:.11,rippleScale:.37,bankColor:0x766e5d,rockColor:0x696c60,shoreColor:0x766e5f,wetRockColor:0x374e48,foamColor:0xcbdcd2,waterfallColor:0x8db9b2,waterfallRoughness:.22,waterfallOpacity:.8,waterfallIntensity:.13}),
 scholar:Object.freeze({color:0x5c8582,roughness:.21,opacity:.88,rippleIntensity:.09,rippleScale:.3,bankColor:0x77766d,rockColor:0x73756f,shoreColor:0x88857a,wetRockColor:0x435956,foamColor:0xd1dfd9,waterfallColor:0xa1c1bc,waterfallRoughness:.2,waterfallOpacity:.76,waterfallIntensity:.11}),
 mechanic:Object.freeze({color:0x587d83,roughness:.29,opacity:.9,rippleIntensity:.1,rippleScale:.34,bankColor:0x666b68,rockColor:0x6e7471,shoreColor:0x777c78,wetRockColor:0x3e5050,foamColor:0xc9d5d1,waterfallColor:0x9bb6b7,waterfallRoughness:.27,waterfallOpacity:.74,waterfallIntensity:.1}),
 breakfast:Object.freeze({color:0x839879,roughness:.3,opacity:.9,rippleIntensity:.07,rippleScale:.25,bankColor:0x8b805f,rockColor:0x827a63,shoreColor:0x96896a,wetRockColor:0x5a6250,foamColor:0xd9dfc8,waterfallColor:0xb7c9ae,waterfallRoughness:.28,waterfallOpacity:.72,waterfallIntensity:.08}),
 attic:Object.freeze({color:0x779fa8,roughness:.15,opacity:.83,rippleIntensity:.13,rippleScale:.39,bankColor:0x787668,rockColor:0x77786f,shoreColor:0x817e70,wetRockColor:0x45595b,foamColor:0xd9e7e8,waterfallColor:0xa9d0d7,waterfallRoughness:.17,waterfallOpacity:.8,waterfallIntensity:.15})
});
export function getOpenWorldWaterMaterialProfile(destinationId='desk'){
 const id=PROFILES[destinationId]?destinationId:'desk';
 return Object.freeze({destinationId:id,...PROFILES[id]});
}
