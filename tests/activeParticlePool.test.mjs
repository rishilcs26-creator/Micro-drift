import test from 'node:test';
import assert from 'node:assert/strict';
import {createActiveParticleIndexPool} from '../src/activeParticlePool.js';

test('active particle index pool tracks only live slots and rejects duplicate activation',()=>{
 const pool=createActiveParticleIndexPool(4);
 assert.equal(pool.activeCount,0);
 assert.equal(pool.activate(2),true);
 assert.equal(pool.activate(2),false);
 assert.equal(pool.activate(0),true);
 assert.equal(pool.activeCount,2);
 assert.equal(pool.isActive(2),true);
 assert.equal(pool.indexAt(0),2);
 assert.equal(pool.indexAt(1),0);
});

test('swap-delete removes expired slots without losing the moved live slot',()=>{
 const pool=createActiveParticleIndexPool(5);
 [0,2,4].forEach(index=>pool.activate(index));
 assert.equal(pool.remove(2),true);
 assert.equal(pool.activeCount,2);
 assert.equal(pool.isActive(2),false);
 assert.equal(pool.isActive(4),true);
 assert.deepEqual([pool.indexAt(0),pool.indexAt(1)].sort(),[0,4]);
 assert.equal(pool.removeAt(9),false);
});

test('ring-slot reuse does not increase live count and capacity stays bounded',()=>{
 const pool=createActiveParticleIndexPool(3);
 [0,1,2].forEach(index=>pool.activate(index));
 assert.equal(pool.activeCount,3);
 pool.remove(1);
 assert.equal(pool.activate(1),true);
 assert.equal(pool.activeCount,3);
 assert.equal(pool.activate(3),false);
 assert.equal(pool.capacity,3);
});

test('spark ring reuse keeps one active index per slot through repeated overwrites',()=>{
 const pool=createActiveParticleIndexPool(4);
 let cursor=0;
 for(let cycle=0;cycle<20;cycle++){
  const slot=cursor++%4;
  pool.activate(slot);
  assert.ok(pool.activeCount<=4);
 }
 assert.equal(pool.activeCount,4);
 for(let i=0;i<4;i++)assert.equal(pool.isActive(i),true);
});
