import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createOpenWorldArchitecturePlan, getOpenWorldArchitecturePalette, getOpenWorldArchitectureWindowLayout, buildOpenWorldArchitecture } from '../src/openWorldArchitecture.js';
const roads=[{x:0,z:0,length:180,width:9.2,yaw:Math.PI/2},{x:0,z:110,length:140,width:9.2,yaw:0}];
const districts=[{id:'depot',kind:'garage',x:130,z:40},{id:'tower',kind:'tower',x:-130,z:40},{id:'garden',kind:'garden',x:130,z:-130},{id:'stunt',kind:'stunt',x:-130,z:-130}];
const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
test('architecture plan is deterministic and uses full-size building dimensions',()=>{
 const a=createOpenWorldArchitecturePlan({roads,districts,seed:9}),b=createOpenWorldArchitecturePlan({roads,districts,seed:9});
 assert.deepEqual(a,b);assert.ok(a.buildings.length>=8);
 assert.ok(a.buildings.every(item=>item.width>=13&&item.height>=7&&item.depth>=16));
});
test('building footprints maintain a road safety margin',()=>{
 const plan=createOpenWorldArchitecturePlan({roads,districts,seed:9});
 assert.ok(plan.buildings.every(item=>item.clearance>=7));
});
test('all eleven destinations have stable, visually distinct architecture palettes',()=>{
 const palettes=ids.map(id=>getOpenWorldArchitecturePalette(id));
 assert.equal(new Set(palettes.map(p=>[p.wall,p.stone,p.roof,p.warm].join(':'))).size,11);
 assert.equal(new Set(palettes.map(p=>p.roofStyle)).size,11);
 assert.equal(new Set(palettes.map(p=>p.windowStyle)).size,11);
 assert.equal(new Set(palettes.map(p=>p.massingStyle)).size,11);
 assert.ok(palettes.every(p=>typeof p.detailStyle==='string'));
 assert.ok(palettes.every(Object.isFrozen));
 assert.ok(palettes.every(p=>ids.includes(p.destinationId)));
});
test('destination palette survives the architecture planning and rendering handoff',()=>{
 const plan=createOpenWorldArchitecturePlan({roads,districts,seed:9,destinationId:'domino'});
 assert.equal(plan.destinationId,'domino');
 assert.deepEqual(plan.palette,getOpenWorldArchitecturePalette('domino'));
 const calls=[],materials=[];
 const count=buildOpenWorldArchitecture({plan,mat:(...args)=>{materials.push(args);return args[0];},addBox:(...args)=>calls.push(args)});
 assert.equal(count,plan.buildings.length);
 assert.ok(calls.length>0);
 assert.ok(calls.length>plan.buildings.length*8);
 assert.equal(materials[0][0],plan.palette.wall);
 assert.equal(materials[1][0],plan.palette.stone);
});
test('unknown destinations safely fall back to the default palette',()=>{
 assert.deepEqual(getOpenWorldArchitecturePalette('unknown'),getOpenWorldArchitecturePalette('desk'));
});
test('invalid plan inputs are rejected',()=>{
 assert.throws(()=>createOpenWorldArchitecturePlan({roads:null,districts}),TypeError);
 assert.throws(()=>createOpenWorldArchitecturePlan({roads,districts,seed:1.5}),TypeError);
});

test('main scene selects the map palette and forwards it through architecture LOD cells',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/openWorldArchitecture\.js\?v=build-589-landmark-architecture-1/);
 assert.match(source,/districts:openWorldLayout\.districts,destinationId:map\.id/);
 assert.match(source,/plan:\{buildings:cell\.buildings,palette:architecturePlan\.palette\}/);
});

test('all destinations receive deterministic, distinct window layouts with safe dimensions',()=>{
 const layouts=ids.map(id=>getOpenWorldArchitectureWindowLayout(id,24,12));
 assert.equal(new Set(layouts.map(layout=>layout[0].style)).size,11);
 assert.ok(layouts.every(layout=>layout.length>=2&&layout.every(w=>w.width>0&&w.height>0&&Math.abs(w.along)<12)));
 assert.deepEqual(getOpenWorldArchitectureWindowLayout('mechanic',24,12),getOpenWorldArchitectureWindowLayout('mechanic',24,12));
 assert.throws(()=>getOpenWorldArchitectureWindowLayout('desk',0,12),RangeError);
 assert.throws(()=>getOpenWorldArchitectureWindowLayout('desk',24,NaN),RangeError);
});
test('facade window identity follows the destination palette through streamed LOD cells',()=>{
 const plan=createOpenWorldArchitecturePlan({roads,districts,seed:9,destinationId:'mechanic'});
 const calls=[];
 buildOpenWorldArchitecture({plan:{buildings:plan.buildings,palette:plan.palette},mat:(...args)=>args[0],addBox:(...args)=>calls.push(args)});
 const glassCalls=calls.filter(args=>args[3]===plan.palette.glass);
 assert.equal(glassCalls.length,plan.buildings.length*2);
 assert.ok(glassCalls.every(args=>args[1]>0&&args[2]===.16));
});

test('all eleven destinations use distinct architectural massing silhouettes and scaled footprints',()=>{
 const plans=ids.map(id=>createOpenWorldArchitecturePlan({roads,districts,seed:9,destinationId:id}));
 assert.equal(new Set(plans.map(plan=>plan.palette.massingStyle)).size,11);
 assert.ok(plans.every(plan=>plan.buildings.length>=6));
 assert.ok(plans.every(plan=>plan.buildings.every(building=>building.massingStyle===plan.palette.massingStyle)));
 const signatures=plans.map(plan=>{const b=plan.buildings[0];return [b.width,b.depth,b.height].join(':');});
 assert.equal(new Set(signatures).size,11);
});
test('destination massing geometry is emitted through the existing batched box callback',()=>{
 const plan=createOpenWorldArchitecturePlan({roads,districts,seed:9,destinationId:'mechanic'});
 const calls=[];
 buildOpenWorldArchitecture({plan:{...plan,buildings:plan.buildings},mat:(...args)=>args[0],addBox:(...args)=>calls.push(args)});
 assert.ok(calls.length>plan.buildings.length*14);
 assert.ok(calls.every(call=>Number.isFinite(call[0])&&Number.isFinite(call[1])&&Number.isFinite(call[2])));
});
test('every architectural component and facade detail is raised to the sampled ground height',()=>{
 const plan=createOpenWorldArchitecturePlan({roads,districts,seed:12,destinationId:'mechanic'});
 const render=groundAt=>{const calls=[];buildOpenWorldArchitecture({plan,groundAt,mat:(...args)=>args[0],addBox:(...args)=>calls.push(args)});return calls;};
 const flat=render(()=>0),raised=render(()=>17.25);
 assert.equal(flat.length,raised.length);
 for(let i=0;i<flat.length;i++){assert.ok(Math.abs((raised[i][5]-flat[i][5])-17.25)<1e-9,'building component '+i+' follows terrain base');for(const index of [0,1,2,3,4,6,7,8,9])assert.equal(raised[i][index],flat[i][index]);}
});
test('main passes terrain height into streamed building detail and distant proxies',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/groundAt:\(x,z\)=>sampleOpenWorldGroundHeight\(x,z\)/);
 assert.match(source,/building\.height\*\.36\+sampleOpenWorldGroundHeight\(building\.x,building\.z\)/);
});
