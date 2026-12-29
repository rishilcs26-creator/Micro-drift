import test from 'node:test';
import assert from 'node:assert/strict';
import {applyAerodynamicDownforce} from '../src/aerodynamicDownforce.js';

test('zero speed preserves the existing wheel load distribution',()=>{
 const result=applyAerodynamicDownforce([.2,.3,.1,.4],0);
 assert.deepEqual(result.loads,[.2,.3,.1,.4]);
 assert.equal(result.loadFraction,0);
});
test('aerodynamic load increases quadratically with speed',()=>{
 const slow=applyAerodynamicDownforce([.25,.25,.25,.25],20);
 const fast=applyAerodynamicDownforce([.25,.25,.25,.25],40);
 assert.ok(fast.loadFraction>slow.loadFraction*3.99);
});
test('front balance and total normalized load are preserved',()=>{
 const result=applyAerodynamicDownforce([.25,.25,.25,.25],45,{frontBalance:.6});
 assert.ok(Math.abs(result.loads.reduce((sum,value)=>sum+value,0)-1)<1e-12);
 assert.ok(result.loads[1]+result.loads[3]>result.loads[0]+result.loads[2]);
});
test('downforce is bounded and invalid inputs remain finite',()=>{
 const result=applyAerodynamicDownforce([NaN,Infinity,-1,.5],1e9,{mass:0,coefficient:1,frontBalance:4,maxLoadFraction:.2});
 assert.ok(result.loadFraction<=.2);
 assert.ok(result.loads.every(Number.isFinite));
 assert.ok(Math.abs(result.loads.reduce((sum,value)=>sum+value,0)-1)<1e-12);
});
