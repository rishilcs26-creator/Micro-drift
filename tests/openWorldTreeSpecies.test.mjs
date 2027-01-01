import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTreeSpeciesPlan,getOpenWorldTreeSpeciesProfile} from '../src/openWorldTreeSpecies.js';
import {readFile} from 'node:fs/promises';
const trees=Array.from({length:90},(_,i)=>({x:i*4,z:i%7*9,scale:.8+i%5*.1,rotation:i*.13,variant:i%3}));
test('all three canopy species are grouped without losing valid trees',()=>{const p=createOpenWorldTreeSpeciesPlan({trees});assert.equal(p.count,90);assert.deepEqual(p.groups.map(g=>g.length),[30,30,30]);});
test('destination palettes are stable and vary between regions',()=>{const a=createOpenWorldTreeSpeciesPlan({trees,destinationId:'watch'}),b=createOpenWorldTreeSpeciesPlan({trees,destinationId:'watch'}),c=createOpenWorldTreeSpeciesPlan({trees,destinationId:'pencil'});assert.deepEqual(a,b);assert.notEqual(a.groups[0][0].color,c.groups[0][0].color);});
test('invalid tree records are ignored and unknown destinations fall back safely',()=>{const p=createOpenWorldTreeSpeciesPlan({trees:[...trees,null,{x:NaN,z:0,scale:1,rotation:0}],destinationId:'unknown'});assert.equal(p.count,90);assert.equal(p.groups[0][0].color,0x38543a);});
test('empty input produces immutable empty species groups',()=>{const p=createOpenWorldTreeSpeciesPlan({trees:[]});assert.equal(p.count,0);assert.deepEqual(p.groups,[[],[],[]]);assert.ok(Object.isFrozen(p)&&Object.isFrozen(p.groups));});

test('all destinations have authored canopy silhouettes and tree proportions',()=>{
 const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
 const profiles=ids.map(id=>getOpenWorldTreeSpeciesProfile(id));
 const signatures=profiles.map(p=>JSON.stringify([p.canopyShapes,p.canopyRadii,p.canopyHeights,p.trunkHeight]));
 assert.equal(new Set(signatures).size,11);
 assert.ok(profiles.every(p=>p.canopyShapes.length===3&&p.canopyRadii.every(v=>v>0)&&p.canopyHeights.every(v=>v>0)));
 assert.ok(profiles.every(p=>p.trunkHeight>=4&&p.trunkHeight<=11));
 assert.ok(profiles.every(Object.isFrozen));
});
test('species plan carries immutable destination geometry profile',()=>{
 const plan=createOpenWorldTreeSpeciesPlan({trees,destinationId:'carpenter'});
 assert.equal(plan.profile.destinationId,'carpenter');
 assert.deepEqual(plan.profile.canopyShapes,['conifer','conifer','irregular']);
 assert.ok(Object.isFrozen(plan.profile.canopyShapes));
});
test('main scene builds tree geometry and placements from destination species profiles',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/new THREE\.CylinderGeometry\(treeSpecies\.profile\.trunkRadiusTop,treeSpecies\.profile\.trunkRadiusBottom,treeSpecies\.profile\.trunkHeight,6\)/);
 assert.match(source,/treeSpecies\.profile\.canopyShapes\.map/);
 assert.match(source,/treeSpecies\.profile\.canopyHeights\[variant\]/);
});

test('species grouping preserves the terrain-conforming ground datum for canopy placement',()=>{
 const sampled=trees.map((tree,index)=>({...tree,y:index*0.375}));
 const plan=createOpenWorldTreeSpeciesPlan({trees:sampled,destinationId:'watch'});
 for(const group of plan.groups)for(const tree of group){const source=sampled.find(item=>item.x===tree.x&&item.z===tree.z);assert.ok(source);assert.equal(tree.y,source.y);}
});
test('legacy species records without sampled height receive a finite fallback datum',()=>{
 const plan=createOpenWorldTreeSpeciesPlan({trees:[{x:1,z:2,scale:1,rotation:0,variant:0}]});
 assert.equal(plan.groups[0][0].y,0);
});
test('main canopy transforms use the shared sampled ground datum instead of re-sampling terrain',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/treeTransform\.position\.set\(tree\.x,tree\.y\+treeSpecies\.profile\.canopyHeights\[variant\]\*tree\.scale,tree\.z\)/);
 assert.doesNotMatch(source,/const ground=sampleOpenWorldGroundHeight\(tree\.x,tree\.z\)/);
});
