/** Destination-level ownership and readiness boundary. */
export function createWorldRuntimeBundle({mapId,scene,terrain,collision,resources=[]}={}) {
 if(typeof mapId!=='string'||!mapId)throw new TypeError('World runtime bundle requires a map id');
 if(!scene||typeof scene!=='object')throw new TypeError('World runtime bundle requires a scene');
 if(!terrain||terrain.mapId!==mapId||typeof terrain.heightAt!=='function')throw new TypeError('World runtime bundle requires matching terrain ownership');
 if(!collision||collision.mapId!==mapId||typeof collision.queryReady!=='function')throw new TypeError('World runtime bundle requires matching collision ownership');
 if(!Array.isArray(resources)||resources.some(resource=>!resource||typeof resource.dispose!=='function'))throw new TypeError('World runtime bundle resources must expose dispose()');
 const ownedResources=[...new Set(resources)];
 let disposed=false,status='staged';
 const ready=()=>!disposed&&!terrain.disposed&&!collision.disposed&&collision.queryReady();
 function activate({activateScene}={}) {
  if(disposed)throw new Error('Cannot activate a disposed world runtime bundle');
  if(status==='active')return false;
  if(!ready())throw new Error('Cannot activate an unready world runtime bundle');
  if(typeof activateScene!=='function')throw new TypeError('World activation requires a scene-scope activation callback');
  const result=activateScene(scene);
  if(result&&typeof result.then==='function')throw new TypeError('World scene activation must be synchronous');
  status='active';return true;
 }
 function dispose(){if(disposed)return false;disposed=true;status='disposed';const errors=[];for(let i=ownedResources.length-1;i>=0;i--){try{ownedResources[i].dispose();}catch(error){errors.push(error);}}try{collision.dispose();}catch(error){errors.push(error);}try{terrain.dispose();}catch(error){errors.push(error);}ownedResources.length=0;if(errors.length){const error=new Error('One or more world runtime resources failed to dispose');error.causes=errors;throw error;}return true;}
 return Object.freeze({mapId,scene,terrain,collision,activate,get disposed(){return disposed;},get status(){return status;},get ready(){return ready();},get resourceCount(){return ownedResources.length;},dispose});
}
