import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTreeSpeciesPlan} from '../src/openWorldTreeSpecies.js';
const trees=Array.from({length:90},(_,i)=>({x:i*4,z:i%7*9,scale:.8+i%5*.1,rotation:i*.13,variant:i%3}));
test('all three canopy species are grouped without losing valid trees',()=>{const p=createOpenWorldTreeSpeciesPlan({trees});assert.equal(p.count,90);assert.deepEqual(p.groups.map(g=>g.length),[30,30,30]);});
test('destination palettes are stable and vary between regions',()=>{const a=createOpenWorldTreeSpeciesPlan({trees,destinationId:'watch'}),b=createOpenWorldTreeSpeciesPlan({trees,destinationId:'watch'}),c=createOpenWorldTreeSpeciesPlan({trees,destinationId:'pencil'});assert.deepEqual(a,b);assert.notEqual(a.groups[0][0].color,c.groups[0][0].color);});
test('invalid tree records are ignored and unknown destinations fall back safely',()=>{const p=createOpenWorldTreeSpeciesPlan({trees:[...trees,null,{x:NaN,z:0,scale:1,rotation:0}],destinationId:'unknown'});assert.equal(p.count,90);assert.equal(p.groups[0][0].color,0x38543a);});
test('empty input produces immutable empty species groups',()=>{const p=createOpenWorldTreeSpeciesPlan({trees:[]});assert.equal(p.count,0);assert.deepEqual(p.groups,[[],[],[]]);assert.ok(Object.isFrozen(p)&&Object.isFrozen(p.groups));});
