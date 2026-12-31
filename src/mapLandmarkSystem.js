// Destination-specific structural set dressing. Coordinates are authored in
// each map's local layout; buildWorld expands their positions, not their size,
// so props stay correctly proportioned against the player's car.
import {IMPORTED_MAPS} from './maps.js?v=msp-imported-destinations-1';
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
export function getDestinationLandmarkSpec(id){const key=LANDMARKS[id]?id:(IMPORTED_MAPS[id]?.openWorldTemplate||id);return LANDMARKS[key]||LANDMARKS.desk;}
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
 // Fine-scale construction pass: visible edge bands, fasteners, labels and
 // repeated hardware make the large props read as assembled real objects,
 // rather than single primitive blocks. These are scenery-only meshes.
 const metal=p.brass, dark=p.black, paper=p.paper;
 const addDetail=(x,y,z,w,h,d,m=metal,ry=0)=>box(w,h,d,m,x,y,z,0,ry,0);
 const addFastenerRow=(x,z,count,spacing,y=.9)=>{for(let i=0;i<count;i++){addDetail(x+(i-(count-1)/2)*spacing,y,z,.22,.16,.22,dark);addDetail(x+(i-(count-1)/2)*spacing,y+.09,z,.09,.06,.09,metal);}};
 const edgeBand=(x,z,w,d,y=.18,m=metal)=>{addDetail(x,y,z-d/2,w,.12,.16,m);addDetail(x,y,z+d/2,w,.12,.16,m);addDetail(x-w/2,y,z,.16,.12,d,m);addDetail(x+w/2,y,z,.16,.12,d,m);};
 if(id==='desk'){
  for(let i=0;i<6;i++){const x=-44+i*17;edgeBand(x,-35,7,4,.12,p.darkWood);addFastenerRow(x,-32.7,3,2,.55);addDetail(x,1.1,-29.5,2.4,.12,.12,paper);}
  for(let i=0;i<12;i++)addDetail(-45+i*8,.04,46,.18,.08,3,i%2?metal:dark,(i%2)*.025);
 }else if(id==='pencil'){
  for(let i=0;i<9;i++){const x=-46+i*10;addDetail(x,1.28,-28,.82,.18,1.4,p.cream);addDetail(x,1.42,-28,.22,.12,.3,p.red);}
  for(let i=0;i<8;i++)addFastenerRow(-43+i*12,39,2,1.1,.35);
 }else if(id==='domino'){
  for(let i=0;i<8;i++){const x=-46+i*13;addDetail(x,5.12,-36.7,.18,.34,.08,metal);addDetail(x,4.2,-36.7,.7,.12,.16,paper);}
  for(let i=0;i<10;i++){addDetail(-45+i*10,1.05,44,.55,.18,.55,p.red);addDetail(-45+i*10,1.16,44,.2,.08,.2,paper);}
 }else if(id==='watch'){
  for(let i=0;i<4;i++){const x=-48+i*32;edgeBand(x,-40,14,14,.52,p.brass);for(let j=0;j<8;j++)addDetail(x+Math.cos(j*Math.PI/4)*6,.9,-40+Math.sin(j*Math.PI/4)*6,.28,.22,.28,dark);}
  for(let i=0;i<12;i++)addDetail(-42+i*7,.18,44,.35,.22,.35,metal);
 }else if(id==='painter'){
  for(let i=0;i<5;i++){const x=-48+i*23;addDetail(x+6,7.1,-39.8,10,.18,.12,metal);for(let j=0;j<5;j++)addDetail(x+2+j*2,1.1,42,.7,.12,1.2,[p.red,p.blue,p.yellow,p.green,p.purple][j]);}
  for(let i=0;i<10;i++)addDetail(-45+i*10,.18,47,.42,.18,.42,dark);
 }else if(id==='vinyl'){
  for(let row=0;row<3;row++)for(let i=0;i<6;i++){const x=-48+i*18,z=-42+row*9;addDetail(x,5.2,z-.9,13,.16,.12,metal);for(let j=0;j<5;j++)addDetail(x-5+j*2.5,4.7,z-.55,.16,.28,.12,paper);}
  for(let i=0;i<16;i++)addDetail(-45+i*6,.16,46,.3,.12,.3,i%2?metal:dark);
 }else if(id==='carpenter'){
  for(let i=0;i<5;i++){const x=-48+i*24;addFastenerRow(x+7,-37,5,2,6.7);addDetail(x+7,6.9,-39,14,.16,.16,metal);}
  for(let i=0;i<8;i++)addDetail(-42+i*12,.25,48,1.4,.18,.35,p.yellow);
 }else if(id==='scholar'){
  for(let i=0;i<5;i++){const x=-48+i*22;for(let j=0;j<4;j++)addDetail(x-4+j*2.6,3.8,-37,.16,.22,.18,paper);}
  for(let i=0;i<7;i++){addDetail(-46+i*15,1.5,23,.18,.18,28,metal);addDetail(-46+i*15,1.62,23,.4,.1,.4,p.yellow);}
 }else if(id==='mechanic'){
  for(let i=0;i<6;i++){const x=-48+i*19;for(let y=1;y<5;y+=1.3){addDetail(x-4,y,-40,.45,.28,.2,p.yellow);addDetail(x+4,y,-40,.45,.28,.2,p.red);}addFastenerRow(x,-40,4,3,5.5);}
  for(let i=0;i<12;i++)addDetail(-46+i*8,.18,46,.45,.22,.45,metal);
 }else if(id==='breakfast'){
  for(const [x,z] of [[-42,-38],[42,-38],[-42,38],[42,38]]){edgeBand(x,z,12,12,.76,p.brass);addDetail(x,1.05,z,2.2,.12,2.2,paper);}
  for(let i=0;i<4;i++){const x=-48+i*25;addDetail(x,14.65,-41.2,6,.18,.16,metal);addDetail(x-2.7,8,-41.15,.35,5,.18,p.red);addDetail(x+2.7,8,-41.15,.35,5,.18,p.red);}
  for(let i=0;i<6;i++)addDetail(-45+i*17,4.28,44,2.1,.12,.22,p.brass);
 }else if(id==='attic'){
  for(let i=0;i<5;i++){const x=-48+i*24;edgeBand(x,-42,14,11,.16,p.darkWood);for(let j=0;j<6;j++)addDetail(x-5+j*2,4.4,-35.7,.28,.12,.12,paper);}
  for(let i=0;i<9;i++){const x=-48+i*12;for(let j=0;j<4;j++)addDetail(x-1.8+j*1.2,4.58,42,.22,.12,.22,metal);}
 }

 // Architectural assembly pass: two destination-styled workshop pavilions
 // turn scattered props into coherent miniature places. Roofs, fascia,
 // posts, glazing, sill rails and repeated roof battens are scenery only.
 const architecture={
  desk:{frame:p.darkWood,roof:p.wood,trim:p.brass,wall:p.paper,accent:p.blue,form:'gable'},
  pencil:{frame:p.red,roof:p.yellow,trim:p.blue,wall:p.cream,accent:p.red,form:'flat'},
  domino:{frame:p.darkWood,roof:p.red,trim:p.cream,wall:p.paper,accent:p.blue,form:'gable'},
  watch:{frame:p.steel,roof:p.darkWood,trim:p.brass,wall:p.glass,accent:p.yellow,form:'gable'},
  painter:{frame:p.wood,roof:p.purple,trim:p.yellow,wall:p.cream,accent:p.red,form:'shed'},
  vinyl:{frame:p.black,roof:p.purple,trim:p.brass,wall:p.glass,accent:p.orange,form:'flat'},
  carpenter:{frame:p.darkWood,roof:p.wood,trim:p.brass,wall:p.paper,accent:p.green,form:'gable'},
  scholar:{frame:p.darkWood,roof:p.green,trim:p.brass,wall:p.paper,accent:p.blue,form:'gable'},
  mechanic:{frame:p.steel,roof:p.black,trim:p.yellow,wall:p.glass,accent:p.red,form:'flat'},
  breakfast:{frame:p.wood,roof:p.red,trim:p.cream,wall:p.glass,accent:p.yellow,form:'shed'},
  attic:{frame:p.darkWood,roof:p.paper,trim:p.orange,wall:p.cream,accent:p.blue,form:'gable'}
 }[id]||{frame:p.darkWood,roof:p.wood,trim:p.brass,wall:p.paper,accent:p.blue,form:'gable'};
 const buildPavilion=(cx,cz,variant=0)=>{
  const w=variant?10.5:9.2,d=variant?8.2:7.2,h=6.6;
  const x0=cx-w/2,z0=cz-d/2;
  box(w,.32,d,p.darkWood,cx,.16,cz);
  box(w-.45,.12,d-.45,architecture.wall,cx,.39,cz);
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const px=cx+sx*(w/2-.32),pz=cz+sz*(d/2-.32);
   box(.38,h,.38,architecture.frame,px,h/2+.42,pz);
   box(.58,.2,.58,architecture.trim,px,.62,pz);
   box(.52,.16,.52,architecture.trim,px,h+.34,pz);
  }
  // Continuous perimeter beams and a deep front fascia give the structure
  // real joinery depth instead of a single roof-shaped box.
  box(w,.38,.42,architecture.frame,cx,h+.02,cz-d/2+.22);
  box(w,.34,.34,architecture.frame,cx,h+.02,cz+d/2-.22);
  box(.38,.34,d-.4,architecture.frame,cx-w/2+.2,h+.02,cz);
  box(.38,.34,d-.4,architecture.frame,cx+w/2-.2,h+.02,cz);
  if(architecture.form==='gable'){
   box(w*.58,.3,d+.45,architecture.roof,cx-w*.21,h+.42,cz,0,0,-.38);
   box(w*.58,.3,d+.45,architecture.roof,cx+w*.21,h+.42,cz,0,0,.38);
   box(.32,.48,d+.58,architecture.trim,cx,h+.93,cz);
  }else if(architecture.form==='shed'){
   box(w+.35,.38,d+.55,architecture.roof,cx,h+.58,cz,0,0,-.12);
   box(w+.5,.18,.28,architecture.trim,cx,h+.82,cz-d/2);
  }else if(architecture.form==='flat'){
   box(w+.4,.48,d+.45,architecture.roof,cx,h+.48,cz);
   box(w+.55,.18,.28,architecture.trim,cx,h+.78,cz-d/2);
   box(w+.55,.18,.28,architecture.trim,cx,h+.78,cz+d/2);
  }
  // Open front, glazed side bays and repeated timber/metal mullions.
  for(const side of [-1,1]){
   const px=cx+side*(w/2-.22);
   box(.14,2.55,d-1.1,architecture.wall,px,2.0,cz);
   for(let j=0;j<4;j++)box(.18,2.9,.16,architecture.trim,px,2.0,cz-d*.34+j*d*.22);
   box(.22,.18,d-.8,architecture.trim,px,3.45,cz);
   box(.22,.18,d-.8,architecture.trim,px,.72,cz);
  }
  for(let j=0;j<6;j++){
   const bx=cx-w*.42+j*w*.168;
   box(.09,.12,d-.8,architecture.trim,bx,h+.15,cz);
  }
  box(w*.72,.62,.16,architecture.accent,cx,h-.65,cz-d/2-.03);
  box(w*.54,.12,.2,architecture.trim,cx,h-.65,cz-d/2-.13);
  for(let j=0;j<5;j++)box(.16,.12,.18,architecture.trim,cx-w*.2+j*w*.1,h-.65,cz-d/2-.16);
  // Small corner gussets and base rails finish the structural silhouette.
  for(const side of [-1,1]){
   box(1.25,.18,.22,architecture.trim,cx+side*(w/2-.7),1.05,cz-d/2+.42,0,0,side*.22);
   box(.22,.18,1.15,architecture.trim,cx+side*(w/2-.42),1.05,cz-d/2+.8,side*.2);
  }
 };
 buildPavilion(-46,-40,0);
 buildPavilion(46,40,1);
}
