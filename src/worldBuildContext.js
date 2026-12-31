const REQUIRED_SLOTS=['scene','collision','runtime'];
export function createWorldBuildContext(mapId,generation){
 if(typeof mapId!=='string'||!mapId.trim())throw new TypeError('World build context requires a map id');
 if(!Number.isInteger(generation)||generation<1)throw new TypeError('World build context requires a positive generation');
 let status='building';const slots=new Map(),owned=new Set();
 function assertBuilding(){if(status!=='building')throw new Error('World build context is '+status);}
 function disposeOwned(){const errors=[];for(const resource of [...owned].reverse()){try{resource.dispose();}catch(error){errors.push(error);}}owned.clear();if(errors.length)throw new AggregateError(errors,'World build context resource disposal failed');}
 return Object.freeze({
  mapId,generation,
  set(key,value){assertBuilding();if(typeof key!=='string'||!key.trim())throw new TypeError('World context slot name is required');slots.set(key,value);return value;},
  get(key){return slots.get(key);},
  own(resource){assertBuilding();if(!resource||typeof resource.dispose!=='function')throw new TypeError('Owned world resource must expose dispose()');owned.add(resource);return resource;},
  seal(){assertBuilding();const missing=REQUIRED_SLOTS.filter(key=>!slots.get(key));if(missing.length)throw new Error('World build context is missing required slots: '+missing.join(', '));status='ready';return true;},
  activate(){if(status!=='ready')throw new Error('Only a ready world build context can activate');status='active';return true;},
  dispose(){if(status==='disposed')return false;status='disposed';slots.clear();disposeOwned();return true;},
  snapshot(){return Object.freeze({mapId,generation,status,slots:Object.freeze([...slots.keys()]),ownedResourceCount:owned.size});}
 });
}
export function createWorldBuildContextRegistry(){
 let generation=0,current=null,staging=null;
 return Object.freeze({
  begin(mapId){if(staging){staging.dispose();staging=null;}staging=createWorldBuildContext(mapId,++generation);return staging;},
  commit(context){if(!context||context!==staging)throw new Error('Only the current staged world context can commit');context.seal();context.activate();const previous=current;current=context;staging=null;let retirementError=null;if(previous){try{previous.dispose();}catch(error){retirementError=error;}}return Object.freeze({current,previous,retirementError});},
  discard(context){if(!context||context!==staging)return false;staging=null;context.dispose();return true;},
  get current(){return current;},
  get staging(){return staging;},
  snapshot(){return Object.freeze({generation,current:current?.snapshot()??null,staging:staging?.snapshot()??null});}
 });
}
