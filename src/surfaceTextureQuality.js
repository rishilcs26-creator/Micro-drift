const MOBILE=Object.freeze({resolution:256,micrograinCount:0,micrograinAlpha:0});
const PC=Object.freeze({resolution:512,micrograinCount:2200,micrograinAlpha:.045});

/**
 * Resolution and subtle independent grain for the game's shared procedural PBR
 * textures. PC gets a finer 512px source; touch devices retain the existing
 * 256px budget. This is a creation-time profile, not a runtime quality toggle.
 */
export function getSurfaceTextureQualityProfile({pc=false}={}){
 return pc?PC:MOBILE;
}
