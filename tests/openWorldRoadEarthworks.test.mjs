import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoadEarthworkPlan } from '../src/openWorldRoadEarthworks.js';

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
