/**
 * Owns the composed height query for one world. The source heightfields and
 * mountain sampler remain untouched; this bundle only composes their results.
 */
export function createWorldTerrainBundle({mapId,baseHeightAt,detailHeightAt=()=>0,resources=[]}={}) {
 if(typeof mapId!=='string'||!mapId)throw new TypeError('World terrain bundle requires a map id');
 if(typeof baseHeightAt!=='function'||typeof detailHeightAt!=='function')throw new TypeError('World terrain bundle requires valid height samplers');
 if(!Array.isArray(resources))throw new TypeError('World terrain resources must be an array');
 const ownedResources=[...resources];let disposed=false;
 const heightAt=(x,z)=>{
  if(disposed)return null;
  if(!Number.isFinite(x)||!Number.isFinite(z))return null;
  const base=baseHeightAt(x,z),detail=detailHeightAt(x,z);
  if(base===null||base===undefined)return Number.isFinite(detail)?detail:null;
  if(!Number.isFinite(base))return null;
  return Number.isFinite(detail)?Math.max(base,detail):base;
 };
 function dispose(){
  if(disposed)return false;disposed=true;
  for(let i=ownedResources.length-1;i>=0;i--)ownedResources[i]?.dispose?.();
  ownedResources.length=0;return true;
 }
 return Object.freeze({mapId,heightAt,dispose,get disposed(){return disposed;},get resourceCount(){return ownedResources.length;}});
}
