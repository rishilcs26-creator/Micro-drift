const PROFILES=Object.freeze({
 standard:Object.freeze({id:'standard',multisampling:0,ssaoSamples:8,ssaoResolutionScale:.5,ssaoIntensity:1.25,ssaoRadius:.12,bloomThreshold:1.15,bloomIntensity:.68}),
 high:Object.freeze({id:'high',multisampling:2,ssaoSamples:12,ssaoResolutionScale:.65,ssaoIntensity:1.55,ssaoRadius:.135,bloomThreshold:1.05,bloomIntensity:.8}),
 ultra:Object.freeze({id:'ultra',multisampling:4,ssaoSamples:16,ssaoResolutionScale:.75,ssaoIntensity:1.8,ssaoRadius:.14,bloomThreshold:1,bloomIntensity:.9})
});
export function getPCPostProcessingProfile(tier='standard'){return PROFILES[tier]||PROFILES.standard;}
export function getPCPostProcessingOptions(tier='standard'){
 const profile=getPCPostProcessingProfile(tier);
 return {...profile,frameBufferType:'half-float',rendererToneMapping:'none',finalToneMapping:'aces-filmic',bloomSelective:true};
}
