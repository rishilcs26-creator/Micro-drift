// Destination-aware tree species, canopy silhouettes and trunk proportions.
const PALETTES=Object.freeze({
 desk:[0x38543a,0x536c43,0x6b7545],pencil:[0x45604a,0x617b59,0x7a665c],
 domino:[0x526b43,0x74804a,0x8a8060],watch:[0x294b42,0x416b55,0x617b63],
 painter:[0x4e6441,0x7b7650,0x8a6d5a],vinyl:[0x4b6242,0x78834b,0x9a815b],
 carpenter:[0x3e5a3c,0x68784a,0x8b7651],scholar:[0x4d644b,0x71805b,0x8b8871],
 mechanic:[0x405c4d,0x657b66,0x7c8580],breakfast:[0x64733c,0x87904c,0x9b8752],
 attic:[0x455d49,0x6d7855,0x83736c]
});
const PROFILES=Object.freeze({
 desk:Object.freeze({canopyShapes:Object.freeze(['conifer','conifer','irregular']),canopyRadii:Object.freeze([4.1,3.7,4.4]),canopyHeights:Object.freeze([8.1,8.4,7.8]),trunkHeight:7.8,trunkRadiusTop:.32,trunkRadiusBottom:.5}),
 pencil:Object.freeze({canopyShapes:Object.freeze(['broadleaf','broadleaf','umbrella']),canopyRadii:Object.freeze([4.8,4.3,5.2]),canopyHeights:Object.freeze([6.8,7.1,6.5]),trunkHeight:5.8,trunkRadiusTop:.25,trunkRadiusBottom:.4}),
 domino:Object.freeze({canopyShapes:Object.freeze(['scrub','scrub','irregular']),canopyRadii:Object.freeze([3.3,3.7,3.8]),canopyHeights:Object.freeze([4.2,4.5,4.3]),trunkHeight:4.2,trunkRadiusTop:.2,trunkRadiusBottom:.34}),
 watch:Object.freeze({canopyShapes:Object.freeze(['conifer','conifer','conifer']),canopyRadii:Object.freeze([4.6,4.1,4.9]),canopyHeights:Object.freeze([9.2,9.8,8.9]),trunkHeight:9.1,trunkRadiusTop:.34,trunkRadiusBottom:.56}),
 painter:Object.freeze({canopyShapes:Object.freeze(['broadleaf','conifer','irregular']),canopyRadii:Object.freeze([4.7,3.9,4.5]),canopyHeights:Object.freeze([7.4,8.2,7.6]),trunkHeight:7.1,trunkRadiusTop:.29,trunkRadiusBottom:.48}),
 vinyl:Object.freeze({canopyShapes:Object.freeze(['umbrella','broadleaf','umbrella']),canopyRadii:Object.freeze([5.4,4.2,5.1]),canopyHeights:Object.freeze([6.4,6.8,6.2]),trunkHeight:5.5,trunkRadiusTop:.24,trunkRadiusBottom:.39}),
 carpenter:Object.freeze({canopyShapes:Object.freeze(['conifer','conifer','irregular']),canopyRadii:Object.freeze([5.2,4.7,4.8]),canopyHeights:Object.freeze([10.8,11.2,10.2]),trunkHeight:10.4,trunkRadiusTop:.38,trunkRadiusBottom:.64}),
 scholar:Object.freeze({canopyShapes:Object.freeze(['broadleaf','irregular','broadleaf']),canopyRadii:Object.freeze([4.1,3.8,4.3]),canopyHeights:Object.freeze([6.9,6.6,7.1]),trunkHeight:6.3,trunkRadiusTop:.27,trunkRadiusBottom:.43}),
 mechanic:Object.freeze({canopyShapes:Object.freeze(['scrub','irregular','scrub']),canopyRadii:Object.freeze([3.2,3.5,2.9]),canopyHeights:Object.freeze([4.1,4.4,3.9]),trunkHeight:4,trunkRadiusTop:.2,trunkRadiusBottom:.32}),
 breakfast:Object.freeze({canopyShapes:Object.freeze(['umbrella','broadleaf','irregular']),canopyRadii:Object.freeze([4.9,4.2,4.1]),canopyHeights:Object.freeze([6.5,7.1,6.8]),trunkHeight:5.9,trunkRadiusTop:.25,trunkRadiusBottom:.42}),
 attic:Object.freeze({canopyShapes:Object.freeze(['conifer','irregular','conifer']),canopyRadii:Object.freeze([4.8,4.1,4.5]),canopyHeights:Object.freeze([9.4,8.5,9.1]),trunkHeight:9,trunkRadiusTop:.34,trunkRadiusBottom:.56})
});
export function getOpenWorldTreeSpeciesProfile(destinationId='desk'){
 const id=PROFILES[destinationId]?destinationId:'desk';
 return Object.freeze({destinationId:id,...PROFILES[id]});
}
export function createOpenWorldTreeSpeciesPlan({trees=[],destinationId='desk'}={}){
 if(!Array.isArray(trees))throw new TypeError('Tree species input must be an array');
 const palette=PALETTES[destinationId]||PALETTES.desk,profile=getOpenWorldTreeSpeciesProfile(destinationId),groups=[[],[],[]];
 for(const tree of trees){
  if(!tree||![tree.x,tree.z,tree.scale,tree.rotation].every(Number.isFinite))continue;
  const variant=Number.isInteger(tree.variant)?((tree.variant%3)+3)%3:0;
  groups[variant].push(Object.freeze({x:tree.x,y:Number.isFinite(tree.y)?tree.y:0,z:tree.z,scale:tree.scale,rotation:tree.rotation,color:palette[variant]}));
 }
 return Object.freeze({profile,groups:Object.freeze(groups.map(items=>Object.freeze(items))),count:groups.reduce((sum,items)=>sum+items.length,0)});
}
