/** Map-scoped owner for environment state, simulation time and rendering resources. */
export function createWorldEnvironmentBundle({mapId,resources=[]}={}) {
 if(typeof mapId!=='string'||!mapId)throw new TypeError('World environment bundle requires a map id');
 if(!Array.isArray(resources)||resources.some(resource=>!resource||typeof resource.dispose!=='function'))throw new TypeError('World environment resources must expose dispose()');
 const owned=[...new Set(resources)],state=new Map();let disposed=false,elapsedSeconds=0;
 function own(resource){if(disposed)throw new Error('Cannot add a resource to a disposed environment bundle');if(!resource||typeof resource.dispose!=='function')throw new TypeError('Environment resources must expose dispose()');if(!owned.includes(resource))owned.push(resource);return resource;}
 function setState(key,value){if(disposed)return false;if(typeof key!=='string'||!key)throw new TypeError('Environment state key must be a non-empty string');if(value===undefined)throw new TypeError('Environment state cannot be undefined');state.set(key,value);return true;}
 function getState(key){return disposed?null:(state.get(key)??null);}
 function advance(dt){if(disposed)return elapsedSeconds;const delta=Number.isFinite(dt)?Math.max(0,Math.min(.05,dt)):0;elapsedSeconds+=delta;return elapsedSeconds;}
 function resetClock(){if(disposed)return false;elapsedSeconds=0;return true;}
 function dispose(){if(disposed)return false;disposed=true;const errors=[];for(let i=owned.length-1;i>=0;i--){try{owned[i].dispose();}catch(error){errors.push(error);}}owned.length=0;state.clear();if(errors.length){const error=new Error('One or more environment resources failed to dispose');error.causes=errors;throw error;}return true;}
 return Object.freeze({mapId,own,setState,getState,advance,resetClock,get elapsedSeconds(){return elapsedSeconds;},get disposed(){return disposed;},get resourceCount(){return owned.length;},get stateCount(){return state.size;},dispose});
}
