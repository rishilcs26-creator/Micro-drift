// PC-tiered procedural PBR texture resolution. Keep mobile and standard-PC memory bounded.
// High/Ultra PC profiles double linear resolution and scale procedural sample density by four.
export function getPbrTextureResolution({pc=false,profileId='standard'}={}){
 return pc&&(profileId==='high'||profileId==='ultra')?512:256;
}
