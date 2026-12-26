// Reference-led prop assemblies for the breakfast-table and cardboard-track worlds.
// All pieces are static scenery, authored in local map coordinates and routed
// through the main scene's drive-line clearance filter.
const BREAKFAST=[
 // Cereal carton: layered paperboard body, folded top, printed front and side panels.
 {w:8.4,h:14,d:4.8,c:0xc9a34d,x:-2,z:-2,y:7},
 {w:8.1,h:5.2,d:.12,c:0xe9d9a8,x:-2,z:-4.46,y:8.1},
 {w:2.4,h:4.6,d:.14,c:0xb83d2e,x:-4.5,z:-4.54,y:8.15},
 {w:2.2,h:4.6,d:.14,c:0x3d6c8d,x:-1.9,z:-4.54,y:8.15},
 {w:1.5,h:4.6,d:.14,c:0xe7c65c,x:.1,z:-4.54,y:8.15},
 {w:8.2,h:.35,d:4.9,c:0x9d713c,x:-2,z:-2,y:14.15},
 {w:4.6,h:.32,d:.16,c:0xf0e5c9,x:-2,z:-4.58,y:10.9},
 // Side nutrition panel and folded carton seam.
 {w:.12,h:7.2,d:3.4,c:0xf0e4c7,x:2.27,z:-2,y:7.3},
 {w:.14,h:8,d:.16,c:0x8b6b43,x:2.3,z:-2,y:7.1},
 // Syrup bottle, cap, neck and front label.
 {w:4.1,h:5.8,d:3.8,c:0x7c421f,x:13,z:8,y:2.9},
 {w:2.2,h:1.6,d:2.2,c:0x9a5929,x:13,z:8,y:6.6},
 {w:2.35,h:1.1,d:2.35,c:0x332a22,x:13,z:8,y:7.95},
 {w:2.7,h:2.2,d:.12,c:0xe5c36d,x:13,z:6.02,y:3.4},
 {w:1.7,h:.35,d:.14,c:0x7a2f20,x:13,z:5.94,y:4.1},
 // Stacked ceramic side plates, each with a raised rim and subtle edge.
 {w:13,h:.45,d:13,c:0xe9e4d9,x:-16,z:13,y:.25},
 {w:12.4,h:.22,d:12.4,c:0xfaf7ef,x:-16,z:13,y:.59},
 {w:11.7,h:.42,d:11.7,c:0xe3ded2,x:-16,z:13,y:.88},
 {w:11.1,h:.2,d:11.1,c:0xfaf7ef,x:-16,z:13,y:1.19},
 // Woven napkin corner and small scattered sugar/cereal crumbs.
 {w:12,h:.08,d:8,c:0x718c98,x:20,z:16,y:.04,rz:-.08},
 {w:11.8,h:.035,d:.12,c:0xe8e2d5,x:20,z:12,y:.09,rz:-.08}
];
const ATTIC=[
 // A corrugated cardboard tunnel with dark open mouth, layered wall thickness and taped seams.
 {w:18,h:9,d:13,c:0xb98b5b,x:-2,z:-3,y:4.5},
 {w:14.8,h:6.2,d:.16,c:0x493321,x:-2,z:-9.58,y:3.1},
 {w:1.1,h:9.2,d:13.2,c:0x9b7048,x:-10.8,z:-3,y:4.6},
 {w:1.1,h:9.2,d:13.2,c:0x9b7048,x:6.8,z:-3,y:4.6},
 {w:18.2,h:1.1,d:13.2,c:0xc59a68,x:-2,z:-3,y:9.2},
 {w:18.3,h:.2,d:.35,c:0x7a5739,x:-2,z:-9.72,y:8.2},
 {w:18.3,h:.2,d:.35,c:0x7a5739,x:-2,z:-9.72,y:1.1},
 // Repeating corrugation ribs along the visible tunnel side.
 ...Array.from({length:13},(_,i)=>({w:.16,h:8.4,d:.18,c:i%2?0x9b7148:0xd0aa78,x:-10.95+i*1.49,z:-3,y:4.5})),
 // Reinforced cardboard ramp deck, underside ribs and printed hazard tape.
 {w:28,h:.65,d:9,c:0xb98a58,x:23,z:16,y:2.3,rz:-.14},
 {w:28,h:.16,d:9.2,c:0xd2ad7b,x:23,z:16,y:2.72,rz:-.14},
 ...Array.from({length:9},(_,i)=>({w:.28,h:1.5,d:9.4,c:0x805a37,x:10+i*3.25,z:16,y:1.4,rz:-.14})),
 {w:20,h:.18,d:.55,c:0xc6a04c,x:23,z:11.2,y:2.83,rz:-.14},
 // Toy-brick bridge piers with individual coloured bricks and studs.
 ...Array.from({length:3},(_,row)=>Array.from({length:4},(_,i)=>({w:4.4,h:1.8,d:4.1,c:[0xc93b32,0xe5c23a,0x3269bb,0x3c9860][(i+row)%4],x:13+i*3.7,z:26+row*4.2,y:.9+row*1.8}))).flat(),
 ...Array.from({length:12},(_,i)=>({w:.7,h:.22,d:.7,c:[0xd94a3b,0xf0ca4a,0x477dc5,0x4da66f][i%4],x:13+(i%4)*3.7,z:26+Math.floor(i/4)*4.2,y:1.92+Math.floor(i/4)*1.8}))
];
const MAP_PROPS={breakfast:BREAKFAST,attic:ATTIC};
export function buildReferenceProps({id,addBox,mat}){
 const pieces=MAP_PROPS[id]||[];
 for(const p of pieces)addBox(p.w,p.h,p.d,mat(p.c,id==='breakfast'?.68:.84,id==='attic'?.02:0),p.x,p.y,p.z,0,0,p.rz||0);
 return pieces.length;
}
export function getReferencePropCount(id){return (MAP_PROPS[id]||[]).length;}
