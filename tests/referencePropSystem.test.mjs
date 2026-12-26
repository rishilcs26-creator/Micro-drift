import test from 'node:test';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const source=await readFile(new URL('../src/referencePropSystem.js',import.meta.url),'utf8');
const {buildReferenceProps,getReferencePropCount}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));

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

test('watchmaker reference dressing contains a brass movement, drawers and precision tools',()=>{
 const boxes=[];const count=buildReferenceProps({id:'watch',addBox:(...args)=>boxes.push(args),mat:(color,roughness,metalness)=>({color,roughness,metalness})});
 assert.equal(count,getReferencePropCount('watch'));assert.ok(count>=35);
 assert.ok(boxes.some(b=>b[0]===18&&b[2]===16),'watch movement plate');
 assert.ok(boxes.some(b=>b[1]===9&&b[2]===7),'drawer cabinet');
 assert.ok(boxes.some(b=>b[3].color===0x62696c),'steel precision tools');
});
test('painter studio reference dressing has framed canvases, paint tubes and a mixing palette',()=>{
 const boxes=[];const count=buildReferenceProps({id:'painter',addBox:(...args)=>boxes.push(args),mat:(color,roughness,metalness)=>({color,roughness,metalness})});
 assert.equal(count,getReferencePropCount('painter'));assert.ok(count>=45);
 assert.ok(boxes.filter(b=>b[0]===19&&b[1]===12).length===3,'three framed canvases');
 assert.ok(boxes.some(b=>b[0]===3.2&&b[2]===4.2),'paint tubes');
 assert.ok(boxes.some(b=>b[0]===24&&b[2]===17),'mixing island');
});
test('vinyl shelf reference dressing has a layered record, cassette rack and speaker stack',()=>{
 const boxes=[];const count=buildReferenceProps({id:'vinyl',addBox:(...args)=>boxes.push(args),mat:(color,roughness,metalness)=>({color,roughness,metalness})});
 assert.equal(count,getReferencePropCount('vinyl'));assert.ok(count>=35);
 assert.ok(boxes.some(b=>b[0]===28&&b[2]===28),'record platter');
 assert.ok(boxes.some(b=>b[0]===38&&b[1]===9),'cassette shelf');
 assert.ok(boxes.some(b=>b[0]===13&&b[1]===22),'speaker cabinet');
});


test('desk reference dressing adds notebook stack, binder clip, fountain pen and paper terraces',()=>{const b=[];const n=buildReferenceProps({id:'desk',addBox:(...a)=>b.push(a),mat:(color,roughness,metalness)=>({color,roughness,metalness})});assert.equal(n,getReferencePropCount('desk'));assert.ok(n>=30);assert.ok(b.some(x=>x[0]===20&&x[2]===15));assert.ok(b.some(x=>x[0]===8&&x[3].color===0x252729));assert.ok(b.some(x=>x[0]===2.1&&x[2]===24));});
test('pencil reference dressing adds sharpened pencil, erasers, ruler gantry and drawers',()=>{const b=[];const n=buildReferenceProps({id:'pencil',addBox:(...a)=>b.push(a),mat:(color,roughness,metalness)=>({color,roughness,metalness})});assert.equal(n,getReferencePropCount('pencil'));assert.ok(n>=30);assert.ok(b.some(x=>x[0]===5.8&&x[2]===31));assert.ok(b.some(x=>x[0]===19&&x[1]===6));assert.ok(b.some(x=>x[0]===52&&x[2]===3.8));});
test('domino reference dressing adds individual tiles, raised bridge and reinforced ramp',()=>{const b=[];const n=buildReferenceProps({id:'domino',addBox:(...a)=>b.push(a),mat:(color,roughness,metalness)=>({color,roughness,metalness})});assert.equal(n,getReferencePropCount('domino'));assert.ok(n>=50);assert.ok(b.some(x=>x[0]===4.2&&x[1]===14));assert.ok(b.some(x=>x[0]===34&&x[2]===8));assert.ok(b.some(x=>x[0]===34&&x[2]===12));});

test('carpenter workbench has timber clamping bench, toolboard and drawer bank',()=>{const b=[];const n=buildReferenceProps({id:'carpenter',addBox:(...a)=>b.push(a),mat:(color,roughness,metalness)=>({color,roughness,metalness})});assert.equal(n,getReferencePropCount('carpenter'));assert.ok(n>=25);assert.ok(b.some(x=>x[0]===66&&x[2]===38));assert.ok(b.some(x=>x[0]===54&&x[1]===22));});
test('scholar study has leather-bound books, open folio and brass reading lamp',()=>{const b=[];const n=buildReferenceProps({id:'scholar',addBox:(...a)=>b.push(a),mat:(color,roughness,metalness)=>({color,roughness,metalness})});assert.equal(n,getReferencePropCount('scholar'));assert.ok(n>=30);assert.ok(b.some(x=>x[0]===15&&x[1]===3.2));assert.ok(b.some(x=>x[0]===30&&x[2]===22));});
test('mechanic workbench has two-post lift, rolling tool chest, tyres and engine display',()=>{const b=[];const n=buildReferenceProps({id:'mechanic',addBox:(...a)=>b.push(a),mat:(color,roughness,metalness)=>({color,roughness,metalness})});assert.equal(n,getReferencePropCount('mechanic'));assert.ok(n>=30);assert.ok(b.some(x=>x[0]===90&&x[2]===4));assert.ok(b.some(x=>x[0]===27&&x[1]===18));assert.ok(b.some(x=>x[0]===18&&x[1]===10));});
