import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoadEarthworkPlan, conformRoadEarthworkRibbon } from '../src/openWorldRoadEarthworks.js';

test('earthwork plan adds a broad outer verge beyond the road shoulder',()=>{
 const [plan]=createRoadEarthworkPlan([{points:[[0,0],[0,100]],width:9.2}]);
 assert.equal(plan.outerWidth,22);
 assert.equal(plan.transitionWidth,10.4);
 assert.equal(plan.closed,false);
});

test('earthwork plan preserves closed route geometry metadata',()=>{
 const [plan]=createRoadEarthworkPlan([{points:[[0,0],[30,0],[30,30]],width:8,closed:true}]);
 assert.equal(plan.closed,true);
 assert.deepEqual(plan.points,[[0,0],[30,0],[30,30]]);
});

test('earthwork plan skips malformed or undersized paths',()=>{
 const plans=createRoadEarthworkPlan([{points:[[0,0]],width:9},{points:[[0,0],[10,0]],width:2},{points:[[0,0],[NaN,2]],width:9}]);
 assert.equal(plans.length,0);
});

test('earthwork plan rejects invalid width configuration',()=>{
 assert.throws(()=>createRoadEarthworkPlan([],{outerWidth:1,shoulderWidth:2}),RangeError);
 assert.throws(()=>createRoadEarthworkPlan(null),TypeError);
});

test('earthwork ribbon samples both verge edges against local terrain elevation',()=>{
 const ribbon=[-8,0,0,8,0,0,-8,0,100,8,0,100];
 const result=conformRoadEarthworkRibbon(ribbon,(x,z)=>x*.02+z*.03,{offset:-.1});
 assert.equal(result.validSamples,4);assert.equal(result.invalidSamples,0);
 assert.ok(Math.abs(result.positions[1]-(-.26))<1e-6);
 assert.ok(Math.abs(result.positions[4]-.06)<1e-6);
 assert.ok(result.maxHeight>result.minHeight);
});

test('earthwork ribbon uses finite fallback heights and reports invalid samples',()=>{
 const result=conformRoadEarthworkRibbon([0,0,0,2,0,0],()=>NaN,{offset:-.1,fallbackHeight:3});
 assert.equal(result.invalidSamples,2);assert.equal(result.validSamples,0);
 assert.ok([...result.positions].every(Number.isFinite));
 assert.ok(Math.abs(result.positions[1]-2.9)<1e-6);
});

test('earthwork ribbon validates geometry, sampler and offsets',()=>{
 assert.throws(()=>conformRoadEarthworkRibbon([0,0],()=>0),RangeError);
 assert.throws(()=>conformRoadEarthworkRibbon([0,0,0,1,0,0],null),TypeError);
 assert.throws(()=>conformRoadEarthworkRibbon([0,0,0,1,0,0],()=>0,{offset:3}),RangeError);
});
