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

const WATCH=[
 // Precision watchmaker's bench: stacked brass movement plates and exposed gear train.
 {w:18,h:.65,d:16,c:0x765936,x:-34,z:-34,y:.32},
 {w:16,h:.22,d:14,c:0xb18a4e,x:-34,z:-34,y:.77},
 {w:11,h:.16,d:11,c:0x30383a,x:-34,z:-34,y:.94},
 ...Array.from({length:12},(_,i)=>({w:.42,h:.42,d:.42,c:0xd5ae42,x:-34+Math.cos(i*Math.PI/6)*6,z:-34+Math.sin(i*Math.PI/6)*6,y:1.25})),
 {w:1.0,h:.16,d:7,c:0x62696c,x:-34,z:-34,y:1.4},
 // Drawer cabinet with brass pulls and divided precision-tool drawers.
 {w:20,h:9,d:7,c:0x5d402b,x:34,z:-38,y:4.5},
 ...Array.from({length:4},(_,i)=>({w:19.5,h:.18,d:.18,c:0xb18a4e,x:34,z:-41.62,y:1.6+i*2.05})),
 ...Array.from({length:8},(_,i)=>({w:.65,h:.42,d:.2,c:0xb18a4e,x:25+i*2.55,z:-41.72,y:1.05+(i%2)*2.05})),
 // Tool rack: calipers, screwdrivers and slim steel files on a raised rail.
 {w:30,h:.55,d:2.8,c:0x30383a,x:-28,z:38,y:8},
 ...Array.from({length:9},(_,i)=>({w:.28,h:6.2,d:.3,c:i%3===0?0xb18a4e:0x62696c,x:-41+i*3.25,z:38,y:4.5})),
 ...Array.from({length:6},(_,i)=>({w:1.6,h:.32,d:1.6,c:0x292a29,x:18+i*4.2,z:34,y:.16})),
 {w:18,h:.3,d:12,c:0x9dbac0,x:35,z:28,y:.15}
];
const PAINTER=[
 // Three timber easels with framed canvas panels, stretcher bars and painted studies.
 ...Array.from({length:3},(_,i)=>{const x=-38+i*38;return [
  {w:.65,h:13,d:.7,c:0x98704a,x,z:-36,y:6.5},
  {w:.65,h:13,d:.7,c:0x98704a,x:x-8,z:-36,y:6.5},
  {w:1,h:14,d:1,c:0x98704a,x:x+8,z:-36,y:7},
  {w:19,h:12,d:.42,c:0xe4dac5,x,z:-36,y:9},
  {w:18,h:11,d:.18,c:[0xb94635,0x416b91,0x526e4c][i],x,z:-36.28,y:9},
  {w:17,h:.22,d:.25,c:0xd5ae42,x,z:-36.5,y:3.2}
 ]}).flat(),
 // Paint tube rack: flattened tubes with colour bands and metal caps.
 {w:38,h:.5,d:5,c:0x5d402b,x:0,z:38,y:.25},
 ...Array.from({length:9},(_,i)=>({w:3.2,h:1.2,d:4.2,c:[0xb94635,0x416b91,0xd5ae42,0x526e4c,0x6a4c83,0xe4dac5,0xd47b35,0x252729,0x9dbac0][i],x:-16+i*4,z:38,y:1.1})),
 ...Array.from({length:9},(_,i)=>({w:.65,h:.7,d:4.4,c:0x62696c,x:-16+i*4,z:38,y:1.1})),
 // Mixing palette, wells and brush handles on a separate studio island.
 {w:24,h:.5,d:17,c:0x98704a,x:36,z:28,y:.25},
 {w:18,h:.22,d:12,c:0xe4dac5,x:36,z:28,y:.62},
 ...Array.from({length:7},(_,i)=>({w:2.2,h:.18,d:2.2,c:[0xb94635,0x416b91,0xd5ae42,0x526e4c,0x6a4c83,0xd47b35,0x252729][i],x:29+i*2.3,z:26+(i%2)*4,y:.78})),
 ...Array.from({length:5},(_,i)=>({w:.28,h:8,d:.28,c:0x98704a,x:-42+i*3,z:17,y:4})),
 ...Array.from({length:5},(_,i)=>({w:.45,h:1.2,d:.45,c:0xd5ae42,x:-42+i*3,z:17,y:8.4}))
];
const VINYL=[
 // Oversized LP display: concentric platter layers, centre label and spindle.
 {w:28,h:.55,d:28,c:0x252729,x:-34,z:-32,y:.28},
 {w:26,h:.16,d:26,c:0x111315,x:-34,z:-32,y:.64},
 {w:18,h:.035,d:18,c:0x62696c,x:-34,z:-32,y:.75},
 {w:10,h:.08,d:10,c:0x252729,x:-34,z:-32,y:.82},
 {w:6,h:.12,d:6,c:0xd47b35,x:-34,z:-32,y:.91},
 {w:.55,h:.5,d:.55,c:0xb18a4e,x:-34,z:-32,y:1.2},
 // Cassette shelf with individual cassette shells, windows and coloured hubs.
 {w:38,h:9,d:5,c:0x5d402b,x:30,z:-40,y:4.5},
 ...Array.from({length:8},(_,i)=>({w:3.9,h:6.6,d:.55,c:[0xb94635,0x416b91,0x6a4c83,0x526e4c,0xd47b35,0x252729,0xd5ae42,0x62696c][i],x:12+i*5,z:-42.8,y:4.5})),
 ...Array.from({length:16},(_,i)=>({w:.55,h:.55,d:.18,c:0xe4dac5,x:12+(i%8)*5,z:-43.15,y:3.2+Math.floor(i/8)*2.4})),
 // Hi-fi speaker stack with layered cones, grille slats and brass control strip.
 {w:13,h:22,d:8,c:0x252729,x:42,z:30,y:11},
 {w:9,h:9,d:.45,c:0x30383a,x:42,z:25.7,y:14},
 {w:6,h:6,d:.55,c:0x111315,x:42,z:25.3,y:14},
 {w:4,h:4,d:.65,c:0xb18a4e,x:42,z:24.9,y:14},
 {w:7,h:6,d:.55,c:0x30383a,x:42,z:25.2,y:5.5},
 {w:3.5,h:3.5,d:.65,c:0x111315,x:42,z:24.8,y:5.5},
 ...Array.from({length:9},(_,i)=>({w:.22,h:18,d:.2,c:0x62696c,x:36+i*1.5,z:25.7,y:11})),
 {w:12,h:.5,d:.4,c:0xb18a4e,x:42,z:25.2,y:1.4}
];


