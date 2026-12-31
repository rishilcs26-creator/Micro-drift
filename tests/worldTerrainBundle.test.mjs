import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorldTerrainBundle } from '../src/worldTerrainBundle.js';

test('world terrain bundle composes existing base and detail heights without mutating either source',()=>{
 const base=(x,z)=>x+z,detail=(x,z)=>Math.hypot(x,z)+4;
 const bundle=createWorldTerrainBundle({mapId:'agumbe',baseHeightAt:base,detailHeightAt:detail});
 assert.equal(bundle.mapId,'agumbe');assert.equal(bundle.heightAt(3,4),9);
 assert.equal(base(3,4),7);assert.equal(detail(3,4),9);assert.equal(bundle.disposed,false);
});
test('world terrain bundle preserves valid terrain when one optional detail sample is unavailable',()=>{
 const bundle=createWorldTerrainBundle({mapId:'bigsur',baseHeightAt:()=>12,detailHeightAt:()=>null});
 assert.equal(bundle.heightAt(0,0),12);
});
test('world terrain bundle rejects invalid coordinates and invalid sampler contracts',()=>{
 const bundle=createWorldTerrainBundle({mapId:'waikiki01',baseHeightAt:()=>8});
 assert.equal(bundle.heightAt(NaN,0),null);assert.equal(bundle.heightAt(0,Infinity),null);
 assert.throws(()=>createWorldTerrainBundle({mapId:'',baseHeightAt:()=>0}),/map id/);
 assert.throws(()=>createWorldTerrainBundle({mapId:'x',baseHeightAt:3}),/samplers/);
});
test('world terrain bundle releases owned staged resources exactly once and stops sampling after disposal',()=>{
 const calls=[],resources=[{dispose:()=>calls.push('first')},{dispose:()=>calls.push('second')}];
 const bundle=createWorldTerrainBundle({mapId:'waikiki07',baseHeightAt:()=>2,resources});
 assert.equal(bundle.resourceCount,2);assert.equal(bundle.dispose(),true);assert.equal(bundle.dispose(),false);
 assert.deepEqual(calls,['second','first']);assert.equal(bundle.heightAt(0,0),null);assert.equal(bundle.disposed,true);assert.equal(bundle.resourceCount,0);
});

test('world terrain bundle validates and deduplicates resource ownership',()=>{
 assert.throws(()=>createWorldTerrainBundle({mapId:'agumbe',baseHeightAt:()=>1,resources:[{}]}),/expose dispose/);
 let calls=0;const resource={dispose(){calls++;}};
 const bundle=createWorldTerrainBundle({mapId:'agumbe',baseHeightAt:()=>1,resources:[resource,resource]});
 assert.equal(bundle.resourceCount,1);bundle.dispose();assert.equal(calls,1);
});
test('terrain disposal attempts every resource in reverse order and reports failures',()=>{
 const calls=[],bundle=createWorldTerrainBundle({mapId:'waikiki03',baseHeightAt:()=>1,resources:[
  {dispose(){calls.push('first');}},
  {dispose(){calls.push('broken');throw Error('broken terrain resource');}},
  {dispose(){calls.push('last');}}
 ]});
 assert.throws(()=>bundle.dispose(),AggregateError);
 assert.deepEqual(calls,['last','broken','first']);assert.equal(bundle.disposed,true);assert.equal(bundle.resourceCount,0);
 assert.equal(bundle.dispose(),false);
});
