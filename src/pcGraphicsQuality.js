const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

export const PC_GRAPHICS_PROFILES=Object.freeze({
  standard:Object.freeze({id:'standard',maxPixelRatio:1.5,shadowMapSize:2048,shadowType:'pcf-soft',anisotropy:8}),
  high:Object.freeze({id:'high',maxPixelRatio:1.75,shadowMapSize:3072,shadowType:'pcf-soft',anisotropy:12}),
  ultra:Object.freeze({id:'ultra',maxPixelRatio:2,shadowMapSize:4096,shadowType:'pcf-soft',anisotropy:16})
});

/** Select a conservative desktop preset from available browser hardware hints. */
export function selectPCGraphicsProfile({hardwareConcurrency=8,deviceMemory=null,devicePixelRatio=1}={}){
  const cores=Number.isFinite(hardwareConcurrency)?hardwareConcurrency:8;
  const memory=Number.isFinite(deviceMemory)?deviceMemory:null;
  let id='standard';
  if(cores>=16&&memory!==null&&memory>=16)id='ultra';
  else if(cores>=8&&(memory===null||memory>=8))id='high';
  const profile=PC_GRAPHICS_PROFILES[id];
  return Object.freeze({...profile,pixelRatio:clamp(Number.isFinite(devicePixelRatio)?devicePixelRatio:1,1,profile.maxPixelRatio)});
}
