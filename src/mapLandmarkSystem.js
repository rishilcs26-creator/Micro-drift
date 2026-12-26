// Destination-specific structural set dressing. Coordinates are authored in
// each map's local layout; buildWorld expands their positions, not their size,
// so props stay correctly proportioned against the player's car.
const LANDMARKS={
 desk:{name:'Desk Circuit',features:['leather notebook stack','binder-clip gantry','fountain-pen rack','paper-sheet terraces']},
 pencil:{name:'Pencil Run',features:['oversized pencil rack','rubber eraser blocks','ruler gantries','stationery drawer stacks']},
 domino:{name:'Domino Switchback',features:['domino towers','tile-built bridge supports','wooden domino walls','raised cardboard ramps']},
 watch:{name:"The Watchmaker's Bench",features:['brass gear platforms','clock-face towers','watchmaker drawer cabinets','precision tool racks']},
 painter:{name:"The Painter's Studio",features:['paint-tube racks','canvas easel frames','palette mixing stations','brush storage towers']},
 vinyl:{name:'Vinyl & Cassette Shelf',features:['record crate stacks','speaker towers','cassette shelving','turntable plinths']},
 carpenter:{name:"The Carpenter's Workbench",features:['timber trestles','clamp gantries','plank storage racks','sawhorse workstations']},
 scholar:{name:"The Scholar's Study",features:['book stacks','ruler bridges','domino banks','notebook platforms']},
 mechanic:{name:"The Mechanic's Workbench",features:['tool cabinets','hydraulic lift frames','tyre racks','parts-board stations']},
 breakfast:{name:'The Morning Rush',features:['cereal carton towers','plate stacks','mug stations','spoon and syrup service areas']},
 attic:{name:'The Attic Circuit',features:['corrugated cardboard tunnels','toy-brick viaduct piers','wooden rail trestles','storage-box towers']}
};
const palette={
 wood:0x98704a, darkWood:0x5d402b, brass:0xb18a4e, steel:0x62696c,
 paper:0xd7c9ae, red:0xb94635, blue:0x416b91, green:0x526e4c,
 yellow:0xd5ae42, cream:0xe4dac5, black:0x252729, rubber:0x292a29,
 orange:0xd47b35, purple:0x6a4c83, glass:0x9dbac0
};
export function getDestinationLandmarkSpec(id){return LANDMARKS[id]||LANDMARKS.desk;}
export function buildDestinationLandmarks({id,scene,addBox,mat}){
 const p=palette,box=(w,h,d,c,x,y,z,rx=0,ry=0,rz=0)=>addBox(scene,w,h,d,mat(c,.78,((c===p.brass||c===p.steel)?0.42:0)),x,y,z,rx,ry,rz);
 const stack=(x,z,count,w=5,d=4,c=p.wood,step=.9)=>{for(let i=0;i<count;i++)box(w,.72,d,i%2?p.darkWood:c,x+(i%2)*.22,i*.74,z+(i%2)*.18,0,(i%2)*.025,0);};
 if(id==='desk'){
  stack(-46,-36,4,9,6,p.wood);box(11,.3,7,p.paper,-46,3.2,-36);
  for(let i=0;i<7;i++)box(.24,2.8,.24,p.brass,-28+i*1.1,1.4,-43,0,0,(i-3)*.035);
  box(18,.45,1.2,p.black,30,-.02,-40,0,0,.04);box(14,.22,5,p.paper,30,.3,-40);
 }else if(id==='pencil'){
  for(let i=0;i<9;i++){box(.7,1.1,18,i%3===0?p.red:i%3===1?p.yellow:p.blue,-46+i*10,.5,-38,0,0,(i%2)*.03);box(.7,.22,1.1,p.cream,-46+i*10,1.15,-38);}
  stack(42,38,3,10,7,p.blue);box(12,.6,6,p.red,42,2.5,38);
  for(let i=0;i<8;i++)box(1.2,.4,1.2,p.yellow,-42+i*12,.2,42);
 }else if(id==='domino'){
  for(let row=0;row<3;row++)for(let i=0;i<8;i++)box(1.3,5,1.2,[p.cream,p.red,p.blue,p.yellow][(i+row)%4],-48+i*13,2.5,-42+row*5,0,0,(i%2)*.025);
  for(let i=0;i<5;i++){box(12,.6,5,p.darkWood,-38+i*19,.35,40);box(11,.35,4,p.paper,-38+i*19,.82,40);}
  box(34,.65,3,p.wood,35,1.4,-5,0,0,-.12);box(34,.5,3,p.wood,35,2.1,-5,0,0,-.12);
 }else if(id==='watch'){
  for(let i=0;i<4;i++){const x=-48+i*32;box(15,.55,15,p.brass,x,.15,-40);for(let j=0;j<12;j++)box(1.1,.65,.5,p.yellow,x+Math.cos(j*Math.PI/6)*6,.72,-40+Math.sin(j*Math.PI/6)*6,0,j*Math.PI/6,0);}
  for(let i=0;i<6;i++)box(5,5,5,p.darkWood,44,.2+i*5, -30+i*8);
  for(let i=0;i<8;i++)box(.3,3,.35,p.steel,-48+i*2.2,1.5,42,0,0,(i-4)*.08);
 }else if(id==='painter'){
  for(let i=0;i<5;i++){const x=-48+i*23;box(1,8,1,p.darkWood,x,4,-40);box(1,8,1,p.darkWood,x+12,4,-40);box(14,.65,.8,p.wood,x+6,8,-40);box(12,6,.16,[p.red,p.blue,p.yellow,p.green,p.purple][i],x+6,4,-40);}
  for(let i=0;i<8;i++){box(2.2,1.1,5,[p.red,p.blue,p.yellow,p.green][i%4],-44+i*12,.55,42,0,0,(i%3-1)*.08);box(.4,2,.4,p.cream,-44+i*12,2,42);}
 }else if(id==='vinyl'){
  for(let row=0;row<3;row++)for(let i=0;i<6;i++){const x=-48+i*18,z=-42+row*9;box(14,5,1.2,p.darkWood,x,2.5,z);for(let j=0;j<5;j++)box(2.1,4.2,.55,[p.red,p.blue,p.purple,p.green,p.orange][(i+j)%5],x-5+j*2.5,2.5,z-.9);}
  for(const x of [-42,42]){box(10,14,7,p.black,x,7,40);for(let y=2;y<13;y+=4)box(10,.5,7,p.brass,x,y,36);}
 }else if(id==='carpenter'){
  for(let i=0;i<5;i++){const x=-48+i*24;box(2,6,2,p.darkWood,x,3,-40);box(2,6,2,p.darkWood,x+14,3,-40);box(18,.7,3,p.wood,x+7,6,-40);box(18,.4,1,p.brass,x+7,6.6,-40);}
  for(let row=0;row<4;row++)box(48,1.1,2.4,row%2?p.darkWood:p.wood,0,.7+row*1.15,42+row*2,0,.02,0);
 }else if(id==='scholar'){
  for(let i=0;i<5;i++)stack(-48+i*22,-42,4,12,8,[p.red,p.blue,p.green,p.darkWood,p.purple][i]);
  for(let i=0;i<7;i++){box(1.1,1.3,34,p.wood,-46+i*15,.65,40,0,0,(i%2)*.03);box(1.2,.12,34,p.brass,-46+i*15,1.35,40);}
  for(let i=0;i<16;i++)box(.55,1.5,.28,p.cream,-48+i*6,.75,-8,0,0,(i%3-1)*.06);
 }else if(id==='mechanic'){
  for(let i=0;i<6;i++){const x=-48+i*19;box(14,6,3,p.steel,x,3,-42);for(let y=1;y<5;y+=1.3){box(12,.16,3,p.black,x,y,-40.3);box(1.4,.22,.2,p.brass,x, y+.25,-40.1);}}
  for(let i=0;i<4;i++){const x=30+(i%2)*9,z=-34+Math.floor(i/2)*10;box(5,.8,5,p.rubber,x,.4,z);box(5,.8,5,p.rubber,x,1.25,z);}
  for(let i=0;i<10;i++)box(.35,4,.35,p.yellow,-48+i*10,2,42,0,0,(i%2)*.04);
 }else if(id==='breakfast'){
  // Gingham-table breakfast set: plate stacks, cereal cartons, mug shelves,
  // spoon trays and a raised syrup service island. All remain scenery-only.
  for(const [x,z,r] of [[-42,-38,7],[42,-38,8],[-42,38,7],[42,38,8]]){box(r*2,.55,r*2,p.cream,x,.28,z);box(r*1.55,.12,r*1.55,p.glass,x,.62,z);}
  for(let i=0;i<4;i++){const x=-48+i*25;box(9,14,5,p.cream,x,7,-44);box(9,1,5,p.red,x,14,-44);box(9,4,.2,p.yellow,x,7,-41.3);}
  for(let i=0;i<6;i++){box(3,4,3,p.cream,-45+i*17,2,42);box(3.4,.3,3.4,p.brass,-45+i*17,4.1,42);}
  for(let i=0;i<4;i++)box(18,.25,1.1,p.steel,-36+i*24,.18,16+(i%2)*4,0,0,(i%2)*.08);
  box(22,.3,16,p.orange,0,.1,-4);box(18,.12,12,p.yellow,0,.34,-4);
 }else if(id==='attic'){
  // Cardboard box tunnels and toy-brick-supported elevated rail viaduct.
  for(let i=0;i<5;i++){const x=-48+i*24;box(15,8,12,p.paper,x,4,-42);box(11,6,.3,p.darkWood,x,3.2,-35.8);box(11,6,.3,p.darkWood,x,3.2,-48.2);}
  for(let i=0;i<9;i++){const x=-48+i*12;for(let y=0;y<3;y++)box(5,1.4,5,[p.red,p.blue,p.yellow,p.green][(i+y)%4],x,y*1.4,40);box(9,.6,5,p.wood,x,4.5,40);}
  for(let i=0;i<6;i++){const x=-48+i*19;box(3,8,3,p.wood,x,4,4);box(18,.6,4,p.wood,x+7,8,4);}
  box(24,7,12,p.paper,48,3,-4);box(20,5,.25,p.darkWood,48,2.5,2.1);
 }
}
