// Regional mountain geology and silhouette controls for the eleven open-world destinations.
const palette=(facets,talus,foothill)=>Object.freeze({
 facets:Object.freeze(facets.map(c=>Object.freeze(c))),talus:Object.freeze(talus),foothill:Object.freeze(foothill)
});
const PROFILES=Object.freeze({
 desk:Object.freeze({peakWidthScale:1.08,radialSpread:300,angularSpread:1.05,geologyAmplitude:11,blendPower:2.8,foothillLift:40,valleyDepth:14,mountainColor:0x68796e,rockColor:0x77766d,cliffPalette:palette([[.31,.34,.31],[.39,.38,.33],[.48,.45,.39],[.55,.52,.45],[.38,.4,.35],[.46,.45,.39]], [.36,.36,.31],[.29,.38,.27])}),
 pencil:Object.freeze({peakWidthScale:.78,radialSpread:250,angularSpread:.68,geologyAmplitude:5,blendPower:2.2,foothillLift:24,valleyDepth:7,mountainColor:0x7b8583,rockColor:0x858b86,cliffPalette:palette([[.49,.51,.49],[.58,.59,.55],[.67,.66,.61],[.75,.73,.68],[.56,.58,.55],[.64,.64,.6]],[.55,.55,.5],[.42,.5,.43])}),
 domino:Object.freeze({peakWidthScale:1.28,radialSpread:345,angularSpread:.92,geologyAmplitude:16,blendPower:2.35,foothillLift:29,valleyDepth:20,mountainColor:0x8b7058,rockColor:0x977b60,cliffPalette:palette([[.48,.32,.22],[.59,.4,.27],[.69,.49,.32],[.76,.57,.39],[.55,.37,.25],[.66,.45,.3]],[.42,.32,.24],[.52,.43,.29])}),
 watch:Object.freeze({peakWidthScale:1.2,radialSpread:380,angularSpread:1.42,geologyAmplitude:8,blendPower:3.6,foothillLift:48,valleyDepth:12,mountainColor:0x46584e,rockColor:0x555b56,cliffPalette:palette([[.23,.29,.26],[.29,.34,.29],[.36,.39,.32],[.43,.45,.36],[.29,.34,.29],[.36,.41,.33]],[.27,.31,.27],[.22,.33,.23])}),
 painter:Object.freeze({peakWidthScale:1.06,radialSpread:330,angularSpread:1.2,geologyAmplitude:8,blendPower:3.2,foothillLift:42,valleyDepth:14,mountainColor:0x687b7d,rockColor:0x777f7d,cliffPalette:palette([[.37,.42,.42],[.45,.49,.48],[.53,.56,.54],[.62,.63,.6],[.43,.49,.48],[.53,.58,.55]],[.38,.43,.42],[.34,.43,.35])}),
 vinyl:Object.freeze({peakWidthScale:1.42,radialSpread:430,angularSpread:1.62,geologyAmplitude:3,blendPower:4.2,foothillLift:15,valleyDepth:4,mountainColor:0x9a8566,rockColor:0xa08a6d,cliffPalette:palette([[.57,.45,.32],[.66,.54,.4],[.75,.63,.48],[.82,.7,.55],[.65,.53,.39],[.74,.62,.47]],[.52,.42,.31],[.61,.53,.35])}),
 carpenter:Object.freeze({peakWidthScale:1.24,radialSpread:365,angularSpread:1.32,geologyAmplitude:11,blendPower:3.4,foothillLift:46,valleyDepth:13,mountainColor:0x675f53,rockColor:0x766f64,cliffPalette:palette([[.34,.33,.29],[.43,.39,.33],[.52,.47,.38],[.6,.54,.44],[.43,.38,.31],[.52,.47,.38]],[.34,.33,.29],[.28,.39,.27])}),
 scholar:Object.freeze({peakWidthScale:.92,radialSpread:250,angularSpread:1.72,geologyAmplitude:2,blendPower:4.2,foothillLift:10,valleyDepth:3,mountainColor:0x777a76,rockColor:0x858680,cliffPalette:palette([[.43,.44,.42],[.51,.51,.48],[.6,.59,.55],[.68,.66,.61],[.5,.51,.48],[.59,.59,.55]],[.42,.43,.4],[.39,.46,.37])}),
 mechanic:Object.freeze({peakWidthScale:.86,radialSpread:230,angularSpread:1.82,geologyAmplitude:1.5,blendPower:4.5,foothillLift:8,valleyDepth:2,mountainColor:0x656d70,rockColor:0x777d7f,cliffPalette:palette([[.34,.38,.39],[.42,.45,.45],[.5,.53,.52],[.59,.6,.58],[.43,.46,.46],[.51,.54,.53]],[.34,.38,.39],[.35,.42,.38])}),
 breakfast:Object.freeze({peakWidthScale:1.38,radialSpread:455,angularSpread:1.82,geologyAmplitude:2,blendPower:4.3,foothillLift:12,valleyDepth:5,mountainColor:0x8a8066,rockColor:0x95886e,cliffPalette:palette([[.52,.46,.34],[.61,.54,.4],[.7,.62,.47],[.77,.69,.54],[.6,.53,.4],[.69,.61,.47]],[.5,.45,.34],[.58,.54,.36])}),
 attic:Object.freeze({peakWidthScale:1.12,radialSpread:325,angularSpread:.94,geologyAmplitude:14,blendPower:2.7,foothillLift:43,valleyDepth:16,mountainColor:0x626d70,rockColor:0x737b7d,cliffPalette:palette([[.31,.36,.38],[.39,.44,.45],[.47,.52,.52],[.56,.6,.59],[.4,.46,.46],[.49,.55,.54]],[.31,.36,.38],[.3,.4,.37])})
});
export const OPEN_WORLD_MOUNTAIN_PROFILE_IDS=Object.freeze(Object.keys(PROFILES));
export function getOpenWorldMountainProfile(destinationId='desk'){
 const id=PROFILES[destinationId]?destinationId:'desk';
 return Object.freeze({destinationId:id,...PROFILES[id]});
}