const DESK=[
 {w:20,h:1.2,d:15,c:0x34271f,x:55,z:-45,y:.6,rz:-.035},{w:19.2,h:2.2,d:14.2,c:0xd8c8a9,x:54.5,z:-44.5,y:2.25,rz:-.035},{w:20,h:.55,d:15,c:0x493326,x:54,z:-44,y:3.62,rz:-.035},{w:19.2,h:.18,d:14.2,c:0xe4dac5,x:54,z:-44,y:3.98,rz:-.035},{w:.38,h:3.1,d:14.5,c:0xb18a4e,x:44.2,z:-44,y:2.2},
 ...Array.from({length:9},(_,i)=>({w:17.5,h:.035,d:.08,c:0x9a8b75,x:54,z:-50+i*1.45,y:4.1})),
 {w:8,h:5.5,d:3.2,c:0x252729,x:-56,z:-42,y:2.75},{w:6.6,h:4.2,d:.22,c:0x62696c,x:-56,z:-43.72,y:3.1},{w:.42,h:6.5,d:.42,c:0x62696c,x:-59.2,z:-44,y:6.1},{w:.42,h:6.5,d:.42,c:0x62696c,x:-52.8,z:-44,y:6.1},{w:1.1,h:.4,d:1.1,c:0xb18a4e,x:-59.2,z:-44,y:9.3},{w:1.1,h:.4,d:1.1,c:0xb18a4e,x:-52.8,z:-44,y:9.3},
 {w:2.1,h:2.1,d:24,c:0x17191b,x:4,z:55,y:1.1,rz:.04},{w:1.7,h:1.6,d:4.2,c:0xb18a4e,x:4,z:41,y:1.1,rz:.04},{w:1.3,h:1.2,d:3.2,c:0xd5ae42,x:4,z:68,y:1.1,rz:.04},{w:.18,h:2.3,d:9,c:0xb18a4e,x:5.1,z:50,y:2.25},{w:13,h:.55,d:29,c:0x5d402b,x:4,z:55,y:.25},
 ...Array.from({length:7},(_,i)=>({w:18-i*.45,h:.16,d:13-i*.35,c:i%2?0xe4dac5:0xd7c9ae,x:-4+i*.28,z:-55+i*.2,y:.16+i*.19,rz:(i%2?-.025:.025)})),
 {w:.18,h:.08,d:11,c:0x416b91,x:-12,z:-55,y:1.55},{w:.18,h:.08,d:11,c:0x416b91,x:4,z:-55,y:1.55}
];
const PENCIL=[
 {w:5.8,h:5.8,d:31,c:0xe0b52d,x:-56,z:-46,y:2.9,rz:-.025},{w:5.9,h:5.9,d:8,c:0xb98545,x:-56,z:-66,y:2.9,rz:-.025},{w:2.1,h:2.1,d:4.8,c:0x252729,x:-56,z:-72,y:2.9,rz:-.025},{w:6.1,h:6.1,d:1.4,c:0x62696c,x:-56,z:-30,y:2.9},{w:6.3,h:.35,d:1.2,c:0xb18a4e,x:-56,z:-32,y:2.9},
 {w:19,h:6,d:11,c:0xd47b8c,x:54,z:-48,y:3},{w:19.2,h:.65,d:11.2,c:0xe4dac5,x:54,z:-48,y:6.25},{w:18.5,h:.22,d:.2,c:0x416b91,x:54,z:-53.6,y:3.4},{w:18.5,h:.22,d:.2,c:0x416b91,x:54,z:-42.4,y:3.4},{w:12,h:5,d:9,c:0x416b91,x:36,z:48,y:2.5},{w:12.2,h:.55,d:9.2,c:0xe4dac5,x:36,z:48,y:5.25},
 {w:52,h:.65,d:3.8,c:0xd5ae42,x:0,z:54,y:5.4},{w:52,h:.18,d:.22,c:0x252729,x:0,z:51.9,y:5.82},{w:52,h:.18,d:.22,c:0x252729,x:0,z:56.1,y:5.82},
 ...Array.from({length:27},(_,i)=>({w:.16,h:.8+(i%5===0?.65:0),d:.16,c:0x252729,x:-25+i*1.92,z:51.72,y:5.95+(i%5===0?.32:0)})),
 {w:3,h:7,d:4,c:0x5d402b,x:-22,z:54,y:3.5},{w:3,h:7,d:4,c:0x5d402b,x:22,z:54,y:3.5},
 {w:23,h:12,d:9,c:0x5d402b,x:-2,z:-48,y:6},
 ...Array.from({length:3},(_,i)=>({w:21.8,h:3.2,d:.3,c:[0x416b91,0x526e4c,0xb94635][i],x:-2,z:-52.7,y:2.2+i*3.7})),
 ...Array.from({length:3},(_,i)=>({w:1.4,h:.38,d:.25,c:0xb18a4e,x:-2,z:-53,y:2.2+i*3.7}))
];
const DOMINO=[
 ...Array.from({length:9},(_,i)=>({w:4.2,h:14,d:1.25,c:[0xe4dac5,0xd5ae42,0xb94635][i%3],x:-56+i*7,z:-48,y:7,rz:(i%2?-.035:.035)})),
 ...Array.from({length:9},(_,i)=>({w:.42,h:12.2,d:.16,c:0x252729,x:-56+i*7,z:-48.72,y:7})),
 ...Array.from({length:18},(_,i)=>({w:.55,h:.55,d:.18,c:0x252729,x:-57+(i%9)*7,z:-49.1,y:3.5+Math.floor(i/9)*7})),
 ...Array.from({length:4},(_,i)=>Array.from({length:3},(_,j)=>({w:5.2,h:2.1,d:4.2,c:[0xe4dac5,0xb94635,0x416b91,0xd5ae42][(i+j)%4],x:34+i*5.5,z:-48+j*4.6,y:1.05+j*2.1}))).flat(),
 {w:34,h:.9,d:8,c:0x5d402b,x:42,z:-44,y:7.1,rz:-.08},{w:34,h:.22,d:8.2,c:0xe4dac5,x:42,z:-44,y:7.68,rz:-.08},{w:34,h:.32,d:.3,c:0xb18a4e,x:42,z:-48,y:7.55,rz:-.08},
 {w:34,h:.75,d:12,c:0xb98545,x:-2,z:52,y:2.2,rz:-.12},{w:34,h:.18,d:12.2,c:0xd7c9ae,x:-2,z:52,y:2.68,rz:-.12},{w:34,h:1.4,d:.65,c:0x5d402b,x:-2,z:45.7,y:3.05,rz:-.12},{w:34,h:1.4,d:.65,c:0x5d402b,x:-2,z:58.3,y:3.05,rz:-.12},
 ...Array.from({length:9},(_,i)=>({w:.28,h:1.4,d:12.4,c:0x805a37,x:-17+i*3.75,z:52,y:1.35,rz:-.12})),
 {w:24,h:.6,d:14,c:0x5d402b,x:0,z:-4,y:.3},...Array.from({length:12},(_,i)=>({w:1.25,h:4.8,d:1.2,c:[0xe4dac5,0xb94635,0x416b91,0xd5ae42][i%4],x:-10+i*1.8,z:-4,y:3})),{w:25,h:.4,d:1.2,c:0xb18a4e,x:0,z:4,y:5.4}
];


