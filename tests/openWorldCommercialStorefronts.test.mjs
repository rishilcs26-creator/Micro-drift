import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldCommercialStorefrontPlan} from '../src/openWorldCommercialStorefronts.js';
const buildings=[
 {kind:'market',x:12,z:24,yaw:0,width:18,depth:16,height:9},
 {kind:'market',x:-20,z:70,yaw:Math.PI/2,width:16,depth:14,height:8},
 {kind:'residential',x:0,z:0,yaw:1,width:14,depth:12,height:7}
];
test('creates deterministic two-bay storefronts only for market buildings',()=>{
 const a=createOpenWorldCommercialStorefrontPlan(buildings),b=createOpenWorldCommercialStorefrontPlan(buildings);
 assert.deepEqual(a,b);assert.equal(a.storefrontCount,2);
 assert.equal(a.storefronts[0].displays.length,2);assert.equal(a.storefronts[0].piers.length,3);
});
test('facade dimensions remain bounded and follow building orientation',()=>{
 const [north,east]=createOpenWorldCommercialStorefrontPlan(buildings).storefronts;
 assert.equal(north.yaw,0);assert.equal(east.yaw,Math.PI/2);
 assert.ok(north.signWidth<=north.width*.72);
 assert.ok(north.displays.every(w=>w.width>0&&w.height>0&&w.centerY>0));
});
test('caps placements and rejects invalid settings or malformed buildings',()=>{
 assert.equal(createOpenWorldCommercialStorefrontPlan(buildings,{maxStorefronts:1}).storefrontCount,1);
 assert.throws(()=>createOpenWorldCommercialStorefrontPlan(buildings,{maxStorefronts:161}),RangeError);
 assert.throws(()=>createOpenWorldCommercialStorefrontPlan(buildings,{frontInset:2}),RangeError);
 assert.equal(createOpenWorldCommercialStorefrontPlan([{...buildings[0],x:NaN}]).storefrontCount,0);
});
test('runtime integrates storefront glazing, signage and masonry piers',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldCommercialStorefrontPlan/);
 assert.match(main,/storefrontGlass/);assert.match(main,/storefrontSign/);
 assert.match(main,/storefrontPier/);
});
