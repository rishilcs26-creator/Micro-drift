// Destination-aware tree canopy species batches for open-world landscape dressing.
const PALETTES=Object.freeze({
 desk:[0x38543a,0x536c43,0x6b7545],
 pencil:[0x45604a,0x617b59,0x7a665c],
 domino:[0x526b43,0x74804a,0x8a8060],
 watch:[0x294b42,0x416b55,0x617b63],
 painter:[0x4e6441,0x7b7650,0x8a6d5a],
 vinyl:[0x4b6242,0x78834b,0x9a815b],
 carpenter:[0x3e5a3c,0x68784a,0x8b7651],
 scholar:[0x4d644b,0x71805b,0x8b8871],
 mechanic:[0x405c4d,0x657b66,0x7c8580],
 breakfast:[0x64733c,0x87904c,0x9b8752],
 attic:[0x455d49,0x6d7855,0x83736c]
});
export function createOpenWorldTreeSpeciesPlan({trees=[],destinationId='desk'}={}){
 if(!Array.isArray(trees))throw new TypeError('Tree species input must be an array');
 const palette=PALETTES[destinationId]||PALETTES.desk,groups=[[],[],[]];
 for(const tree of trees){
  if(!tree||![tree.x,tree.z,tree.scale,tree.rotation].every(Number.isFinite))continue;
  const variant=Number.isInteger(tree.variant)?((tree.variant%3)+3)%3:0;
  groups[variant].push(Object.freeze({x:tree.x,z:tree.z,scale:tree.scale,rotation:tree.rotation,color:palette[variant]}));
 }
 return Object.freeze({groups:Object.freeze(groups.map(items=>Object.freeze(items))),count:groups.reduce((sum,items)=>sum+items.length,0)});
}
