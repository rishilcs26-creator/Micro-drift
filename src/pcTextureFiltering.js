const TIERS=Object.freeze({
 standard:Object.freeze({anisotropy:8}),
 high:Object.freeze({anisotropy:12}),
 ultra:Object.freeze({anisotropy:16})
});
export function selectPCTextureFiltering({hardwareConcurrency=4,deviceMemory=0,maxAnisotropy=8}={}){
 const cores=Number.isFinite(hardwareConcurrency)?hardwareConcurrency:4;
 const memory=Number.isFinite(deviceMemory)?deviceMemory:0;
 const capability=Number.isFinite(maxAnisotropy)?Math.max(1,maxAnisotropy):1;
 const tier=cores>=16&&memory>=16?'ultra':cores>=8&&(memory===0||memory>=8)?'high':'standard';
 const profile=TIERS[tier];
 return Object.freeze({tier,anisotropy:Math.max(1,Math.min(profile.anisotropy,capability))});
}
export function applyPCTextureFiltering(textures,profile){
 if(!Array.isArray(textures)||!profile||!Number.isFinite(profile.anisotropy))throw new TypeError('Texture list and a valid filtering profile are required');
 const anisotropy=Math.max(1,profile.anisotropy);
 let updated=0;
 for(const texture of textures){
  if(!texture)continue;
  texture.anisotropy=anisotropy;
  texture.generateMipmaps=true;
  updated++;
 }
 return updated;
}
