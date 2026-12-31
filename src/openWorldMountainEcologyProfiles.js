// Destination-specific mountain ecology population and colour profiles.
// Population caps match the existing deterministic grove/meadow generators.
const PROFILES=Object.freeze({
 desk:Object.freeze({coniferCount:145,broadleafCount:38,scrubCount:155,grassCount:540,flowerCount:130,coniferTrunk:0x554332,coniferCanopy:0x36513b,broadleafTrunk:0x624b36,broadleafCanopy:0x58744a,scrub:0x7d8250,meadowGrass:0x78894f,meadowFlower:0xd4bd7d}),
 pencil:Object.freeze({coniferCount:42,broadleafCount:105,scrubCount:185,grassCount:470,flowerCount:190,coniferTrunk:0x66503a,coniferCanopy:0x55724f,broadleafTrunk:0x70583e,broadleafCanopy:0x748a58,scrub:0x929064,meadowGrass:0x8a9860,meadowFlower:0xd7c58a}),
 domino:Object.freeze({coniferCount:6,broadleafCount:28,scrubCount:240,grassCount:360,flowerCount:80,coniferTrunk:0x70513a,coniferCanopy:0x66764a,broadleafTrunk:0x805b3b,broadleafCanopy:0x8a8a4c,scrub:0x9b8958,meadowGrass:0x9a9856,meadowFlower:0xc6a66b}),
 watch:Object.freeze({coniferCount:175,broadleafCount:72,scrubCount:160,grassCount:620,flowerCount:115,coniferTrunk:0x45372a,coniferCanopy:0x294633,broadleafTrunk:0x4b392b,broadleafCanopy:0x42613d,scrub:0x586c43,meadowGrass:0x536e43,meadowFlower:0xb8ad6c}),
 painter:Object.freeze({coniferCount:88,broadleafCount:95,scrubCount:145,grassCount:560,flowerCount:185,coniferTrunk:0x594531,coniferCanopy:0x3d6348,broadleafTrunk:0x604b35,broadleafCanopy:0x71834e,scrub:0x85845b,meadowGrass:0x778a50,meadowFlower:0xd8c17c}),
 vinyl:Object.freeze({coniferCount:10,broadleafCount:118,scrubCount:215,grassCount:430,flowerCount:155,coniferTrunk:0x73553a,coniferCanopy:0x687b45,broadleafTrunk:0x815f40,broadleafCanopy:0x899451,scrub:0xa0915c,meadowGrass:0x909553,meadowFlower:0xe0c27c}),
 carpenter:Object.freeze({coniferCount:178,broadleafCount:34,scrubCount:142,grassCount:610,flowerCount:120,coniferTrunk:0x4c3828,coniferCanopy:0x31533a,broadleafTrunk:0x59402d,broadleafCanopy:0x536e40,scrub:0x7a7d4d,meadowGrass:0x647a48,meadowFlower:0xc9b66e}),
 scholar:Object.freeze({coniferCount:28,broadleafCount:115,scrubCount:100,grassCount:450,flowerCount:210,coniferTrunk:0x5b4734,coniferCanopy:0x526d4b,broadleafTrunk:0x665039,broadleafCanopy:0x7d895c,scrub:0x85876b,meadowGrass:0x7d8a59,meadowFlower:0xd8c28c}),
 mechanic:Object.freeze({coniferCount:12,broadleafCount:42,scrubCount:72,grassCount:330,flowerCount:85,coniferTrunk:0x4b4236,coniferCanopy:0x596c56,broadleafTrunk:0x5b4d3c,broadleafCanopy:0x74816a,scrub:0x828779,meadowGrass:0x7b876a,meadowFlower:0xb9b18b}),
 breakfast:Object.freeze({coniferCount:5,broadleafCount:65,scrubCount:235,grassCount:520,flowerCount:235,coniferTrunk:0x71543a,coniferCanopy:0x7a8248,broadleafTrunk:0x7d5f3f,broadleafCanopy:0x92924c,scrub:0xa49a5d,meadowGrass:0x9a9a4f,meadowFlower:0xe0c66f}),
 attic:Object.freeze({coniferCount:152,broadleafCount:30,scrubCount:175,grassCount:575,flowerCount:145,coniferTrunk:0x4b3e31,coniferCanopy:0x425c4a,broadleafTrunk:0x584733,broadleafCanopy:0x69794f,scrub:0x89876a,meadowGrass:0x738252,meadowFlower:0xc9c18a})
});
export function getOpenWorldMountainEcologyProfile(destinationId='desk'){
 const id=PROFILES[destinationId]?destinationId:'desk';
 return Object.freeze({destinationId:id,...PROFILES[id]});
}
