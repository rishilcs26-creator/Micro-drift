import test from 'node:test';
import assert from 'node:assert/strict';
import {buildReferenceProps,getReferencePropCount} from '../src/referencePropSystem.js';

test('breakfast reference dressing builds a layered cereal carton, syrup bottle and ceramic plate stack',()=>{
 const boxes=[];const count=buildReferenceProps({id:'breakfast',addBox:(...args)=>boxes.push(args),mat:(color,roughness,metalness)=>({color,roughness,metalness})});
 assert.equal(count,getReferencePropCount('breakfast'));
 assert.ok(count>=18);
 assert.ok(boxes.some(b=>b[0]>=8&&b[1]>=14),'large carton body');
 assert.ok(boxes.some(b=>b[3].color===0x7c421f),'syrup bottle body');
 assert.ok(boxes.filter(b=>b[3].color===0xe9e4d9||b[3].color===0xfaf7ef).length>=2,'stacked plates');
});
test('attic reference dressing builds corrugated cardboard, a reinforced ramp and coloured brick piers',()=>{
 const boxes=[];const count=buildReferenceProps({id:'attic',addBox:(...args)=>boxes.push(args),mat:(color,roughness,metalness)=>({color,roughness,metalness})});
 assert.equal(count,getReferencePropCount('attic'));
 assert.ok(boxes.length>=45);
 assert.ok(boxes.some(b=>b[0]===18&&b[1]===9),'cardboard tunnel');
 assert.ok(boxes.some(b=>b[0]===28&&b[2]===9),'ramp deck');
 assert.ok(boxes.some(b=>b[3].color===0xc93b32)&&boxes.some(b=>b[3].color===0x3269bb),'multi-colour brick supports');
});
test('other destinations remain unchanged until their reference-specific assemblies are authored',()=>{
 const boxes=[];assert.equal(buildReferenceProps({id:'watch',addBox:(...args)=>boxes.push(args),mat:()=>({})}),0);assert.equal(boxes.length,0);
});
