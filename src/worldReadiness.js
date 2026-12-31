const RESOURCE_KEYS=Object.freeze(['scene','renderer','player-vehicle','simulation-clock']);

export function getMissingWorldResources({scene,renderer,car,clock}={}){
 const present=[scene,renderer,car,clock];
 return RESOURCE_KEYS.filter((_,index)=>!present[index]).slice();
}

export function getWorldReadinessSnapshot({worldReady=false,scene,renderer,car,clock}={}){
 const missing=getMissingWorldResources({scene,renderer,car,clock});
 return Object.freeze({ready:Boolean(worldReady)&&missing.length===0,missing:Object.freeze(missing)});
}
