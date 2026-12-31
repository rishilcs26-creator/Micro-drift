export function createWorldReplacementLifecycle(){
 let generation=0,phase='idle',replacing=false,lastCompletedGeneration=0;
 return Object.freeze({
  replace(steps){
   if(replacing)throw new Error('World replacement is already running');
   if(!steps||typeof steps!=='object'||Array.isArray(steps))throw new TypeError('World replacement steps are required');
   const ordered=['disposeRuntime','clearRuntimeReferences','clearCollisionState','clearRenderState','disposeScene','clearTransientState'];
   for(const name of ordered)if(typeof steps[name]!=='function')throw new TypeError('World replacement step '+name+' must be a function');
   replacing=true;const nextGeneration=++generation,errors=[];
   try{for(const name of ordered){phase=name;try{steps[name]({generation:nextGeneration,phase:name});}catch(error){errors.push({phase:name,error});}}
    if(errors.length){phase='failed';const failure=new AggregateError(errors.map(entry=>entry.error),'World replacement teardown failed');failure.phases=errors.map(entry=>entry.phase);throw failure;}
    lastCompletedGeneration=nextGeneration;phase='ready';return nextGeneration;
   }finally{replacing=false;}
  },
  snapshot(){return Object.freeze({generation,phase,replacing,lastCompletedGeneration});}
 });
}
