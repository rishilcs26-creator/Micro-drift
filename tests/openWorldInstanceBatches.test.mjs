import test from 'node:test';
import assert from 'node:assert/strict';
import { partitionOpenWorldInstances } from '../src/openWorldInstanceBatches.js';

test('spatial batches cover every instance exactly once',()=>{
 const items=Array.from({length:1000},(_,i)=>({id:i,x:(i%40-20)*137,z:(Math.floor(i/40)-12)*173}));
 const cells=partitionOpenWorldInstances(items,{cellSize:500});
 const flattened=cells.flatMap(cell=>cell.items);
 assert.equal(flattened.length,items.length);
 assert.deepEqual(new Set(flattened.map(item=>item.id)),new Set(items.map(item=>item.id)));
 assert.ok(cells.length>1);
});

test('cell assignment is deterministic and ordered by row then column',()=>{
 const items=[{id:'b',x:510,z:10},{id:'a',x:-1,z:0},{id:'c',x:10,z:510},{id:'d',x:10,z:10}];
 const first=partitionOpenWorldInstances(items,{cellSize:500});
 const second=partitionOpenWorldInstances([...items].reverse(),{cellSize:500});
 assert.deepEqual(first.map(cell=>cell.key),second.map(cell=>cell.key));
 assert.deepEqual(first.map(cell=>[cell.z,cell.x]),[[0,-1],[0,0],[0,1],[1,0]]);
});

test('custom coordinate accessors and boundaries are handled correctly',()=>{
 const cells=partitionOpenWorldInstances([{p:[500,0]},{p:[499.99,0]}],{cellSize:500,getX:item=>item.p[0],getZ:item=>item.p[1]});
 assert.equal(cells.length,2);
 assert.equal(cells.reduce((n,cell)=>n+cell.items.length,0),2);
});

test('invalid inputs fail clearly',()=>{
 assert.throws(()=>partitionOpenWorldInstances(null),/array/);
 assert.throws(()=>partitionOpenWorldInstances([],{cellSize:1}),/cell size/);
 assert.throws(()=>partitionOpenWorldInstances([{x:NaN,z:0}]),/finite/);
});


test('large regional fields stay spatially bounded without losing instances',()=>{
 const items=Array.from({length:20000},(_,i)=>({id:i,x:((i*7919)%10000)-5000,z:((i*3571)%10000)-5000}));
 const cells=partitionOpenWorldInstances(items,{cellSize:500});
 assert.ok(cells.length>100);
 assert.ok(cells.every(cell=>cell.items.length>0&&cell.items.every(item=>Math.floor(item.x/500)===cell.x&&Math.floor(item.z/500)===cell.z)));
 assert.equal(cells.reduce((sum,cell)=>sum+cell.items.length,0),20000);
});


test('spatial partition rejects finite coordinates that overflow safe cell indices',()=>{
 for(const position of [{x:Number.MAX_VALUE,z:0},{x:0,z:-Number.MAX_VALUE}]){
  assert.throws(()=>partitionOpenWorldInstances([position]),/safe spatial cell index range/);
 }
});

test('spatial partition accepts the outer safe cell-index boundary',()=>{
 const maxCell=Number.MAX_SAFE_INTEGER;
 const cellSize=32;
 const x=maxCell*cellSize;
 assert.doesNotThrow(()=>partitionOpenWorldInstances([{x,z:0}],{cellSize}));
});
