/** Map-scoped owner for environment/rendering effects and their teardown. */
export function createWorldEnvironmentBundle({mapId,resources=[]}={}) {
 if(typeof mapId!=='string'||!mapId)throw new TypeError('World environment bundle requires a map id');
 if(!Array.isArray(resources)||resources.some(resource=>!resource||typeof resource.dispose!=='function'))throw new TypeError('World environment resources must expose dispose()');
 const owned=[...new Set(resources)];let disposed=false;
 function dispose(){if(disposed)return false;disposed=true;const errors=[];for(let i=owned.length-1;i>=0;i--){try{owned[i].dispose();}catch(error){errors.push(error);}}owned.length=0;if(errors.length){const error=new Error('One or more environment resources failed to dispose');error.causes=errors;throw error;}return true;}
 return Object.freeze({mapId,get disposed(){return disposed;},get resourceCount(){return owned.length;},dispose});
}
