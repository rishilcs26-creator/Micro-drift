const PROFILES=Object.freeze({
 desk:Object.freeze({rockSlopeStart:.34,rockSlopeEnd:.68,snowLine:20,snowBlend:10,snowCoverage:.12,sandLine:5,sandBlend:18,sandCoverage:.03,rockTint:0x85877f,snowTint:0xe7eceb,sandTint:0xc8b38e}),
 pencil:Object.freeze({rockSlopeStart:.18,rockSlopeEnd:.52,snowLine:23,snowBlend:10,snowCoverage:.06,sandLine:8,sandBlend:22,sandCoverage:.08,rockTint:0x7f898b,snowTint:0xe5e9e8,sandTint:0xc9b58e}),
 domino:Object.freeze({rockSlopeStart:.22,rockSlopeEnd:.56,snowLine:26,snowBlend:12,snowCoverage:.03,sandLine:12,sandBlend:28,sandCoverage:.16,rockTint:0x887769,snowTint:0xe7e4dc,sandTint:0xc2a07d}),
 watch:Object.freeze({rockSlopeStart:.3,rockSlopeEnd:.64,snowLine:22,snowBlend:11,snowCoverage:.1,sandLine:6,sandBlend:18,sandCoverage:.01,rockTint:0x747d70,snowTint:0xe6e9e4,sandTint:0xc5b18b}),
 painter:Object.freeze({rockSlopeStart:.2,rockSlopeEnd:.54,snowLine:15,snowBlend:9,snowCoverage:.62,sandLine:7,sandBlend:18,sandCoverage:0,rockTint:0x7c8988,snowTint:0xf0f2f0,sandTint:0xc9b99b}),
 vinyl:Object.freeze({rockSlopeStart:.46,rockSlopeEnd:.78,snowLine:38,snowBlend:16,snowCoverage:0,sandLine:32,sandBlend:90,sandCoverage:.92,rockTint:0x8d806c,snowTint:0xece9df,sandTint:0xd6bd91}),
 carpenter:Object.freeze({rockSlopeStart:.29,rockSlopeEnd:.63,snowLine:23,snowBlend:12,snowCoverage:.08,sandLine:6,sandBlend:18,sandCoverage:.02,rockTint:0x747b6d,snowTint:0xe7e9e3,sandTint:0xc5ae86}),
 scholar:Object.freeze({rockSlopeStart:.34,rockSlopeEnd:.68,snowLine:28,snowBlend:12,snowCoverage:.02,sandLine:9,sandBlend:24,sandCoverage:.18,rockTint:0x827a72,snowTint:0xe8e8e3,sandTint:0xc5a887}),
 mechanic:Object.freeze({rockSlopeStart:.42,rockSlopeEnd:.76,snowLine:34,snowBlend:14,snowCoverage:0,sandLine:7,sandBlend:20,sandCoverage:.22,rockTint:0x777f82,snowTint:0xe5e8e8,sandTint:0xb8b2a3}),
 breakfast:Object.freeze({rockSlopeStart:.43,rockSlopeEnd:.77,snowLine:34,snowBlend:14,snowCoverage:.01,sandLine:8,sandBlend:20,sandCoverage:.08,rockTint:0x85816f,snowTint:0xe9e8df,sandTint:0xc9bd8e}),
 attic:Object.freeze({rockSlopeStart:.17,rockSlopeEnd:.5,snowLine:13,snowBlend:8,snowCoverage:.82,sandLine:8,sandBlend:18,sandCoverage:0,rockTint:0x777a78,snowTint:0xf2f3f1,sandTint:0xc7b99c})
});
export function getOpenWorldTerrainSurfaceProfile(destinationId='desk'){
 const known=Object.prototype.hasOwnProperty.call(PROFILES,destinationId),profile=PROFILES[known?destinationId:'desk'];
 return Object.freeze({destinationId:known?destinationId:'desk',...profile});
}