const CARPENTER=[
 // Full carpenter's square: hardwood worktop, routed channels and metal fence.
 {w:66,h:3.2,d:38,c:0x76513a,x:-8,z:-22,y:1.6},{w:68,h:.22,d:39,c:0x9a704b,x:-8,z:-22,y:3.25},
 {w:66,h:2.2,d:3,c:0x30383a,x:-8,z:-41,y:4.3},{w:3,h:5,d:38,c:0x5d402b,x:-42,z:-22,y:3.8},{w:3,h:5,d:38,c:0x5d402b,x:26,z:-22,y:3.8},
 // Clamped timber planks, end-grain blocks and brass bench dogs.
 ...Array.from({length:5},(_,i)=>({w:42,h:2.4,d:5.4,c:[0x98704a,0x805a37,0xb98545][i%3],x:8,z:8+i*6.2,y:4.5})),
 ...Array.from({length:6},(_,i)=>({w:1.25,h:3.6,d:1.25,c:0xb18a4e,x:-12+i*8,z:8,y:7.4})),
 // Upright toolboard with hand saw, mallet heads and chisel steel.
 {w:54,h:22,d:2,c:0x5d402b,x:-4,z:43,y:12},
 ...Array.from({length:5},(_,i)=>({w:.65,h:15,d:.75,c:0x62696c,x:-24+i*10,z:41.7,y:12})),
 ...Array.from({length:5},(_,i)=>({w:2.8,h:4,d:2.6,c:0x98704a,x:-24+i*10,z:41.3,y:4.5})),
 {w:4,h:13,d:1.1,c:0x62696c,x:28,z:40,y:8.5},{w:7,h:3,d:4,c:0x98704a,x:28,z:40,y:2.2},
 // Sliding drawer bank and labelled hardware trays.
 {w:30,h:13,d:12,c:0x5d402b,x:48,z:-12,y:6.5},
 ...Array.from({length:4},(_,i)=>({w:28,h:2.5,d:.3,c:0x98704a,x:48,z:-18.2,y:1.8+i*3.1})),
 ...Array.from({length:4},(_,i)=>({w:1.3,h:.45,d:.25,c:0xb18a4e,x:48,z:-18.5,y:1.8+i*3.1}))
];
const SCHOLAR=[
 // Tall leather-bound book stacks, individual spines and gilt title bands.
 ...Array.from({length:8},(_,i)=>({w:15,h:3.2,d:10,c:[0x5b3028,0x24465b,0x526e4c,0x493b32,0x6a4c83][i%5],x:-52+i*14,z:-40,y:1.6+i%3*3.3,rz:(i%2?-.025:.025)})),
 ...Array.from({length:8},(_,i)=>({w:13,h:.18,d:.12,c:0xd5ae42,x:-52+i*14,z:-45.1,y:2.2+i%3*3.3})),
 // Open folio on a sloped reading stand with visible page leaves.
 {w:30,h:1.2,d:22,c:0x5d402b,x:0,z:-4,y:1.2,rz:-.12},{w:14,h:.22,d:19,c:0xe4dac5,x:-7,z:-4,y:2.1,rz:-.12},{w:14,h:.22,d:19,c:0xe4dac5,x:7,z:-4,y:2.1,rz:-.12},
 ...Array.from({length:12},(_,i)=>({w:.12,h:.06,d:15,c:0x9a8b75,x:-12+i*2.15,z:-4,y:2.24,rz:-.12})),
 // Brass desk lamp with articulated arm and broad shade.
 {w:2,h:1.2,d:2,c:0xb18a4e,x:42,z:18,y:.6},{w:.55,h:12,d:.55,c:0x62696c,x:42,z:18,y:6.6},{w:1.1,h:10,d:1.1,c:0xb18a4e,x:38,z:18,y:11,rz:-.3},{w:8,h:2.1,d:8,c:0xd5ae42,x:34,z:18,y:16},
 // Ink bottle, quill holder and stacked manuscript trays.
 {w:5,h:6,d:5,c:0x252729,x:-42,z:22,y:3},{w:5.5,h:.9,d:5.5,c:0xb18a4e,x:-42,z:22,y:6.3},
 ...Array.from({length:4},(_,i)=>({w:20,h:.35,d:14,c:i%2?0xe4dac5:0xd7c9ae,x:-40,z:45,y:.35+i*.42})),
 ...Array.from({length:3},(_,i)=>({w:.3,h:9,d:.3,c:0x98704a,x:-24+i*5,z:45,y:7}))
];
const MECHANIC=[
 // Two-post vehicle lift with columns, crossbeam and telescoping arms.
 {w:3,h:27,d:4,c:0x416b91,x:-42,z:-34,y:13.5},{w:3,h:27,d:4,c:0x416b91,x:42,z:-34,y:13.5},{w:90,h:3,d:4,c:0xd5ae42,x:0,z:-34,y:27},
 {w:42,h:1.5,d:5,c:0x62696c,x:-20,z:-28,y:9},{w:42,h:1.5,d:5,c:0x62696c,x:20,z:-28,y:9},
 // Rolling tool chest, drawer faces, handles and top work surface.
 {w:27,h:18,d:13,c:0xb94635,x:50,z:-8,y:9},{w:28,h:1.4,d:14,c:0x30383a,x:50,z:-8,y:18.7},
 ...Array.from({length:5},(_,i)=>({w:25,h:2.5,d:.35,c:0x62696c,x:50,z:-14.7,y:2.2+i*3.2})),
 ...Array.from({length:5},(_,i)=>({w:2.2,h:.4,d:.3,c:0xb18a4e,x:50,z:-15,y:2.2+i*3.2})),
 // Tyre rack with distinct stacked tyre rings and wheel hubs.
 {w:26,h:2,d:8,c:0x5d402b,x:-50,z:28,y:1},
 ...Array.from({length:6},(_,i)=>({w:8,h:8,d:3,c:0x17191b,x:-58+(i%3)*9,z:24+Math.floor(i/3)*7,y:5.5+Math.floor(i/3)*7})),
 ...Array.from({length:6},(_,i)=>({w:3.2,h:3.2,d:3.2,c:0xb18a4e,x:-58+(i%3)*9,z:22.2+Math.floor(i/3)*7,y:5.5+Math.floor(i/3)*7})),
 // Engine block display with head, intake runners and exhaust manifold.
 {w:18,h:10,d:13,c:0x62696c,x:0,z:42,y:5},{w:14,h:3,d:9,c:0x30383a,x:0,z:42,y:11.5},
 ...Array.from({length:4},(_,i)=>({w:2.2,h:8,d:2.2,c:0xb18a4e,x:-5+i*3.3,z:36,y:12})),
 ...Array.from({length:4},(_,i)=>({w:2.2,h:7,d:2.2,c:0x62696c,x:-5+i*3.3,z:48,y:10}))
];

const MAP_PROPS={desk:DESK,pencil:PENCIL,domino:DOMINO,watch:WATCH,painter:PAINTER,vinyl:VINYL,carpenter:CARPENTER,scholar:SCHOLAR,mechanic:MECHANIC,breakfast:BREAKFAST,attic:ATTIC};
export function buildReferenceProps({id,addBox,mat}){
 const pieces=MAP_PROPS[id]||[];
 for(const p of pieces)addBox(p.w,p.h,p.d,mat(p.c,id==='breakfast'?.68:.84,id==='attic'?.02:0),p.x,p.y,p.z,0,0,p.rz||0);
 return pieces.length;
}
export function getReferencePropCount(id){return (MAP_PROPS[id]||[]).length;}
