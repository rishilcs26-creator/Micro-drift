// Deterministic destination-specific wildflower pockets derived from
// roadside grass candidates, so flowers inherit the same road/POI clearances.
const hash=(x,seed)=>{let n=Math.imul(x+seed,374761393);n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
const PALETTES=Object.freeze({
 desk:{petal:[0xe7d8bd,0xf0e5c9,0xd5c9a9],center:0xc99e4c},
 pencil:{petal:[0xf1d7d0,0xe6c4d5,0xf0dfc8],center:0xd9a94b},
 domino:{petal:[0xf2e8d2,0xe7d7b6,0xf8f0dc],center:0xd5a33f},
 watch:{petal:[0xd9e3d1,0xc5d8c2,0xe8e8d0],center:0xd0b66b},
 painter:{petal:[0xe9c9a9,0xd7b8d8,0xf0dfb4],center:0xc99448},
 vinyl:{petal:[0xf2e0b7,0xe7d4a2,0xf7ebce],center:0xd6a342},
 carpenter:{petal:[0xe4d6b5,0xd7c8a1,0xf0e7ce],center:0xc89b46},
 scholar:{petal:[0xe8d8c0,0xf0e7d8,0xd8d1bc],center:0xd1a64b},
 mechanic:{petal:[0xd9d8d0,0xe4c8bb,0xd6dce0],center:0xd0a044},
 breakfast:{petal:[0xf0d9a6,0xe9c28c,0xf4e4bb],center:0xc78d36},
 attic:{petal:[0xe5d0c6,0xd7c5d8,0xe9dfc9],center:0xc99e52}
});
export function createOpenWorldWildflowerPlan({grass=[],destinationId='desk',maxCount=84,minSpacing=5.2}={}){
 if(!Array.isArray(grass))throw new TypeError('Wildflower grass candidates must be an array');
 if(!Number.isInteger(maxCount)||maxCount<0||maxCount>1200)throw new RangeError('Wildflower count must be between 0 and 240');
 if(!Number.isFinite(minSpacing)||minSpacing<2)throw new RangeError('Wildflower spacing must be at least 2 metres');
 const palette=PALETTES[destinationId]||PALETTES.desk;
 const candidates=grass.filter(g=>g&&Number.isFinite(g.x)&&Number.isFinite(g.z)).map((g,index)=>{
  const rank=hash(index,Math.round(g.x*7+g.z*11));
  return {x:g.x,z:g.z,rank,scale:.62+unit(rank)*.48,rotation:unit(rank^0x9e3779b9)*Math.PI*2,lean:(unit(rank^0x85ebca6b)-.5)*.22,palette:palette.petal,center:palette.center};
 }).sort((a,b)=>a.rank-b.rank);
 const flowers=[];
 for(const candidate of candidates){
  if(flowers.every(other=>Math.hypot(candidate.x-other.x,candidate.z-other.z)>=minSpacing))flowers.push(Object.freeze(candidate));
  if(flowers.length>=maxCount)break;
 }
 return Object.freeze({flowers:Object.freeze(flowers),count:flowers.length});
}
