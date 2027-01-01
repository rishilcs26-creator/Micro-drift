import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldMarketAwningPlan} from '../src/openWorldMarketAwnings.js';
const storefronts=[
 {yaw:0,frontOffset:8,displays:[{along:-4,width:4,height:3,centerY:4},{along:4,width:4,height:3,centerY:4}]},
 {yaw:Math.PI/2,frontOffset:7,displays:[{along:-3,width:3.5,height:2.8,centerY:3.8},{along:3,width:3.5,height:2.8,centerY:3.8}]},
 {yaw:0,frontOffset:6,displays:[]}
];
test('plans deterministic awnings for each market display window',()=>{
 const a=createOpenWorldMarketAwningPlan(storefronts),b=createOpenWorldMarketAwningPlan(storefronts);
 assert.deepEqual(a,b);assert.equal(a.awningCount,4);
 assert.ok(a.awnings.every(x=>x.stripeCount===5&&x.kind==='market-window-awning'));
});
test('inherits facade offsets and creates bounded paired shade dimensions',()=>{
 const [a,b]=createOpenWorldMarketAwningPlan(storefronts).awnings;
 assert.equal(a.frontOffset,8.72);assert.equal(b.frontOffset,8.72);
 assert.equal(a.width,4.5);assert.equal(a.depth,1.05);
 assert.ok(a.centerY>4);
});
test('respects awning caps and ignores malformed display records',()=>{
 assert.equal(createOpenWorldMarketAwningPlan(storefronts,{maxAwnings:2}).awningCount,2);
 assert.equal(createOpenWorldMarketAwningPlan([{yaw:0,frontOffset:2,displays:[{along:0,width:0,height:2,centerY:2}]}]).awningCount,0);
 assert.throws(()=>createOpenWorldMarketAwningPlan(storefronts,{maxAwnings:321}),RangeError);
 assert.throws(()=>createOpenWorldMarketAwningPlan(storefronts,{stripeCount:2}),RangeError);
});
test('runtime wires awnings into the static storefront detail pass',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldMarketAwningPlan/);
 assert.match(main,/awningFabricA/);assert.match(main,/awningSupport/);
});
