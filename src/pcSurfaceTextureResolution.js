const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function selectPCSurfaceTextureResolution({kind='default',hardwareConcurrency=4,deviceMemory=0}={}){
 const cores=Number.isFinite(hardwareConcurrency)?hardwareConcurrency:4;
 const memory=Number.isFinite(deviceMemory)?deviceMemory:0;
 const tier=cores>=16&&memory>=16?'ultra':cores>=8&&(memory===0||memory>=8)?'high':'standard';
 const road=kind==='asphalt';
 const hero=['paint','carbon','rubber','brushed'].includes(kind);
 const resolution=road?(tier==='ultra'?1024:tier==='high'?768:512):hero?(tier==='ultra'?768:tier==='high'?512:384):256;
 return Object.freeze({tier,resolution:clamp(resolution,256,1024)});
}
