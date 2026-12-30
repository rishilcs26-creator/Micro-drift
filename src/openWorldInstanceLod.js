// Deterministic far-field density LOD for repeated open-world instances.
// Keeps representative samples spread across each spatial batch instead of
// dropping a contiguous tail of instances when a cell becomes distant.
export function createOpenWorldInstanceLodPlan(instanceCount,{ratio=.35,minInstances=8}={}){
 if(!Number.isInteger(instanceCount)||instanceCount<0)throw new RangeError('Instance count must be a non-negative integer');
 if(!Number.isFinite(ratio)||ratio<=0||ratio>=1)throw new RangeError('Far density ratio must be between zero and one');
 if(!Number.isInteger(minInstances)||minInstances<1)throw new RangeError('Minimum far instance count must be a positive integer');
 if(instanceCount===0)return Object.freeze([]);
 const targetCount=Math.min(instanceCount,Math.max(minInstances,Math.ceil(instanceCount*ratio)));
 if(targetCount===instanceCount)return Object.freeze(Array.from({length:instanceCount},(_,i)=>i));
 if(targetCount===1)return Object.freeze([Math.floor((instanceCount-1)/2)]);
 const indices=Array.from({length:targetCount},(_,i)=>Math.round(i*(instanceCount-1)/(targetCount-1)));
 return Object.freeze([...new Set(indices)]);
}
